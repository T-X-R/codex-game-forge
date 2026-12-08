import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { planCheckpointHistory } from '../dist/checkpoint-history.js';
import { applyInstall, recoverInstall } from '../dist/install.js';
import { hash } from '../dist/files.js';

const active = 'production/session-state/active.md';
const checkpoint = '# State\n<!-- CHECKPOINT -->\n**Next step:** Test movement\n<!-- /CHECKPOINT -->\n';
async function put(root, path, text) { await mkdir(join(root, path, '..'), { recursive: true }); await writeFile(join(root, path), text); }
async function fixture(t, text) {
  const root = await mkdtemp(join(tmpdir(), 'studio-history-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  await put(root, 'project.yaml', '{}\n');
  if (text !== undefined) await put(root, active, text);
  return root;
}
const text = (root, path = active) => readFile(join(root, path), 'utf8');
async function mutate(root, action, input, eventId) {
  const before = await text(root).catch(error => { if (error.code === 'ENOENT') return null; throw error; });
  const result = await planCheckpointHistory(root, action, { input, expectedHash: before === null ? 'missing' : hash(before), eventId });
  await applyInstall(result.plan); return result;
}

test('append previews without writes, creates blank recovery fields, preserves indentation and deduplicates tail', async t => {
  const root = await fixture(t);
  const input = '\n\t \n<!-- CHECKPOINT -->\n  Decision: preserve this indentation  \n\nReason\n<!-- /CHECKPOINT -->\n';
  const preview = await planCheckpointHistory(root, 'append', { input, expectedHash: 'missing', eventId: 'first' });
  assert.equal(preview.action, 'created');
  assert.deepEqual(await readdir(root), ['project.yaml']);
  await applyInstall(preview.plan);
  const saved = await text(root);
  assert.match(saved, /<!-- CHECKPOINT -->\n<!-- \/CHECKPOINT -->/);
  assert.ok(saved.endsWith('  Decision: preserve this indentation  \n\nReason\n'));
  const noop = await mutate(root, 'append', input);
  assert.equal(noop.action, 'unchanged'); assert.deepEqual(noop.plan.changes, []);
  assert.equal(await text(root), saved);
});

test('append preserves CRLF/unterminated existing bytes; retries cannot rewind later notes or reuse IDs', async t => {
  const original = '# Existing\r\nExisting note without final newline';
  const root = await fixture(t, original), input = 'New thought\nSecond line';
  await mutate(root, 'append', input, 'append-one');
  assert.equal(await text(root), original + '\r\n\r\nNew thought\r\nSecond line\r\n');
  await mutate(root, 'append', 'Later note', 'append-two'); const later = await text(root);
  const retry = await planCheckpointHistory(root, 'append', { input, expectedHash: hash(original), eventId: 'append-one' });
  assert.equal(retry.duplicate, true); await applyInstall(retry.plan); assert.equal(await text(root), later);
  await assert.rejects(planCheckpointHistory(root, 'append', { input: 'Different', expectedHash: hash(original), eventId: 'append-one' }), { code: 'FILE_CONFLICT' });
  await assert.rejects(planCheckpointHistory(root, 'append', { input, expectedHash: hash(original) }), { code: 'FILE_CONFLICT' });
});

test('rotation preserves quoted-marker header and exact CRLF narrative bytes, then does not archive its own pointer', async t => {
  const prefix = ('# State\nThe text `<!-- /CHECKPOINT -->` is not a marker.\n<!-- STATUS -->\nTask: Movement\n<!-- /STATUS -->\n<!-- CHECKPOINT -->\n**Next step:** Test\n  <!-- /CHECKPOINT --> \n').replaceAll('\n', '\r\n');
  const narrative = '\r\n## Notes\r\n\r\nA\r\nB\r\nC\r\nD\r\nFinal without newline';
  const root = await fixture(t, prefix + narrative);
  const preview = await planCheckpointHistory(root, 'rotate', { expectedHash: hash(prefix + narrative), eventId: 'rotate-one' });
  const archive = preview.archive;
  await assert.rejects(text(root, archive), { code: 'ENOENT' });
  await applyInstall(preview.plan);
  assert.ok((await text(root, archive)).endsWith(narrative));
  assert.ok((await text(root)).startsWith(prefix));
  const archived = await text(root, archive), after = await text(root);
  const noop = await mutate(root, 'rotate'); assert.equal(noop.action, 'unchanged');
  assert.equal(await text(root), after); assert.equal(await text(root, archive), archived);
  const retry = await planCheckpointHistory(root, 'rotate', { expectedHash: hash(prefix + narrative), eventId: 'rotate-one' });
  assert.equal(retry.duplicate, true); assert.equal(retry.archive, archive);
  await mutate(root, 'append', 'New line 1\nNew line 2\nNew line 3\nNew line 4\nNew line 5\nNew line 6');
  const more = (await text(root)).slice(prefix.length);
  const next = await mutate(root, 'rotate');
  assert.equal(next.action, 'rotated');
  assert.ok((await text(root, next.archive)).endsWith(more));
  if (next.archive === archive) assert.ok((await text(root, archive)).startsWith(archived));
});

test('missing/short state is a no-op; malformed regions and invalid narrative cannot erase recovery', async t => {
  const empty = await fixture(t);
  assert.deepEqual((await mutate(empty, 'rotate')).plan.changes, []);
  for (const value of [checkpoint + 'one\ntwo\n', 'unstructured', '<!-- CHECKPOINT -->\nmissing close', '<!-- /CHECKPOINT -->\n<!-- CHECKPOINT -->']) {
    const root = await fixture(t, value);
    if (value.startsWith(checkpoint)) assert.equal((await mutate(root, 'rotate')).action, 'unchanged');
    else await assert.rejects(mutate(root, 'rotate'), { code: 'INVALID_CHECKPOINT' });
    assert.equal(await text(root), value);
  }
  const root = await fixture(t, checkpoint);
  for (const input of ['', ' \t\n', 'text\n<!-- CHECKPOINT -->', '<!-- STATUS -->\nbad']) {
    await assert.rejects(mutate(root, 'append', input), { code: 'INVALID_ARGUMENT' });
  }
  await assert.rejects(mutate(root, 'append', 'x'.repeat(4 * 1024 * 1024)), { code: 'ASSESSMENT_INCOMPLETE' });
  assert.equal(await text(root), checkpoint);
});

test('archive conflict or interrupted transaction preserves recoverable narrative', async t => {
  const initial = checkpoint + '\n## Notes\n\nOne\nTwo\nThree\nFour\nFive\nSix\n';
  const root = await fixture(t, initial);
  const result = await planCheckpointHistory(root, 'rotate', { expectedHash: hash(initial) });
  await put(root, result.archive, 'Concurrent archive\n');
  await assert.rejects(applyInstall(result.plan), { code: 'FILE_CONFLICT' });
  assert.equal(await text(root), initial); assert.equal(await text(root, result.archive), 'Concurrent archive\n');
  const retry = await planCheckpointHistory(root, 'rotate', { expectedHash: hash(initial) });
  await put(root, '.game-forge/transaction.json', JSON.stringify(retry.plan));
  await put(root, result.archive, retry.plan.changes[0].after);
  await recoverInstall(root);
  assert.equal(await text(root), initial); assert.equal(await text(root, result.archive), 'Concurrent archive\n');
  await applyInstall((await planCheckpointHistory(root, 'rotate', { expectedHash: hash(initial) })).plan);
  assert.ok((await text(root, result.archive)).endsWith(initial.slice(checkpoint.length)));
});

test('CLI checks strict UTF-8 input, expected hash and no-write preview before append/rotate', async t => {
  const root = await fixture(t, checkpoint);
  const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [cli, 'checkpoint', ...args, '--project', root, '--json'], { encoding: 'utf8' });
  await put(root, 'notes.md', Buffer.from([0xff]));
  const invalid = run('append', '--input', 'notes.md', '--expect-hash', hash(checkpoint));
  assert.notEqual(invalid.status, 0); assert.equal(await text(root), checkpoint);
  await put(root, 'notes.md', 'First\nSecond\nThird\nFourth\nFifth\nSixth\n');
  assert.equal(run('append', '--input', 'notes.md').status, 2);
  const args = ['append', '--input', 'notes.md', '--expect-hash', hash(checkpoint)];
  const preview = run(...args, '--dry-run'); assert.equal(preview.status, 0, preview.stdout);
  assert.equal(await text(root), checkpoint);
  assert.equal(run(...args).status, 0);
  const current = await text(root), rotate = run('rotate', '--expect-hash', hash(current), '--dry-run');
  assert.equal(rotate.status, 0, rotate.stdout); assert.equal(await text(root), current);
  assert.equal(run('rotate', '--expect-hash', hash(current)).status, 0);
});
