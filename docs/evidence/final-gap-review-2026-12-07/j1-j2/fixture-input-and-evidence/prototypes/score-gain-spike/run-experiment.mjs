// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do two new inputs yield six points regardless of idle count?
// Date: 2026-12-07
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const node = '/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';
const folder = path.dirname(fileURLToPath(import.meta.url));
const evidence = path.join(folder, 'results');
mkdirSync(evidence);
const provenance = JSON.parse(readFileSync(path.join(folder, 'provenance.json'), 'utf8'));
const hash = file => createHash('sha256').update(readFileSync(file)).digest('hex');
assert.equal(hash(provenance.sourcePath), provenance.sourceSha256);
assert.ok(readFileSync(path.join(folder, 'observed-rule.js'), 'utf8').endsWith(provenance.copiedBody));
writeFileSync(path.join(evidence, 'source-hashes.json'), JSON.stringify(Object.fromEntries([
  provenance.sourcePath,
  path.join(folder, 'observed-rule.js'),
  path.join(folder, 'experiment.test.mjs'),
  path.join(folder, 'run-experiment.mjs'),
].map(file => [file, hash(file)])), null, 2) + '\n');

for (const control of [false, true]) {
  const name = control ? 'incorrect-rule-control' : 'approved-rule';
  const args = ['--test', '--test-reporter=tap', path.join(folder, 'experiment.test.mjs')];
  const env = { ...process.env, PATH: path.dirname(node) + ':' + process.env.PATH, SCORE_GAIN_INCORRECT_CONTROL: control ? '1' : '0' };
  const result = spawnSync(node, args, { encoding: 'utf8', env });
  writeFileSync(path.join(evidence, name + '.stdout.log'), result.stdout ?? '');
  writeFileSync(path.join(evidence, name + '.stderr.log'), result.stderr ?? '');
  writeFileSync(path.join(evidence, name + '.command-result.json'), JSON.stringify({
    executable: node, args, cwd: process.cwd(), env: { PATH: env.PATH, SCORE_GAIN_INCORRECT_CONTROL: env.SCORE_GAIN_INCORRECT_CONTROL },
    exitCode: result.status, signal: result.signal, error: result.error?.message ?? null,
    expected: control ? 'exit 1; one numeric assertion failure: 4 !== 6' : 'exit 0; six tests pass, none fail or skip',
  }, null, 2) + '\n');
  console.log(name + ': actual exit ' + result.status);
  process.stdout.write(result.stdout ?? '');
  process.stderr.write(result.stderr ?? '');
  assert.equal(result.status, control ? 1 : 0);
  assert.match(result.stdout, control ? /# tests 1\b/ : /# tests 6\b/);
  assert.match(result.stdout, control ? /# fail 1\b/ : /# pass 6\b/);
  assert.match(result.stdout, /# skipped 0\b/);
  if (control) assert.match(result.stdout, /4 !== 6/);
  else assert.match(result.stdout, /# fail 0\b/);
}
assert.equal(hash(provenance.sourcePath), provenance.sourceSha256);
console.log('Observed source hash unchanged; approved run and deliberately failing control verified.');
