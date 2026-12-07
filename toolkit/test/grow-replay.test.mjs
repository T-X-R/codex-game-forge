import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, readdir, chmod } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { normalizeGrowthRows, compareGrowthEvidence, replayGrowth, acceptGrowth } from '../dist/grow-replay.js';
import { applyInstall } from '../dist/install.js';
const childFixture={skip:process.platform==='win32'?'POSIX fake-browser executable fixture; no Windows browser claim':false};
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=';
async function fixture(t) {
  const root=await realpath(await mkdtemp(join(tmpdir(),'studio growth replay 空格 '))); t.after(()=>rm(root,{recursive:true,force:true}));
  const project=join(root,'project'); await mkdir(join(project,'prototypes/demo'),{recursive:true}); await mkdir(join(project,'dist-single'));
  const game=value=>`<!doctype html><title>fixture</title><script>/* GROW_VALUE=${value} */window.game={};</script>`;
  await writeFile(join(project,'prototypes/demo/index.html'),game('A')); await writeFile(join(project,'dist-single/index.html'),game('A'));
  const browser=join(root,'fake-browser');
  await writeFile(browser,`#!${process.execPath}
const fs=require('node:fs'),path=require('node:path'),{fileURLToPath}=require('node:url');
const url=new URL(process.argv.at(-1)), page=fileURLToPath(url), html=fs.readFileSync(page,'utf8'), query=url.searchParams;
let value=/GROW_VALUE=([A-Z]+)/.exec(html)?.[1]||'A';
const counter=${JSON.stringify(join(root,'counter'))};let n=fs.existsSync(counter)?Number(fs.readFileSync(counter,'utf8')):0;fs.writeFileSync(counter,String(++n));
if(value==='UNSTABLE')value=String(n);
if(query.get('bot')) {const bot=fs.readFileSync(path.join(path.dirname(page),'__studio_check_bot.js'),'utf8');if(!html.includes('__studio_check_bot.js'))throw Error('bot not injected');value+=':'+(/BOT_VALUE=([0-9]+)/.exec(bot)?.[1]||'none');}
const row=(...x)=>process.stderr.write('[1:CONSOLE:1] "RUN|'+x.join('|')+'", source: file:///fixture (1)\\n');
const stop=Number(query.get('stop')),trace=Number(query.get('trace'));if(!Number.isInteger(stop)||trace!==stop-120)throw Error('missing stop/trace');
row('scene',0,'play');row('state',stop,'score='+value);for(let step=trace+1;step<=stop;step++)row('frame',step,value+':'+step);
if(value==='ERROR')row('error',stop,'intentional fixture failure');if(value==='ROWERROR')row('uncaught',2,'uncaught count');
row('done',stop,'play','stop',(stop/60).toFixed(1),Date.now());row('screen',stop,'play',value,'drawn');
if(value!=='NOSCREEN')fs.writeFileSync(process.argv.find(a=>a.startsWith('--screenshot=')).slice(13),Buffer.concat([Buffer.from(${JSON.stringify(png)},'base64'),Buffer.from(value)]));
`); await chmod(browser,0o755);
  return {project,browser,game,async built(value){await writeFile(join(project,'dist-single/index.html'),game(value));}, async original(value){await writeFile(join(project,'prototypes/demo/index.html'),game(value));}};
}
const reference=(f,output='evidence/reference',extra={})=>replayGrowth(f.project,'demo','reference',{output,browser:f.browser,log:'Enter Space',seed:7,stopSteps:180,...extra});
const later=(f,stage,output,extra={})=>replayGrowth(f.project,'demo',stage,{output,reference:'evidence/reference',browser:f.browser,...extra});

test('normalization preserves ordered source rows and compares the very first difference, including empty runs',()=>{
  const rows=[['browser','path'],['scene','0','play'],['done','180','play','stop','3.0','35'],['uncaught','1','private stack path'],['screen','180','play','abc','drawn']];
  assert.deepEqual(normalizeGrowthRows(rows),[['scene','0','play'],['done','180','play','stop','3.0'],['uncaught','1'],['screen','180','play','abc','drawn']]);
  const before={rows,uncaught:[],screenshotHash:'same'},after={...before,rows:rows.map(row=>row[0]==='done'?[...row.slice(0,5),'999']:row)};
  assert.equal(compareGrowthEvidence(before,after).match,true);
  const diff=compareGrowthEvidence(before,{...after,rows:[['scene','0','over']]}); assert.deepEqual(diff.firstDifference,{index:0,was:['scene','0','play'],now:['scene','0','over']});
  assert.equal(compareGrowthEvidence({...before,rows:[]},{...before,rows:[['state','x']]}).rowsMatch,false);
  assert.equal(compareGrowthEvidence(before,{...before,screenshotHash:'different'}).screenshotMatch,false);
});

test('two reference runs and copy/typescript runs reuse the exact seed/input/stop and preserve source files',childFixture,async t=>{
  const f=await fixture(t),original=await readFile(join(f.project,'prototypes/demo/index.html'));
  const ref=await reference(f); assert.equal(ref.exitCode,0); assert.equal(ref.captures.length,2); assert.equal(ref.comparison.match,true); assert.deepEqual(ref.observedFrameCounts,[120,120]);
  for(const stage of ['copy','typescript']) {const result=await later(f,stage,`evidence/${stage}`);assert.equal(result.exitCode,0);assert.equal(result.comparison.match,true);assert.equal(result.parameters.seed,7);}
  assert.deepEqual(await readFile(join(f.project,'prototypes/demo/index.html')),original);
  await assert.rejects(later(f,'copy','evidence/changed-input',{log:'Space'}),{code:'INVALID_ARGUMENT'});
  await assert.rejects(reference(f),{code:'FILE_CONFLICT'});
});

test('reference instability remains NOT ASSESSED while the later game still records its own screen and errors',childFixture,async t=>{
  const f=await fixture(t); await f.original('UNSTABLE');
  const ref=await reference(f); assert.equal(ref.comparison.match,false); assert.equal(ref.exitCode,5);
  const result=await later(f,'copy','evidence/copy'); assert.equal(result.exitCode,3); assert.equal(result.comparison.match,null); assert.equal(result.captures.length,1);
  assert.match(result.comparison.reason,/Original reference runs differ/); assert.ok(await readFile(join(f.project,'evidence/copy/copy/screenshot.png')));
});

test('BOT.end fallback snapshots actual bot bytes and uses them for the built game, never changing build files',childFixture,async t=>{
  const f=await fixture(t); await writeFile(join(f.project,'prototypes/demo/bot.js'),'window.BOT={end(){return []}}; // BOT_VALUE=5');
  const ref=await reference(f,'evidence/reference',{log:undefined}); assert.equal(ref.exitCode,0); assert.equal(ref.parameters.bot,'end'); assert.equal(ref.parameters.log,null);
  await writeFile(join(f.project,'prototypes/demo/bot.js'),'changed original // BOT_VALUE=9');
  const copy=await later(f,'copy','evidence/copy'); assert.equal(copy.comparison.match,true); assert.deepEqual(await readdir(join(f.project,'dist-single')),['index.html']);
  await writeFile(join(f.project,'evidence/reference/bot.js'),'tampered'); await assert.rejects(later(f,'copy','evidence/tampered'),{code:'ASSESSMENT_INCOMPLETE'});
});

test('explicit acceptance records intentional story mismatch without rewriting it, then story automatically uses accepted pointer',childFixture,async t=>{
  const f=await fixture(t); await reference(f); await f.built('B');
  const story=await later(f,'story','evidence/story'); assert.equal(story.exitCode,5); assert.equal(story.comparison.match,false);
  const before=await readFile(join(f.project,'evidence/story/growth.json'));
  const accepted=await acceptGrowth(f.project,'demo','evidence/story','evidence/accepted'); assert.equal(accepted.accepted,true); assert.equal(accepted.originalComparison.match,false); assert.equal(accepted.originalExitCode,5);
  assert.deepEqual(await readFile(join(f.project,'evidence/story/growth.json')),before);
  const next=await later(f,'story','evidence/next-story'); assert.equal(next.exitCode,0); assert.equal(next.against.kind,'accepted'); assert.equal(next.against.directory,'evidence/accepted');
  await assert.rejects(acceptGrowth(f.project,'demo','evidence/story','evidence/accepted'),{code:'FILE_CONFLICT'});
});

test('failed or missing capture evidence cannot be accepted, and tampered baselines cannot produce a match',childFixture,async t=>{
  const f=await fixture(t); await reference(f); await f.built('ERROR');
  const failed=await later(f,'story','evidence/failed'); assert.equal(failed.exitCode,5); assert.equal(failed.comparison.match,null);
  await assert.rejects(acceptGrowth(f.project,'demo','evidence/failed','evidence/not-accepted'),{code:'ASSESSMENT_INCOMPLETE'});
  await f.built('ROWERROR'); const counted=await later(f,'story','evidence/counted-errors'); assert.equal(counted.exitCode,5); assert.equal(counted.comparison.match,null);
  await f.built('NOSCREEN'); const missing=await later(f,'story','evidence/missing'); assert.equal(missing.exitCode,3); assert.equal(missing.comparison.match,null);
  await assert.rejects(acceptGrowth(f.project,'demo','evidence/missing','evidence/not-accepted-2'),{code:'ASSESSMENT_INCOMPLETE'});
  await writeFile(join(f.project,'evidence/reference/reference/screenshot.png'),'modified'); await assert.rejects(later(f,'copy','evidence/tampered'),{code:'ASSESSMENT_INCOMPLETE'});
});

test('accept dry-run writes nothing and pointer before-image protects a concurrent acceptance',childFixture,async t=>{
  const f=await fixture(t); await reference(f); await later(f,'story','evidence/story');
  const planned=await acceptGrowth(f.project,'demo','evidence/story','evidence/accepted',{dryRun:true}); assert.equal(planned.accepted,false);
  await assert.rejects(readFile(join(f.project,'evidence/accepted/accepted.json')),{code:'ENOENT'});
  const pointer=join(f.project,'production/qa/evidence/grow-demo/accepted-baseline.json'); await mkdir(join(pointer,'..'),{recursive:true}); await writeFile(pointer,'concurrent decision');
  await assert.rejects(applyInstall(planned.plan),{code:'FILE_CONFLICT'}); await assert.rejects(readFile(join(f.project,'evidence/accepted/accepted.json')),{code:'ENOENT'});
});

test('dry-run/no-input/no-built-game and cross-reference pointer do not manufacture play or silently change baseline',childFixture,async t=>{
  const f=await fixture(t); const dry=await reference(f,'evidence/dry',{dryRun:true}); assert.equal(dry.comparison.match,null); await assert.rejects(readFile(join(f.project,'evidence/dry/growth.json')),{code:'ENOENT'});
  await assert.rejects(reference(f,'evidence/no-input',{log:undefined}),{code:'ASSESSMENT_INCOMPLETE'});
  await reference(f); await later(f,'story','evidence/story'); await acceptGrowth(f.project,'demo','evidence/story','evidence/accepted');
  await reference(f,'evidence/new-reference'); await assert.rejects(replayGrowth(f.project,'demo','story',{output:'evidence/new-story',reference:'evidence/new-reference',browser:f.browser}),{code:'ASSESSMENT_INCOMPLETE'});
  await rm(join(f.project,'dist-single/index.html')); await assert.rejects(later(f,'copy','evidence/no-build'),{code:'ASSESSMENT_INCOMPLETE'});
});
