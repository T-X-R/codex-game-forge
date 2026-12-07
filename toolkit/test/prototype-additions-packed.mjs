import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative } from 'node:path';

// Bounded new-command/archive checks, reused by the full Phase B pack suite.
export async function exercisePackedPrototypeAdditions(command, entry, project, sourceRoot) {
  await mkdir(project);
  command(entry, 'config', 'init', '--project', project);
  const run = (...args) => command(entry, ...args, '--project', project).data;
  const source = join(project, 'original.html');
  const html = '<title>Imported</title><canvas></canvas><script>window.game={}</script>\r\n';
  await writeFile(source, html);
  assert.equal(run('prototype', 'inspect', source).kind, 'game');
  run('prototype', 'import', source, 'original');
  assert.equal(await readFile(join(project, 'prototypes/original/index.html'), 'utf8'), html);
  run('prototype', 'record', 'original', source);
  assert.equal(run('prototype', 'baseline-capture', 'original', '--start', 'Enter', '--play', 'ArrowRight:1', '--dry-run').cases.length, 4);

  const scaffold = run('prototype', 'scaffold', 'native');
  assert.deepEqual(scaffold.directories, ['prototypes/native/vendor', 'prototypes/native/evidence']);
  assert.deepEqual(await readdir(join(project, 'prototypes/native/vendor')), []);
  assert.equal(run('prototype', 'self-check', 'prototypes/native', '--keep').executionAssessed, false);
  assert.equal(run('prototype', 'self-check', 'prototypes/native', '--keys', 'Enter ArrowRight', '--dry-run').remaining, 2);
  assert.equal(run('prototype', 'grow-replay', 'native', '--stage', 'reference', '--log', 'Enter ArrowRight', '--output', 'evidence/reference', '--dry-run').runs.length, 2);
  const vendor = run('prototype', 'vendor', 'prototypes/native', '--mode', 'served', '--addon', 'controls/OrbitControls', '--dry-run');
  assert.ok(vendor.rows.some(row => row[0] === 'addon' && row[2] === 'missing'));

  const image = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 1]);
  await writeFile(join(project, 'reference.png'), image);
  run('references', 'save', join(project, 'reference.png'));
  assert.deepEqual(await readFile(join(project, 'references/pasted-1.png')), image);
  await mkdir(join(project, 'prototypes/native/vendor/dist'), { recursive: true });
  const binary = Buffer.from([0, 255, 13, 10]);
  await writeFile(join(project, 'prototypes/native/vendor/dist/library.js'), binary);
  run('package', 'prototypes/native', '--output', 'share');
  assert.deepEqual(await readFile(join(project, 'share/vendor/dist/library.js')), binary);
  const zip = run('package', 'zip', 'share', '--output', 'game.zip', '--dry-run');
  assert.equal(run('package', 'zip', 'share', '--output', 'game.zip', '--expect-plan', zip.planHash).readback.indexAtTop, true);
  const growth = run('prototype', 'grow', 'native', '--stage', 'copy');
  assert.equal(growth.outcome, 'copied'); assert.equal(growth.config.status, 'converted');
  assert.equal(JSON.parse(await readFile(join(project, 'data/config.json'), 'utf8')).volume.value, 0.5);
  assert.match(await readFile(join(project, 'src/config.js'), 'utf8'), /data\/config.json/);

  let resourceFiles = 0;
  for (const id of ['.agents/skills/game-studio-prototype', '.agents/skills/game-studio-start', 'studio/docs/prototype-io.md', 'studio/docs/prototype-runtime.md', 'studio/templates/web-growth-support']) {
    const installed = run('resource', 'path', id).path;
    if (id.endsWith('.md')) {
      assert.deepEqual(await readFile(installed), await readFile(join(sourceRoot, id))); resourceFiles++; continue;
    }
    for (const file of await readdir(join(sourceRoot, id), { recursive: true, withFileTypes: true })) {
      if (!file.isFile()) continue;
      const sourceFile = join(file.parentPath, file.name), name = relative(join(sourceRoot, id), sourceFile);
      assert.deepEqual(await readFile(join(installed, name)), await readFile(sourceFile), `${id}/${name}`); resourceFiles++;
    }
  }
  return { resourceFiles, commands: ['prototype inspect/import/record/baseline-capture', 'prototype scaffold/self-check/grow/grow-replay/vendor', 'references save', 'package', 'package zip'],
    browserAssessed: false, networkAcquisitionAssessed: false, acceptanceAssessed: false };
}
