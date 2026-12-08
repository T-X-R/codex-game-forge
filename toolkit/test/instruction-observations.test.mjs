import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readdir,rm,symlink,realpath} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {observeSkillInstructions,observeAgentInstructions} from '../dist/instruction-observations.js';
async function fixture(t){const root=await realpath(await mkdtemp(join(tmpdir(),'studio-instructions-')));t.after(()=>rm(root,{recursive:true,force:true}));return root;}
async function put(root,path,text){await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),text);}
const skill=(name,body,description='Review game rules')=>`---\nname: ${name}\ndescription: ${description}\n---\n${body}`;
const role=(name,description,body='Read inputs and return findings.')=>`name = "${name}"\ndescription = "${description}"\ndeveloper_instructions = '''\n${body}\n'''\n`;

test('skill observations count complete references, distinct headings and exact words without semantic grades',async t=>{
 const root=await fixture(t);const name='game-forge-demo';
 await put(root,`.agents/skills/${name}/SKILL.md`,skill(name,'## Phase 1: Inspect\nPASS PASSAGE NO-GO\n```md\n## Phase 9: Example\n```\n## Next steps\nNext step: $game-forge-next\n'));
 await put(root,`.agents/skills/${name}/references/nested/more.md`,'## Phase 1: Inspect\n## 2. Review\nFAIL\nFollow-up: $game-forge-next\n');
 await put(root,'.agents/skills/game-forge-next/SKILL.md',skill('game-forge-next','# Next\n'));
 const result=await observeSkillInstructions(root,{skill:name});const record=result.skills[0];
 assert.equal(record.filesRead,2);assert.equal(record.structure.phaseCount,2);assert.equal(record.structure.h2Total,4);
 assert.equal(record.verdictWords.PASS,1);assert.equal(record.verdictWords['NO-GO'],1);assert.equal(record.verdictWords.FAIL,1);
 assert.deepEqual(record.handoff.allSkills,['game-forge-next']);assert.equal(record.handoff.allNextPhrases,3);
 assert.equal(result.behaviorVerified,false);assert.equal(result.qualityAssessed,false);assert.equal(record.metadata.state,'parsed');
 assert.equal(Object.hasOwn(result,'verdict'),false);
});

test('missing entrypoints, unsafe references and malformed metadata have explicit denominators',async t=>{
 const root=await fixture(t);await mkdir(join(root,'.agents/skills/game-forge-empty'),{recursive:true});
 await put(root,'.agents/skills/game-forge-bad/SKILL.md','---\nname: [bad\n---\n## Actual heading\n');
 const outside=await fixture(t);await put(outside,'secret.md','SECRET');
 await symlink(join(outside,'secret.md'),join(root,'.agents/skills/game-forge-bad/leak.md'),'file');
 const result=await observeSkillInstructions(root);
 assert.equal(result.discovered,2);assert.equal(result.checked,1);assert.equal(result.skills.find(s=>s.name==='game-forge-bad').metadata.state,'invalid');
 assert.ok(result.unassessed.some(x=>x.path.endsWith('leak.md')));assert.ok(result.unassessed.some(x=>x.path.endsWith('SKILL.md')));
 assert.equal((await observeSkillInstructions(root,{skill:'game-forge-absent'})).checked,0);
 await assert.rejects(observeSkillInstructions(root,{skill:'../bad'}),{code:'INVALID_ARGUMENT'});
});

test('role overlap uses source distinctive-word Jaccard and reports delegation blocks with physical lines',async t=>{
 const root=await fixture(t);const definitions={alpha:'combat damage frames precision',beta:'combat damage armor',gamma:'visual shader rendering',delta:'narrative dialogue characters'};
 for(const [name,description] of Object.entries(definitions))await put(root,`.codex/agents/game-forge-${name}.toml`,role(`game-forge-${name}`,description,name==='alpha'?'Ask the user to confirm.\nNo question tool; return issues.':'Read and report.'));
 await put(root,'.agents/skills/game-forge-demo/SKILL.md',skill('game-forge-demo','## Delegate\nDelegate to game-forge-alpha to review inputs.\nReturn output. Do not write. Recheck your work.\n```md\n## Example\nSpawn game-forge-beta to review.\n```\n'));
 const result=await observeAgentInstructions(root);const pair=result.overlap.pairs.find(p=>p.a==='game-forge-alpha'&&p.b==='game-forge-beta');
 assert.equal(pair.jaccard,0.4);assert.deepEqual(pair.shared,['combat','damage']);assert.equal(result.overlap.commonLimit,2);
 assert.equal(result.delegations.length,1);assert.deepEqual(result.delegations[0].roles,['game-forge-alpha']);assert.equal(result.delegations[0].line,5);
 assert.ok(result.delegations[0].markers.objective>=2);assert.ok(result.roles.find(r=>r.name==='game-forge-alpha').notes.some(n=>n.kind==='asks-user'));
 const filtered=await observeAgentInstructions(root,{role:'game-forge-beta'});assert.equal(filtered.roles.length,1);assert.equal(filtered.delegations.length,0);assert.equal(filtered.overlap.population,4);
});
