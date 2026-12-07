import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { reconstructPatch } from '../dist/hooks/proposed-patch.js';
import { observeProposedWrites } from '../dist/hooks/write-guards.js';
const repo = resolve(process.argv[2] ?? '.');
const binary = process.env.CODEX_PATCH_BINARY;
assert.ok(binary, 'Set CODEX_PATCH_BINARY to the verified local Codex binary');
const base = await mkdtemp(join(tmpdir(), 'studio-write-parity-'));
const results = [];
const patch = (...lines) => ['*** Begin Patch', ...lines, '*** End Patch'].join('\n');
async function files(root, entries) { for (const [p,s] of Object.entries(entries)) { await mkdir(dirname(join(root,p)),{recursive:true});await writeFile(join(root,p),s); } }
const samples = [
 ['mixed-context',{'a.txt':'header\r\n  context — “smart”  \nold\rfinal'},patch('*** Update File: a.txt','@@ header',' context - "smart"','-old','+new',' final','*** End of File')],
 ['move-delete-add',{'a.txt':'old\n','b.txt':'before\n','c.txt':'remove'},patch('*** Add File: new.txt','+new','*** Update File: a.txt','*** Move to: b.txt','@@','-old','+new','*** Delete File: c.txt')],
 ['append-no-newline',{'a.txt':'old'},patch('*** Update File: a.txt','@@','+tail')],
 ['repeat-update',{'a.txt':'first\n'},patch('*** Update File: a.txt','@@','-first','+second','*** Update File: a.txt','@@','-second','+third')],
 ['two-chunks',{'a.txt':'before\nanchor\nold\nbetween\nlast\n'},patch('*** Update File: a.txt','@@','-before','+after',' anchor','@@ between','-last','+end','*** End of File')],
 ['fuzzy-whitespace',{'a.txt':'\u0085old\u0085\n'},patch('*** Update File: a.txt','@@','-old','+new')],
 ['bom-not-whitespace',{'a.txt':'\uFEFFold\n'},patch('*** Update File: a.txt','@@','-old','+new')],
 ['missing-context',{'a.txt':'present\n'},patch('*** Update File: a.txt','@@','-absent','+new')],
 ['empty-add',{},patch('*** Add File: a.txt')],
];
for (const [name,entries,command] of samples) {
 const root=join(base,name);await mkdir(root);await files(root,entries);
 const predicted=await reconstructPatch(root,root,command);
 const native=spawnSync(binary,['--codex-run-as-apply-patch',command],{cwd:root,encoding:'utf8'});
 assert.equal(predicted.complete,native.status===0,`${name}: prediction ${JSON.stringify(predicted)} native ${native.stderr}`);
 if(predicted.complete){const final=new Map(predicted.changes.map(c=>[c.path,c.after]));for(const [p,value] of final){let actual=null;try{actual=await readFile(join(root,p),'utf8')}catch(e){if(e.code!=='ENOENT')throw e}assert.equal(actual,value,`${name}:${p}`)}}
 results.push({name,kind:'native-patch',status:'PASS',nativeExit:native.status,stdout:native.stdout,stderr:native.stderr});
}
const cases=[
 ['overwrite','project.godot','old\n','new\n',{}],
 ['config','project.local.yaml','automation:\n  mode: guided\n','automation:\n  mode: bogus\nproject:\n  goal: changed\nmodes:\n  review_mode: full\n',{}],
 ['prototype','prototypes/sample/main.js',null,'const x = "../src/main.js";\n',{}],
 ['production-import','src/main.js',null,'import "../prototypes/sample/main.js";\n',{}],
 ['freeze','assets/data/strings/en.csv','key,value\n','key,new\n',{'production/localization/freeze-status.md':'**Status**: ACTIVE\n**Called**: 2026-12-03\n'}],
 ['registry','design/registry/entities.yaml','entities:\n  - name: Player\n    status: active\n  - name: Enemy\n    status: active\n','entities:\n  - name: Player\n    status: invalid\n',{}],
];
for(const [name,path,before,after,extra]of cases){
 const root=join(base,name);await mkdir(root);await files(root,{...(before!==null?{[path]:before}:{}),...extra});const newfile=join(base,`${name}-proposed.txt`);await writeFile(newfile,after);
 const command=patch(`*** Add File: ${path}`,...after.slice(0,-1).split('\n').map(s=>'+'+s));
 const observed=await observeProposedWrites(root,{event:'PreToolUse',sessionId:'fixture',cwd:root,toolName:'apply_patch',command});
 const args=name==='registry'?['.claude/scripts/registry.sh','--root',root,'compare','entities',join(root,path),newfile]:['.claude/scripts/write-guard.sh','--root',root,'check',path,newfile];
 const native=spawnSync('/bin/bash',args,{cwd:repo,encoding:'utf8'});assert.equal(native.status,0,native.stderr);
 const sourceCodes=native.stdout.split('\n').map(l=>l.split('\t')[0]).filter(s=>/^[A-Z_]+$/.test(s));
 const targetCodes=observed.observations.map(o=>o.code);
 assert.deepEqual(targetCodes.sort(),sourceCodes.sort(),`${name}: source ${native.stdout}; native ${JSON.stringify(observed.observations)}`);
 results.push({name,kind:'retained-bash-domain',status:'PASS',codes:targetCodes,stdout:native.stdout,stderr:native.stderr});
}
await writeFile(join(base,'report.json'),JSON.stringify({qualityAssessed:false,normalization:'Compare rule codes/counts for domain wording adaptations; patch final bytes exact, zero normalization.',results},null,2)+'\n');
console.log(JSON.stringify({passed:results.length,report:join(base,'report.json')}));
