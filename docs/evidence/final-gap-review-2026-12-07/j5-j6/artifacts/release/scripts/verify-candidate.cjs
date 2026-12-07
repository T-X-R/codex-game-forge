const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const candidate = JSON.parse(fs.readFileSync(path.join(root, 'production/releases/candidate-1.0.1-rc1.json'), 'utf8'));
assert.match(candidate.version, /^[0-9]+\.[0-9]+\.[0-9]+-rc[0-9]+$/);
const evidenceRoot = path.join(root, 'production/evidence', `release-devops-${candidate.version}`);
fs.mkdirSync(evidenceRoot, { recursive: true });
const evidence = fs.mkdtempSync(path.join(evidenceRoot, `run-${new Date().toISOString().replace(/[:.]/g, '-')}-`));
const relative = (file) => path.relative(root, file).split(path.sep).join('/');
const sha256 = (bytes) => crypto.createHash('sha256').update(bytes).digest('hex');
const write = (name, data) => fs.writeFileSync(path.join(evidence, name), `${JSON.stringify(data, null, 2)}\n`);
const report = {
  candidateId: candidate.candidateId,
  sourceDigest: candidate.sourceDigest,
  version: candidate.version,
  target: candidate.target,
  kind: 'local working-copy verification; not release readiness or remote CI',
  startedAt: new Date().toISOString(),
  node: { executable: process.execPath, version: process.version },
  platform: { os: process.platform, arch: process.arch },
  evidenceDirectory: relative(evidence),
  commands: [],
  status: 'FAIL',
};

function tree(directory) {
  return fs.readdirSync(path.join(root, directory), { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const full = path.join(entry.parentPath, entry.name);
      return { path: path.relative(path.join(root, directory), full).split(path.sep).join('/'),
        bytes: fs.statSync(full).size, sha256: sha256(fs.readFileSync(full)) };
    }).sort((a, b) => a.path.localeCompare(b.path, 'en'));
}

function verifyInputs() {
  for (const file of candidate.files) {
    const bytes = fs.readFileSync(path.join(root, file.path));
    assert.equal(bytes.length, file.bytes, `Candidate size drift: ${file.path}`);
    assert.equal(sha256(bytes), file.sha256, `Candidate hash drift: ${file.path}`);
  }
  const digest = sha256(candidate.files.map((file) => `${file.path}\0${file.sha256}\n`).join(''));
  assert.equal(`sha256:${digest}`, candidate.candidateId, 'Candidate identity does not match its manifest');
  const expectedSource = candidate.files.filter((file) => file.path.startsWith('src/'))
    .map((file) => ({ path: file.path.slice(4), bytes: file.bytes, sha256: file.sha256 }))
    .sort((a, b) => a.path.localeCompare(b.path, 'en'));
  assert.deepEqual(tree('src'), expectedSource, 'Source tree differs from frozen candidate');
}

function run(name, args) {
  const result = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
  fs.writeFileSync(path.join(evidence, `${name}.stdout.log`), result.stdout || '');
  fs.writeFileSync(path.join(evidence, `${name}.stderr.log`), result.stderr || '');
  report.commands.push({ name, executable: process.execPath, args, exitCode: result.status,
    signal: result.signal, error: result.error ? result.error.message : null });
  assert.equal(result.status, 0, `${name} failed; preserved logs in ${relative(evidence)}`);
  return result.stdout;
}

try {
  assert.equal(process.versions.node.split('.')[0], '24', 'This check requires Node24');
  verifyInputs();
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(root, 'package-lock.json'), 'utf8'));
  for (const version of [pkg.version, lock.version, lock.packages[''].version]) {
    assert.equal(version, candidate.version, 'Package version differs from candidate');
  }
  assert.equal(pkg.scripts.build, 'node scripts/build.cjs', 'Build command changed');
  assert.equal(pkg.scripts.test, 'node --test tests/scoring.test.mjs tests/unit/*.test.cjs', 'Test command changed');
  report.configuredCommands = { build: pkg.scripts.build, test: pkg.scripts.test };
  report.tooling = ['scripts/verify-candidate.cjs', '.github/workflows/candidate.yml']
    .map((file) => ({ path: file, sha256: sha256(fs.readFileSync(path.join(root, file))) }));
  const source = tree('src');
  write('source-manifest.json', source);
  const builds = [];
  for (const number of [1, 2]) {
    run(`build-${number}`, ['scripts/build.cjs']);
    const manifest = tree('dist');
    write(`build-${number}-manifest.json`, manifest);
    fs.cpSync(path.join(root, 'dist'), path.join(evidence, `build-${number}`), { recursive: true });
    builds.push(manifest);
    assert.deepEqual(manifest, source, `Build ${number} does not contain the complete candidate source`);
  }
  assert.deepEqual(builds[0], builds[1], 'Two builds have different asset hashes');
  report.build = { result: 'PASS', runs: 2, files: builds[1].length,
    bytes: builds[1].reduce((sum, file) => sum + file.bytes, 0),
    deterministicAssetHashes: true, completeSourceInclusion: true };
  const unitFiles = fs.readdirSync(path.join(root, 'tests/unit'))
    .filter((file) => file.endsWith('.test.cjs')).sort().map((file) => `tests/unit/${file}`);
  assert.ok(unitFiles.length, 'Configured unit-test glob matched no files');
  const output = run('tests', ['--test', '--test-reporter=tap', 'tests/scoring.test.mjs', ...unitFiles]);
  const counts = Object.fromEntries(['tests', 'pass', 'fail', 'cancelled', 'skipped', 'todo'].map((name) => {
    const match = output.match(new RegExp(`^# ${name} (\\d+)$`, 'm'));
    assert.ok(match, `Missing actual test count: ${name}`);
    return [name, Number(match[1])];
  }));
  report.tests = counts;
  assert.ok(counts.tests > 0, 'Zero executed tests cannot pass');
  assert.equal(counts.pass, counts.tests, 'Not every discovered test passed');
  for (const name of ['fail', 'cancelled', 'skipped', 'todo']) assert.equal(counts[name], 0, `${name} tests remain`);
  verifyInputs();
  report.inputHashesUnchanged = true;
  report.status = 'PASS';
} catch (error) {
  report.error = error.message;
  process.exitCode = 1;
} finally {
  report.finishedAt = new Date().toISOString();
  report.unassessed = ['browser/human/physical-input critical paths', 'target-hardware performance/soak',
    'remote CI and other operating systems', 'release readiness and deployment'];
  write('report.json', report);
  console.log(`${report.status}: ${relative(path.join(evidence, 'report.json'))}`);
  if (report.error) console.error(report.error);
}
