import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { metadata } from '../dist/metadata.js';
import { readSettings } from '../dist/config.js';
import { planConfigInit } from '../dist/config-init.js';
import { planConfigSet } from '../dist/config-write.js';
import { commands } from '../dist/commands.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'forge-contract-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  return root;
}
test('Forge owns its package identity and current configuration command set', () => {
  assert.equal(metadata.name, '@t-x-r/game-forge');
  assert.deepEqual(Object.keys(commands).filter(name => name.startsWith('config ')).sort(), ['config get', 'config init', 'config set']);
  assert.deepEqual(Object.keys(commands).filter(name => name.startsWith('instruction ')).sort(), ['instruction agents', 'instruction skill']);
});
test('settings use YAML and explicit defaults, with no prose or text-file configuration source', async t => {
  const root = await fixture(t);
  await mkdir(join(root, 'docs')); await mkdir(join(root, 'production'));
  await writeFile(join(root, 'docs/technical-preferences.md'), '- **Engine**: Godot 4.7\n');
  await writeFile(join(root, 'production/stage.txt'), 'Release\n');
  const result = await readSettings(root, ['engine.name', 'project.stage']);
  assert.equal(result.settings['engine.name'].source, 'unset');
  assert.equal(result.settings['project.stage'].source, 'unset');
  const initialized = await planConfigInit(root);
  assert.equal(initialized.action, 'create');
  assert.deepEqual(initialized.plan.changes.filter(change => change.before !== change.after).map(change => change.path), ['project.yaml']);
});
test('stage changes affect the declared YAML configuration only', async t => {
  const root = await fixture(t);
  await writeFile(join(root, 'project.yaml'), 'schema_version: 1\nproject:\n  stage: Concept\n');
  const { plan } = await planConfigSet(root, 'project.stage', 'Production');
  assert.deepEqual(plan.changes.map(change => change.path), ['project.yaml']);
});
