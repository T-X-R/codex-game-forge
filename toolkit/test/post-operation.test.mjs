import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { observePostOperation, postOperationHandler } from '../dist/hooks/post-operation.js';
import { observeWrittenAsset } from '../dist/asset-scan.js';
import { patchRelativePath, patchTargets } from '../dist/hooks/proposed-patch.js';
const patch = (...lines) => ['*** Begin Patch',...lines,'*** End Patch'].join('\n');
const add = (path, body) => [`*** Add File: ${path}`,...body.split('\n').map(line=>'+'+line)];
const success = (...lines) => 'Success. Updated the following files:\n'+lines.join('\n')+'\n';
const event = (cwd, command, response) => ({event:'PostToolUse',sessionId:'fixture',cwd,toolName:'apply_patch',command,toolResponse:response});
async function fixture(t, files) {const root=await mkdtemp(join(tmpdir(),'studio-post-operation-'));t.after(()=>rm(root,{recursive:true,force:true}));for(const [path,raw]of Object.entries(files)){await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),raw)}return root;}

test('native Windows paths resolve drives, slash spellings, case and UNC; outside/ADS/drive-relative fail', () => {
 assert.equal(patchRelativePath('C:\\Game','C:\\Game\\src','..\\Assets\\Data\\a.json','C:\\Game','win32'),'Assets/Data/a.json');
 assert.equal(patchRelativePath('C:\\Game','C:\\Game','c:/game/Assets/Data/a.json','C:\\Game','win32'),'Assets/Data/a.json');
 assert.equal(patchRelativePath('\\\\server\\share\\Game','\\\\server\\share\\Game','\\\\server\\share\\Game\\assets\\a.txt','\\\\server\\share\\Game','win32'),'assets/a.txt');
 for(const raw of ['D:\\other\\a','C:relative','C:\\Game\\file:stream','..\\outside']) assert.throws(()=>patchRelativePath('C:\\Game','C:\\Game',raw,'C:\\Game','win32'));
 assert.throws(()=>patchRelativePath('/game','/game','assets\\a.txt','/game','linux'));
});

test('multi-file success confirms only matched paths, reports actual JSON errors to model and user',async t=>{
 const files={'assets/data/Bad-Data.JSON':'{','Assets/Data/Good.JSON':'\uFEFF{"ok":true}','Content/Sub/Data/Bad.json':'no','assets/other.json':'invalid unchecked'};
 const root=await fixture(t,files),command=patch(...Object.entries(files).flatMap(([p,s])=>add(p,s)));
 const input=event(root,command,success(...Object.keys(files).map(p=>'A '+p)));
 const result=await observePostOperation(root,input);assert.equal(result.operation,'confirmed');assert.equal(result.changedPaths.length,4);
 assert.equal(result.observations.filter(o=>o.code==='FORMAT').length,2);assert.equal(result.observations.filter(o=>o.code==='NAMING').length,1);
 const output=await postOperationHandler.run(input,root);assert.match(output.context,/file was written/);assert.match(output.warning,/FORMAT/);assert.equal(output.deny,undefined);
 assert.equal(await readFile(join(root,'assets/data/Bad-Data.JSON'),'utf8'),'{');assert.equal(result.qualityAssessed,false);
});

test('unknown, failed, truncated and mismatched responses never become successful writes',async t=>{
 const root=await fixture(t,{'assets/data/a.json':'{'}),command=patch(...add('assets/data/a.json','{'));
 for(const response of [{success:true},null,'failed','Success. Updated the following files:\n',success('A assets/data/other.json'),success('A assets/data/a.json','garbled')]) {
  const result=await observePostOperation(root,event(root,command,response));assert.equal(result.operation,'not_assessed');assert.equal(result.changedPaths.length,0);assert.deepEqual(result.observations.map(o=>o.code),['NOT_ASSESSED']);
 }
});

test('moves and deletions preserve complete scope and never validate deleted source data',async t=>{
 const root=await fixture(t,{'Assets/Data/new.json':'{}'});
 const command=patch('*** Update File: assets/data/old.json','*** Move to: Assets/Data/new.json','@@','-old','+{}','*** Delete File: assets/data/deleted.json');
 const result=await observePostOperation(root,event(root,command,success('M Assets/Data/new.json','D assets/data/deleted.json')));
 assert.equal(result.operation,'confirmed');assert.deepEqual(result.changedPaths,[{path:'Assets/Data/new.json',state:'written'},{path:'assets/data/old.json',state:'deleted'},{path:'assets/data/deleted.json',state:'deleted'}]);assert.deepEqual(result.observations,[]);
 assert.equal(patchTargets(command).length,2);
});

test('unsafe, outside and symlink paths remain unassessed even with a claimed success',async t=>{
 const root=await fixture(t,{}),outside=await fixture(t,{'a.json':'{}'});await symlink(outside,join(root,'assets'));
 for(const path of ['../a.json','assets/a.json']) { const result=await observePostOperation(root,event(root,patch(...add(path,'{}')),success('A '+path)));assert.equal(result.operation,'not_assessed'); }
});

test('Skill references and entrypoint receive actual targeted validators, not fabricated skill-test execution',async t=>{
 const name='game-studio-example',base='.agents/skills/'+name;
 const body=`---\nname: ${name}\ndescription: Test.\n---\n# Instructions\nUse the workflow.\n`;
 const root=await fixture(t,{[base+'/SKILL.md']:body,[base+'/references/guide.md']:'Use $ARGUMENTS.'});
 const command=patch(...add(base+'/references/guide.md','Use $ARGUMENTS.'));
 const result=await observePostOperation(root,event(root,command,success('A '+base+'/references/guide.md')));
 assert.ok(result.observations.some(o=>o.code==='LEGACY_RUNTIME'));assert.ok(result.observations.some(o=>o.code==='SKILL_CHANGED'));assert.equal(result.skillTestsExecuted,false);
 assert.match(result.observations.find(o=>o.code==='SKILL_CHANGED').message,/referenced files and behavioral cases were not tested/);
});

test('deleted and non-toolkit Skills still notify without declaring canonical metadata compliance',async t=>{
 const root=await fixture(t,{});
 for(const name of ['game-studio-deleted','custom']){
  const path='.agents/skills/'+name+'/SKILL.md';
  const result=await observePostOperation(root,event(root,patch('*** Delete File: '+path),success('D '+path)));
  assert.ok(result.observations.some(o=>o.code==='SKILL_CHANGED'));assert.ok(result.observations.some(o=>o.code==='NOT_ASSESSED'));
 }
});

test('targeted assets keep original root/data/naming scope, strict JSON and missing-file uncertainty',async t=>{
 const root=await fixture(t,{'assets/data/not_json.json':'NaN','assets/data/good.json':'\uFEFF{}','Assets/Good-Name.png':'','Content/My-Asset.uasset':''});
 assert.equal((await observeWrittenAsset(root,'assets/data/not_json.json')).json,'invalid');
 assert.equal((await observeWrittenAsset(root,'assets/data/good.json')).json,'valid');
 assert.equal((await observeWrittenAsset(root,'assets/data/missing.json')).json,'not_assessed');
 assert.deepEqual((await observeWrittenAsset(root,'Assets/Good-Name.png')).observations,[]);
 assert.deepEqual((await observeWrittenAsset(root,'Content/My-Asset.uasset')).observations,[]);
 assert.deepEqual((await observeWrittenAsset(root,'node_modules/assets/Bad-Name.png')).observations,[]);
 const shell={...event(root,'echo x',''),toolName:'Bash'};assert.deepEqual(await postOperationHandler.run(shell,root),{});assert.equal((await observePostOperation(root,shell)).operation,'not_assessed');
});
