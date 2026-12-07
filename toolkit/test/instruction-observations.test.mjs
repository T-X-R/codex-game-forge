import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readdir,rm,symlink,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {observeSkillInstructions,observeAgentInstructions,observeCompatibility} from '../dist/instruction-observations.js';
async function fixture(t){const root=await realpath(await mkdtemp(join(tmpdir(),'studio-instructions-')));t.after(()=>rm(root,{recursive:true,force:true}));return root;}
async function put(root,path,text){await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),text);}
const skill=(name,body,description='Review game rules')=>`---\nname: ${name}\ndescription: ${description}\n---\n${body}`;
const role=(name,description,body='Read inputs and return findings.')=>`name = "${name}"\ndescription = "${description}"\ndeveloper_instructions = '''\n${body}\n'''\n`;

test('skill observations count complete references, distinct headings and exact words without semantic grades',async t=>{
 const root=await fixture(t);const name='game-studio-demo';
 await put(root,`.agents/skills/${name}/SKILL.md`,skill(name,'## Phase 1: Inspect\nPASS PASSAGE NO-GO\n```md\n## Phase 9: Example\n```\n## Next steps\nNext step: $game-studio-next\n'));
 await put(root,`.agents/skills/${name}/references/nested/more.md`,'## Phase 1: Inspect\n## 2. Review\nFAIL\nFollow-up: $game-studio-next\n');
 await put(root,'.agents/skills/game-studio-next/SKILL.md',skill('game-studio-next','# Next\n'));
 const result=await observeSkillInstructions(root,{skill:name});const record=result.skills[0];
 assert.equal(record.filesRead,2);assert.equal(record.structure.phaseCount,2);assert.equal(record.structure.h2Total,4);
 assert.equal(record.verdictWords.PASS,1);assert.equal(record.verdictWords['NO-GO'],1);assert.equal(record.verdictWords.FAIL,1);
 assert.deepEqual(record.handoff.allSkills,['game-studio-next']);assert.equal(record.handoff.allNextPhrases,3);
 assert.equal(result.behaviorVerified,false);assert.equal(result.qualityAssessed,false);assert.equal(record.metadata.state,'parsed');
 assert.equal(Object.hasOwn(result,'verdict'),false);
});

test('missing entrypoints, unsafe references and malformed metadata have explicit denominators',async t=>{
 const root=await fixture(t);await mkdir(join(root,'.agents/skills/game-studio-empty'),{recursive:true});
 await put(root,'.agents/skills/game-studio-bad/SKILL.md','---\nname: [bad\n---\n## Actual heading\n');
 const outside=await fixture(t);await put(outside,'secret.md','SECRET');
 await symlink(join(outside,'secret.md'),join(root,'.agents/skills/game-studio-bad/leak.md'),'file');
 const result=await observeSkillInstructions(root);
 assert.equal(result.discovered,2);assert.equal(result.checked,1);assert.equal(result.skills.find(s=>s.name==='game-studio-bad').metadata.state,'invalid');
 assert.ok(result.unassessed.some(x=>x.path.endsWith('leak.md')));assert.ok(result.unassessed.some(x=>x.path.endsWith('SKILL.md')));
 assert.equal((await observeSkillInstructions(root,{skill:'game-studio-absent'})).checked,0);
 await assert.rejects(observeSkillInstructions(root,{skill:'../bad'}),{code:'INVALID_ARGUMENT'});
});

test('role overlap uses source distinctive-word Jaccard and reports delegation blocks with physical lines',async t=>{
 const root=await fixture(t);const definitions={alpha:'combat damage frames precision',beta:'combat damage armor',gamma:'visual shader rendering',delta:'narrative dialogue characters'};
 for(const [name,description] of Object.entries(definitions))await put(root,`.codex/agents/game-studio-${name}.toml`,role(`game-studio-${name}`,description,name==='alpha'?'Ask the user to confirm.\nNo question tool; return issues.':'Read and report.'));
 await put(root,'.agents/skills/game-studio-demo/SKILL.md',skill('game-studio-demo','## Delegate\nDelegate to game-studio-alpha to review inputs.\nReturn output. Do not write. Recheck your work.\n```md\n## Example\nSpawn game-studio-beta to review.\n```\n'));
 const result=await observeAgentInstructions(root);const pair=result.overlap.pairs.find(p=>p.a==='game-studio-alpha'&&p.b==='game-studio-beta');
 assert.equal(pair.jaccard,0.4);assert.deepEqual(pair.shared,['combat','damage']);assert.equal(result.overlap.commonLimit,2);
 assert.equal(result.delegations.length,1);assert.deepEqual(result.delegations[0].roles,['game-studio-alpha']);assert.equal(result.delegations[0].line,5);
 assert.ok(result.delegations[0].markers.objective>=2);assert.ok(result.roles.find(r=>r.name==='game-studio-alpha').notes.some(n=>n.kind==='asks-user'));
 const filtered=await observeAgentInstructions(root,{role:'game-studio-beta'});assert.equal(filtered.roles.length,1);assert.equal(filtered.delegations.length,0);assert.equal(filtered.overlap.population,4);
});

test('compatibility inventory deduplicates construct lines and does not read personal files or execute inspected text',async t=>{
 const root=await fixture(t);await put(root,'.agents/skills/game-studio-demo/SKILL.md',skill('game-studio-demo','AskUserQuestion AskUserQuestion\n!`touch SHOULD_NOT_EXIST`\n$ARGUMENTS $1\n'));
 await put(root,'.codex/agents/game-studio-alpha.toml',role('game-studio-alpha','Review rules'));
 await put(root,'AGENTS.md','@docs/public.md\n`@docs/private.md`\n<!-- @docs/private.md -->\n```md\n@docs/private.md\n```\n');
 await put(root,'docs/public.md','Use $game-studio-demo and AskUserQuestion\n');await put(root,'docs/private.md','SECRET');
 await put(root,'.codex/config.local.toml','SECRET AskUserQuestion');await put(root,'.claude/skills/old/SKILL.md','AskUserQuestion');
 const result=await observeCompatibility(root);const count=result.counts.find(x=>x.construct==='AskUserQuestion');
 assert.equal(count.hits,2);assert.equal(count.files,2);assert.ok(result.found.some(x=>x.construct==='@import'&&x.line===1));
 assert.ok(result.counts.some(x=>x.construct==='TodoWrite'&&x.hits===0));assert.ok(!result.readFiles.some(x=>/private|local|\.claude/.test(x.path)));
 assert.equal(result.behaviorVerified,false);assert.ok(!(await readdir(root)).includes('SHOULD_NOT_EXIST'));
 const selected=await observeCompatibility(root,{skill:'game-studio-demo'});assert.equal(selected.readFiles.length,1);assert.equal(selected.counts.find(x=>x.construct==='AskUserQuestion').hits,1);
});

test('public native config and hook payload features retain locations while invalid settings remain unassessed',async t=>{
 const root=await fixture(t);await put(root,'.codex/config.toml','approval_policy = "on-request"\n[features]\nmulti_agent = true\n');
 await put(root,'.codex/hooks.json','{"hooks":{"SessionStart":[{"matcher":"startup","hooks":[{"type":"command","command":"never-run"}]}]}}');
 await put(root,'toolkit/src/hooks/example.ts','const field = "agent_id"; const answer = "systemMessage";\n');
 const result=await observeCompatibility(root);
 assert.ok(result.found.some(x=>x.construct==='hook:SessionStart[startup]'));assert.ok(result.found.some(x=>x.construct==='hook-payload:agent_id'));
 assert.ok(result.found.some(x=>x.construct==='settings:approval_policy'&&x.line===1));
 assert.ok(result.found.some(x=>x.construct==='settings:features'&&x.line===2));
 await put(root,'.codex/hooks.json','{bad json');const bad=await observeCompatibility(root);assert.ok(bad.unassessed.some(x=>x.path==='.codex/hooks.json'));
 assert.ok((await observeAgentInstructions(root,{role:'game-studio-missing'})).unassessed.some(x=>x.path.includes('missing')));
});

test('unsupported legacy role fields retain calculable declarations without inventing native grants or preloads',async t=>{
 const root=await fixture(t);
 await put(root,'.codex/agents/game-studio-alpha.toml',role('game-studio-alpha','Review rules')+'tools = "Agent(game-studio-beta), Read"\ndisallowedTools = ["Bash(rm*)"]\nmemory = "project"\nskills = ["game-studio-demo", "game-studio-missing"]\n');
 await put(root,'.agents/skills/game-studio-demo/SKILL.md',skill('game-studio-demo','# Demo\n'));
 await put(root,'.agents/skills/game-studio-demo/agents/openai.yaml','policy:\n  allow_implicit_invocation: false\n');
 const result=await observeAgentInstructions(root);const legacy=result.roles[0].legacyMetadata;
 assert.deepEqual(legacy.typedAgents,['Agent(game-studio-beta)']);assert.deepEqual(legacy.scopedDisallowed,['Bash(rm*)']);
 assert.deepEqual(legacy.memoryToolsNotListed,['Write','Edit']);assert.equal(legacy.effectiveToolGrantsAssessed,false);
 assert.equal(legacy.declaredSkills[0].allowImplicitInvocation,false);assert.equal(legacy.declaredSkills[1].exists,false);
 assert.ok(result.roles[0].notes.some(note=>note.kind==='declared-skill'&&note.detail.includes('missing')));
 const inventory=await observeCompatibility(root,{role:'game-studio-alpha'});
 for(const construct of ['Agent-tool','agent-type-list','tools-string'])assert.ok(inventory.found.some(hit=>hit.construct===construct&&hit.line===6));
});


test('empty roots and transitive imports into already grouped docs report actual scope',async t=>{
 const root=await fixture(t);const empty=await observeCompatibility(root);assert.equal(empty.filesRead,0);assert.equal(empty.found.length,0);
 const absent=await observeCompatibility(join(root,'missing-root'));assert.equal(absent.complete,false);assert.ok(absent.unassessed.some(item=>item.path===''));
 await put(root,'AGENTS.md','@studio/docs/entry.md\n@.codex/config.local.toml\n');
 await put(root,'studio/docs/entry.md','@../../docs/leaf.md\n');await put(root,'docs/leaf.md','AskUserQuestion\n');
 await put(root,'.codex/config.local.toml','SECRET');const observed=await observeCompatibility(root);
 assert.ok(observed.found.some(item=>item.construct==='AskUserQuestion'&&item.path==='docs/leaf.md'));
 assert.ok(observed.unassessed.some(item=>item.path==='.codex/config.local.toml'));assert.ok(!observed.readFiles.some(item=>item.path==='.codex/config.local.toml'));
});
