import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, writeFile, readFile, readdir, symlink, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readPrototypeTune, planPrototypeTune, applyPrototypeTune, addPrototypeTune } from '../dist/prototype-tune.js';
const config = '// Question: Does jumping feel right?\nwindow.CONFIG = {\n  seed: 7,\n  jump: { value: 3, min: 1, max: 8, step: 0.25 }, // tiles\n  mood: { value: "calm", options: ["calm", "fast"] },\n};\n';
const page = '<!-- PROTOTYPE - NOT FOR PRODUCTION -->\n<!-- Question: Jump? -->\n<!-- Date: 2026-01-01 -->\n<title>A &amp; B</title>\n';
const req = (lines, extra = {}) => ({ schemaVersion: 1, lines, today: '2026-12-07', ...extra });
async function fixture(t, content = config, grown = false) {
  const project = await mkdtemp(join(tmpdir(), 'studio-tune-'));
  t.after(() => rm(project, { recursive: true, force: true }));
  const folder = grown ? '.' : 'prototypes/demo';
  const base = grown ? project : join(project, folder);
  await mkdir(join(base, grown ? 'data' : 'assets'), { recursive: true });
  await writeFile(join(base, grown ? 'data/config.json' : 'config.js'), content);
  await writeFile(join(base, 'index.html'), page);
  t.diagnostic(project);
  return { project, folder, base };
}

test('CLI reads, previews and applies panel values, and adds only the absent panel', async t => {
  const { project, folder, base } = await fixture(t);
  await writeFile(join(project, 'project.yaml'), 'schema_version: 1\n');
  const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
  const run = (...args) => {
    const result = spawnSync(process.execPath, [cli, 'prototype', ...args, '--project', project, '--json'], { encoding: 'utf8' });
    assert.equal(result.signal, null); return { exit: result.status, ...JSON.parse(result.stdout) };
  };
  assert.equal(run('tune', folder).data.sliders[0].value, 3);
  await writeFile(join(project, 'tune.json'), JSON.stringify(req(['jump 3 -> 4'])));
  const preview = run('tune', folder, '--input', 'tune.json', '--dry-run');
  assert.equal(preview.exit, 0); assert.equal(await readFile(join(base, 'config.js'), 'utf8'), config);
  assert.equal(run('tune', folder, '--input', 'tune.json').exit, 2);
  const applied = run('tune', folder, '--input', 'tune.json', '--expect-plan', preview.data.planHash);
  assert.equal(applied.exit, 0); assert.equal(run('tune', folder).data.sliders[0].value, 4);
  const addon = run('tune-add', 'demo', '--dry-run'); assert.equal(addon.exit, 0);
  assert.equal(run('tune-add', 'demo', '--expect-plan', addon.data.planHash).exit, 0);
  assert.equal(run('tune-add', 'demo', '--dry-run').data.rows[0][0], 'kept');
  assert.equal(await readFile(join(base, 'index.html'), 'utf8'), page);
});

test('static reading and same/old-value/range/unknown/bad/pick observations never rewrite', async t => {
  const {project,folder,base} = await fixture(t);
  const read = await readPrototypeTune(project,folder);
  assert.equal(read.sliders[0].value,3); assert.equal(read.exitCode,0);
  const result = await planPrototypeTune(project,folder,req(['jump 2 -> 3','jump 2 -> 4','jump 3 -> 9','missing 0 -> 1','bad','mood calm -> fast']));
  assert.deepEqual(result.rows.slice(1),[['same','jump','3'],['moved','jump','2','3','4'],['out_of_range','jump','9','1','8'],['unknown','missing'],['bad_line','bad'],['pick','mood','fast'],['log','feel-log.md','0']]);
  assert.deepEqual(result.plan.changes,[]); assert.equal(await readFile(join(base,'config.js'),'utf8'),config);
});

test('preview/apply atomically writes only numeric span plus actual feel log and retains backup',async t=>{
  const {project,folder,base}=await fixture(t);await writeFile(join(project,'request.json'),JSON.stringify(req(['Tuned in the panel: demo','jump 3 → 4'],{why:'snappier'})));
  const preview=await applyPrototypeTune(project,folder,'request.json',true);
  assert.equal(await readFile(join(base,'config.js'),'utf8'),config);
  assert.equal(preview.preview.length,2);
  const applied=await applyPrototypeTune(project,folder,'request.json',false,preview.planHash);
  assert.equal(applied.exitCode,0);assert.equal(await readFile(join(base,'config.js'),'utf8'),config.replace('value: 3','value: 4'));
  assert.equal(await readFile(join(base,'feel-log.md'),'utf8'),'<!-- PROTOTYPE - NOT FOR PRODUCTION -->\n<!-- Question: Jump? -->\n<!-- Date: 2026-01-01 -->\n# Feel log: A & B\n\n- 2026-12-07 · jump 3 → 4 · "snappier" (tuned in the panel)\n');
  const backups=await readdir(join(project,'.game-studio/backups'));assert.equal(backups.length,1);
  const saved=JSON.parse(await readFile(join(project,'.game-studio/backups',backups[0]),'utf8'));assert.deepEqual(saved.changes,preview.preview);
  assert.deepEqual((await readdir(join(project,'.game-studio'))).sort(),['backups']);
});

test('stale configuration/log/request rejects whole plan and preserves every file',async t=>{
  for(const target of ['config','log','request']){
    const {project,folder,base}=await fixture(t);const input=join(project,'request.json');await writeFile(input,JSON.stringify(req(['jump 3 -> 4'])));
    const preview=await applyPrototypeTune(project,folder,'request.json',true);
    if(target==='config')await writeFile(join(base,'config.js'),config+'// edited\n');
    if(target==='log')await writeFile(join(base,'feel-log.md'),'user note\n');
    if(target==='request')await writeFile(input,JSON.stringify(req(['jump 3 -> 5'])));
    await assert.rejects(applyPrototypeTune(project,folder,'request.json',false,preview.planHash),e=>e.code==='FILE_CONFLICT');
    assert.equal(await readFile(join(base,'config.js'),'utf8'),target==='config'?config+'// edited\n':config);
  }
});

test('range widening preserves CRLF/comments and logs both range and asked change',async t=>{
  const {project,folder}=await fixture(t,config.replaceAll('\n','\r\n'));
  const result=await planPrototypeTune(project,folder,req(['jump 3 -> 10'],{widen:true,said:true}));
  assert.equal(result.plan.changes[0].after,config.replace('value: 3','value: 10').replace('max: 8','max: 10').replace('// tiles','// tiles; range: widened').replaceAll('\n','\r\n'));
  assert.match(result.plan.changes[1].after,/jump range 1 to 8 → 1 to 10 · you asked/);
  assert.match(result.plan.changes[1].after,/jump 3 → 10 · you asked/);
});

test('another-game header anywhere cancels all mutations and log',async t=>{
  const {project,folder}=await fixture(t);const result=await planPrototypeTune(project,folder,req(['jump 3 -> 4','Tuned in the panel: other']));
  assert.equal(result.exitCode,4);assert.deepEqual(result.rows,[['game','demo'],['other_game','other']]);assert.deepEqual(result.plan.changes,[]);
});

test('computed/executable/duplicate/ambiguous syntax is unassessed, never evaluated',async t=>{
  for(const content of [config.replace('value: 3','value: 1 + 2'),config+'throw new Error("executed");',config.replace('value: 3','value: 3, value: 4'),config.replace('value: 3','value: 010'), 'window.CONFIG = (() => { globalThis.TUNE_EXECUTED=true; return {}; })();']){
    const {project,folder,base}=await fixture(t,content);const result=await planPrototypeTune(project,folder,req(['jump 3 -> 4']));
    assert.equal(result.exitCode,3);assert.deepEqual(result.plan.changes,[]);assert.equal(await readFile(join(base,'config.js'),'utf8'),content);assert.equal(globalThis.TUNE_EXECUTED,undefined);
  }
});

test('multiline entry stays unreadable but a separate ordinary entry can change safely',async t=>{
  const content=config.replace('  mood:', '  multiline: {\n    value: 3, min: 1, max: 8, step: 1\n  },\n  mood:');
  const {project,folder}=await fixture(t,content);const result=await planPrototypeTune(project,folder,req(['multiline 3 -> 4','jump 3 -> 4']));
  assert.deepEqual(result.rows.slice(1,3),[['unreadable','multiline'],['set','jump','3','4']]);assert.equal(result.plan.changes[0].after,content.replace('jump: { value: 3','jump: { value: 4'));
});

test('grown JSON is valid after decimal spelling and keeps existing CRLF feel log',async t=>{
  const content='{\n  "jump": { "value": 3, "min": 1, "max": 8, "step": 0.25 }\n}\n';
  const {project,folder,base}=await fixture(t,content,true);await mkdir(join(base,'design'));await writeFile(join(base,'design/feel-log.md'),'# Existing\r\n');
  const result=await planPrototypeTune(project,folder,req(['jump 3 -> +4']));
  assert.equal(JSON.parse(result.plan.changes[0].after).jump.value,4);assert.equal(result.plan.changes[1].path,'design/feel-log.md');assert.equal(result.plan.changes[1].after,'# Existing\r\n- 2026-12-07 · jump 3 → +4 · tuned in the panel\r\n');
});

test('unsafe paths/symlinks and malformed requests never write',async t=>{
  const {project,folder,base}=await fixture(t);await assert.rejects(readPrototypeTune(project,'../outside'),e=>e.code==='UNSAFE_PATH');
  await symlink(join(base,'config.js'),join(base,'feel-log.md'));await assert.rejects(planPrototypeTune(project,folder,req(['jump 3 -> 4'])),e=>e.code==='UNSAFE_PATH');
  await assert.rejects(planPrototypeTune(project,folder,req(['jump 3 -> 4'],{widen:'yes'})),e=>e.code==='INVALID_ARGUMENT');
  assert.equal(await readFile(join(base,'config.js'),'utf8'),config);
});

test('add-on preview requires actual expected hash, adds template only, then keeps any existing panel',async t=>{
  const {project,base}=await fixture(t);const preview=await addPrototypeTune(project,'demo',true);
  assert.equal(preview.preview.length,1);assert.match(preview.preview[0].after,/Question: Does jumping feel right\?/);assert.doesNotMatch(preview.preview[0].after,/@QUESTION@|@DATE@/);
  await assert.rejects(addPrototypeTune(project,'demo',false),e=>e.code==='INVALID_ARGUMENT');
  const applied=await addPrototypeTune(project,'demo',false,preview.planHash);assert.deepEqual(applied.wrote,['prototypes/demo/tune.js']);assert.equal(await readFile(join(base,'index.html'),'utf8'),page);
  await writeFile(join(base,'tune.js'),'// custom user panel\n');const kept=await addPrototypeTune(project,'demo',true);assert.deepEqual(kept.rows,[['kept','prototypes/demo/tune.js']]);assert.deepEqual(kept.preview,[]);
});

test('add-on keeps non-UTF8 panels without reading configuration or creating transaction artifacts',async t=>{
  const {project,base}=await fixture(t);
  const bytes=Buffer.from([0xff,0xfe,0,0x61]);
  await writeFile(join(base,'tune.js'),bytes);await writeFile(join(base,'config.js'),bytes);
  const preview=await addPrototypeTune(project,'demo',true);
  assert.deepEqual(preview.rows,[['kept','prototypes/demo/tune.js']]);assert.deepEqual(preview.preview,[]);
  const applied=await addPrototypeTune(project,'demo',false,preview.planHash);
  assert.deepEqual(applied.wrote,[]);assert.deepEqual(await readFile(join(base,'tune.js')),bytes);assert.deepEqual(await readFile(join(base,'config.js')),bytes);
  assert.equal((await readdir(project)).includes('.game-studio'),false);
});

test('add-on never treats symlinks or a directory as a kept regular panel',async t=>{
  for(const kind of ['symlink','directory']){
    const {project,base}=await fixture(t);
    if(kind==='symlink')await symlink(join(base,'config.js'),join(base,'tune.js'));else await mkdir(join(base,'tune.js'));
    await assert.rejects(addPrototypeTune(project,'demo',true),e=>e.code===(kind==='symlink'?'UNSAFE_PATH':'FILE_CONFLICT'));
    assert.equal(await readFile(join(base,'config.js'),'utf8'),config);
  }
});

test('add-on rejects a new user panel appearing after preview without overwriting its bytes',async t=>{
  const {project,base}=await fixture(t);const preview=await addPrototypeTune(project,'demo',true);
  const bytes=Buffer.from([0xff,0x32]);await writeFile(join(base,'tune.js'),bytes);
  await assert.rejects(addPrototypeTune(project,'demo',false,preview.planHash),e=>e.code==='FILE_CONFLICT');
  assert.deepEqual(await readFile(join(base,'tune.js')),bytes);assert.equal((await readdir(project)).includes('.game-studio'),false);
});

test('tuning normalizes leading-zero decimal input instead of introducing legacy JS octal semantics',async t=>{
  const {project,folder}=await fixture(t);
  const result=await planPrototypeTune(project,folder,req(['jump 3 -> 010'],{widen:true}));
  assert.equal(result.exitCode,0);assert.match(result.plan.changes[0].after,/value: 10, min: 1, max: 10/);
  assert.match(result.plan.changes[1].after,/jump 3 → 010/);
});

test('tuning range markers preserve block comments including embedded line-comment syntax',async t=>{
  for(const suffix of ['/* // not a line comment */','/* across\n     lines */']){
    const content=config.replace('// tiles',suffix);const {project,folder}=await fixture(t,content);
    const result=await planPrototypeTune(project,folder,req(['jump 3 -> 10'],{widen:true}));
    assert.equal(result.exitCode,0);assert.equal(result.plan.changes[0].after,content.replace('value: 3','value: 10').replace('max: 8','max: 10'));
    assert.match(result.plan.changes[1].after,/range 1 to 8 → 1 to 10/);
  }
});
