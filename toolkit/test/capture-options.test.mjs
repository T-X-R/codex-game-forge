import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm,symlink} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {capturePrototype} from '../dist/capture.js';
const browserArgs=[fileURLToPath(new URL('./capture-options-fixture.cjs',import.meta.url))];
const options={browser:process.execPath,browserArgs,log:'Enter',seed:7};
async function fixture(t){const root=await mkdtemp(join(tmpdir(),'studio-capture-options-'));t.after(()=>rm(root,{recursive:true,force:true}));await mkdir(join(root,'game/evidence'),{recursive:true});await writeFile(join(root,'game/index.html'),'<script>window.game={}</script><canvas></canvas>');await writeFile(join(root,'game/evidence/private.txt'),'do not copy');return root;}
function parameters(result){return JSON.parse(result.rows.find(row=>row[0]==='parameters')[1]);}
test('press/cap/audio/viewport reach the driver and process; offline audio rows remain measured observations',async t=>{
 const root=await fixture(t),r=await capturePrototype(root,'game','evidence/parameters',{...options,quietFromStep:10,press:'click:text=Start_game',capSeconds:2.5,audioSeconds:180,size:'960x540',stopSteps:180});
 assert.equal(r.exitCode,0);const p=parameters(r);assert.equal(p.query.quiet,'10');assert.equal(p.query.press,'click:text=Start_game');assert.equal(p.query.cap,'2.5');assert.equal(p.query.audio,'120');assert.equal(p.size,'--window-size=960,540');assert.equal(p.wait,'--virtual-time-budget=60000');assert.equal(r.requestedAudioSeconds,180);assert.equal(r.audioSeconds,120);assert.match(r.warnings.join(),/120/);assert.deepEqual(r.rows.find(row=>row[0]==='audio'),['audio','120','-4','0','-12','10','2']);assert.equal(r.profile,null);
 const normal=await capturePrototype(root,'game','evidence/normal',{...options,audioSeconds:0});assert.equal(parameters(normal).wait,'--virtual-time-budget=500');assert.equal(parameters(normal).query.audio,undefined);
});
test('explicit kept project-local profile is reused while default profiles are removed and dry-run writes nothing',async t=>{
 const root=await fixture(t),preview=await capturePrototype(root,'game','evidence/preview',{...options,profile:'runtime/profile',size:'800x600',dryRun:true});
 assert.equal(preview.profile,'runtime/profile');assert.equal(preview.size,'800x600');await assert.rejects(readFile(join(root,'runtime/profile/fixture-count')),{code:'ENOENT'});assert.deepEqual(await readdir(root),['game']);
 const first=await capturePrototype(root,'game','evidence/one',{...options,profile:'runtime/profile'}),second=await capturePrototype(root,'game','evidence/two',{...options,profile:'runtime/profile'});assert.equal(parameters(first).count,1);assert.equal(parameters(second).count,2);assert.equal(await readFile(join(root,'runtime/profile/fixture-count'),'utf8'),'2');assert.match(second.warnings.join(),/do not prove persistence/);
 const ephemeral=await capturePrototype(root,'game','evidence/ephemeral',options);await assert.rejects(readFile(join(parameters(ephemeral).profile,'fixture-count')),{code:'ENOENT'});
});
test('invalid params and unsafe/overlapping profile paths fail before writes',async t=>{
 const root=await fixture(t);
 for(const extra of [{press:'Enter'},{quietFromStep:0,press:'bad key'},{capSeconds:0},{capSeconds:Infinity},{audioSeconds:-1},{audioSeconds:0.5},{size:'0x10'},{size:'16385x10'},{previous:'earlier.png'},{profile:'../outside'},{profile:'game/profile'},{profile:'game'},{profile:'evidence'},{profile:''}])await assert.rejects(capturePrototype(root,'game','evidence/new',{...options,...extra,dryRun:true}));
 await mkdir(join(root,'actual'));await symlink(join(root,'actual'),join(root,'linked'),'dir');await assert.rejects(capturePrototype(root,'game','evidence/new',{...options,profile:'linked',dryRun:true}),{code:'UNSAFE_PATH'});
 await writeFile(join(root,'file-profile'),'user bytes');await assert.rejects(capturePrototype(root,'game','evidence/new',{...options,profile:'file-profile',dryRun:true}),{code:'INVALID_ARGUMENT'});assert.equal(await readFile(join(root,'file-profile'),'utf8'),'user bytes');await assert.rejects(readFile(join(root,'evidence/new/report.json')),{code:'ENOENT'});
});
test('cold summaries compare actual PNG bytes and withhold hidden state from returned and stored evidence',async t=>{
 const root=await fixture(t),first=await capturePrototype(root,'game','evidence/first',{...options,cold:true});assert.equal(first.coldObservation.changed,'first');assert.equal(first.coldObservation.stoppedWorking,false);
 const previous='evidence/first/screenshot.png';const same=await capturePrototype(root,'game','evidence/same',{...options,cold:true,previous});assert.equal(same.coldObservation.changed,'no');
 const changed=await capturePrototype(root,'game','evidence/changed',{...options,cold:true,previous,seed:8});assert.equal(changed.coldObservation.changed,'yes');assert.doesNotMatch(JSON.stringify(changed),/PRIVATE_STATE|parameters|"state"/);assert.doesNotMatch(await readFile(join(root,'evidence/changed/report.json'),'utf8'),/PRIVATE_STATE|parameters|"state"/);assert.deepEqual((await readdir(join(root,'evidence/changed'))).sort(),['report.json','screenshot.png']);
});
test('cold unavailable and failed runs never become successful no-change/no-error observations',async t=>{
 const root=await fixture(t),missing=await capturePrototype(root,'game','evidence/missing',{...options,log:'Unavailable',cold:true});assert.equal(missing.exitCode,3);assert.equal(missing.coldObservation.changed,'not_assessed');assert.equal(missing.coldObservation.stoppedWorking,null);assert.ok(missing.rows.every(row=>row[0]!=='stopped_working'));
 const failed=await capturePrototype(root,'game','evidence/failed',{...options,log:'Crash',cold:true});assert.equal(failed.exitCode,5);assert.equal(failed.coldObservation.stoppedWorking,true);
 const counted=await capturePrototype(root,'game','evidence/counted',{...options,log:'Counted',cold:true});assert.equal(counted.exitCode,5);assert.equal(counted.coldObservation.stoppedWorking,true);
 await writeFile(join(root,'game/index.html'),'<script type="importmap">{}</script>');await assert.rejects(capturePrototype(root,'game','evidence/served',options),{code:'ASSESSMENT_UNAVAILABLE'});
});
