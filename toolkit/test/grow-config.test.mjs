import assert from 'node:assert/strict';
import { test } from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, readdir, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, basename } from 'node:path';
import { convertGrowthConfig } from '../dist/grow-config.js';
import { planGrowthCopy } from '../dist/grow-copy.js';
import { scaffoldPrototype } from '../dist/prototype.js';
import { applyInstall } from '../dist/install.js';
import { resourcePath } from '../dist/resources.js';
async function fixture(t, config) {
  const root=await realpath(await mkdtemp(join(tmpdir(),'studio config $& copy 测试 '))); t.after(()=>rm(root,{recursive:true,force:true}));
  await writeFile(join(root,'project.yaml'),'engine:\n  name: Web\n'); await scaffoldPrototype(root,'demo');
  if(config!==undefined) await writeFile(join(root,'prototypes/demo/config.js'),config);
  return root;
}

test('literal configuration is exported one entry per line with slider order, exact data and real comments',async()=>{
  const source=`// header\r\nwindow.CONFIG = {\r\n  // timing in seconds\r\n  speed: {step:0.5, max:10, value:2, min:0, unit:'m/s'}, // movement\r\n  mode: {value:'easy', options:['easy','hard']},\r\n  url: 'https://example.test/a // not a note', // actual URL note\r\n  enabled:true,\r\n  table:[1,null,{x:'\\u4e2d'}]\r\n};\r\n`;
  const result=await convertGrowthConfig(source,'prototypes/demo'); assert.equal(result.status,'converted'); assert.equal(result.method,'literal'); assert.equal(result.entries,5); assert.equal(result.sliders,1);
  assert.match(result.json,/"speed": \{ "value": 2, "min": 0, "max": 10, "step": 0.5, "unit": "m\/s" \}/);
  const data=JSON.parse(result.json); assert.deepEqual(data.table,[1,null,{x:'中'}]); assert.equal(data.url,'https://example.test/a // not a note');
  assert.match(result.notes,/timing in seconds/); assert.match(result.notes,/- `speed`: movement/); assert.match(result.notes,/- `url`: actual URL note/); assert.doesNotMatch(result.notes,/not a note/);
});

test('computed configuration requires explicit evaluation; default never runs project code',async t=>{
  const root=await fixture(t,'throw new Error("must not execute");'); const before=await readdir(root,{recursive:true});
  const result=await planGrowthCopy(root,'demo'); assert.equal(result.exitCode,3); assert.deepEqual(result.plan.changes,[]); assert.match(result.config_lost[0].reason,/Not statically determined/); assert.deepEqual(await readdir(root,{recursive:true}),before);
  const computed='const base=3;window.CONFIG={speed:{value:base*2,min:0,max:12,step:0.5}, list:Array.from({length:3},(_,i)=>i)};';
  const plain=await convertGrowthConfig(computed,'prototypes/demo'); assert.equal(plain.status,'not_assessed');
  const evaluated=await convertGrowthConfig(computed,'prototypes/demo',true); assert.equal(evaluated.status,'converted'); assert.equal(evaluated.method,'evaluated'); assert.deepEqual(JSON.parse(evaluated.json).list,[0,1,2]); assert.equal(evaluated.sliders,1); assert.match(evaluated.warnings[0],/not a security sandbox/);
});

test('non-JSON runtime values are enumerated and never create a partial growth or replace its source',async t=>{
  const source='window.CONFIG={good:1,fn:()=>2,missing:undefined,nested:{n:Infinity},big:1n};window.CONFIG.self=window.CONFIG;';
  const root=await fixture(t,source); const result=await planGrowthCopy(root,'demo',{evaluateConfig:true});
  assert.equal(result.exitCode,3); assert.equal(result.config.entries,6); assert.deepEqual(result.plan.changes,[]);
  for(const ending of ['.fn','.missing','.nested.n','.big','.self']) assert.ok(result.config_lost.some(row=>row.key.endsWith(ending)),ending);
  assert.equal(result.config.json,null); await assert.rejects(readFile(join(root,'package.json')),{code:'ENOENT'}); assert.equal(await readFile(join(root,'prototypes/demo/config.js'),'utf8'),source);
  const negativeZero=await convertGrowthConfig('window.CONFIG={x:-0};','demo'); assert.equal(negativeZero.status,'not_assessed'); assert.match(negativeZero.config_lost[0].reason,/negative zero/);
});

test('explicit evaluation is bounded and script exceptions remain not assessed',async()=>{
  const loop=await convertGrowthConfig('while(true){}','demo',true); assert.equal(loop.status,'not_assessed'); assert.match(loop.reason,/timed out|exited 124/);
  const thrown=await convertGrowthConfig('throw Error("bad configuration");','demo',true); assert.equal(thrown.status,'not_assessed'); assert.match(thrown.reason,/bad configuration/);
});

test('shared bridge and requested standard panel use the same JSON data; no unrequested panel is added',async t=>{
  const root=await fixture(t); const page=join(root,'prototypes/demo/index.html');
  const template=await readFile(await resourcePath('.agents/skills/game-studio-prototype/references/templates/tune.js'),'utf8');
  await writeFile(join(root,'prototypes/demo/tune.js'),template.replaceAll('@QUESTION@','test').replaceAll('@DATE@','2026-12-07'));
  await writeFile(page,(await readFile(page,'utf8')).replace('<script src="config.js"></script>','<script src="config.js"></script>\n<script src="tune.js"></script>'));
  const result=await planGrowthCopy(root,'demo'); assert.equal(result.exitCode,0); assert.equal(result.tuning,'shared'); await applyInstall(result.plan);
  const bridge=await readFile(join(root,'src/config.js'),'utf8'); assert.match(bridge,/window.CONFIG = data/); assert.match(bridge,/import.meta.env.DEV/);
  assert.ok((await readFile(join(root,'src/dev/tune.ts'),'utf8')).includes(`const NAME = ${JSON.stringify(basename(root))};`));
  assert.match(await readFile(join(root,'src/dev/tune.ts'),'utf8'),/import data from '\.\.\/\.\.\/data\/config.json'/); await assert.rejects(readFile(join(root,'src/dev/tune.js')),{code:'ENOENT'});
  execFileSync(process.execPath,[fileURLToPath(new URL('../node_modules/typescript/bin/tsc',import.meta.url)),'--noEmit','--strict','--target','ES2023','--module','ESNext','--moduleResolution','bundler','--resolveJsonModule','--lib','ES2023,DOM,DOM.Iterable','src/dev/tune.ts','src/hook.ts'],{cwd:root,encoding:'utf8'});
  const other=await fixture(t); const noPanel=await planGrowthCopy(other,'demo'); await applyInstall(noPanel.plan); assert.equal(noPanel.tuning,'none'); assert.doesNotMatch(await readFile(join(other,'src/config.js'),'utf8'),/import.meta.env.DEV/); await assert.rejects(readFile(join(other,'src/dev/tune.ts')),{code:'ENOENT'});
});

test('all regular assets include hidden provenance and nested reserved folder names; transaction guards their bytes',async t=>{
  const root=await fixture(t); const assets={'assets/.licence':'license','assets/dist/nested.bin':Buffer.from([0,255,13]),'assets/node_modules/data.json':'{"x":1}','assets/.hidden/attribution.txt':'source'};
  for(const [path,bytes] of Object.entries(assets)){await mkdir(join(root,'prototypes/demo',path,'..'),{recursive:true});await writeFile(join(root,'prototypes/demo',path),bytes);}
  const result=await planGrowthCopy(root,'demo'); await applyInstall(result.plan);
  for(const [path,bytes] of Object.entries(assets))assert.deepEqual(await readFile(join(root,path)),Buffer.from(bytes));
  const other=await fixture(t); await writeFile(join(other,'prototypes/demo/assets/.license'),'old'); const pending=await planGrowthCopy(other,'demo'); await writeFile(join(other,'prototypes/demo/assets/.license'),'changed');
  await assert.rejects(applyInstall(pending.plan),{code:'FILE_CONFLICT'});await assert.rejects(readFile(join(other,'package.json')),{code:'ENOENT'});
});

test('existing data documents and symlink assets are preserved rather than overwritten', {skip:process.platform==='win32'?'POSIX symlink fixture':false},async t=>{
  for(const path of ['data/config.json','data/config-notes.md']){const root=await fixture(t);await mkdir(join(root,'data'));await writeFile(join(root,path),'keep');await assert.rejects(planGrowthCopy(root,'demo'),{code:'FILE_CONFLICT'});assert.equal(await readFile(join(root,path),'utf8'),'keep');}
  const root=await fixture(t);await writeFile(join(root,'outside'),'external');await symlink(join(root,'outside'),join(root,'prototypes/demo/assets/.external'));await assert.rejects(planGrowthCopy(root,'demo'),{code:'UNSAFE_PATH'});
});

 test('evaluate-config dry-run does not run the Node evaluator or plan partial files',async t=>{
  const root=await fixture(t); const sentinel=join(root,'executed.txt');
  const source=`window.constructor.constructor('return process')().getBuiltinModule('node:fs').writeFileSync(${JSON.stringify(sentinel)},'executed');window.CONFIG={x:2+3};`;
  await writeFile(join(root,'prototypes/demo/config.js'),source);
  const result=await planGrowthCopy(root,'demo',{evaluateConfig:true,dryRun:true});
  assert.equal(result.exitCode,0); assert.equal(result.outcome,'planned-evaluation'); assert.equal(result.config.evaluationPlanned,true); assert.equal(result.config.status,'not_assessed'); assert.deepEqual(result.plan.changes,[]);
  await assert.rejects(readFile(sentinel),{code:'ENOENT'}); await assert.rejects(readFile(join(root,'data/config.json')),{code:'ENOENT'});
});
