import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {execFileSync} from 'node:child_process';
import {inspectPrototypeImport,verifyPrototypeBaseline,planPrototypeImportRecord} from '../dist/prototype-import.js';
import {importPrototype} from '../dist/prototype.js';
import {applyInstall} from '../dist/install.js';
import {planImportCaptures,observeImportCapture,captureImportedPrototype} from '../dist/prototype-import-captures.js';
const html='<title>Rain &amp; Stars</title>\r\n<script>requestAnimationFrame(()=>{})</script><canvas></canvas>\r\n';
async function fixture(t, files={}){const p=await mkdtemp(join(tmpdir(),'studio-door-'));t.after(()=>rm(p,{recursive:true,force:true}));for(const[path,data]of Object.entries(files)){await mkdir(dirname(join(p,path)),{recursive:true});await writeFile(join(p,path),data);}return p;}
function git(root,args){return execFileSync('git',args,{cwd:root,encoding:'utf8',env:{...process.env,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:process.platform==='win32'?'NUL':'/dev/null',GIT_AUTHOR_NAME:'Fixture',GIT_AUTHOR_EMAIL:'fixture@example.invalid',GIT_COMMITTER_NAME:'Fixture',GIT_COMMITTER_EMAIL:'fixture@example.invalid'}});}
test('single HTML auto name, read-only preview, byte-for-byte import and preserved attributes',async t=>{
 const source=await fixture(t,{'original.html':html}),original=Buffer.from([0xff,13,10]),root=await fixture(t,{'.gitattributes':original});
 const preview=await importPrototype(root,join(source,'original.html'),undefined,true);assert.equal(preview.name,'rain-stars');assert.equal(preview.shape,'file');assert.equal(preview.copied,null);assert.deepEqual(await readdir(root),['.gitattributes']);
 const actual=await importPrototype(root,join(source,'original.html'));assert.equal(actual.copied.status,'same');assert.equal(await readFile(join(root,'prototypes/rain-stars/index.html'),'utf8'),html);assert.equal(await readFile(join(source,'original.html'),'utf8'),html);assert.deepEqual((await readFile(join(root,'.gitattributes'))).subarray(0,original.length),original);assert.equal(actual.baseline.status,'not_created');assert.equal(actual.baseline.authorizationRequired,true);
 await assert.rejects(importPrototype(root,join(source,'original.html'),'rain-stars'),{code:'FILE_CONFLICT'});assert.equal((await inspectPrototypeImport(root,join(source,'original.html'))).name,'rain-stars-2');
});
test('directory import retains hidden/dist/binary files, reports only source omissions and large-file threshold',async t=>{
 const root=await fixture(t),source=await fixture(t,{'index.html':html,'.keep':'hidden','dist/game.js':'x','assets/image.bin':Buffer.from([0,255,13,10]),'nested/.DS_Store':'omit','Thumbs.db':'omit','.git/config':'history','node_modules/a.js':'dependency'});
 await writeFile(join(source,'__proto__'),'ordinary file');await writeFile(join(source,'big.bin'),Buffer.alloc(52428801));const plan=await importPrototype(root,source,'files',true);
 assert.deepEqual(plan.big,[{path:'big.bin',bytes:52428801,MiB:50}]);assert.equal(plan.files.length,6);assert.deepEqual(plan.skipped.map(x=>x.path),['.git/','Thumbs.db','nested/.DS_Store','node_modules/']);
 await rm(join(source,'big.bin'));await importPrototype(root,source,'files');for(const path of ['.keep','dist/game.js','assets/image.bin','__proto__'])assert.deepEqual(await readFile(join(root,'prototypes/files',path)),await readFile(join(source,path)));
});
test('all source export classes route to references; web project and named-page folder are classified without writes',async t=>{
 const root=await fixture(t);
 for(const [producer,files] of [['Godot',{'x.pck':'','x.wasm':''}],['Unity',{'Build/a.loader.js':''}],['Defold',{'dmloader.js':''}],['Construct',{'c3runtime.js':''}],['GDevelop',{'gdjs/code.js':''}],['RPG Maker',{'rmmz_core.js':''}],['Twine',{'index.html':'<tw-storydata></tw-storydata>'}],['Bitsy',{'index.html':'<script type="text/bitsy"></script>'}],['PICO-8',{'index.html':'pico8_'}]]){
  const source=await fixture(t,{'index.html':html,...files});const plan=await importPrototype(root,source,'export',true);assert.equal(plan.kind,'export');assert.equal(plan.producer,producer);assert.equal(plan.directory,'references/export');
 }
 const exported=await fixture(t,{'index.html':'<tw-storydata></tw-storydata>','licence.txt':'retain'});await importPrototype(root,exported,'twine');assert.equal(await readFile(join(root,'references/twine/licence.txt'),'utf8'),'retain');await assert.rejects(readFile(join(root,'.gitattributes')),{code:'ENOENT'});
 const web=await fixture(t,{'index.html':html,'package.json':'{}'});assert.equal((await inspectPrototypeImport(root,web)).kind,'web_project');await assert.rejects(importPrototype(root,web,'web'),{code:'IMPORT_REFUSED'});
 const named=await fixture(t,{'play.html':html});assert.match((await inspectPrototypeImport(root,named)).reason,/play.html/);await assert.rejects(importPrototype(root,named,'named'),{code:'IMPORT_REFUSED'});
});
test('copy refuses unsafe entries and transaction failure leaves original bytes and no imported files',async t=>{
 const root=await fixture(t),source=await fixture(t,{'index.html':html});await symlink(join(source,'index.html'),join(source,'link'),'file');await assert.rejects(importPrototype(root,source,'unsafe'),{code:'UNSAFE_PATH'});await rm(join(source,'link'));
 await mkdir(join(root,'.game-studio'));await writeFile(join(root,'.game-studio/transaction.json'),'unresolved');await assert.rejects(importPrototype(root,source,'blocked'));await assert.rejects(readFile(join(root,'prototypes/blocked/index.html')),{code:'ENOENT'});await assert.rejects(readFile(join(root,'.gitattributes')),{code:'ENOENT'});assert.equal(await readFile(join(source,'index.html'),'utf8'),html);
});
test('baseline verification hashes raw stored Git bytes and distinguishes same, changed, missing',async t=>{
 const root=await fixture(t),source=await fixture(t,{'index.html':html,'binary.dat':Buffer.from([0,255,128,13,10])});git(root,['init','-q']);await importPrototype(root,source,'base');git(root,['add','--','prototypes/base','.gitattributes']);git(root,['commit','-qm','fixture']);git(root,['tag','baseline/base']);
 const verified=await verifyPrototypeBaseline(root,'base',source);assert.equal(verified.complete,true);assert.equal(verified.verified,2);
 assert.equal((await inspectPrototypeImport(root,source)).name,'rain-stars');git(root,['tag','baseline/rain-stars']);assert.equal((await inspectPrototypeImport(root,source)).name,'rain-stars-2');
 await writeFile(join(source,'binary.dat'),'changed');await writeFile(join(source,'new.dat'),'new');const changed=await verifyPrototypeBaseline(root,'base',source);assert.equal(changed.complete,false);assert.equal(changed.files.find(f=>f.path==='binary.dat').status,'differs');assert.equal(changed.files.find(f=>f.path==='new.dat').status,'missing');
});
test('record creates provenance and observed evidence, preserves user records and guards copied bytes',async t=>{
 const root=await fixture(t),source=await fixture(t,{'index.html':html,'image.bin':'data'});await importPrototype(root,source,'record');const r=await planPrototypeImportRecord(root,'record',source);await assert.rejects(readFile(join(root,'prototypes/record/assets/provenance.yaml')),{code:'ENOENT'});await applyInstall(r.plan);assert.match(await readFile(join(root,'prototypes/record/assets/provenance.yaml'),'utf8'),/origin: unknown/);assert.match(await readFile(join(root,'prototypes/record/evidence/door.md'),'utf8'),/Baseline: not asserted/);
 const again=await planPrototypeImportRecord(root,'record',source);assert.equal(again.kept.length,2);await writeFile(join(root,'prototypes/record/image.bin'),'owner change');await assert.rejects(applyInstall(again.plan),{code:'FILE_CONFLICT'});
 const withRecord=await fixture(t,{'index.html':html,'assets/provenance.yaml':'owner: existing\r\n','evidence/door.md':'my record'});await importPrototype(root,withRecord,'own');await applyInstall((await planPrototypeImportRecord(root,'own',withRecord)).plan);assert.equal(await readFile(join(root,'prototypes/own/assets/provenance.yaml'),'utf8'),'owner: existing\r\n');assert.equal(await readFile(join(root,'prototypes/own/evidence/door.md'),'utf8'),'my record');
});
test('four fresh replay plans match source timing and unknown comparisons cannot pass',async()=>{
 const cases=planImportCaptures('Enter','ArrowRight:1 wait:0.5');assert.deepEqual(cases.map(x=>[x.name,x.stopSteps]),[['first',60],['start',124],['play-10s',724],['play-30s',1924]]);assert.ok(cases[2].log.startsWith('wait:1 Enter wait:1'));assert.equal(cases[2].log,cases[3].log);assert.throws(()=>planImportCaptures('Enter','bogus!'),{code:'INVALID_ARGUMENT'});
 const report={exitCode:0,rows:[['screen','1280','720','abc','drawn']]};assert.equal(observeImportCapture(report,report).comparison,'same');assert.equal(observeImportCapture({...report,exitCode:3},report).comparison,'not_assessed');assert.equal(observeImportCapture(report,{...report,rows:[]}).comparison,'not_assessed');assert.equal(observeImportCapture({exitCode:3}).errors,null);
});
test('unavailable browser yields four unassessed observations; check reuses inputs without overwriting baseline',async t=>{
 const root=await fixture(t,{'prototypes/game/index.html':html});const options={start:'Enter',play:'ArrowRight',browser:join(root,'no-browser')};
 const preview=await captureImportedPrototype(root,'game',{...options,dryRun:true});assert.equal(preview.cases.length,4);await assert.rejects(readFile(join(root,'prototypes/game/evidence/baseline/inputs.txt')),{code:'ENOENT'});
 const result=await captureImportedPrototype(root,'game',options);assert.equal(result.exitCode,3);assert.equal(result.runs.length,4);assert.ok(result.runs.every(run=>run.status==='not_assessed'&&run.errors===null));
 const check=await captureImportedPrototype(root,'game',{check:true,browser:options.browser});assert.equal(check.runs[1].log,'wait:1 Enter wait:1');assert.ok(check.runs.every(run=>run.comparison==='not_assessed'));
 await assert.rejects(captureImportedPrototype(root,'game',{check:true,output:'prototypes/game/evidence/baseline',browser:options.browser}),{code:'FILE_CONFLICT'});
});
