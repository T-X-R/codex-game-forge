import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, readdir, chmod, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { runConfiguredTest } from '../dist/run-tests.js';
import { identifyWebRunners } from '../dist/test-suite.js';
import { observeTestResult } from '../dist/test-results.js';
const quote = value => process.platform === 'win32' ? `"${value}"` : `'${value.replaceAll("'", "'\\''")}'`;
const node = quote(process.execPath);
async function fixture(t, engine, command, files = {}) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio suite 测试 ')));
  t.after(() => rm(root, { recursive: true, force: true }));
  await writeFile(join(root, 'project.yaml'), `engine:\n  name: ${engine}\n${command === undefined ? '' : `commands:\n  test: ${JSON.stringify(command)}\n`}`);
  for (const [path, value] of Object.entries(files)) { await mkdir(join(root, path, '..'), { recursive: true }); await writeFile(join(root, path), value); }
  return root;
}
const suite = (root, output = 'evidence', options = {}) => runConfiguredTest(root, 'test', output, { suite: true, ...options });
const observation = (engine, code, stdout, options) => observeTestResult(engine, { exitCode: code, stdout, stderr: '' }, options);
const goodXml = '<test-run testcasecount="2" passed="2" failed="0" skipped="0"><test-case name="a" result="Passed"/><test-case name="b" result="Passed"/></test-run>';

test('CLI suite mode records actual runner counts and rejects suite-only flags on generic runs', async t => {
  const root = await fixture(t, 'Web', `${node} vitest.mjs`, { 'vitest.mjs': 'console.log("Tests 2 passed (2)");\n' });
  const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
  const run = (...args) => {
    const r = spawnSync(process.execPath, [cli, 'test', ...args, '--project', root, '--json'], { encoding: 'utf8' });
    assert.equal(r.signal, null); return { exit: r.status, ...JSON.parse(r.stdout) };
  };
  const preview = run('--suite', '--dry-run', '--output', 'suite-preview');
  assert.equal(preview.exit, 0); assert.equal(preview.data.suite, true);
  await assert.rejects(readFile(join(root, 'suite-preview/plan.json')), { code: 'ENOENT' });
  const executed = run('--suite', '--output', 'suite-run');
  assert.equal(executed.exit, 0); assert.equal(executed.data.counts.passed, 2);
  assert.equal(executed.data.suites[0].ran, true);
  assert.equal(run('--filter', '@smoke').exit, 2);
  assert.equal(run('--suite', '--kind', 'smoke').exit, 2);
});

test('source engine exit contracts retain counts, zero, orphan and failure distinctions', () => {
  for (const [code, expected] of [[0,0],[101,0],[100,5],[105,5],[103,3],[104,3],[1,5],[124,124],[127,3]]) {
    const result = observation('Godot', code, '', { importExitCode: 0 });
    assert.equal(result.exitCode, expected, `Godot ${code}`); assert.equal(result.counts.total, null);
  }
  assert.equal(observation('Godot',101,'No test cases found').exitCode,3);
  assert.equal(observation('Godot',0,'SCRIPT ERROR: Parse Error: bad').exitCode,5);
  assert.equal(observation('Godot',0,'No test cases found').exitCode,3);
  assert.equal(observation('Unreal',0,'Result={Success}\nResult={Success}').counts.passed,2);
  assert.equal(observation('Unreal',0,'Result={Success}\nResult={Fail}').exitCode,5);
  assert.equal(observation('Unreal',255,'No automation tests matched').exitCode,3);
  assert.equal(observation('Unreal',0,'').exitCode,3);
});

test('Unity validates full current XML and never promotes discovery/all-skipped/failure to pass', () => {
  assert.equal(observation('Unity',0,'',{unityXml:goodXml}).exitCode,0);
  for(const xml of [goodXml.slice(0,-5), '<test-run testcasecount="2"/>','<test-run testcasecount="2" passed="0" failed="0" skipped="2"/>','<!-- <test-run testcasecount="2" passed="2"/> -->', '<test-run testcasecount="1" passed="2" failed="0"/>', '<test-run testcasecount="2" passed="2" failed="invalid"/>']) {
    assert.equal(observation('Unity',0,'',{unityXml:xml}).exitCode,3,xml);
  }
  assert.equal(observation('Unity',0,'',{unityXml:null}).exitCode,5);
  assert.equal(observation('Unity',0,'',{unityXml:'<test-run testcasecount="1" passed="0" failed="1"><test-case fullname="Broken" result="Failed"/></test-run>'}).exitCode,5);
  assert.equal(observation('Unity',2,'',{unityXml:goodXml}).exitCode,5);
});

test('recognized Web summaries, zero tests, browser launch and failed names remain distinct', () => {
  for(const [runner, text] of [['vitest','\u001b[32m Tests  2 passed | 1 skipped (3)\u001b[0m\r'],['jest','Test Suites: 1 passed, 1 total\nTests: 2 passed, 1 skipped, 3 total'],['playwright','Running 3 tests using 1 worker\n  2 passed (1s)\n  1 skipped']]) {
    const result=observation('Web',0,text,{runners:[runner]}); assert.equal(result.exitCode,0,runner); assert.deepEqual(result.counts,{total:3,passed:2,failed:0,skipped:1});
  }
  assert.equal(observation('Web',0,'Tests 2 skipped (2)',{runners:['vitest']}).exitCode,3);
  assert.equal(observation('Web',0,'No test files found',{runners:['vitest']}).zeroTests,'yes');
  assert.equal(observation('Web',0,'',{runners:['vitest']}).exitCode,3);
  assert.equal(observation('Web',0,'').exitCode,3);
  assert.equal(observation('Web',1,'browserType.launch: Executable does not exist',{runners:['playwright'],e2e:true}).rule,'web:no-browser');
  const failures=Array.from({length:12},(_,i)=>` FAIL tests/${i}.test.ts`).join('\n');
  const result=observation('Web',1,failures+'\nTests 12 failed (12)',{runners:['vitest']});
  assert.equal(result.failed.length,10); assert.equal(result.failedMore,2); assert.equal(result.exitCode,5);
  assert.equal(observation('Web',0,'Test Suites: 1 failed, 1 total\nTests: 1 passed, 1 total',{runners:['jest']}).exitCode,5);
});

test('runner discovery expands package scripts three levels and ignores quoted echo examples', () => {
  assert.deepEqual(identifyWebRunners('npm test',{test:'npm run second',second:'pnpm run third',third:'vitest run && playwright test'}).runners,['vitest','playwright']);
  assert.deepEqual(identifyWebRunners('npm test',{test:'npm run b',b:'npm run c',c:'npm run d',d:'jest'}).runners,[]);
  assert.deepEqual(identifyWebRunners('echo "vitest run && playwright test"',{}).runners,[]);
  assert.deepEqual(identifyWebRunners('npx jest',{}).runners,['jest']);
  assert.deepEqual(identifyWebRunners('bun x playwright test',{}).runners,['playwright']);
});

test('suite dry-run writes nothing and explicit missing preparations retain durable unavailable evidence', async t => {
  for(const engine of ['Godot','Unity','Unreal','Web']) {
    const root=await fixture(t,engine); const before=await readdir(root);
    const dry=await suite(root,'evidence',{dryRun:true}); assert.equal(dry.exitCode,3,engine); assert.deepEqual(await readdir(root),before);
    const result=await suite(root); assert.equal(result.exitCode,3,engine); assert.equal(result.processExitCode,null);
    if (engine === 'Godot' || engine === 'Unreal') { assert.equal(result.preparation[0].ran,false); assert.ok(result.preparation[0].reason); }
    assert.equal(JSON.parse(await readFile(join(root,'evidence/report.json'),'utf8')).status,'not_assessed');
  }
});

test('Web default runs independent e2e after unit failure and filters select only the requested half', async t => {
  const root=await fixture(t,'Web',undefined,{
    'package.json':JSON.stringify({scripts:{test:'npm run test:unit && npm run test:e2e','test:unit':`${node} vitest.cjs`,'test:e2e':`${node} playwright.cjs`}}),
    'vitest.cjs':'require("node:fs").appendFileSync("calls", "unit\\n"); console.log("Tests 1 failed (1)"); process.exitCode=1;',
    'playwright.cjs':'require("node:fs").appendFileSync("calls", "e2e "+JSON.stringify(process.argv.slice(2))+"\\n"); console.log("Running 2 tests using 1 worker\\n  2 passed (1s)");'
  });
  const result=await suite(root); assert.equal(result.exitCode,5,JSON.stringify(result)); assert.deepEqual(result.suites.map(x=>x.ran),[true,true]); assert.deepEqual(result.counts,{total:3,passed:2,failed:1,skipped:0});
  assert.match(await readFile(join(root,'calls'),'utf8'),/^unit\ne2e/m);
  const tag=await suite(root,'tag',{filter:'@smoke'}); assert.equal(tag.exitCode,0); assert.equal(tag.suites[0].ran,false); assert.match(await readFile(join(root,'calls'),'utf8'),/\["--grep","@smoke"\]/);
  const path=await suite(root,'path',{filter:'tests/integration/player.test.ts'}); assert.equal(path.exitCode,0); assert.deepEqual(path.suites[1].args.slice(-2),['--','tests/integration/player.test.ts']);
  await assert.rejects(suite(root,'bad',{filter:'src/private'}),{code:'INVALID_ARGUMENT'});
});

test('Web single command honors override, placeholders and unknown runner boundaries', async t => {
  const root=await fixture(t,'Web',undefined,{'package.json':JSON.stringify({scripts:{test:'echo "Error: no test specified" && exit 1'}}),'check.cjs':'console.log("done")'});
  assert.equal((await suite(root)).rule,'web:no-test-script');
  const explicit=await suite(root,'override',{command:`${node} check.cjs`}); assert.equal(explicit.exitCode,3); assert.equal(explicit.suites.length,1); assert.equal(explicit.processExitCode,0);
  const generic=await runConfiguredTest(root,'test','generic',{command:`${node} check.cjs`}); assert.equal(generic.exitCode,0);
});

test('Godot import failure prevents test execution; successful import permits orphan contract', { skip: process.platform === 'win32' ? 'POSIX executable fixture; no Windows engine claim' : false }, async t => {
  const root=await fixture(t,'Godot',undefined,{'project.godot':'config_version=5','addons/gdUnit4/bin/GdUnitCmdTool.gd':'# fixture',
    godot:`#!${process.execPath}\nconst fs=require('node:fs');if(process.argv.includes('--import')){console.log('import');process.exitCode=fs.existsSync('bad-import')?1:0;}else{fs.writeFileSync('ran','yes');process.exitCode=101;}`});
  await chmod(join(root,'godot'),0o755); await writeFile(join(root,'bad-import'),'yes');
  const bad=await suite(root,'bad',{executable:join(root,'godot')}); assert.equal(bad.exitCode,5); assert.equal(bad.suites[0].ran,false); await assert.rejects(readFile(join(root,'ran')),{code:'ENOENT'});
  await rm(join(root,'bad-import')); const result=await suite(root,'good',{executable:join(root,'godot')}); assert.equal(result.exitCode,0); assert.equal(result.processExitCode,101); assert.equal(result.counts.total,null); assert.match(result.warnings.join(' '),/orphan/);
});

test('Unity repeat suites back up exactly the previous declared XML and cannot reuse it on a missing fresh result', async t => {
  const root=await fixture(t,'Unity',`${node} unity.cjs -testResults results.xml`,{
    'Packages/manifest.json':JSON.stringify({dependencies:{'com.unity.test-framework':'1.4.0'}}),
    'unity.cjs':`const fs=require('node:fs'); if(fs.existsSync('results.xml')) throw Error('stale input survived'); if(!fs.existsSync('omit')) fs.writeFileSync('results.xml',${JSON.stringify(goodXml)});`,
    'results.xml':'old bytes\r\n'
  });
  const first=await suite(root); assert.equal(first.exitCode,0); assert.equal(await readFile(join(root,'evidence/previous-results.xml'),'utf8'),'old bytes\r\n'); assert.equal(first.oldResults.path,'results.xml');
  const second=await suite(root,'second'); assert.equal(second.exitCode,0); assert.equal(await readFile(join(root,'second/previous-results.xml'),'utf8'),goodXml);
  await writeFile(join(root,'omit'),'yes'); const missing=await suite(root,'missing'); assert.equal(missing.exitCode,5); assert.equal(missing.rule,'unity:no-results'); assert.equal(missing.counts.total,null);
  assert.equal(await readFile(join(root,'missing/previous-results.xml'),'utf8'),goodXml);
  await rm(join(root,'omit'));
  const extensionless=await suite(root,'no-extension',{command:`${node} unity.cjs -testResults results`});
  assert.equal(extensionless.suites[0].ran,true); assert.equal(extensionless.rule,'unity:no-results');
});

test('Unity refuses dynamic, external and symlink results before running or removing data', async t => {
  const root=await fixture(t,'Unity',undefined,{'Packages/manifest.json':JSON.stringify({dependencies:{'com.unity.test-framework':'1'}}),'unity.cjs':'require("node:fs").writeFileSync("ran","yes")','preserve.xml':'old'});
  await symlink(join(root,'preserve.xml'),join(root,'link.xml'));
  for(const [i,target] of ['"$RESULT_PATH"','../outside.xml','link.xml'].entries()) {
    const result=await suite(root,`case-${i}`,{command:`${node} unity.cjs -testResults ${target}`}); assert.equal(result.exitCode,3); assert.equal(result.suites[0].ran,false);
  }
  const echo=await suite(root,'echo',{command:'echo -testResults preserve.xml'}); assert.equal(echo.exitCode,3);
  assert.equal(await readFile(join(root,'preserve.xml'),'utf8'),'old'); await assert.rejects(readFile(join(root,'ran')),{code:'ENOENT'});
});

test('Unreal preparation failure stops automation, explicit no-build and Mac custom command are recorded', { skip: process.platform === 'win32' ? 'POSIX executable fixture; no Windows engine claim' : false }, async t => {
  const root=await fixture(t,'Unreal',`${node} automation.cjs`,{'Game.uproject':'{}','automation.cjs':'require("node:fs").writeFileSync("ran","yes"); console.log("Result={Success}");',
    'ue/Engine/Build/BatchFiles/Linux/Build.sh':`#!${process.execPath}\nprocess.exitCode=1;`});
  await chmod(join(root,'ue/Engine/Build/BatchFiles/Linux/Build.sh'),0o755);
  const fail=await suite(root,'failed',{executable:join(root,'ue'),os:'linux'}); assert.equal(fail.exitCode,5); assert.equal(fail.suites[0].ran,false);
  const missingBuild=await suite(root,'missing'); assert.equal(missingBuild.exitCode,3); assert.equal(missingBuild.suites[0].ran,true);
  const skip=await suite(root,'skip',{noBuild:true,os:'macos'}); assert.equal(skip.exitCode,0); assert.equal(skip.preparation[0].ran,false); assert.match(skip.preparation[0].reason,/Explicit/);
});

test('suite timeout preserves logs and exits non-clean', async t => {
  const root=await fixture(t,'Web',`${node} vitest.cjs`,{'vitest.cjs':'console.log("started");setInterval(()=>{},1000)'});
  const result=await suite(root,'timeout',{timeoutMs:300}); assert.equal(result.exitCode,124); assert.equal(result.suites[0].timedOut,true); assert.match(await readFile(join(root,'timeout/test.stdout.log'),'utf8'),/started/);
});

test('Web timeout still runs the independent browser half, with each raw result preserved', async t => {
  const root=await fixture(t,'Web',undefined,{
    'package.json':JSON.stringify({scripts:{test:'npm test','test:unit':`${node} vitest.cjs`,'test:e2e':`${node} playwright.cjs`}}),
    'vitest.cjs':'console.log("unit started");setInterval(()=>{},1000)',
    'playwright.cjs':'console.log("  1 passed (1ms)")'
  });
  const result=await suite(root,'evidence',{timeoutMs:500}); assert.equal(result.exitCode,124); assert.deepEqual(result.suites.map(s=>s.processExitCode),[124,0]);
  assert.equal(result.suites[1].observation.counts.passed,1); assert.equal(result.counts.total,null);
});

test('Unity default uses a fresh per-run result, correct platform and no quit argument', async t => {
  const root=await fixture(t,'Unity',undefined,{'Packages/manifest.json':JSON.stringify({dependencies:{'com.unity.test-framework':'1'}})});
  const plan=await suite(root,'evidence',{executable:process.execPath,platform:'playmode',dryRun:true});
  assert.equal(plan.status,'planned'); assert.equal(plan.resultsPath,'evidence/unity-playmode.xml');
  assert.equal(plan.suites[0].args.includes('-quit'),false); assert.ok(plan.suites[0].args.includes('PlayMode'));
  assert.equal(plan.suites[0].args.at(-1),join(root,'evidence/unity-playmode.xml'));
  assert.deepEqual((await readdir(root)).sort(),['Packages','project.yaml']);
});
