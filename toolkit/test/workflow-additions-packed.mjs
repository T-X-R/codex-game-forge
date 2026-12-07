import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { createHash } from 'node:crypto';

// Reused by the integrated pack suite and the bounded development archive check.
export async function exercisePackedWorkflowAdditions(command, entry, project, sourceRoot) {
  await mkdir(project);
  assert.equal(command(entry, 'config', 'init', '--project', project, '--dry-run').data.action, 'create');
  await assert.rejects(readFile(join(project, 'project.yaml')), { code: 'ENOENT' });
  assert.equal(command(entry, 'config', 'init', '--project', project).data.action, 'create');
  assert.equal(await readFile(join(project, 'project.yaml'), 'utf8'), 'schema_version: 1\n');
  command(entry, 'config', 'set', 'project.goal', 'sell', '--project', project);
  assert.equal(command(entry, 'config', 'init', '--project', project).data.action, 'noop');
  await assert.rejects(readFile(join(project, '.game-studio/run.cjs')), { code: 'ENOENT' });

  await mkdir(join(project, 'design/registry'), { recursive: true });
  await writeFile(join(project, 'design/registry/entities.yaml'), 'entities:\n  - name: Hero\n    status: active\n');
  const planned = command(entry, 'content', 'registry', '--project', project).data;
  assert.equal(planned.plannedTotal, 1); assert.equal(planned.qualityAssessed, false);
  assert.equal(command(entry, 'content', 'band', '1', '2', '--project', project).data.percent, '50.0');
  await writeFile(join(project, 'counts.tsv'), 'Game\titems\t2\t3\n');
  assert.equal(command(entry, 'content', 'gap', '--input', 'counts.tsv', '--project', project).data.totals.gap, '-1');
  const inputs = command(entry, 'inputs', 'check', 'counts.tsv', 'absent', '--project', project).data;
  assert.deepEqual(inputs.rows.map(row => row.status), ['FOUND', 'ABSENT']);

  await writeFile(join(project, 'notes.md'), 'One\nTwo\nThree\nFour\nFive\nSix\n');
  command(entry, 'checkpoint', 'append', '--input', 'notes.md', '--expect-hash', 'missing', '--project', project);
  const active = await readFile(join(project, 'production/session-state/active.md'));
  const digest = createHash('sha256').update(active).digest('hex');
  const rotated = command(entry, 'checkpoint', 'rotate', '--expect-hash', digest, '--project', project).data;
  assert.equal(rotated.action, 'rotated'); assert.match(await readFile(join(project, rotated.archive), 'utf8'), /One\nTwo\nThree/);

  command(entry, 'prototype', 'scaffold', 'pack-tune', '--project', project);
  const folder = 'prototypes/pack-tune';
  assert.equal(command(entry, 'prototype', 'tune', folder, '--project', project).data.sliders[0].key, 'volume');
  await writeFile(join(project, 'tune.json'), JSON.stringify({ schemaVersion: 1, lines: ['volume 0.5 -> 0.75'] }));
  const tune = command(entry, 'prototype', 'tune', folder, '--input', 'tune.json', '--dry-run', '--project', project).data;
  command(entry, 'prototype', 'tune', folder, '--input', 'tune.json', '--expect-plan', tune.planHash, '--project', project);
  assert.equal(command(entry, 'prototype', 'tune', folder, '--project', project).data.sliders[0].value, 0.75);
  const add = command(entry, 'prototype', 'tune-add', 'pack-tune', '--dry-run', '--project', project).data;
  command(entry, 'prototype', 'tune-add', 'pack-tune', '--expect-plan', add.planHash, '--project', project);
  assert.match(await readFile(join(project, folder, 'tune.js'), 'utf8'), /CONFIG/);
  await mkdir(join(project, 'data/levels'), { recursive: true });
  await writeFile(join(project, 'data/levels/first.json'), '{}\n');
  assert.equal(command(entry, 'content', 'found', '--engine', 'web', '--project', project).data.complete, true);

  command(entry, 'config', 'set', 'engine.name', 'Web', '--project', project);
  await writeFile(join(project, 'vitest.mjs'), 'console.log("Tests 1 passed (1)");\n');
  const quote = value => process.platform === 'win32' ? `"${value}"` : `'${value.replaceAll("'", "'\\''")}'`;
  const suite = command(entry, 'test', '--suite', '--command', `${quote(process.execPath)} vitest.mjs`, '--output', 'suite-evidence', '--project', project).data;
  assert.equal(suite.counts.passed, 1); assert.equal(suite.suites[0].ran, true);

  let resourceFiles = 0;
  for (const id of ['.agents/skills/game-studio-start', '.agents/skills/game-studio-prototype']) {
    const installed = command(entry, 'resource', 'path', id, '--project', project).data.path;
    for (const file of await readdir(join(sourceRoot, id), { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      const source = join(file.parentPath, file.name), name = relative(join(sourceRoot, id), source);
      assert.deepEqual(await readFile(join(installed, name)), await readFile(source), `${id}/${name}`);
      resourceFiles++;
    }
  }
  return { resourceFiles, installedCommands: ['config init', 'content registry/found/band/gap', 'inputs check',
    'checkpoint append/rotate', 'prototype tune/tune-add', 'test --suite'], nativeEngineAssessed: false };
}
