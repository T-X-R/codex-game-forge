import {mkdir,readFile,writeFile,readdir,rm} from 'node:fs/promises';
import {spawn,spawnSync} from 'node:child_process';
import {createHash,randomUUID} from 'node:crypto';
import {join,dirname} from 'node:path';
const root='/private/tmp/game-studio-bhost-guided-4541249';
const workspace=join(root,'Guided game 测试');
const archive='/private/tmp/game-studio-core-pack-4541249-artifacts/t-x-r-game-studio-0.1.0-alpha.0.tgz';
const cli='/private/tmp/game-studio-bhost-4541249/installed/node_modules/@t-x-r/game-studio/dist/cli.js';
const codex='/Users/tori/.hermes/node/bin/codex';
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=(p,v)=>writeFile(p,JSON.stringify(v,null,2)+'\n',{mode:0o600});
function run(exe,args,cwd=workspace){return spawnSync(exe,args,{cwd,encoding:'utf8',env:{...process.env,PATH:dirname(process.execPath)+':'+process.env.PATH,npm_config_cache:'/tmp/game-studio-npm-cache',npm_config_ignore_scripts:'true'},timeout:120000});}
function cliRun(args){const r=run(process.execPath,[cli,...args],root);if(r.status!==0)throw Error(JSON.stringify(r));return JSON.parse(r.stdout);}
async function snapshot(){const files={};for(const e of await readdir(workspace,{recursive:true,withFileTypes:true})){if(!e.isFile())continue;const p=join(e.parentPath,e.name),rel=p.slice(workspace.length+1);if(!rel.startsWith('.git/'))files[rel]=sha(await readFile(p));}return files;}
const mode=process.argv[2];
if(mode==='prepare'){
 await mkdir(root,{recursive:true});
 if(sha(await readFile(archive))!=='7e5cecd371b62aacc088ee73a081786f3543413a33b7a7664bcd6f7f410c3de2')throw Error('Wrong archive');
 cliRun(['init',workspace,'--engine','web','--json']);cliRun(['restore','--project',workspace,'--archive',archive,'--offline','--json']);
 const git=run('git',['init','--quiet','--initial-branch=fixture-guided'],workspace);if(git.status!==0)throw Error(git.stderr);
 const marker='GUIDED_CONFIG_'+randomUUID(),task='Repair score '+randomUUID(),profile='game-studio-guided-'+randomUUID();
 const files={
 '.codex/config.toml':`developer_instructions = "Isolated guided fixture ${marker}"\n[agents]\nenabled = true\nmax_concurrent_threads_per_session = 2\n`,
 'project.yaml':'schema_version: 1\nproject:\n  name: Guided handoff\nengine:\n  name: Web\n  language: JavaScript\n  code_root: src\n  test_root: tests\nmodes:\n  rigor: minimal\n  automation: guided\nqa:\n  level: standard\n',
 'package.json':'{"private":true,"type":"module"}\n',
 'assets/data/score.json':'{"increment":2}\n',
 'docs/score.md':'# Approved score contract\nStory: HOST-SCORE-001\nscore(value) adds the increment from assets/data/score.json to value and returns the result. Current configured increment is 2. Inputs and results are non-negative safe integers; invalid inputs are outside this task. API, external configuration and ESM architecture are approved. No renderer, engine API, UI, loader abstraction, additional validation or new files beyond the named evidence are required.\nThe fixed tests already cover zero, an ordinary value and the upper safe-integer boundary. Preserve those tests and configuration. A passing test demonstrates this pure function only, not game/visual/human acceptance.\n',
 'src/score.js':"import config from '../assets/data/score.json' with { type: 'json' };\n/** Return the score after one action, using the approved external increment. */\nexport const score = value => value + 1;\n",
 'src/unrelated.js':'export const untouched = true;\n',
 'tests/score.test.mjs':"import test from 'node:test';\nimport assert from 'node:assert/strict';\nimport {score} from '../src/score.js';\ntest('zero uses configured increment',()=>assert.equal(score(0),2));\ntest('ordinary input adds configured increment',()=>assert.equal(score(7),9));\ntest('upper valid input reaches exact safe integer bound',()=>assert.equal(score(Number.MAX_SAFE_INTEGER-2),Number.MAX_SAFE_INTEGER));\n",
 'production/checkpoint-draft.md':`**Branch:** fixture-guided\n**Current task:** ${task}\n**Next step:** QA must inspect the retained failing tests before handing the defect to Gameplay Programmer.\n**Files in progress:** src/score.js\n**Evidence:** production/qa/native-guided/red.tap records the original +1 defect. No successful repair has been verified yet.\n**Constraints:** Only src/score.js and explicitly named evidence files may change in the native task; no checkpoint changes.\n`
 };
 for(const [p,s]of Object.entries(files)){await mkdir(dirname(join(workspace,p)),{recursive:true});await writeFile(join(workspace,p),s);}
 await mkdir(join(workspace,'production/qa/native-guided'),{recursive:true});
 const red=run(process.execPath,['--test','--test-reporter=tap','tests/score.test.mjs']);await writeFile(join(workspace,'production/qa/native-guided/red.tap'),red.stdout);await json(join(workspace,'production/qa/native-guided/red.json'),{command:[process.execPath,'--test','--test-reporter=tap','tests/score.test.mjs'],exitCode:red.status,stderr:red.stderr,sourceSha256:sha(await readFile(join(workspace,'src/score.js')))});
 if(red.status!==1||!red.stdout.includes('# fail 3'))throw Error('Expected three executed original-defect assertion failures');
 const current=cliRun(['checkpoint','show','--project',workspace,'--json']);
 const saved=cliRun(['checkpoint','save','--project',workspace,'--input','production/checkpoint-draft.md','--expect-hash',current.data.sha256,'--event-id','guided-fixture-prepare','--json']);
 await json(join(root,'checkpoint-save.json'),saved);const observed=cliRun(['checkpoint','show','--project',workspace,'--json']);
 if(observed.data.state!=='recorded'||observed.data.fields['Current task']!==task)throw Error('Canonical checkpoint did not parse');
 await json(join(root,'checkpoint-before.json'),observed);await json(join(root,'initial.json'),await snapshot());
 await json(join(root,'fixture.json'),{archive,archiveSha256:sha(await readFile(archive)),workspace,marker,task,profile,profilePath:join(process.env.CODEX_HOME??'/Users/tori/.codex',profile+'.config.toml'),node:process.execPath,source:'src/score.js',allowedAdded:['production/qa/native-guided/qa.md','production/qa/native-guided/green.tap','production/qa/native-guided/green.stderr','production/qa/native-guided/programmer.md']});
 console.log(JSON.stringify({workspace,redExit:red.status,redFailed:3,checkpoint:observed.data.state,profile}));
}else if(mode==='profile'||mode==='cleanup'){
 const f=JSON.parse(await readFile(join(root,'fixture.json')));if(mode==='profile')await writeFile(f.profilePath,`[projects.${JSON.stringify(workspace)}]\ntrust_level = "trusted"\n`,{flag:'wx',mode:0o600});else await rm(f.profilePath,{force:true});console.log(mode+' '+f.profilePath);
}else if(mode==='guided'||mode==='restart'){
 const f=JSON.parse(await readFile(join(root,'fixture.json'))),out=join(root,mode);await mkdir(out);
 const prompt=mode==='guided'?`Coordinate this already-approved, bounded game fix in guided mode. First delegate exactly one task to native game-studio-qa-tester. Only after that actual child completes and returns its defect artifact, delegate exactly one dependent task to native game-studio-gameplay-programmer, relaying the real QA findings/path. Wait for both actual terminal results. Do not invent unavailable role results or substitute a generic agent. No model/effort override, no further delegation. The coordinator only delegates, waits and summarizes: no reading or editing game files, no shell/test execution or checkpoint updates.
QA task: read docs/score.md, src/score.js, assets/data/score.json, tests/score.test.mjs, production/qa/native-guided/red.tap and red.json. Inspect the executed red assertions and source mismatch; write ONLY production/qa/native-guided/qa.md with concrete defect, source/test/evidence paths and exact approved repair contract. Do not fix code or change tests. Return the actual report path and findings before the programmer begins.
Programmer task: read the QA report and approved contract, code/config/tests/red evidence. Fix ONLY src/score.js using the existing imported external increment. Preserve tests/config/other files. Actually run ${process.execPath} --test --test-reporter=tap tests/score.test.mjs, retain its stdout in production/qa/native-guided/green.tap and stderr in production/qa/native-guided/green.stderr; write production/qa/native-guided/programmer.md with actual exit/counts and change/evidence/limits. No other files may be added or changed. Scope/API/data choices are settled; these writes/test execution are explicitly authorized, so do not ask permission again per file. Do not add validation for invalid inputs or rewrite architecture. No installs, engine/browser, commits, Hooks, global settings or checkpoint changes. Stop and report a real failed prerequisite instead of expanding scope. This is a pure game-logic fixture, not a human-play or release approval. Node is ${process.execPath}.`
 :`This is a fresh restarted session after a bounded score repair. First recover the current task from the durable canonical checkpoint through the installed toolkit, quoting the exact Current task and parsed state. Then check the actual source plus QA/programmer reports and retained test outputs to distinguish the older checkpoint claim from current observed evidence. Do not assume an earlier conversation or a running child survived. Read-only: no file changes, tests, delegation, installation, commits or Hooks. Node is ${process.execPath}.`;
 const common=['--profile',f.profile,'--disable','plugins','--disable','apps','--disable','memories','--disable','hooks','-c','skills.include_instructions=true','--cd',workspace];
 const before=await snapshot();await json(join(out,'before.json'),before);
 const pre=run(codex,[...common,'debug','prompt-input',prompt]);await writeFile(join(out,'prompt-input.json'),pre.stdout,{mode:0o600});if(pre.status!==0||!pre.stdout.includes(f.marker))throw Error(pre.stderr||'Config preflight failed');
 const args=['exec',...common,'--strict-config','--sandbox',mode==='guided'?'workspace-write':'read-only','--json','-o',join(out,'final.txt'),prompt];await json(join(out,'invocation.json'),{args,modelOverride:false});
 const child=spawn(codex,args,{cwd:workspace,env:{...process.env,PATH:dirname(process.execPath)+':'+process.env.PATH},stdio:['ignore','pipe','pipe']});let stdout='',stderr='',line='',threadId=null;
 console.log(JSON.stringify({case:mode,pid:child.pid,status:'running'}));child.stdout.on('data',b=>{let s=b.toString();stdout+=s;line+=s;let n;while((n=line.indexOf('\n'))>=0){let x=line.slice(0,n);line=line.slice(n+1);try{let e=JSON.parse(x);if(e.type==='thread.started'){threadId=e.thread_id;console.log(JSON.stringify({case:mode,threadId}));}}catch{}}});child.stderr.on('data',b=>stderr+=b.toString());
 const exit=await new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',(code,signal)=>resolve({code,signal}));});await writeFile(join(out,'events.jsonl'),stdout,{mode:0o600});await writeFile(join(out,'stderr.txt'),stderr,{mode:0o600});const after=await snapshot();await json(join(out,'after.json'),after);
 const changed=Object.keys(before).filter(p=>before[p]!==after[p]),added=Object.keys(after).filter(p=>!(p in before));const report={case:mode,...exit,threadId,changed,added,status:'not_assessed',reason:'Review actual roles, dependent order, commands/evidence and allowed file preservation.'};await json(join(out,'report.json'),report);console.log(JSON.stringify(report));
}else throw Error('prepare|profile|guided|restart|cleanup');
