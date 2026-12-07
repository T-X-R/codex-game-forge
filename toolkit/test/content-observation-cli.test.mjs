import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'studio-observation-cli-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await put(root, 'project.yaml', 'schema_version: 1\n');
  return root;
}
async function put(root, path, bytes) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), bytes);
}
function run(root, args, input) {
  const result = spawnSync(process.execPath, [cli, ...args, '--project', root, '--json'], { input, encoding: 'utf8' });
  assert.equal(result.signal, null, result.stderr);
  return { exit: result.status, ...JSON.parse(result.stdout) };
}

test('content CLI reports planned/observed counts and distinguishes unavailable from zero', async t => {
  const root = await fixture(t);
  const missing = run(root, ['content', 'registry']);
  assert.equal(missing.exit, 3); assert.equal(missing.status, 'not_assessed');
  assert.equal(missing.data.plannedTotal, null);
  await put(root, 'design/registry/entities.yaml', 'entities:\n  - name: Hero\n    status: active\n  - name: Old\n    status: Deprecated\n');
  const planned = run(root, ['content', 'registry']);
  assert.equal(planned.exit, 0); assert.equal(planned.data.plannedTotal, 1);
  assert.equal(planned.data.deprecatedSkipped, 1);
  await put(root, 'data/levels/one.json', '{}');
  const found = run(root, ['content', 'found', '--engine', 'web', '--files']);
  assert.equal(found.exit, 0); assert.equal(found.data.found.levels, 1);
  assert.equal(found.data.qualityAssessed, false);
  const band = run(root, ['content', 'band', '9007199254740993', '18014398509481986']);
  assert.equal(band.exit, 0); assert.equal(band.data.percent, '50.0');
  assert.equal(run(root, ['content', 'band', '1.2', '2']).exit, 2);
  await put(root, 'design/registry/entities.yaml', 'entities: [broken');
  const malformed = run(root, ['content', 'registry']);
  assert.equal(malformed.exit, 4); assert.equal(malformed.status, 'blocked');
});

test('inputs CLI preserves declared order, reads explicit stdin and never writes project state', async t => {
  const root = await fixture(t);
  await put(root, 'docs/a.md', 'content'); await put(root, 'docs/blank.md', ' \t\r\n');
  const before = await readdir(root, { recursive: true });
  const result = run(root, ['inputs', 'check', 'missing', 'docs/blank.md', '--from', '-'], '# comment\ndocs/a.md\ndocs/a.md\n');
  assert.equal(result.exit, 0);
  assert.deepEqual(result.data.rows.map(row => row.status), ['ABSENT', 'EMPTY', 'FOUND', 'FOUND']);
  assert.equal(result.data.qualityAssessed, false);
  assert.equal(run(root, ['inputs', 'check', '../outside']).exit, 2);
  assert.equal(run(root, ['inputs', 'check']).exit, 2);
  assert.deepEqual(await readdir(root, { recursive: true }), before);
  assert.equal(await readFile(join(root, 'docs/a.md'), 'utf8'), 'content');
});

test('gap CLI keeps signed totals and excluded rows, with explicit input and strict UTF-8', async t => {
  const root = await fixture(t);
  const tsv = 'A\titems\t2\t4\nB\tlevels\t3\t0\nC\tquests\tUnspecified\t2\n';
  await put(root, 'counts.tsv', tsv);
  const fromFile = run(root, ['content', 'gap', '--input', 'counts.tsv']);
  const fromStdin = run(root, ['content', 'gap', '--input', '-'], tsv);
  assert.equal(fromFile.exit, 0); assert.deepEqual(fromFile.data, fromStdin.data);
  assert.equal(fromFile.data.rows[0].netGap, '-2'); assert.equal(fromFile.data.totals.gap, '1');
  assert.equal(fromFile.data.totals.unbuilt, '3'); assert.equal(fromFile.data.complete, false);
  assert.equal(fromFile.data.excluded.length, 1);
  const unknown = run(root, ['content', 'gap', '--input', '-'], 'A\titems\tUnspecified\t2\n');
  assert.equal(unknown.exit, 3); assert.equal(unknown.status, 'not_assessed');
  assert.equal(unknown.data.totals.found, null);
  assert.equal(run(root, ['content', 'gap']).exit, 2);
  await put(root, 'invalid.tsv', Buffer.from([0xff]));
  assert.equal(run(root, ['content', 'gap', '--input', 'invalid.tsv']).exit, 2);
  assert.equal(run(root, ['inputs', 'check', '--from', 'invalid.tsv']).exit, 2);
  assert.equal(await readFile(join(root, 'counts.tsv'), 'utf8'), tsv);
});
