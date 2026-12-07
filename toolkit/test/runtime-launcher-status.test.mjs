import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'studio-runtime-lock-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const state = join(root, '.game-studio');
  const runtime = join(state, 'node_modules', '@t-x-r', 'game-studio');
  await mkdir(join(runtime, 'dist'), { recursive: true });
  await writeFile(join(state, 'run.cjs'), await readFile(new URL('../resources/studio/codex/run.cjs.template', import.meta.url)));
  await writeFile(join(state, 'package.json'), JSON.stringify({ dependencies: { '@t-x-r/game-studio': '0.1.0-alpha.0' } }));
  await writeFile(join(runtime, 'package.json'), JSON.stringify({ name: '@t-x-r/game-studio', version: '0.1.0-alpha.0', type: 'module' }));
  await writeFile(join(runtime, 'dist/cli.js'), 'throw new Error("Runtime must not load while installation is blocked");\n');
  await writeFile(join(root, 'keep.txt'), Buffer.from([0, 255, 13, 10]));
  return { root, state, run: () => spawnSync(process.execPath, [join(state, 'run.cjs'), 'version', '--json'], { encoding: 'utf8' }) };
}

async function snapshot(root) {
  const files = {};
  for (const name of await readdir(root, { recursive: true })) {
    try { files[name] = (await readFile(join(root, name))).toString('base64'); }
    catch (error) { if (error.code !== 'EISDIR') throw error; }
  }
  return files;
}

for (const marker of ['install.lock', 'transaction.json', 'recovery.lock']) {
  test(`runtime launcher returns blocked/4 for ${marker} without changing files`, async t => {
    const { root, state, run } = await fixture(t);
    await writeFile(join(state, marker), 'preserve even incomplete transaction metadata\n');
    const before = await snapshot(root);
    const result = run();
    assert.equal(result.status, 4, result.stdout + result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout.trim().split('\n').length, 1);
    const body = JSON.parse(result.stdout);
    assert.equal(body.schemaVersion, 1);
    assert.equal(body.command, 'version');
    assert.equal(body.status, 'blocked');
    assert.equal(body.error.code, 'INSTALL_LOCKED');
    assert.equal(body.data, null);
    assert.match(body.error.message, /recover/);
    assert.doesNotMatch(body.error.message, /restore/);
    assert.deepEqual(await snapshot(root), before);
  });
}

test('runtime launcher keeps unavailable runtime distinct as not_assessed/3', async t => {
  const { root, state, run } = await fixture(t);
  await rm(join(state, 'node_modules'), { recursive: true });
  const before = await snapshot(root);
  const result = run();
  assert.equal(result.status, 3, result.stdout + result.stderr);
  assert.equal(result.stderr, '');
  const body = JSON.parse(result.stdout);
  assert.equal(body.status, 'not_assessed');
  assert.equal(body.error.code, 'RUNTIME_UNAVAILABLE');
  assert.match(body.error.message, /restore/);
  assert.deepEqual(await snapshot(root), before);
});
