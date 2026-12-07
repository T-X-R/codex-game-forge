import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { reconstructPatch } from '../dist/hooks/proposed-patch.js';
import { observeProposedWrites, writeGuardHandler } from '../dist/hooks/write-guards.js';
import { parseRegistryContent, readRegistry } from '../dist/registry-reader.js';

async function fixture(t, files) {
  const root = await mkdtemp(join(tmpdir(), 'studio-write-guards-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [path, body] of Object.entries(files)) { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), body); }
  return root;
}
const patch = (...lines) => ['*** Begin Patch', ...lines, '*** End Patch'].join('\n');
const event = (cwd, command) => ({ event: 'PreToolUse', sessionId: 'fixture', cwd, toolName: 'apply_patch', command, toolInput: { command } });
const add = (path, body) => [`*** Add File: ${path}`, ...body.split('\n').map(line => `+${line}`)];
const codes = report => report.observations.map(row => row.code);

test('reconstruct add, update, delete and move with overwritten destination in order, without writes', async t => {
  const root = await fixture(t, { 'dir/old.txt': 'before\n', 'dir/delete.txt': 'remove\n', 'dir/destination.txt': 'user content\n' });
  const result = await reconstructPatch(root, join(root, 'dir'), patch(
    ...add('new file.txt', 'new'), '*** Update File: old.txt', '*** Move to: destination.txt', '@@', '-before', '+after', '*** Delete File: delete.txt',
  ));
  assert.equal(result.complete, true);
  assert.deepEqual(result.changes.map(({ path, operation, before, after }) => [path, operation, before, after]), [
    ['dir/new file.txt', 'add', null, 'new\n'], ['dir/destination.txt', 'move-target', 'user content\n', 'after\n'],
    ['dir/old.txt', 'move-source', 'before\n', null], ['dir/delete.txt', 'delete', 'remove\n', null],
  ]);
  assert.equal(await readFile(join(root, 'dir/old.txt'), 'utf8'), 'before\n');
  assert.equal(await readFile(join(root, 'dir/destination.txt'), 'utf8'), 'user content\n');
  await assert.rejects(readFile(join(root, 'dir/new file.txt')), { code: 'ENOENT' });
});

test('chunks preserve context bytes and mixed endings, support native fuzzy matching and append-only insertion', async t => {
  const source = 'header\r\n  context — “smart”  \nold\rfinal';
  const root = await fixture(t, { 'source.txt': source });
  const result = await reconstructPatch(root, root, patch('*** Update File: source.txt', '@@ header', ' context - "smart"', '-old', '+new', ' final', '*** End of File'));
  assert.equal(result.complete, true, result.issues.join('\n'));
  assert.equal(result.changes[0].after, 'header\r\n  context — “smart”  \nnew\r\nfinal\r\n');
  const appended = await reconstructPatch(root, root, patch('*** Update File: source.txt', '@@', '+tail'));
  assert.equal(appended.changes[0].after, source + '\r\ntail\r\n');
});

test('repeated paths use earlier proposed content while missing contexts and malformed patches remain unassessed', async t => {
  const root = await fixture(t, { 'a.txt': 'one\n' });
  const result = await reconstructPatch(root, root, patch('*** Update File: a.txt', '@@', '-one', '+two', '*** Update File: a.txt', '@@', '-two', '+three'));
  assert.equal(result.complete, true);
  assert.equal(result.changes[1].before, 'two\n'); assert.equal(result.changes[1].after, 'three\n');
  for (const raw of ['invalid', patch('*** Update File: a.txt', '@@', '-missing', '+three'), patch('*** Update File: a.txt', '@@')]) {
    const bad = await reconstructPatch(root, root, raw); assert.equal(bad.complete, false); assert.ok(bad.issues.length);
  }
});

test('unsafe and symlink paths are never read, and absolute in-project paths resolve correctly', async t => {
  const root = await fixture(t, { 'a.txt': 'safe\n' });
  const outside = await fixture(t, { 'a.txt': 'secret\n' });
  await symlink(join(outside, 'a.txt'), join(root, 'link.txt'));
  for (const path of ['../outside.txt', join(outside, 'a.txt'), 'link.txt']) {
    const result = await reconstructPatch(root, root, patch(`*** Update File: ${path}`, '@@', '-secret', '+unsafe'));
    assert.equal(result.complete, false); assert.equal(result.changes.length, 0);
  }
  const result = await reconstructPatch(root, root, patch(`*** Update File: ${join(root, 'a.txt')}`, '@@', '-safe', '+observed'));
  assert.equal(result.complete, true); assert.equal(result.changes[0].path, 'a.txt');
  assert.equal(await readFile(join(outside, 'a.txt'), 'utf8'), 'secret\n');
});

test('registry in-memory parsing exactly matches existing file parser and append-only/status observations are advisory', async t => {
  const raw = 'entities:\n  - name: Player\n    status: active\n  - name: Enemy\n    status: deprecated\n';
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'design/registry/entities.yaml': raw });
  assert.deepEqual(parseRegistryContent('entities', raw), await readRegistry(root, 'entities'));
  const command = patch('*** Update File: design/registry/entities.yaml', '@@', '-  - name: Player', '-    status: active', '   - name: Enemy', '-    status: deprecated', '+    status: invalid');
  const result = await observeProposedWrites(root, event(root, command));
  assert.ok(codes(result).includes('REMOVED')); assert.ok(codes(result).includes('STATUS'));
  assert.equal(result.advisory, true); assert.equal(result.qualityAssessed, false);
  const response = await writeGuardHandler.run(event(root, command), root);
  assert.ok(response.warning); assert.equal(response.deny, undefined);
  assert.equal(await readFile(join(root, 'design/registry/entities.yaml'), 'utf8'), raw);
  const deletion = await observeProposedWrites(root, event(root, patch('*** Delete File: design/registry/entities.yaml')));
  assert.equal(deletion.observations.filter(row => row.code === 'REMOVED').length, 2);
});

test('registry malformed old/proposed content distinguishes unknown removals from actual bad status', async t => {
  const old = 'entities: [{ name: Player, status: active }]\n';
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'design/registry/entities.yaml': old });
  const valid = await observeProposedWrites(root, event(root, patch(...add('design/registry/entities.yaml', 'entities:\n  - name: Enemy\n    status: invalid'))));
  assert.ok(valid.observations.some(row => row.code === 'NOT_ASSESSED' && row.rule === 'registry'));
  assert.ok(codes(valid).includes('STATUS')); assert.ok(!codes(valid).includes('REMOVED'));
  const malformed = await observeProposedWrites(root, event(root, patch(...add('design/registry/entities.yaml', 'entities: [unclosed'))));
  assert.ok(codes(malformed).includes('LAYOUT')); assert.ok(!codes(malformed).includes('REMOVED'));
});

test('protected replacement warns while scoped in-place update does not; native test-scaffold inventory is reused', async t => {
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'project.godot': 'old\n', 'tests/README.md': 'hand written\n' });
  const replacement = await observeProposedWrites(root, event(root, patch(...add('project.godot', 'replacement'), ...add('tests/README.md', 'replacement'))));
  assert.deepEqual(replacement.observations.filter(row => row.code === 'OVERWRITE').map(row => row.path), ['project.godot', 'tests/README.md']);
  const edit = await observeProposedWrites(root, event(root, patch('*** Update File: project.godot', '@@', '-old', '+edited')));
  assert.ok(!codes(edit).includes('OVERWRITE'));
});

test('config preserves unchanged findings, detects new invalid enum/local scope/review pins and malformed YAML', async t => {
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'project.local.yaml': 'modes:\n  review_mode: invalid\nproject:\n  stage: Existing\n' });
  const command = patch(...add('project.local.yaml', 'modes:\n  review_mode: invalid\n  automation: unknown\nproject:\n  stage: Changed\n  goal: jam\nframework:\n  version: 1\nschema_version: 1'));
  const result = await observeProposedWrites(root, event(root, command));
  const findings = result.observations.filter(row => row.rule === 'config');
  assert.equal(findings.filter(row => row.code === 'ENUM').length, 2, 'new automation and changed stage invalid; unchanged review invalid is not repeated');
  assert.equal(findings.filter(row => row.code === 'NOT_LOCAL').length, 1);
  assert.match(findings.find(row => row.code === 'NOT_LOCAL').message, /project.goal/);
  assert.ok(!findings.some(row => row.code === 'REVIEW_MODE'));
  const pin = await observeProposedWrites(root, event(root, patch(...add('project.local.yaml', 'modes:\n  review_mode: full'))));
  assert.ok(codes(pin).includes('REVIEW_MODE'));
  const bad = await observeProposedWrites(root, event(root, patch(...add('project.local.yaml', 'modes: ['))));
  assert.ok(codes(bad).includes('CONFIG_INVALID'));
});

test('prototype headers/import boundaries and active string freeze are observed, without treating authorizations as missing', async t => {
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'production/localization/freeze-status.md': '**Status**: Active\n**Called**: 2026-12-03\n' });
  const command = patch(...add('prototypes/game/main.js', 'import "../../src/rules.js";'), ...add('src/main.js', 'import "../prototypes/game/main.js";'), ...add('assets/data/strings/en.json', '{}'));
  const result = await observeProposedWrites(root, event(root, command));
  assert.equal(result.observations.filter(row => row.code === 'PROTOTYPE_HEADER').length, 1);
  assert.equal(result.observations.filter(row => row.code === 'PROTOTYPE_IMPORT').length, 2);
  assert.ok(codes(result).includes('FREEZE'));
  assert.ok(!codes(result).includes('AGENT_SCOPE_NOT_ASSESSED'));
  const agent = await observeProposedWrites(root, { ...event(root, command), agentType: 'game-studio-gameplay-programmer' });
  assert.equal(agent.observations.filter(row => row.code === 'AGENT_SCOPE_NOT_ASSESSED').length, 3);
  assert.ok(!codes(agent).includes('AGENT_WRITE'), 'old blanket new-file-only exception is not a Codex authorization policy');
});

test('unsupported tools and reconstruction failure are explicit coverage limitations, never permission grants', async t => {
  const root = await fixture(t, {});
  const shell = { ...event(root, 'printf text > project.yaml'), toolName: 'Bash' };
  const result = await observeProposedWrites(root, shell);
  assert.equal(result.patch.complete, false); assert.ok(codes(result).includes('NOT_ASSESSED'));
  assert.deepEqual(await writeGuardHandler.run(shell, root), {}, 'shell coverage belongs to the separate command path');
  const response = await writeGuardHandler.run(event(root, 'malformed patch'), root);
  assert.match(response.warning, /NOT_ASSESSED/); assert.equal(response.deny, undefined);
});

test('same-patch changes to engine or freeze context are explicitly not fully assessed', async t => {
  const root = await fixture(t, { 'project.yaml': 'engine:\n  name: Web\n', 'production/localization/freeze-status.md': '**Status**: INACTIVE\n' });
  const result = await observeProposedWrites(root, event(root, patch(
    ...add('project.yaml', 'engine:\n  name: Godot'), ...add('production/localization/freeze-status.md', '**Status**: ACTIVE'),
    ...add('assets/data/strings/en.csv', 'key,value'),
  )));
  assert.deepEqual(result.observations.filter(item => item.code === 'NOT_ASSESSED').map(item => item.rule), ['configuration-context', 'freeze-context']);
  assert.equal(result.qualityAssessed, false);
});
