import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'studio-runtime-cli-')); t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'project.yaml'), 'schema_version: 1\n'); await mkdir(join(root, 'prototypes/game'), { recursive: true });
  await writeFile(join(root, 'prototypes/game/index.html'), '<canvas></canvas><script>window.game={}</script>');
  await writeFile(join(root, 'prototypes/game/config.js'), 'window.CONFIG={speed:2};');
  await writeFile(join(root, 'prototypes/game/brief.md'), '## Keep\n- Speed · pins: speed 2\n## Features\n- [ ] Dodge\n'); return root;
}
function run(root, ...args) {
  const r = spawnSync(process.execPath, [cli, ...args, '--project', root, '--json'], { encoding: 'utf8', timeout: 15000 });
  assert.equal(r.error, undefined); assert.equal(r.signal, null, r.stderr); assert.equal(r.stderr, '', r.stderr);
  return { exit: r.status, ...JSON.parse(r.stdout) };
}
const absent = (root, path) => assert.rejects(readFile(join(root, path)), { code: 'ENOENT' });

test('self-check CLI exposes read-only Keep/checklist without execution', async t => {
  const root = await fixture(t), before = await readdir(join(root, 'prototypes/game'));
  const keep = run(root, 'prototype', 'self-check', 'prototypes/game', '--keep');
  assert.equal(keep.exit, 0); assert.equal(keep.data.executionAssessed, false); assert.ok(keep.data.rows.some(r => r[0] === 'keep' && r[2] === 'same'));
  const list = run(root, 'prototype', 'self-check', 'prototypes/game', '--checklist');
  assert.equal(list.exit, 0); assert.deepEqual(list.data.rows[0].slice(0, 3), ['checklist', 'F1', 'unlisted']);
  assert.equal(run(root, 'prototype', 'self-check', 'prototypes/game', '--keep', '--keys', 'Enter').error.code, 'INVALID_ARGUMENT');
  assert.deepEqual(await readdir(join(root, 'prototypes/game')), before);
});

test('self-check CLI honors budget and refuses authored rows as record evidence', async t => {
  const root = await fixture(t), preview = run(root, 'prototype', 'self-check', 'prototypes/game', '--keys', 'Enter ArrowRight', '--seed', '7', '--dry-run');
  assert.equal(preview.exit, 0); assert.equal(preview.data.played, false); assert.equal(preview.data.remaining, 2); await absent(root, 'prototypes/game/evidence/self-check.runs');
  await mkdir(join(root, 'prototypes/game/evidence')); await writeFile(join(root, 'prototypes/game/evidence/self-check.runs'), 'first-fixture-run\nsecond-fixture-run\n');
  await writeFile(join(root, 'prototypes/game/evidence/self-check.tsv'), 'lane\tplay\tstop\nshot\tplay\tpretend.png\n');
  const blocked = run(root, 'prototype', 'self-check', 'prototypes/game', '--keys', 'Enter', '--browser', join(root, 'missing-browser'));
  assert.equal(blocked.exit, 2); assert.equal(blocked.error.code, 'RUN_BUDGET');
  const record = run(root, 'prototype', 'check-record', 'prototypes/game', '--boots', 'pass', '--shot', 'pass', '--outlines', 'pass');
  assert.equal(record.exit, 3); assert.equal(record.status, 'not_assessed'); assert.equal(record.error.code, 'EVIDENCE_MISSING'); await absent(root, 'prototypes/game/evidence/check-run.yaml');
});

test('growth CLI freezes replay parameters, returns unavailable results and refuses unsupported acceptance', async t => {
  const root = await fixture(t), args = ['prototype', 'grow-replay', 'game', '--stage', 'reference', '--output', 'evidence/reference', '--seed', '7', '--log', 'Enter ArrowRight', '--stop-steps', '180'];
  const preview = run(root, ...args, '--dry-run'); assert.equal(preview.exit, 0); assert.deepEqual(preview.data.runs, ['reference', 'reference-repeat']);
  assert.equal(preview.data.parameters.seed, 7); assert.equal(preview.data.parameters.log, 'Enter ArrowRight'); assert.equal(preview.data.parameters.stopSteps, 180); assert.equal(preview.data.parameters.traceFromStep, 60);
  assert.equal(preview.data.comparison.match, null); await absent(root, 'evidence/reference/growth.json');
  const unavailable = run(root, ...args, '--browser', join(root, 'missing-browser'));
  assert.equal(unavailable.exit, 3); assert.equal(unavailable.data.exitCode, 3); assert.equal(unavailable.status, 'not_assessed');
  const recorded = JSON.parse(await readFile(join(root, 'evidence/reference/growth.json'), 'utf8')); assert.equal(recorded.exitCode, 3); assert.equal(recorded.comparison.match, null);
  const accept = run(root, 'prototype', 'grow-accept', 'game', 'evidence/reference', '--output', 'evidence/accepted'); assert.equal(accept.exit, 3); assert.equal(accept.status, 'not_assessed'); await absent(root, 'evidence/accepted/accepted.json');
});

test('capture CLI wires stop/quiet/trace and bot validation without exposing fixture arguments', async t => {
  const root = await fixture(t), args = ['capture', 'prototypes/game', '--browser', process.execPath, '--output', 'evidence/capture', '--dry-run'];
  const preview = run(root, ...args, '--seed', '7', '--log', 'Enter', '--stop-steps', '180', '--trace-from-step', '60', '--quiet-from-step', '60', '--press', 'Space', '--cap-seconds', '30', '--audio-seconds', '130', '--size', '800x450', '--profile', 'profiles/replay', '--cold', '--previous', 'previous.png');
  assert.equal(preview.exit, 0); assert.equal(preview.data.seed, 7); assert.equal(preview.data.temporaryGameCopy, true);
  assert.equal(preview.data.press, 'Space'); assert.equal(preview.data.capSeconds, 30); assert.equal(preview.data.audioSeconds, 120);
  assert.equal(preview.data.size, '800x450'); assert.equal(preview.data.profile, 'profiles/replay'); assert.equal(preview.data.cold, true); assert.equal(preview.data.previous, 'previous.png');
  for (const invalid of [['--stop-steps', '0'], ['--trace-from-step', '-1'], ['--quiet-from-step', '-1'], ['--bot', 'end', '--log', 'Enter'], ['--bot-source', 'tools/bot.js'], ['--browser-args', 'fixture']]) {
    const rejected = run(root, ...args, ...invalid); assert.equal(rejected.exit, 2); assert.equal(rejected.error.code, 'INVALID_ARGUMENT');
  }
  assert.equal(run(root, ...args, '--bot', 'end', '--bot-source', 'prototypes/game/bot.js').exit, 0); await absent(root, 'evidence/capture/report.json');
});

test('vendor CLI preserves repeated addons, served limitations and pre-network plan guards', async t => {
  const root = await fixture(t), args = ['prototype', 'vendor', 'prototypes/game', '--mode', 'served', '--addon', 'controls/OrbitControls', '--addon', 'loaders/GLTFLoader'];
  const preview = run(root, ...args, '--dry-run'); assert.equal(preview.exit, 0); assert.deepEqual(preview.data.addons, ['controls/OrbitControls', 'loaders/GLTFLoader']);
  assert.equal(preview.data.mode, 'served'); assert.equal(preview.data.network.scripts, false); assert.deepEqual(preview.data.rows.filter(r => r[0] === 'addon').map(r => r[2]), ['missing', 'missing']);
  assert.match(preview.warnings.join(' '), /add-ons are missing/); assert.match(preview.data.planHash, /^[a-f0-9]{64}$/);
  const denied = run(root, ...args, '--expect-plan', preview.data.planHash); assert.equal(denied.exit, 3); assert.equal(denied.error.code, 'NETWORK_REQUIRED');
  const stale = run(root, ...args, '--allow-network', '--expect-plan', '0'.repeat(64)); assert.equal(stale.exit, 4); assert.equal(stale.error.code, 'FILE_CONFLICT');
  await absent(root, 'prototypes/game/vendor/three.module.js'); await absent(root, 'prototypes/game/assets/provenance.yaml');
});

test('growth copy CLI distinguishes a no-process evaluation preview from lossless execution and refuses partial conversion', async t => {
  const root = await fixture(t);
  await writeFile(join(root, 'prototypes/game/index.html'), '<script src="config.js"></script><script>window.game={speed:window.CONFIG.speed}</script>');
  const config = 'const base=2; window.CONFIG={speed:base*3};';
  await writeFile(join(root, 'prototypes/game/config.js'), config);
  const args = ['prototype', 'grow', 'game', '--stage', 'copy'];
  const refused = run(root, ...args);
  assert.equal(refused.exit, 3); assert.equal(refused.status, 'not_assessed'); assert.equal(refused.data.outcome, 'not_assessed');
  await absent(root, 'package.json'); await absent(root, 'data/config.json');
  const preview = run(root, ...args, '--evaluate-config', '--dry-run');
  assert.equal(preview.exit, 0); assert.equal(preview.data.outcome, 'planned-evaluation'); assert.equal(preview.data.config.evaluationPlanned, true);
  await absent(root, 'package.json');
  const copied = run(root, ...args, '--evaluate-config');
  assert.equal(copied.exit, 0); assert.equal(copied.data.outcome, 'copied'); assert.equal(copied.data.config.method, 'evaluated');
  assert.deepEqual(JSON.parse(await readFile(join(root, 'data/config.json'), 'utf8')), { speed: 6 });
  assert.equal(await readFile(join(root, 'prototypes/game/config.js'), 'utf8'), config);
  const lossy = await fixture(t);
  await writeFile(join(lossy, 'prototypes/game/config.js'), 'window.CONFIG={run(){return 1}};');
  const invalid = run(lossy, ...args, '--evaluate-config');
  assert.equal(invalid.exit, 3); assert.ok(invalid.data.config_lost.some(row => row.reason === 'a function'));
  await absent(lossy, 'package.json'); await absent(lossy, 'data/config.json');
});
