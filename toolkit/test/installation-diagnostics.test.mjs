import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, readdir, rm, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { inspectBrowser, inspectEngineAvailability } from '../dist/installation-diagnostics.js';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
async function fixture(t, config = {}) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio diagnostics 测试 ')));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'project.yaml'), JSON.stringify(config));
  return root;
}
function environment(t, key, value) {
  const previous = process.env[key];
  process.env[key] = value;
  t.after(() => { if (previous === undefined) delete process.env[key]; else process.env[key] = previous; });
}

test('doctor observes executable files with provenance without running or changing them', async t => {
  const root = await fixture(t);
  const executable = join(root, 'editor browser 测试');
  const bytes = '#!/bin/sh\necho must-not-run > execution-marker\n';
  await writeFile(executable, bytes, { mode: 0o755 });
  await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'Godot', version: '4.7.2', path: executable } }));
  environment(t, 'GAME_STUDIO_BROWSER', executable);
  const browser = await inspectBrowser(), engine = await inspectEngineAvailability(root);
  assert.equal(browser.state, 'available'); assert.equal(browser.path, executable);
  assert.equal(browser.source, 'GAME_STUDIO_BROWSER'); assert.equal(browser.executionAssessed, false);
  assert.equal(engine.state, 'available'); assert.equal(engine.path, executable);
  assert.equal(engine.source, 'project.yaml:engine.path'); assert.equal(engine.declaredVersion, '4.7.2');
  assert.equal(engine.executionAssessed, false); assert.match(engine.reason, /identity, version, license/);
  assert.deepEqual((await readdir(root)).sort(), ['editor browser 测试', 'project.yaml']);
  assert.equal(await readFile(executable, 'utf8'), bytes);
});

test('missing explicit browser/editor paths remain missing rather than using an installed fallback', async t => {
  const root = await fixture(t, { engine: { name: 'Godot', path: './missing editor' } });
  const binary = join(root, process.platform === 'win32' ? 'godot.exe' : 'godot');
  await writeFile(binary, 'unused fixture', { mode: 0o755 });
  environment(t, 'PATH', root);
  environment(t, 'GAME_STUDIO_BROWSER', join(root, 'missing browser'));
  const browser = await inspectBrowser(), engine = await inspectEngineAvailability(root);
  assert.equal(browser.state, 'missing'); assert.match(browser.next, /GAME_STUDIO_BROWSER/);
  assert.equal(engine.state, 'missing'); assert.equal(engine.path, null);
  assert.equal(engine.requestedPath, './missing editor'); assert.equal(engine.source, 'project.yaml:engine.path');
  await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'Godot' } }));
  const defaultEditor = await inspectEngineAvailability(root);
  assert.equal(defaultEditor.state, 'available'); assert.equal(defaultEditor.path, binary);
  assert.equal(defaultEditor.source, 'PATH');
});

test('unset, malformed and unsupported configuration stay unassessed with concrete reasons', async t => {
  const root = await fixture(t);
  assert.equal((await inspectEngineAvailability(root)).state, 'not_assessed');
  for (const path of ['', '  ', 123, 'bad\npath']) {
    await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'Unity', path } }));
    const result = await inspectEngineAvailability(root);
    assert.equal(result.state, 'not_assessed'); assert.match(result.reason, /single-line/);
    assert.equal(result.path, null);
  }
  await writeFile(join(root, 'project.yaml'), 'engine: [');
  assert.match((await inspectEngineAvailability(root)).reason, /project.yaml/);
  await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'UnknownEngine' } }));
  const unknown = await inspectEngineAvailability(root);
  assert.equal(unknown.state, 'not_assessed'); assert.ok(unknown.warnings.length);
});

test('Web runtime and Unreal directory observations do not claim browser/editor execution', async t => {
  const root = await fixture(t, { engine: { name: 'Web' } });
  const web = await inspectEngineAvailability(root);
  assert.equal(web.state, 'available'); assert.equal(web.path, process.execPath);
  assert.equal(web.executionAssessed, false); assert.match(web.reason, /dependencies.*not been executed/);
  await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'Unreal' } }));
  assert.equal((await inspectEngineAvailability(root)).state, 'not_assessed');
  await mkdir(join(root, 'UE root'));
  await writeFile(join(root, 'project.yaml'), JSON.stringify({ engine: { name: 'Unreal', path: './UE root' } }));
  const unreal = await inspectEngineAvailability(root);
  assert.equal(unreal.state, 'available'); assert.equal(unreal.availabilityScope, 'engine-root-directory');
  assert.equal(unreal.executionAssessed, false); assert.match(unreal.reason, /readable directory/);
});

test('CLI doctor from a project subdirectory exposes missing dependencies while preserving host unknowns', async t => {
  const root = await fixture(t, { engine: { name: 'Unity', path: './not installed' } });
  const child = join(root, 'src'); await mkdir(child);
  const result = spawnSync(process.execPath, [cli, 'doctor', '--json'], { cwd: child, encoding: 'utf8',
    env: { ...process.env, GAME_STUDIO_BROWSER: join(root, 'missing browser') } });
  assert.equal(result.status, 0, result.stdout + result.stderr);
  const body = JSON.parse(result.stdout);
  assert.equal(body.status, 'ok'); assert.equal(body.data.project, root);
  assert.equal(body.data.browser.state, 'missing'); assert.equal(body.data.engine.state, 'missing');
  assert.equal(body.data.runtime.state, 'unattached');
  assert.equal(body.data.customRoles.state, 'not_assessed'); assert.equal(body.data.desktop.state, 'not_assessed');
  assert.deepEqual((await readdir(root)).sort(), ['project.yaml', 'src']);
});
