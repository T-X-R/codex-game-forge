import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'node:http';
import { runInNewContext } from 'node:vm';
import { vendorThree, threePins } from '../dist/vendor-three.js';
import { StudioError } from '../dist/contract.js';
const license='MIT License\nCopyright fixture author\nPermission is hereby granted, free of charge, to any person obtaining a copy';
async function fixture(t){const root=await mkdtemp(join(tmpdir(),'studio-three-test-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(join(root,'prototypes/game'),{recursive:true});return root}
const noNpm=async()=>{throw new StudioError('DEPENDENCY_MISSING','npm unavailable',3)};
function io(overrides={}) {return {npmPath:noNpm,runProcess:async()=>{throw new Error('Unexpected process')},fetch:async()=>{throw new Error('Unexpected fetch')},...overrides}}
async function http(t, mutate){
 const requests=[];const server=createServer((req,res)=>{requests.push(req.url);if(mutate)mutate(req,res);else if(req.url.endsWith('/LICENSE'))res.end(license);else if(req.url.endsWith('/three.core.js'))res.end('export const REVISION="186";');else if(req.url.endsWith('/three.module.js'))res.end('export {REVISION} from "./three.core.js";');else{res.statusCode=404;res.end('missing')}});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));t.after(()=>{server.closeAllConnections();server.close()});const base=`http://127.0.0.1:${server.address().port}`;
 return {requests,fetch:(url,options)=>{assert.ok(url.startsWith('https://cdn.jsdelivr.net/npm/three@0.186.1/'));assert.equal(options.redirect,'error');return fetch(base+new URL(url).pathname,options)}};
}

test('dry-run is no-fetch/no-process and exposes exact pins, entry, destination snapshot and no content approval',async t=>{
 const root=await fixture(t);const r=await vendorThree(root,'prototypes/game',{addons:['controls/OrbitControls']},true,undefined,io({npmPath:async()=>'/mock/npm-cli.js'}));
 assert.equal(r.mode,'bundled');assert.deepEqual(r.pins,threePins);assert.match(r.rows.find(r=>r[0]==='entry')[1],/export \{ OrbitControls \}/);assert.match(r.planScope,/does not fetch/);assert.deepEqual(await readdir(join(root,'prototypes/game')),[]);assert.deepEqual(r.network.hosts,['registry.npmjs.org']);
});

test('network opt-in and reviewed snapshot required before acquisition; invalid addons fail',async t=>{
 const root=await fixture(t),runtime=io();const preview=await vendorThree(root,'prototypes/game',{},true,undefined,runtime);
 await assert.rejects(vendorThree(root,'prototypes/game',{},false,preview.planHash,runtime),e=>e.code==='NETWORK_REQUIRED');
 await assert.rejects(vendorThree(root,'prototypes/game',{allowNetwork:true},false,'bad',runtime),e=>e.code==='FILE_CONFLICT');
 for(const addons of [['../evil'],['controls/OrbitControls.js'],['a/X','b/X'],['x;alert(1)']])await assert.rejects(vendorThree(root,'prototypes/game',{addons},true,undefined,runtime),e=>e.code==='INVALID_ARGUMENT');
 await assert.rejects(vendorThree(root,'prototypes/game',{mode:'bundled'},true,undefined,runtime),e=>e.code==='DEPENDENCY_MISSING');
});

test('served auto fallback downloads real HTTP fixture bytes, local module wiring, license and provenance; addons explicitly missing',async t=>{
 const root=await fixture(t),server=await http(t),runtime=io({fetch:server.fetch});const options={addons:['controls/OrbitControls'],allowNetwork:true};
 const preview=await vendorThree(root,'prototypes/game',options,true,undefined,runtime);assert.equal(server.requests.length,0);assert.equal(preview.mode,'served');
 const r=await vendorThree(root,'prototypes/game',options,false,preview.planHash,runtime);assert.equal(server.requests.length,3);assert.equal(r.exitCode,0);assert.match(r.warnings.join(),/missing/);assert.deepEqual(r.manifest.missingAddons,options.addons);assert.equal(r.wiring.importMap.imports.three,'./vendor/three.module.js');
 assert.equal(await readFile(join(root,'prototypes/game/vendor/three.LICENSE.txt'),'utf8'),license);assert.match(await readFile(join(root,'prototypes/game/vendor/three.module.js'),'utf8'),/\.\/three.core.js/);assert.match(await readFile(join(root,'prototypes/game/assets/provenance.yaml'),'utf8'),/version: "0.186.1"/);assert.equal(r.manifest.files.length,3);assert.equal(r.qualityAssessed,false);assert.match(await readFile(join(root,'prototypes/game/assets/provenance.yaml'),'utf8'),/path: vendor\/three-source.json\n  origin: code/);assert.deepEqual(r.rows.find(x=>x[0]==='serve').slice(1),r.wiring.serve);assert.equal(r.wiring.serve[0],'game-forge');
});

test('failed download and target changed during download preserve every prior destination',async t=>{
 for(const kind of ['fetch','conflict']){
  const root=await fixture(t);await mkdir(join(root,'prototypes/game/vendor'));await writeFile(join(root,'prototypes/game/vendor/three.module.js'),'old');
  let calls=0;const runtime=io({fetch:async url=>{calls++;if(kind==='fetch')return new Response('no',{status:503});if(calls===1)await writeFile(join(root,'prototypes/game/vendor/three.module.js'),'user edit');return new Response(url.endsWith('LICENSE')?license:'export const x=1;')}});
  const options={mode:'served',allowNetwork:true},p=await vendorThree(root,'prototypes/game',options,true,undefined,runtime);
  await assert.rejects(vendorThree(root,'prototypes/game',options,false,p.planHash,runtime),e=>e.code===(kind==='fetch'?'VENDOR_FAILED':'FILE_CONFLICT'));
  assert.equal(await readFile(join(root,'prototypes/game/vendor/three.module.js'),'utf8'),kind==='fetch'?'old':'user edit');assert.deepEqual(await readdir(join(root,'prototypes/game/vendor')),['three.module.js']);
 }
});

async function mockPackages(work, unexpected=false){
 const packages={};for(const name of ['three','esbuild']){await mkdir(join(work,'node_modules',name),{recursive:true});await writeFile(join(work,'node_modules',name,'package.json'),JSON.stringify({name,version:threePins[name],license:'MIT'}));packages[`node_modules/${name}`]={version:threePins[name],resolved:`https://registry.npmjs.org/${name}/-/fixture.tgz`,integrity:'sha512-fixture'}}
 if(unexpected)packages['node_modules/evil']={version:'1.0.0',resolved:'https://example.com/evil.tgz',integrity:'sha512-x'};
 await writeFile(join(work,'package-lock.json'),JSON.stringify({packages}));await writeFile(join(work,'node_modules/three/LICENSE'),license);
}
test('bundled path invokes pinned script-disabled install and IIFE global addon export then writes transaction',async t=>{
 const root=await fixture(t),calls=[];const runtime=io({npmPath:async()=>'/mock/npm-cli.js',runProcess:async(exe,args,options)=>{calls.push({exe,args,options});if(args[0]==='/mock/npm-cli.js')await mockPackages(options.cwd);else await writeFile(join(options.cwd,'out.js'),'var THREE={REVISION:"186",OrbitControls:class OrbitControls{}};');return {exitCode:0,stdout:'',stderr:'',signal:null}}});
 const options={addons:['controls/OrbitControls'],allowNetwork:true},p=await vendorThree(root,'prototypes/game',options,true,undefined,runtime),r=await vendorThree(root,'prototypes/game',options,false,p.planHash,runtime);
 assert.equal(calls.length,2);assert.equal(calls[0].exe,process.execPath);assert.ok(calls[0].args.includes('--ignore-scripts'));assert.ok(calls[0].args.includes('three@0.186.1'));assert.ok(calls[0].args.includes('esbuild@0.28.2'));assert.ok(calls[1].args.includes('--global-name=THREE'));assert.ok(calls[1].args.includes('--format=iife'));
 const context={};runInNewContext(await readFile(join(root,'prototypes/game/vendor/three.js'),'utf8'),context);assert.equal(context.THREE.REVISION,'186');assert.equal(typeof context.THREE.OrbitControls,'function');assert.equal(r.manifest.acquisition.packages.length,2);assert.equal(r.wiring.global,'THREE');
});

test('unexpected npm dependency and bundler failure fail without partial vendor files or silent fallback',async t=>{
 for(const kind of ['dependency','bundle']){
  const root=await fixture(t);const runtime=io({npmPath:async()=>'/mock/npm-cli.js',runProcess:async(exe,args,{cwd})=>{if(args[0]==='/mock/npm-cli.js'){await mockPackages(cwd,kind==='dependency');return {exitCode:0,stderr:'',stdout:'',signal:null}}return {exitCode:1,stderr:'No matching export',stdout:'',signal:null}}});
  const options={allowNetwork:true},p=await vendorThree(root,'prototypes/game',options,true,undefined,runtime);
  await assert.rejects(vendorThree(root,'prototypes/game',options,false,p.planHash,runtime),e=>e.code==='VENDOR_FAILED');assert.deepEqual(await readdir(join(root,'prototypes/game')),[]);
 }
});

test('existing provenance retained with warning; malformed YAML never publishes assets',async t=>{
 for(const existing of ['# owner\n- path: vendor/three.module.js\n  origin: you\n','[broken']){
  const root=await fixture(t);await mkdir(join(root,'prototypes/game/assets'));await writeFile(join(root,'prototypes/game/assets/provenance.yaml'),existing);
  const runtime=io({fetch:async url=>new Response(url.endsWith('LICENSE')?license:'export const x=1;')}),options={mode:'served',allowNetwork:true},p=await vendorThree(root,'prototypes/game',options,true,undefined,runtime);
  if(existing==='[broken'){await assert.rejects(vendorThree(root,'prototypes/game',options,false,p.planHash,runtime),e=>e.code==='VENDOR_FAILED');assert.deepEqual(await readdir(join(root,'prototypes/game')),['assets'])}
  else{const result=await vendorThree(root,'prototypes/game',options,false,p.planHash,runtime);assert.match(result.warnings.join(),/Kept existing provenance/);assert.ok((await readFile(join(root,'prototypes/game/assets/provenance.yaml'),'utf8')).startsWith(existing))}
 }
});


test('actual scaffold assets mapping composes with vendor while preserving comments and unrelated fields',async t=>{
 const root=await mkdtemp(join(tmpdir(),'studio-three-scaffold-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const {scaffoldPrototype}=await import('../dist/prototype.js');await scaffoldPrototype(root,'game','Game','Question',false);
 const path=join(root,'prototypes/game/assets/provenance.yaml');const before=await readFile(path,'utf8');assert.match(before,/assets: \[\]/);
 await writeFile(path,before+'# owner comment\nowner: player\n');
 const runtime=io({fetch:async url=>new Response(url.endsWith('LICENSE')?license:'export const x=1;')}),options={mode:'served',allowNetwork:true};
 const p=await vendorThree(root,'prototypes/game',options,true,undefined,runtime);const result=await vendorThree(root,'prototypes/game',options,false,p.planHash,runtime);
 assert.equal(result.exitCode,0);const after=await readFile(path,'utf8');assert.match(after,/# Record origin/);assert.match(after,/# owner comment/);assert.match(after,/owner: player/);
 const {parse}=await import('yaml');const parsed=parse(after);assert.equal(parsed.assets.length,4);assert.equal(parsed.assets[0].path,'vendor/three.module.js');assert.equal(parsed.owner,'player');
});
