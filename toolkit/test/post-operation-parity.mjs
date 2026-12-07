import assert from 'node:assert/strict';
import { mkdtemp,mkdir,readFile,writeFile } from 'node:fs/promises';
import { dirname,join,resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { observeWrittenAsset } from '../dist/asset-scan.js';
import { observePostOperation } from '../dist/hooks/post-operation.js';
const repo=resolve(process.argv[2]??'.'),binary=process.env.CODEX_PATCH_BINARY;assert.ok(binary);
const root=await mkdtemp(join(tmpdir(),'studio-post-parity-'));await writeFile(join(root,'project.yaml'),'schema_version: 1\n');
const records=[];
for(const [name,path,body]of [['invalid','assets/data/Bad-Data.JSON','{'],['bom','assets/data/good.json','\uFEFF{}'],['unity','Assets/Data/Bad.json','bad'],['unreal','Content/Sub/Data/Bad.json','bad'],['pascal','Assets/Valid-Name.txt','text'],['outside','nested/assets/Bad-Name.json','bad']]){
 await mkdir(dirname(join(root,path)),{recursive:true});await writeFile(join(root,path),body);
 const legacy=spawnSync('/bin/bash',[join(repo,'.claude/hooks/validate-assets.sh')],{cwd:root,input:JSON.stringify({tool_name:'Write',tool_input:{file_path:path,content:body}}),encoding:'utf8'});
 const current=await observeWrittenAsset(root,path);
 const sourceCodes=[...(legacy.stdout+legacy.stderr).matchAll(/\b(NAMING|FORMAT|UNCHECKED):/g)].map(m=>m[1]).sort();
 assert.ok(!sourceCodes.includes('UNCHECKED'),'Legacy Python unavailable; cannot claim parity');
 assert.deepEqual(current.observations.map(o=>o.code).sort(),sourceCodes,name);
 assert.equal(legacy.status,sourceCodes.includes('FORMAT')?2:0);
 records.push({name,sourceExit:legacy.status,codes:sourceCodes,status:'PASS'});
}
const command='*** Begin Patch\n*** Add File: assets/data/new.json\n+{\n*** Add File: Assets/Data/valid.json\n+{}\n*** End Patch';
const native=spawnSync(binary,['--codex-run-as-apply-patch',command],{cwd:root,encoding:'utf8'});assert.equal(native.status,0,native.stderr);
const observed=await observePostOperation(root,{event:'PostToolUse',toolName:'apply_patch',sessionId:'fixture',cwd:root,command,toolResponse:native.stdout});
assert.equal(observed.operation,'confirmed');assert.equal(observed.changedPaths.length,2);assert.equal(observed.observations.filter(o=>o.code==='FORMAT').length,1);assert.equal(await readFile(join(root,'assets/data/new.json'),'utf8'),'{\n');
records.push({name:'actual-native-multifile',status:'PASS',stdout:native.stdout,observations:observed});
await writeFile(join(root,'report.json'),JSON.stringify({qualityAssessed:false,records},null,2));console.log(JSON.stringify({passed:records.length,report:join(root,'report.json')}));
