import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { stringify } from 'yaml';
import { inspectCatalog } from '../dist/content-catalog.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'forge-catalog-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const write = async (path, text = '# Specification\n') => { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), text); };
  const catalog = { version: 1, skills: [{ name: 'prototype', category: 'authoring', target: '.agents/skills/game-forge-prototype/SKILL.md', spec: 'verification/prototype.md' }],
    agents: [{ name: 'designer', category: 'design', target: '.codex/agents/game-forge-designer.toml', spec: 'verification/designer.md' }] };
  for (const row of [...catalog.skills, ...catalog.agents]) { await write(row.target); await write(row.spec); }
  const save = () => write('verification/catalog.yaml', stringify(catalog));
  await save(); return { root, catalog, write, save };
}
test('current catalog reconciles entrypoints and native specifications without fixed historical totals', async t => {
  const { root } = await fixture(t); const result = await inspectCatalog(root);
  assert.equal(result.status, 'valid'); assert.deepEqual(result.counts, { skills: 1, agents: 1 });
  assert.equal(result.behaviorVerified, false);
});
test('missing targets/specs and uncatalogued native entries remain visible', async t => {
  const { root, catalog, write } = await fixture(t);
  await rm(join(root, catalog.skills[0].target)); await rm(join(root, catalog.agents[0].spec));
  await write('.codex/agents/game-forge-extra.toml');
  const result = await inspectCatalog(root);
  for (const code of ['MISSING_TARGET', 'MISSING_SPEC', 'UNTRACKED_TARGET']) assert.ok(result.issues.some(issue => issue.code === code), code);
});
test('duplicate names, unsafe spec paths and inconsistent target identities fail', async t => {
  const { root, catalog, save } = await fixture(t);
  catalog.skills.push({ ...catalog.skills[0], spec: '../outside.md', target: '.agents/skills/other/SKILL.md' });
  await save(); const result = await inspectCatalog(root);
  for (const code of ['DUPLICATE_NAME', 'MISSING_SPEC', 'INVALID_TARGET']) assert.ok(result.issues.some(issue => issue.code === code), code);
});
test('missing or malformed catalog cannot certify an empty content set', async t => {
  const { root, write } = await fixture(t);
  await write('verification/catalog.yaml', 'version: 1\nskills: [bad\n');
  assert.equal((await inspectCatalog(root)).status, 'invalid');
  await rm(join(root, 'verification/catalog.yaml'));
  assert.equal((await inspectCatalog(root)).status, 'invalid');
});
