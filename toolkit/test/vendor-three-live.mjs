// Optional actual pinned dependency probe. Network: registry.npmjs.org / cdn.jsdelivr.net.
// Not part of the default unit suite; no browser/game play acceptance is inferred.
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runInNewContext } from 'node:vm';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { vendorThree } from '../dist/vendor-three.js';
const project=await mkdtemp(join(tmpdir(),'studio-three-live-'));
await mkdir(join(project,'prototypes/game'),{recursive:true});
const report={project,checks:[],browserAssessed:false};
try {
 for(const mode of ['bundled','served']){
  const options={mode,addons:['controls/OrbitControls','loaders/GLTFLoader'],allowNetwork:true};
  const preview=await vendorThree(project,'prototypes/game',options,true);
  const result=await vendorThree(project,'prototypes/game',options,false,preview.planHash);
  assert.equal(result.exitCode,0);
  const check={mode,wrote:result.wrote,warnings:result.warnings,manifest:result.manifest};
  if(mode==='bundled'){
   const context={console};runInNewContext(await readFile(join(project,'prototypes/game/vendor/three.js'),'utf8'),context,{timeout:10000});
   assert.equal(context.THREE.REVISION,'186');assert.equal(typeof context.THREE.OrbitControls,'function');assert.equal(typeof context.THREE.GLTFLoader,'function');
   check.globalExports={REVISION:context.THREE.REVISION,OrbitControls:typeof context.THREE.OrbitControls,GLTFLoader:typeof context.THREE.GLTFLoader};
  }
  if(mode==='served'){const module=await import(pathToFileURL(join(project,'prototypes/game/vendor/three.module.js')).href);assert.equal(module.REVISION,'186');check.nodeModuleLink={REVISION:module.REVISION,browserAssessed:false};}
  report.checks.push(check);
 }
 report.passed=true;
} catch(error) { report.passed=false;report.error={message:error.message,code:error.code};process.exitCode=1; }
await writeFile(join(project,'report.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({project,passed:report.passed,checks:report.checks.map(x=>({mode:x.mode,globalExports:x.globalExports})),error:report.error}));
