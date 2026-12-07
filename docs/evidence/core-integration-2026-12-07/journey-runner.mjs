import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, cp, readdir, realpath, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const previous = process.argv[2] ?? '/private/var/folders/9c/15n4n4352453j0stxgkrlkkr0000gn/T/game-studio-growth-live-pcE1V3';
const directory = await realpath(await mkdtemp(join(tmpdir(), 'game-studio-journey-4541249-')));
const project = join(directory, 'Imported game');
const incoming = join(directory, 'original-game');
const archive = join(previous, 't-x-r-game-studio-0.1.0-alpha.0.tgz');
const installed = join(previous, 'installed-cli/node_modules/@t-x-r/game-studio');
const cli = join(installed, 'dist/cli.js');
const launcher = join(project, '.game-studio/run.cjs');
const invocations = [], stages = [];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
async function inventory(folder) {
  const entries = {};
  async function walk(prefix = '') {
    for (const entry of await readdir(join(folder, prefix), { withFileTypes: true })) {
      const relative = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) await walk(relative);
      else { assert.ok(entry.isFile()); entries[relative] = hash(await readFile(join(folder, relative))); }
    }
  }
  await walk(); return entries;
}
async function execute(executable, args, expected = 0, cwd = directory) {
  const result = spawnSync(executable, args, { cwd, encoding: 'utf8', timeout: 240000, maxBuffer: 16 * 1024 * 1024 });
  const record = { executable, args, cwd, expected, status: result.status, signal: result.signal, stdout: result.stdout, stderr: result.stderr, error: result.error?.message ?? null };
  invocations.push(record);
  await writeFile(join(directory, 'commands.json'), JSON.stringify(invocations, null, 2));
  await writeFile(join(directory, `command-${String(invocations.length).padStart(2, '0')}.txt`), JSON.stringify(record, null, 2));
  assert.equal(result.error, undefined, JSON.stringify(record));
  assert.equal(result.status, expected, JSON.stringify(record));
  return record;
}
async function command(entry, args, expected = 0) { return JSON.parse((await execute(process.execPath, [entry, ...args, '--json'], expected)).stdout); }
async function game(args, expected = 0) { return command(launcher, [...args, '--project', project], expected); }
async function absent(path) { await assert.rejects(access(path), { code: 'ENOENT' }); }
const summary = { baseRevision: '4541249', directory, project, node: process.version, archive, archiveSha256: hash(await readFile(archive)), stages, status: 'running' };
await cp(process.argv[1], join(directory, 'reproduce.mjs'));
console.log(JSON.stringify({ evidence: directory }));
try {
  await cp(join(previous, 'Web game 验证/prototypes/demo'), incoming, { recursive: true });
  const original = await inventory(incoming);
  await command(cli, ['init', project, '--engine', 'web']);
  await command(cli, ['restore', '--project', project, '--archive', archive, '--offline']);
  const imported = await game(['prototype', 'import', incoming, 'imported']);
  const gameFolder = join(project, 'prototypes/imported');
  assert.deepEqual(await inventory(gameFolder), original);
  assert.deepEqual(await inventory(incoming), original);
  stages.push({ stage: 'import', files: Object.keys(original).length, sourceHashes: original, result: imported, baselineCommitCreated: false });

  const page = join(gameFolder, 'index.html'), rules = join(gameFolder, 'rules.js');
  const originalPage = await readFile(page, 'utf8');
  assert.ok(originalPage.includes("if (pressed('Space')) state.score += 2;"));
  const changedPage = originalPage.replace('<script src="config.js"></script>', '<script src="config.js"></script>\n<script src="rules.js"></script>')
    .replace("if (pressed('Space')) state.score += 2;", "state.score = awardScore(state.score, pressed('Space'));");
  await writeFile(page, changedPage);
  const redRule = 'function awardScore(score, pressed) { return pressed ? score + 1 : score; }\n';
  const greenRule = redRule.replace('score + 1', 'score + 2');
  await writeFile(rules, redRule);
  await mkdir(join(project, 'tests'));
  const tests = `import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const context = vm.createContext({});
vm.runInContext(await readFile(new URL('../prototypes/imported/rules.js', import.meta.url), 'utf8'), context);
test('a new Space press awards exactly two points', () => assert.equal(context.awardScore(7, true), 9));
test('a frame without a new press preserves score', () => assert.equal(context.awardScore(7, false), 7));
test('two presses separated by idle frames award four points', () => {
  let score = 0; for (const pressed of [false, true, false, false, true, false]) score = context.awardScore(score, pressed);
  assert.equal(score, 4);
});
`;
  await writeFile(join(project, 'tests/scoring.test.mjs'), tests);
  const runTests = output => game(['test', '--command', 'node --test --test-reporter=tap tests/scoring.test.mjs', '--output', output], output.endsWith('/red') ? 5 : 0);
  const red = await runTests('production/evidence/red');
  assert.equal(red.data.processExitCode, 1);
  const redLog = await readFile(join(project, 'production/evidence/red/stdout.log'), 'utf8');
  assert.match(redLog, /# fail 2/); assert.match(redLog, /# pass 1/);
  await writeFile(rules, greenRule);
  const green = await runTests('production/evidence/green');
  assert.equal(green.data.processExitCode, 0);
  assert.match(await readFile(join(project, 'production/evidence/green/stdout.log'), 'utf8'), /# pass 3/);
  assert.equal(await readFile(join(project, 'tests/scoring.test.mjs'), 'utf8'), tests);
  stages.push({ stage: 'targeted-red-green', red: { cliExit: 5, processExit: 1, passed: 1, failed: 2, ruleSha256: hash(Buffer.from(redRule)) }, green: { cliExit: 0, processExit: 0, passed: 3, failed: 0, ruleSha256: hash(Buffer.from(greenRule)) }, unchangedTestSha256: hash(Buffer.from(tests)), wiredIntoActualGame: true });

  const brokenRule = greenRule.replace('score + 2', 'score + 99');
  const neverCreated = 'production/evidence/unfinished-install.txt';
  const plan = { project, version: '0.1.0-alpha.0', changes: [
    { path: 'prototypes/imported/rules.js', before: greenRule, after: brokenRule },
    { path: neverCreated, before: null, after: 'second transaction write\n' }
  ] };
  const planPath = join(directory, 'fault-plan.json'); await writeFile(planPath, JSON.stringify(plan));
  const worker = join(directory, 'interrupt-transaction.mjs');
  await writeFile(worker, `import fs from 'node:fs/promises';
import { syncBuiltinESMExports } from 'node:module';
const [moduleUrl, planPath, stopTarget] = process.argv.slice(2);
const originalRename = fs.rename;
fs.rename = async (from, to) => { await originalRename(from, to); if (to === stopTarget) { process.stdout.write('INTERRUPTED_AFTER_FIRST_DURABLE_WRITE\\n'); process.exit(73); } };
syncBuiltinESMExports();
const { applyInstall } = await import(moduleUrl);
await applyInstall(JSON.parse(await fs.readFile(planPath, 'utf8')));
throw new Error('Fault injection did not interrupt the transaction');
`);
  await execute(process.execPath, [worker, pathToFileURL(join(installed, 'dist/install.js')).href, planPath, rules], 73);
  assert.equal(await readFile(rules, 'utf8'), brokenRule);
  const journalPath = join(project, '.game-studio/transaction.json'), lockPath = join(project, '.game-studio/install.lock');
  const journal = await readFile(journalPath, 'utf8'), lock = await readFile(lockPath, 'utf8');
  assert.deepEqual(JSON.parse(journal), plan); await absent(join(project, neverCreated));
  const blocked = await game(['config', 'get'], 4); assert.equal(blocked.status, 'blocked');
  assert.equal(await readFile(journalPath, 'utf8'), journal); assert.equal(await readFile(lockPath, 'utf8'), lock);
  const preview = await command(cli, ['recover', '--project', project, '--dry-run']);
  assert.equal(await readFile(rules, 'utf8'), brokenRule); assert.equal(await readFile(journalPath, 'utf8'), journal);
  const recovered = await command(cli, ['recover', '--project', project]);
  assert.equal(await readFile(rules, 'utf8'), greenRule);
  await absent(journalPath); await absent(lockPath); await absent(join(project, '.game-studio/recovery.lock')); await absent(join(project, neverCreated));
  await runTests('production/evidence/recovered');
  stages.push({ stage: 'actual-interrupted-transaction-recovery', injectionExit: 73, injection: 'Private worker exits after first real atomic rename; production applyInstall writes its own journal/backup/lock.', writerPid: Number(lock), journalSha256: hash(Buffer.from(journal)), blocked: blocked.status, preview: preview.data, recovered: recovered.data, restoredRuleSha256: hash(await readFile(rules)), rerunRuleTests: '3 passed' });

  const capture = await game(['capture', 'prototypes/imported', '--output', 'production/evidence/final-browser', '--log', 'Enter Space wait:1 Space wait:1', '--seed', '7']);
  const last = capture.data.rows.filter(r => r[0] === 'state').at(-1);
  assert.equal(JSON.parse(last[3]).score, 4); assert.deepEqual(capture.data.uncaught, []);
  stages.push({ stage: 'affected-final-browser', browser: capture.data.rows.find(r => r[0] === 'ua')?.[1], score: 4, evidence: capture.data.artifacts, replayComplete: capture.data.replayComplete });

  await game(['package', 'prototypes/imported', '--output', 'builds/journey']);
  const dist = join(project, 'builds/journey');
  assert.equal(await readFile(join(dist, 'rules.js'), 'utf8'), greenRule);
  const zipPreview = await game(['package', 'zip', 'builds/journey', '--output', 'builds/journey.zip', '--dry-run']);
  await absent(join(project, 'builds/journey.zip'));
  const zip = await game(['package', 'zip', 'builds/journey', '--output', 'builds/journey.zip', '--expect-plan', zipPreview.data.planHash]);
  const python = `import hashlib,json,pathlib,sys,zipfile
root=pathlib.Path(sys.argv[1]);archive=pathlib.Path(sys.argv[2])
expected={str(p.relative_to(root)).replace('\\\\','/'):p.read_bytes() for p in root.rglob('*') if p.is_file()}
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 assert len(z.namelist())==len(expected)
 assert set(z.namelist())==set(expected)
 assert 'index.html' in z.namelist()
 for name,data in expected.items(): assert z.read(name)==data,name
 print(json.dumps({'reader':'Python zipfile','entries':len(expected),'crc':'all passed','allEntryBytesMatch':True,'archiveSha256':hashlib.sha256(archive.read_bytes()).hexdigest()}))
`;
  const independent = await execute('python3', ['-c', python, dist, join(project, 'builds/journey.zip')]);
  stages.push({ stage: 'game-package-zip', output: zip.data.output, nativeReadback: zip.data.readback, independentReadback: JSON.parse(independent.stdout) });
  assert.deepEqual(await inventory(incoming), original);
  assert.deepEqual(await inventory(join(previous, 'Web game 验证/prototypes/demo')), original);
  summary.status = 'passed'; summary.notAssessed = ['human game quality/play acceptance', 'non-Web engines', 'Windows execution', 'all game/import asset formats', 'native Codex autonomous Skill routing'];
  await writeFile(join(directory, 'summary.json'), JSON.stringify(summary, null, 2));
  console.log(JSON.stringify(summary));
} catch (error) {
  summary.status = 'failed'; summary.error = { message: error.message, stack: error.stack };
  await writeFile(join(directory, 'summary.json'), JSON.stringify(summary, null, 2));
  console.error(`Journey evidence retained at ${directory}`); throw error;
}
