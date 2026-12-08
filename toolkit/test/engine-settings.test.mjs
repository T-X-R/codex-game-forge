import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readSettings } from '../dist/config.js';
import { planConfigSet } from '../dist/config-write.js';

test('engine configuration accepts canonical names, rejects unknown names and preserves input bytes', async t => {
  const root = await mkdtemp(join(tmpdir(), 'forge-engine-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const name of ['Godot', 'Unity', 'Unreal', 'Web']) {
    const yaml = `engine:\n  name: ${name}\n`; await writeFile(join(root, 'project.yaml'), yaml);
    assert.deepEqual((await readSettings(root, ['engine.name'])).settings['engine.name'], { value: name, source: 'project.yaml' });
    assert.equal(await readFile(join(root, 'project.yaml'), 'utf8'), yaml);
  }
  await writeFile(join(root, 'project.yaml'), 'engine:\n  name: UnknownEngine\n');
  const result = await readSettings(root, ['engine.name']);
  assert.equal(result.settings['engine.name'].value, null);
  assert.ok(result.warnings.some(message => message.includes('Invalid engine.name')));
  await assert.rejects(planConfigSet(root, 'engine.name', 'UnknownEngine'));
});
