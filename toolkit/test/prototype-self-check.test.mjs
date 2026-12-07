import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {inspectPrototypeSelfCheck,runPrototypeSelfCheck,recordPrototypeSelfCheck} from '../dist/prototype-self-check.js';
import {keepRows,overlapRows} from '../dist/prototype-self-check-observations.js';
import {capturePrototype} from '../dist/capture.js';
import {pageShot} from '../dist/page-shot.js';
const browserArgs=[fileURLToPath(new URL('./self-check-browser-fixture.cjs',import.meta.url))];
const brief='## Keep\n- Speed · pins: speed 2, vanished 1\n- Mood\n## In your words\nPixel-art and top-down.\n## Features\n- [ ] Dodge attacks\n## First minute\nStart playing. Move fast! when threatened.\n## Challenge\nSurvive.\n## Look and references\n- Clear silhouettes\n## Your systems\n- Combat · thin stand-in\n- Crafting · later\n';
async function fixture(t,files={}){const root=await mkdtemp(join(tmpdir(),'studio-self-check-'));t.after(()=>rm(root,{recursive:true,force:true}));for(const[p,s]of Object.entries({'game/index.html':'<script>window.game={}</script><canvas></canvas>','game/config.js':'window.CONFIG={speed:{value:2,min:1,max:3,step:1}};','game/evidence/nearest-game.txt':'Nearest game: Asteroids; this one differs in directional shields',...files})){await mkdir(dirname(join(root,p)),{recursive:true});await writeFile(join(root,p),s);}return root;}
const options={keys:'Enter ArrowRight',seed:7,browser:process.execPath,browserArgs};
const notOutlines={boots:'pass',shot:'pass',outlines:'not_run:not-assessed:no inspected figures'};
test('static enumeration preserves Keep, words, every checklist group, emoji exceptions and scope conflicts',async t=>{
 const root=await fixture(t,{'game/brief.md':brief+'## Features\n- [ ] Crafting inventory\n','game/game.js':'const emoji="🎯";','game/bot.js':'// 🎯'});
 const r=await inspectPrototypeSelfCheck(root,'game');assert.ok(r.rows.some(row=>row[0]==='keep'&&row[2]==='same'));assert.ok(r.rows.some(row=>row[0]==='keep'&&row[2]==='gone'));assert.ok(r.rows.some(row=>row[0]==='keep'&&row[2]==='unpinned'));
 assert.deepEqual(r.rows.filter(row=>row[0]==='briefword').map(row=>row[1]),['Pixel-art','top-down']);assert.deepEqual(r.rows.filter(row=>row[0]==='checklist').map(row=>row[1]),['F1','L1','S1','F2','M1','M2','C1']);assert.ok(r.rows.some(row=>row[0]==='conflict'&&row[1]==='crafting'));assert.deepEqual(r.rows.filter(row=>row[0]==='art'),[['art','emoji','game.js:1']]);assert.equal(r.executionAssessed,false);
 assert.equal(keepRows('## Keep\n- Tune · pins: speed 3','window.CONFIG={speed:2}')[1][2],'changed');
 assert.deepEqual(overlapRows([['text','play','html','0,0,10,10','14','3','inside','A'],['text','play','html','5,0,15,10','14','3','inside','B']]),[['overlap','play','A','B']]);
});
test('real subprocess captures drive response comparison and two completed rounds, record closes budget',async t=>{
 const root=await fixture(t);const a=await runPrototypeSelfCheck(root,'game',options);assert.equal(a.played,true);assert.equal(a.remaining,1);assert.ok(a.rows.some(row=>row[0]==='responds'&&row[1]==='changed'));
 const receipt=JSON.parse(await readFile(join(root,a.output,'summary/report.json'),'utf8'));const quiet=JSON.parse(await readFile(join(root,receipt.captures[2].report),'utf8'));assert.equal(quiet.quietFromStep,2);assert.equal(quiet.traceFromStep,2);assert.equal(quiet.stopSteps,62);
 const b=await runPrototypeSelfCheck(root,'game',options);assert.equal(b.remaining,0);await assert.rejects(runPrototypeSelfCheck(root,'game',options),{code:'RUN_BUDGET'});
 const recorded=await recordPrototypeSelfCheck(root,'game',notOutlines);assert.equal(recorded.roundClosed,true);assert.equal(recorded.document.qualityAssessed,false);assert.equal(recorded.document.humanAcceptanceAssessed,false);await assert.rejects(readFile(join(root,'game/evidence/self-check.runs')),{code:'ENOENT'});
 await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'EVIDENCE_MISSING'});
});
test('authored TSV, tampered raw artifacts and changed game bytes cannot establish a pass',async t=>{
 const root=await fixture(t,{'game/evidence/self-check.tsv':'lane\tplay\tstop\nshot\tplay\tplay.png\n'});await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'EVIDENCE_MISSING'});
 const a=await runPrototypeSelfCheck(root,'game',options);await writeFile(join(root,a.output,'play/browser.log'),'forged');await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'EVIDENCE_CHANGED'});
 const other=await fixture(t);await runPrototypeSelfCheck(other,'game',options);await writeFile(join(other,'game/config.js'),'window.CONFIG={speed:5};');await assert.rejects(recordPrototypeSelfCheck(other,'game',notOutlines),{code:'EVIDENCE_CHANGED'});
});
test('crash cannot record boots pass, incomplete browser does not consume played budget or permit screenshot pass',async t=>{
 const root=await fixture(t);await runPrototypeSelfCheck(root,'game',{...options,keys:'Crash'});await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'CHECK_RECORD_REFUSED'});await recordPrototypeSelfCheck(root,'game',{boots:'fail:crash',shot:'not_run:not-assessed:crashed',outlines:'not_run:not-assessed:unavailable'});
 const missing=await fixture(t);const r=await runPrototypeSelfCheck(missing,'game',{keys:'Enter',browser:join(missing,'no-browser')});assert.equal(r.played,false);assert.equal(r.remaining,2);assert.equal(r.exitCode,3);await assert.rejects(recordPrototypeSelfCheck(missing,'game',notOutlines),{code:'CHECK_RECORD_REFUSED'});await recordPrototypeSelfCheck(missing,'game',{boots:'not_run:not-assessed:no browser',shot:'not_run:not-assessed:no browser',outlines:'not_run:not-assessed:no browser'});
});
test('record re-enumerates current brief and refuses omissions, unrequested emoji, missing figures and missing checklist evidence',async t=>{
 const root=await fixture(t,{'game/brief.md':'## In your words\nPixel-art\n## Features\n- [ ] Dodge\n'});await runPrototypeSelfCheck(root,'game',options);await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'CHECK_RECORD_REFUSED'});
 await writeFile(join(root,'game/evidence/brief-words.tsv'),'Pixel-art\tmiss: unfinished\n');await writeFile(join(root,'game/evidence/checklist.tsv'),'F1\tpass\tevidence/no.png\tlooked\n');await assert.rejects(recordPrototypeSelfCheck(root,'game',notOutlines),{code:'CHECK_RECORD_REFUSED'});
 await writeFile(join(root,'game/evidence/checklist.tsv'),'F1\tnot_assessed\t-\tno runtime observation\n');await assert.rejects(recordPrototypeSelfCheck(root,'game',{...notOutlines,outlines:'pass'}),{code:'CHECK_RECORD_REFUSED'});const record=await recordPrototypeSelfCheck(root,'game',notOutlines,true);assert.equal(record.document.brief_checklist[0].result,'not_run');assert.match(record.plan.changes.find(c=>c.path.endsWith('check-run.yaml')).after,/missed:/);await assert.rejects(readFile(join(root,'game/evidence/check-run.yaml')),{code:'ENOENT'});
});
test('capture bot source is injected only in temporary copy and source/log boundaries remain explicit',async t=>{
 const root=await fixture(t,{'tools/original-bot.js':'// fixture bot\nwindow.BOT={end(){}};'});const result=await capturePrototype(root,'game','evidence/bot',{browser:process.execPath,browserArgs,bot:'end',botSource:'tools/original-bot.js',stopSteps:60,traceFromStep:0});assert.equal(result.exitCode,0);assert.equal(result.bot,'end');assert.equal(result.log,null);assert.equal(result.rows.find(r=>r[0]==='query')[4],'end');assert.doesNotMatch(await readFile(join(root,'game/index.html'),'utf8'),/__studio/);await assert.rejects(readFile(join(root,'game/__studio_check_bot.js')),{code:'ENOENT'});await assert.rejects(capturePrototype(root,'game','evidence/invalid',{browser:process.execPath,bot:'end',log:'Enter'}),{code:'INVALID_ARGUMENT'});
});

test('figures pass requires intact current-round page-shot process evidence while visual judgment stays declared',async t=>{
 const root=await fixture(t);await runPrototypeSelfCheck(root,'game',options);
 const shot=await pageShot(root,'game/index.html','game/evidence/figures',{browser:process.execPath,browserArgs,query:'scene=figures',once:true});assert.equal(shot.status,'recorded');
 const record=await recordPrototypeSelfCheck(root,'game',{boots:'pass',shot:'pass',outlines:'pass'},true);assert.equal(record.document.qualityAssessed,false);
 await writeFile(join(root,'game/evidence/figures/attempt-1.png'),'changed');await assert.rejects(recordPrototypeSelfCheck(root,'game',{boots:'pass',shot:'pass',outlines:'pass'}),{code:'CHECK_RECORD_REFUSED'});
});

test('self-check retains actual crash exit codes despite static unknowns or a response replay failure',async t=>{
 const main=await fixture(t);const crashed=await runPrototypeSelfCheck(main,'game',{...options,keys:'Crash'});
 assert.ok(crashed.rows.some(row=>row[0]==='not_assessed'&&row[1]==='keep'));assert.equal(crashed.exitCode,5);
 const response=await fixture(t,{'game/brief.md':'## Keep\n- Speed · pins: speed 2\n'});
 const failed=await runPrototypeSelfCheck(response,'game',{...options,keys:'ResponseCrash'});
 assert.ok(failed.rows.some(row=>row[0]==='not_assessed'&&row[1]==='responds'));assert.equal(failed.exitCode,5);
 const receipt=JSON.parse(await readFile(join(response,failed.output,'summary/report.json'),'utf8'));
 const play=JSON.parse(await readFile(join(response,receipt.captures.find(c=>c.lane==='play').report),'utf8'));
 assert.equal(play.exitCode,0);assert.equal(failed.played,true);
});
