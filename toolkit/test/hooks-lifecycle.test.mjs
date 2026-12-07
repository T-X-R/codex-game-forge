import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir, rm, realpath, symlink, utimes } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { lifecycleHandler, registerAgentArtifact } from '../dist/hooks/lifecycle.js';
import { startupHandler } from '../dist/hooks/startup.js';
import { hookOutput } from '../dist/hooks/output.js';

async function fixture(t, config = 'schema_version: 1\nengine:\n  name: Web\n') {
 const root = await realpath(await mkdtemp(join(tmpdir(), 'studio-lifecycle-')));
 t.after(() => rm(root,{recursive:true,force:true}));
 await writeFile(join(root,'project.yaml'),config);
 return root;
}
async function put(root,path,text='') { await mkdir(join(root,path,'..'),{recursive:true}); await writeFile(join(root,path),text); }
const event=(root,event,extra={})=>({event,sessionId:'session-a',cwd:root,...extra});
const start=(root,id,extra={})=>event(root,'SubagentStart',{agentId:id,agentType:'game-studio-qa-tester',...extra});
const stop=(root,id,extra={})=>event(root,'SubagentStop',{agentId:id,agentType:'game-studio-qa-tester',stopHookActive:false,...extra});
async function events(root) { const dir=join(root,'production/session-logs/events'); return Promise.all((await readdir(dir)).filter(n=>n.startsWith('lifecycle-')).map(async n=>JSON.parse(await readFile(join(dir,n),'utf8')))); }

test('startup retains base Git/config/sprint context with session state off, without writes',async t=>{
 const root=await fixture(t,'schema_version: 1\nengine:\n  name: Web\nmodes:\n  rigor: standard\nfeatures:\n  session_state: off\n');
 execFileSync('git',['init','--quiet','--initial-branch=demo'],{cwd:root});
 await put(root,'src/game.js','// TODO tune\n// FIXME collision\n');
 await put(root,'production/session-state/active.md','<!-- CHECKPOINT -->\nSECRET RECOVERY\n<!-- /CHECKPOINT -->\n');
 await put(root,'production/sprints/sprint-002.md','older'); await put(root,'production/sprints/sprint-001.md','newer');
 await utimes(join(root,'production/sprints/sprint-002.md'),new Date(1000),new Date(1000));
 await put(root,'production/qa/bug-001.md','**Status:** Closed\n'); await put(root,'production/qa/bug-002.md','**Status:** Open\n');
 const result=await startupHandler.run(event(root,'SessionStart',{source:'startup'}),root);
 assert.match(result.context,/Branch: demo/); assert.match(result.context,/Review mode: lean/);
 assert.match(result.context,/sprint-001/); assert.match(result.context,/Open bugs: 1/);
 assert.match(result.context,/1 TODO/); assert.doesNotMatch(result.context,/SECRET RECOVERY/);
 await assert.rejects(readdir(join(root,'production/session-logs')), {code:'ENOENT'});
});

test('startup surfaces malformed recovery and config without hiding base context',async t=>{
 const root=await fixture(t); await put(root,'production/session-state/active.md','<!-- CHECKPOINT -->\nunclosed narrative');
 const result=await startupHandler.run(event(root,'SessionStart',{source:'compact'}),root);
 assert.match(result.context,/checkpoint.*NOT ASSESSED|NOT ASSESSED.*[Cc]heckpoint/); assert.doesNotMatch(result.context,/unclosed narrative/);
 await writeFile(join(root,'project.yaml'),'modes: [broken\n');
 const invalid=await startupHandler.run(event(root,'SessionStart',{source:'resume'}),root);
 assert.match(invalid.context,/configuration.*NOT ASSESSED|NOT ASSESSED.*[Cc]onfiguration/);
 assert.match(invalid.context,/Session Context/); assert.doesNotMatch(invalid.context,/NEW PROJECT/);
});

test('startup detects source gaps and does not prescribe optional docs or planning at minimal',async t=>{
 const root=await fixture(t,'schema_version: 1\nengine:\n  name: Web\nmodes:\n  rigor: standard\nproject:\n  stage: Concept\n');
 for(let i=0;i<102;i++)await put(root,`src/gameplay/combat/f${i}.ts`,'export {};\n');
 await mkdir(join(root,'src/core'),{recursive:true}); await mkdir(join(root,'prototypes/experiment'),{recursive:true});
 await put(root,'production/epics/epic-a/story-001.md','Status: Ready');
 const first=await startupHandler.run(event(root,'SessionStart',{source:'startup'}),root);
 assert.match(first.context,/sparse design/);assert.match(first.context,/combat.*no design|no design.*combat/);
 assert.match(first.context,/undocumented prototype/);assert.match(first.context,/no production planning/);
 assert.match(first.context,/stage.*Concept.*stories/);
 await writeFile(join(root,'project.yaml'),'engine:\n  name: Web\nmodes:\n  rigor: minimal\n');
 const minimal=await startupHandler.run(event(root,'SessionStart',{source:'startup'}),root);
 assert.match(minimal.context,/undocumented prototype/); assert.doesNotMatch(minimal.context,/sparse design|no design doc|no production planning|gate-check/);
});

test('concurrent starts are preserved, duplicate identities counted once, cost is spawn counts only',async t=>{
 const root=await fixture(t);
 await Promise.all([lifecycleHandler.run(start(root,'child-1'),root),lifecycleHandler.run(start(root,'child-2'),root)]);
 await lifecycleHandler.run(start(root,'child-1'),root);
 await lifecycleHandler.run(start(root,'child-3',{sessionId:'other'}),root);
 await lifecycleHandler.run(event(root,'Stop',{turnId:'turn-1',stopHookActive:true}),root);
 const records=await events(root);assert.equal(records.filter(e=>e.event==='SubagentStart'&&e.sessionId==='session-a').length,2);
 const cost=await readFile(join(root,'production/session-logs/session-cost.md'),'utf8');
 assert.match(cost,/Spawns.*2|spawns.*2/); assert.match(cost,/NOT ASSESSED.*(?:token|monetary)|(?:token|monetary).*NOT ASSESSED/);
 assert.doesNotMatch(cost,/\$\d/);
 assert.equal(hookOutput('Stop',await lifecycleHandler.run(event(root,'Stop',{turnId:'turn-1',stopHookActive:true}),root)).hookSpecificOutput,undefined);
});

test('Stop archives changed state once, retains active bytes, and never invents agent success',async t=>{
 const root=await fixture(t);const text='<!-- CHECKPOINT -->\n**Current task:** Keep working\n<!-- /CHECKPOINT -->\nUser notes\n';
 await put(root,'production/session-state/active.md',text);
 await lifecycleHandler.run(event(root,'Stop',{turnId:'t1',stopHookActive:false}),root);
 await lifecycleHandler.run(event(root,'Stop',{turnId:'t2',stopHookActive:false}),root);
 assert.equal(await readFile(join(root,'production/session-state/active.md'),'utf8'),text);
 assert.equal((await readdir(join(root,'production/session-logs/state-archives'))).length,1);
 const reply=await lifecycleHandler.run(stop(root,'child-unregistered',{lastAssistantMessage:'SUCCESS I wrote everything'}),root);
 assert.match(reply.warning,/NOT ASSESSED/);
 assert.equal((await events(root)).find(e=>e.agentId==='child-unregistered').outcome,'not_assessed');
});

test('compaction duplicates use actual turn identity and missing identity remains explicit',async t=>{
 const root=await fixture(t);const input=event(root,'PreCompact',{turnId:'turn-1',trigger:'auto'});
 await lifecycleHandler.run(input,root);await lifecycleHandler.run(input,root);
 assert.equal((await events(root)).filter(e=>e.event==='PreCompact').length,1);
 const unknown=await lifecycleHandler.run(event(root,'PreCompact',{trigger:'auto'}),root);
 assert.match(unknown.warning,/identity.*(?:insufficient|unavailable)|deduplication.*NOT ASSESSED/);
 assert.equal(hookOutput('PreCompact',unknown).hookSpecificOutput,undefined);
});

test('explicit artifact contracts check files independently of claimed success or state toggle',async t=>{
 const root=await fixture(t,'features:\n  session_state: off\n');
 await registerAgentArtifact(root,{sessionId:'session-a',agentId:'a',path:'production/review.md'});
 assert.match((await lifecycleHandler.run(stop(root,'a'),root)).warning,/missing.*production\/review|production\/review.*missing/);
 await put(root,'production/review.md','report');
 const present=await lifecycleHandler.run(stop(root,'a'),root);assert.match(present.warning,/exists|present/);assert.match(present.warning,/quality|acceptance/);
 assert.equal((await registerAgentArtifact(root,{sessionId:'session-a',agentId:'a',path:'production/review.md'})).duplicate,true);
 await assert.rejects(registerAgentArtifact(root,{sessionId:'session-a',agentId:'a',path:'docs/other.md'}),{code:'FILE_CONFLICT'});
 await assert.rejects(registerAgentArtifact(root,{sessionId:'session-a',agentId:'b',path:'../outside.md'}),{code:'UNSAFE_PATH'});
 await assert.rejects(registerAgentArtifact(root,{sessionId:'session-a',agentId:'b',path:'docs/<path>.md'}));
});

test('late contract registration reports earlier unassessed stop, cannot rewrite it as a pass',async t=>{
 const root=await fixture(t);await lifecycleHandler.run(stop(root,'late'),root);
 const registered=await registerAgentArtifact(root,{sessionId:'session-a',agentId:'late',path:'docs/report.md'});
 assert.equal(registered.late,true);assert.match(registered.warning,/earlier|already/);
 assert.equal((await events(root)).find(e=>e.agentId==='late').outcome,'not_assessed');
});

test('state off disables audit/archive/compaction writes while unsafe event destinations are rejected',async t=>{
 const root=await fixture(t,'features:\n  session_state: off\n');
 await lifecycleHandler.run(start(root,'child'),root);await lifecycleHandler.run(event(root,'PreCompact',{turnId:'t',trigger:'manual'}),root);
 await lifecycleHandler.run(event(root,'Stop',{turnId:'t',stopHookActive:false}),root);
 await assert.rejects(readdir(join(root,'production')),{code:'ENOENT'});
 await writeFile(join(root,'project.yaml'),'{}\n');const outside=await fixture(t);
 await mkdir(join(root,'production'));await symlink(outside,join(root,'production/session-logs'),process.platform==='win32'?'junction':'dir');
 await assert.rejects(lifecycleHandler.run(start(root,'bad'),root),{code:'UNSAFE_PATH'});
 assert.deepEqual(await readdir(outside),['project.yaml']);
});


test('legacy recovery and configuration are surfaced without fake migration, and custom invalid roots are not Fresh',async t=>{
 const root=await fixture(t);await rm(join(root,'project.yaml'));
 await put(root,'production/session-state/active.md','# Historical notes\nKeep this context\n');
 await put(root,'production/review-mode.txt','solo\n');
 const result=await startupHandler.run(event(root,'SessionStart',{source:'resume'}),root);
 assert.match(result.context,/Legacy notes preview/);assert.match(result.context,/Keep this context/);
 assert.match(result.context,/Legacy configuration without project.yaml/);assert.doesNotMatch(result.context,/NEW PROJECT/);
 await writeFile(join(root,'project.yaml'),'engine:\n  code_root: ../escape\n');
 const invalid=await startupHandler.run(event(root,'SessionStart',{source:'startup'}),root);
 assert.match(invalid.context,/Code root: NOT ASSESSED/);assert.doesNotMatch(invalid.context,/NEW PROJECT/);
});

test('resumed child stop with changed message remains a separate uncertain observation',async t=>{
 const root=await fixture(t);
 await lifecycleHandler.run(stop(root,'resumed',{lastAssistantMessage:'first result'}),root);
 await lifecycleHandler.run(stop(root,'resumed',{lastAssistantMessage:'second result'}),root);
 await lifecycleHandler.run(stop(root,'resumed',{lastAssistantMessage:'second result'}),root);
 const records=(await events(root)).filter(e=>e.event==='SubagentStop');
 assert.equal(records.length,2);assert.ok(records.every(e=>e.outcome==='not_assessed'&&e.identityQuality==='delivery-or-content-only'));
});


test('recovery accepts both source branch label forms and does not warn for template placeholders',async t=>{
 const root=await fixture(t);execFileSync('git',['init','--quiet','--initial-branch=current'],{cwd:root});
 for(const label of ['**Branch:**','**Branch**:']){
  await put(root,'production/session-state/active.md',`<!-- CHECKPOINT -->\n${label} \`old-branch\`\n<!-- /CHECKPOINT -->\n`);
  assert.match((await startupHandler.run(event(root,'SessionStart',{source:'resume'}),root)).context,/Checkpoint branch old-branch differs from current branch current/);
 }
 await put(root,'production/session-state/active.md','<!-- CHECKPOINT -->\n**Branch:** [branch]\n<!-- /CHECKPOINT -->\n');
 assert.doesNotMatch((await startupHandler.run(event(root,'SessionStart',{source:'resume'}),root)).context,/differs from|Checkpoint records branch/);
});


test('Stop records actual staged and untracked Git observations without attributing them to the session',async t=>{
 const root=await fixture(t);execFileSync('git',['init','--quiet','--initial-branch=main'],{cwd:root});
 await put(root,'tracked.txt','staged');await put(root,'loose.txt','untracked');
 execFileSync('git',['add','tracked.txt'],{cwd:root});
 await lifecycleHandler.run(event(root,'Stop',{turnId:'git-turn',stopHookActive:false}),root);
 const record=(await events(root)).find(e=>e.event==='Stop');
 assert.match(record.git.modified,/A  tracked.txt/);assert.match(record.git.modified,/\?\? loose.txt/);
 assert.equal(record.git.commits,null);assert.match(record.git.note,/not proof/);
});
