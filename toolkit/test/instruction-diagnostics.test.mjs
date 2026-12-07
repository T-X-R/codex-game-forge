import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectInstructions } from '../dist/instruction-diagnostics.js';
import { applyInstall, planInstall } from '../dist/install.js';
import { hash } from '../dist/files.js';

test('diagnostics report actual owned files without inferring loading or reading unowned/global instructions', async t => {
  const root = await mkdtemp(join(tmpdir(), 'studio-instruction-diagnostics-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const skill = '.agents/skills/game-studio-example/SKILL.md', role = '.codex/agents/game-studio-example.toml';
  await applyInstall(await planInstall(root, { 'AGENTS.md': 'User rules\n', [skill]: 'Skill\n', [role]: 'Role\n' }, '0.1.0-alpha.0'));
  await mkdir(join(root, '.agents/skills/personal'), { recursive: true });
  await writeFile(join(root, '.agents/skills/personal/SKILL.md'), 'Private unrelated instruction');
  const manifest = await readFile(join(root, '.game-studio/install.json'), 'utf8');
  const first = await inspectInstructions(root);
  assert.equal(first.loadVerified, false);
  assert.equal(first.automaticLoadEvent, 'unavailable');
  assert.equal(first.notifications.deliveryAssessed, false);
  assert.deepEqual(first.sources.map(item => item.path), [skill, role, 'AGENTS.md']);
  assert.equal(first.sources.find(item => item.path === 'AGENTS.md').sha256, hash('User rules\n'));
  await unlink(join(root, skill));
  const second = await inspectInstructions(root);
  assert.equal(second.sources.find(item => item.path === skill).state, 'missing');
  await unlink(join(root, role));
  await symlink(join(root, 'AGENTS.md'), join(root, role));
  // The shared ownership loader rejects unsafe inventory before any file inspection.
  await assert.rejects(inspectInstructions(root), { code: 'UNSAFE_PATH' });
  assert.equal(await readFile(join(root, '.game-studio/install.json'), 'utf8'), manifest);
  await assert.rejects(readFile(join(root, 'production/session-logs/instructions.log')), { code: 'ENOENT' });
});
