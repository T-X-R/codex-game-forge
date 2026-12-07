import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, rm, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { resolveRecoveryProject } from '../dist/recovery-project.js';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
async function fixture(t) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio recovery 测试 ')));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}
async function transaction(root) {
  await mkdir(join(root, '.game-studio'), { recursive: true });
  await writeFile(join(root, 'AGENTS.md'), 'partly installed');
  await writeFile(join(root, '.game-studio/transaction.json'), JSON.stringify({ project: root, version: '0.1.0',
    changes: [{ path: 'AGENTS.md', before: 'original rules', after: 'partly installed' }] }));
}
function run(cwd, ...args) {
  const result = spawnSync(process.execPath, [cli, 'recover', ...args, '--json'], { cwd, encoding: 'utf8' });
  return { ...result, body: JSON.parse(result.stdout) };
}

test('recovery reuses nearest initialized discovery and explicit targets', async t => {
  const root = await fixture(t); await writeFile(join(root, 'project.yaml'), '{}');
  const nested = join(root, 'nested'); await mkdir(join(nested, 'src'), { recursive: true });
  await writeFile(join(nested, 'project.yaml'), '{}');
  assert.equal(await resolveRecoveryProject(undefined, join(nested, 'src')), nested);
  assert.equal(await resolveRecoveryProject(root, join(nested, 'src')), root);
  const uninitialized = join(root, 'explicit'); await mkdir(uninitialized);
  assert.equal(await resolveRecoveryProject(uninitialized, nested), uninitialized);
});

test('CLI recovery from a child previews and restores the actual parent transaction', async t => {
  const root = await fixture(t); await writeFile(join(root, 'project.yaml'), '{}');
  const child = join(root, 'src'); await mkdir(child); await transaction(root);
  const dry = run(child, '--dry-run');
  assert.equal(dry.status, 0, dry.stdout + dry.stderr); assert.equal(dry.body.data.project, root);
  assert.ok(dry.body.data.changes.some(change => change.path === 'AGENTS.md'));
  assert.equal(await readFile(join(root, 'AGENTS.md'), 'utf8'), 'partly installed');
  const applied = run(child);
  assert.equal(applied.status, 0, applied.stdout + applied.stderr);
  assert.equal(await readFile(join(root, 'AGENTS.md'), 'utf8'), 'original rules');
  await assert.rejects(readFile(join(root, '.game-studio/transaction.json')), { code: 'ENOENT' });
});

test('interrupted init is discoverable without normal markers, including inside another initialized game', async t => {
  const parent = await fixture(t); await writeFile(join(parent, 'project.yaml'), '{}');
  const root = join(parent, 'new-game'); const child = join(root, 'src'); await mkdir(child, { recursive: true });
  await transaction(root);
  assert.equal(await resolveRecoveryProject(undefined, child), root);
  await rm(join(parent, 'project.yaml'));
  assert.equal(await resolveRecoveryProject(undefined, child), root);
  const applied = run(child);
  assert.equal(applied.status, 0, applied.stdout + applied.stderr);
  assert.equal(applied.body.data.project, root);
  assert.equal(await readFile(join(root, 'AGENTS.md'), 'utf8'), 'original rules');
});

test('recovery cannot cross an uninitialized Git/worktree boundary or silently recover an unrelated directory', async t => {
  const root = await fixture(t); await writeFile(join(root, 'project.yaml'), '{}'); await transaction(root);
  for (const kind of ['directory', 'file']) {
    const nested = join(root, kind); await mkdir(join(nested, 'src'), { recursive: true });
    if (kind === 'directory') await mkdir(join(nested, '.git'));
    else await writeFile(join(nested, '.git'), 'gitdir: ../.git/worktrees/fixture\n');
    await assert.rejects(resolveRecoveryProject(undefined, join(nested, 'src')), { code: 'PROJECT_NOT_FOUND' });
    const result = run(join(nested, 'src'), '--dry-run');
    assert.equal(result.status, 4); assert.equal(result.body.error.code, 'PROJECT_NOT_FOUND');
  }
  assert.equal(await readFile(join(root, 'AGENTS.md'), 'utf8'), 'partly installed');
});

test('unfinished install locks are selected and recovery still rejects a live writer', async t => {
  const root = await fixture(t); await mkdir(join(root, '.game-studio')); await mkdir(join(root, 'src'));
  await writeFile(join(root, '.game-studio/install.lock'), String(process.pid));
  assert.equal(await resolveRecoveryProject(undefined, join(root, 'src')), root);
  const result = run(join(root, 'src'), '--dry-run');
  assert.equal(result.status, 4); assert.equal(result.body.error.code, 'INSTALL_LOCKED');
  assert.equal(await readFile(join(root, '.game-studio/install.lock'), 'utf8'), String(process.pid));
});
