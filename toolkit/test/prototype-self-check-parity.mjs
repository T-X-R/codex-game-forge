// Optional retained-source comparison; Bash is not a portable core prerequisite.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {inspectPrototypeSelfCheck} from '../dist/prototype-self-check.js';
const root=await mkdtemp(join(tmpdir(),'studio-self-check-parity-')),script=resolve(process.argv[2]??'../.claude/scripts/one-shot-check.sh');
try{
 await mkdir(join(root,'game/evidence'),{recursive:true});
 await writeFile(join(root,'game/index.html'),'<script></script><canvas></canvas>');
 await writeFile(join(root,'game/config.js'),'window.CONFIG={speed:{value:2,min:0,max:4,step:1},color:"red"};');
 await writeFile(join(root,'game/brief.md'),'## Keep\n- Speed · pins: speed 2.0, color red, gone 1\n- Atmosphere\n## Features\n- [ ] Dodge attacks\n- [x] Combat (thin stand-in)\n## First minute\nBegin. Run away! when needed.\n## Challenge\nStay alive.\n## Look and references\n- Simple outlines\n## Your systems\n- Combat · thin stand-in\n- Crafting · later\n');
 await writeFile(join(root,'game/evidence/checklist.tsv'),'F1\tpass\t20 pixels\tobserved\nF2\tnot_assessed\t-\tno runtime\n');
 for(const mode of ['keep','checklist']){
  const expected=execFileSync('bash',[script,'game','--'+mode,'--root',root],{encoding:'utf8'}).replace(/\n$/, '').split('\n').map(line=>line.split('\t'));
  const actual=(await inspectPrototypeSelfCheck(root,'game',mode)).rows;
  assert.deepEqual(actual,expected);console.log(mode+': source rows match');
 }
}finally{await rm(root,{recursive:true,force:true});}
