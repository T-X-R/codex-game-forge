import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { verifyWebZip } from '../dist/itch-zip.js';
const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'studio-io-cli-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'project.yaml'), 'schema_version: 1\n'); return root;
}
function run(root, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args, '--project', root, '--json'], { encoding: 'utf8' });
  assert.equal(result.signal, null, result.stderr); return { exit: result.status, ...JSON.parse(result.stdout) };
}

test('import CLI accepts a single HTML, preserves bytes and records facts without making a Git baseline', async t => {
  const root = await fixture(t), source = await fixture(t);
  const bytes = Buffer.from('<title>Saved Game</title>\r\n<canvas></canvas><script>requestAnimationFrame(()=>{})</script>');
  await writeFile(join(source, 'original.html'), bytes);
  const original = join(source, 'original.html');
  assert.equal(run(root, 'prototype', 'inspect', original).data.kind, 'game');
  const preview = run(root, 'prototype', 'import', original, 'saved', '--dry-run');
  assert.equal(preview.exit, 0); assert.equal(preview.data.copied, null);
  await assert.rejects(readFile(join(root, 'prototypes/saved/index.html')), { code: 'ENOENT' });
  const imported = run(root, 'prototype', 'import', original, 'saved');
  assert.equal(imported.exit, 0); assert.equal(imported.data.baseline.status, 'not_created');
  assert.deepEqual(await readFile(join(root, 'prototypes/saved/index.html')), bytes);
  assert.deepEqual(await readFile(original), bytes);
  assert.equal(run(root, 'prototype', 'record', 'saved', original).exit, 0);
  assert.equal(run(root, 'prototype', 'verify', 'saved', original).exit, 3);
  const captures = run(root, 'prototype', 'baseline-capture', 'saved', '--start', 'Enter', '--play', 'ArrowRight:1', '--dry-run');
  assert.equal(captures.exit, 0); assert.deepEqual(captures.data.cases.map(item => item.stopSteps), [60, 124, 724, 1924]);
  assert.equal(run(root, 'prototype', 'import', original, 'saved').exit, 4);
});

test('ZIP CLI requires the current preview then writes an independently readable build archive', async t => {
  const root = await fixture(t); await mkdir(join(root, 'dist'));
  await writeFile(join(root, 'dist/index.html'), '<canvas></canvas>');
  await writeFile(join(root, 'dist/.keep'), Buffer.from([0, 255, 13, 10]));
  const preview = run(root, 'package', 'zip', '--output', 'build.zip', '--dry-run');
  assert.equal(preview.exit, 0); assert.equal(preview.data.readback, null);
  assert.equal(run(root, 'package', 'zip', '--output', 'build.zip').exit, 2);
  const result = run(root, 'package', 'zip', '--output', 'build.zip', '--expect-plan', preview.data.planHash);
  assert.equal(result.exit, 0); assert.equal(result.data.readback.indexAtTop, true);
  assert.equal(verifyWebZip(await readFile(join(root, 'build.zip')), result.data.files).count, 2);
  assert.equal(run(root, 'package', 'zip', 'missing', '--dry-run').exit, 3);
});

test('reference CLI retains partial outcomes, original bytes and deduplication without exposing base64 plans', async t => {
  const root = await fixture(t), source = await fixture(t);
  const bytes = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 1]);
  const path = join(source, 'reference.png'); await writeFile(path, bytes);
  await writeFile(join(root, 'inputs.json'), JSON.stringify([{ path, source: 'user attachment' }, { source: 'unavailable attachment' }]));
  const preview = run(root, 'references', 'save', '--input', 'inputs.json', '--dry-run');
  assert.equal(preview.exit, 4); assert.equal(preview.data.items[0].outcome, 'planned');
  await assert.rejects(readFile(join(root, 'references/pasted-1.png')), { code: 'ENOENT' });
  const saved = run(root, 'references', 'save', '--input', 'inputs.json');
  assert.equal(saved.exit, 4); assert.equal(saved.data.items[0].outcome, 'saved');
  assert.equal(saved.data.items[1].outcome, 'not_assessed'); assert.equal(saved.data.imageContentAssessed, false);
  assert.equal(Object.hasOwn(saved.data, 'plan'), false);
  assert.deepEqual(await readFile(join(root, 'references/pasted-1.png')), bytes);
  assert.equal(run(root, 'references', 'save', path).data.items[0].outcome, 'kept');
  assert.deepEqual(await readFile(path), bytes);
});
