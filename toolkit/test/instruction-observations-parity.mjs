// Optional maintainer comparison only: Bash/Python are not portable core dependencies.
// Mirrored legacy/native fixtures share bodies; native metadata replaces host fields.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {observeSkillInstructions,observeAgentInstructions,observeCompatibility} from '../dist/instruction-observations.js';
const source=resolve(process.argv[2]??'..');
const root=await mkdtemp(join(tmpdir(),'instruction-source-parity-'));
const put=async(path,text)=>{await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),text);};
const run=(name,args)=>execFileSync('bash',[join(source,'.claude/scripts',name),...args],{encoding:'utf8'});
try{
 const name='game-studio-demo';const description='Review and audit game design';
 const body='## Phase 1: Inspect\nPASS PASSAGE NO-GO\nMay I write before writing? Ask before writing; approval.\n```md\n## Phase 9: Example\n```\n## Next steps\nNext step: /game-studio-next\n';
 const metadata=`---\nname: ${name}\ndescription: ${description}\n---\n`;
 for(const base of ['.claude/skills','.agents/skills']){
  await put(`${base}/${name}/SKILL.md`,metadata+body);
  await put(`${base}/${name}/references/details.md`,'## Phase 1: Inspect\n## 2. Review\nFAIL\nFollow-up: /game-studio-next\n');
  await put(`${base}/game-studio-next/SKILL.md`,'---\nname: game-studio-next\ndescription: Next game action\n---\n# Next\n');
 }
 const legacy=run('skill-lint.sh',[name,'--root',root]);const native=(await observeSkillInstructions(root,{skill:name})).skills[0];
 const row=id=>Object.fromEntries(legacy.split('\n').find(line=>line.startsWith(id+'\t')).split('\t').slice(2).map(value=>{const index=value.indexOf('=');return [value.slice(0,index),value.slice(index+1)];}));
 const headings=row('check2');assert.equal(native.structure.phaseCount,+headings.phases);assert.equal(native.structure.h2Distinct,+headings.h2);assert.equal(native.structure.h2Total,+headings.h2_total);
 const verdicts=row('check3').verdicts.split(',').map(item=>item.split(':'));for(const [word,count]of verdicts)assert.equal(native.verdictWords[word],+count);
 const auth=row('check4');assert.deepEqual(Object.values(native.authorizationMarkers).slice(0,4),['may_i_write','before_writing','approval','ask_write_lines'].map(key=>+auth[key]));
 assert.equal(native.handoff.allNextPhrases,+row('check5').next_phrases.split('/')[0]);assert.equal(native.handoff.entrypointLastNextPhrases,+row('check5').next_phrases.split('/')[1]);
 console.log('skill-lint normal case: heading/verdict/authorization/handoff counts match');
 const descriptions={alpha:'combat damage frames precision',beta:'combat damage armor',gamma:'visual shader rendering',delta:'narrative dialogue characters'};
 for(const [suffix,desc]of Object.entries(descriptions)){
  const role=`game-studio-${suffix}`;await put(`.claude/agents/${role}.md`,`---\nname: ${role}\ndescription: ${desc}\n---\nRead inputs and return findings.\n`);
  await put(`.codex/agents/${role}.toml`,`name = "${role}"\ndescription = "${desc}"\ndeveloper_instructions = "Read inputs and return findings."\n`);
 }
 const delegation='## Delegate\nDelegate to game-studio-alpha to review inputs.\nReturn output. Do not write. Recheck your work.\n```md\nSpawn game-studio-beta to review.\n```\n';
 for(const base of ['.claude/skills','.agents/skills'])await put(`${base}/${name}/references/delegation.md`,delegation);
 const oldAgents=run('agent-check.sh',[root]);const newAgents=await observeAgentInstructions(root);
 const overlaps=[...oldAgents.matchAll(/^OVERLAP: (\S+) (\S+) jaccard=(\S+) shared=(.*)$/gm)];
 assert.equal(overlaps.length,newAgents.overlap.pairs.length);for(const match of overlaps){const pair=newAgents.overlap.pairs.find(pair=>pair.a===match[1]&&pair.b===match[2]);assert.equal(pair.jaccard.toFixed(2),match[3]);assert.equal(pair.shared.join(','),match[4]);}
 const markerLine=oldAgents.split('\n').find(line=>line.startsWith('  markers: '));const markerValues=Object.fromEntries(markerLine.slice(11).split(' ').map(item=>{const[key,value]=item.split('=');return[key,+value];}));
 assert.deepEqual(newAgents.delegations[0].markers,markerValues);assert.equal(newAgents.delegations[0].line,1);
 console.log('agent-check normal case: distinctive-word Jaccard and delegation counts match');
 const constructs='AskUserQuestion AskUserQuestion\n`Agent` tool subagent_type\nTask tool; `Task` alias\nTodoWrite TaskCreate\n!`echo fixture`\n$ARGUMENTS $1 ${CLAUDE_SKILL_DIR} $CLAUDE_PROJECT_DIR\n.claude/scripts .claude/hooks .claude/docs .claude/agents .claude/statusline.sh\n';
 for(const base of ['.claude/skills','.agents/skills'])await put(`${base}/${name}/references/constructs.md`,constructs);
 const oldCompat=run('compat-inventory.sh',['--skill',name,root]);const newCompat=await observeCompatibility(root,{skill:name});
 const countRows=[...oldCompat.matchAll(/^COUNT: (\S+) (\S+) files=(\d+) hits=(\d+)$/gm)];
 for(const match of countRows){const count=newCompat.counts.find(count=>count.feature===match[1]&&count.construct===match[2]);assert.ok(count,`missing ${match[1]} ${match[2]}`);assert.equal(count.files,+match[3],match[2]);assert.equal(count.hits,+match[4],match[2]);}
 const oldFound=[...oldCompat.matchAll(/^FOUND: (\S+) (\S+) (.*):(\d+)$/gm)].map(match=>({feature:match[1],construct:match[2],path:match[3].replace('.claude/skills/','.agents/skills/'),line:+match[4]}));
 assert.deepEqual(newCompat.found,oldFound.sort((a,b)=>Buffer.compare(Buffer.from(a.feature),Buffer.from(b.feature))||Buffer.compare(Buffer.from(a.construct),Buffer.from(b.construct))||Buffer.compare(Buffer.from(a.path),Buffer.from(b.path))||a.line-b.line));
 console.log('compat-inventory normal case: all source COUNT rows and mapped feature locations match');
}finally{await rm(root,{recursive:true,force:true});}
