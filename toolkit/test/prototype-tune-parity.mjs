// Manual retained-source comparison, not part of the ordinary regression suite.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { applyPrototypeTune, addPrototypeTune } from '../dist/prototype-tune.js';
const root=resolve(process.argv[2]??'..');
const artifact=await mkdtemp(join(tmpdir(),'studio-tune-parity-'));
const today=spawnSync('date',['+%Y-%m-%d'],{encoding:'utf8'}).stdout.trim();
const config='// Question: Jump?\nwindow.CONFIG = {\n  jump: { value: 3, min: 1, max: 8, step: 0.25 }, // tiles\n  mode: { value: "calm", options: ["calm", "fast"] },\n};\n';
const page='<!-- PROTOTYPE - NOT FOR PRODUCTION -->\n<!-- Question: Jump? -->\n<!-- Date: 2026-01-01 -->\n<title>A &amp; B</title>\n';
const cases=[
 {name:'set',lines:['Tuned in the panel: demo','jump 3 → 4'],why:'snappier'},
 {name:'statuses',lines:['jump 2 -> 3','jump 2 -> 4','jump 3 -> 9','absent 0 -> 1','broken','mode calm -> fast']},
 {name:'widen',lines:['jump 3 -> 10'],why:'more jump',widen:true,said:true},
 {name:'crlf',lines:['jump 3 -> .5'],widen:true,config:config.replaceAll('\n','\r\n'),log:'# Existing\r\n'},
 {name:'other-game',lines:['jump 3 -> 4','Tuned in the panel: elsewhere']},
 {name:'multiline',lines:['jump 3 -> 4'],config:config.replace('value: 3,','\n    value: 3,')},
 {name:'grown',grown:true,config:'{\n  "jump": {"value": 3, "min": 1, "max": 8, "step": 1}\n}\n',lines:['jump 3 -> 5']},
 {name:'sequential',lines:['jump 3 -> 4','jump 4 -> 5','jump 4 -> 6']},
];
const results=[];
async function optional(path){try{return await readFile(path,'utf8')}catch(e){if(e.code==='ENOENT')return null;throw e}}
for(const c of cases){
 const legacy=join(artifact,c.name,'legacy'),native=join(artifact,c.name,'native');
 const folder=c.grown?'.':'prototypes/demo';
 const cfg=c.grown?'data/config.json':'config.js',log=c.grown?'design/feel-log.md':'feel-log.md';
 for(const base of [legacy,native]){await mkdir(join(base,folder,c.grown?'data':'assets'),{recursive:true});await writeFile(join(base,folder,cfg),c.config??config);await writeFile(join(base,folder,'index.html'),page);if(c.log)await writeFile(join(base,folder,log),c.log)}
 const args=[join(root,'.claude/scripts/one-shot-tune.sh'),folder,...c.lines,'--root',legacy];
 if(c.why)args.push('--why',c.why);if(c.widen)args.push('--widen');if(c.said)args.push('--said');
 const old=spawnSync('bash',args,{encoding:'utf8'});await writeFile(join(artifact,c.name,'legacy.stdout'),old.stdout);await writeFile(join(artifact,c.name,'legacy.stderr'),old.stderr);
 await writeFile(join(native,'request.json'),JSON.stringify({schemaVersion:1,lines:c.lines,today,...(c.why?{why:c.why}:{}),...(c.widen?{widen:true}:{}),...(c.said?{said:true}:{})}));
 const preview=await applyPrototypeTune(native,folder,'request.json',true);const now=await applyPrototypeTune(native,folder,'request.json',false,preview.planHash);
 // Grown project basename differs because the two isolated roots are named legacy/native;
 // normalize only that declared game observation, never configuration or log content.
 const expected=old.stdout.trimEnd().split('\n').map(line=>line.split('\t'));if(c.grown)expected[0][1]='native';
 const record={case:c.name,sourceExit:old.status,nativeExit:now.exitCode,rowsEqual:JSON.stringify(expected)===JSON.stringify(now.rows),configEqual:await optional(join(legacy,folder,cfg))===await optional(join(native,folder,cfg)),logEqual:await optional(join(legacy,folder,log))===await optional(join(native,folder,log))};
 results.push(record);await writeFile(join(artifact,c.name,'native.json'),JSON.stringify(now,null,2));
}
const oldRoot=join(artifact,'addon','legacy'),newRoot=join(artifact,'addon','native');
for(const base of [oldRoot,newRoot]){await mkdir(join(base,'prototypes/demo'),{recursive:true});await writeFile(join(base,'prototypes/demo/config.js'),config);await writeFile(join(base,'prototypes/demo/index.html'),page)}
const old=spawnSync('bash',[join(root,'.claude/scripts/one-shot-new.sh'),'demo','--add','tune.js','--root',oldRoot],{encoding:'utf8'});
const preview=await addPrototypeTune(newRoot,'demo',true);await addPrototypeTune(newRoot,'demo',false,preview.planHash);
const oldPanel=await readFile(join(oldRoot,'prototypes/demo/tune.js'),'utf8');
const adapted=oldPanel.replaceAll('Claude','Codex').replaceAll(' (one-shot-tune.sh)',' through the authorized tuning workflow').replaceAll('(one-shot-share.sh)','(the package command)').replaceAll('An add-on, never in the first build: one-shot-new.sh <name> --add tune.js copies it in. Wire','An add-on, never in the first build: copy this template only when requested. Wire');
results.push({case:'addon',sourceExit:old.status,rowsEqual:old.stdout.trim()==='added\tprototypes/demo/tune.js',panelEqualAfterDeclaredHostTextAdaptation:adapted===await readFile(join(newRoot,'prototypes/demo/tune.js'),'utf8')});
await writeFile(join(artifact,'report.json'),JSON.stringify({normalizations:['grown-root game observation legacy→native','addon known host text only'],results},null,2));
console.log(JSON.stringify({artifact,results},null,2));
assert.ok(results.every(r=>r.sourceExit===(r.nativeExit??0)&&r.rowsEqual&&r.configEqual!==false&&r.logEqual!==false&&r.panelEqualAfterDeclaredHostTextAdaptation!==false),'Source disagreements retained in report');
