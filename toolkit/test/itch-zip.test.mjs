import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, writeFile, readFile, rm, readdir, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { encodeWebZip, verifyWebZip, planItchZip, exportItchZip, itchLimitRows, zipInputBounds } from '../dist/itch-zip.js';
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const expected=files=>files.map(f=>({path:f.path,bytes:f.bytes.length,sha256:sha(f.bytes)}));
async function fixture(t, files={'index.html':'<canvas>Game</canvas>'}){
 const root=await mkdtemp(join(tmpdir(),'studio-itch-'));t.after(()=>rm(root,{recursive:true,force:true}));
 for(const [path,bytes]of Object.entries(files)){await mkdir(join(root,'dist',path,'..'),{recursive:true});await writeFile(join(root,'dist',path),bytes)}
 return root;
}

test('real ZIP roundtrip includes Unicode, binary, empty and nested entries with exact bytes',()=>{
 const files=[{path:'index.html',bytes:Buffer.from('game')},{path:'图片/a b.png',bytes:Buffer.from([0,255,1,128])},{path:'.hidden',bytes:Buffer.alloc(0)}];
 const zip=encodeWebZip(files);assert.equal(zip.readUInt32LE(0),0x04034b50);
 const result=verifyWebZip(zip,expected(files));assert.equal(result.count,3);assert.equal(result.indexAtTop,true);assert.equal(result.contentsVerified,true);
 assert.deepEqual(result.entries.map(x=>x.sha256),files.map(f=>sha(f.bytes)));assert.deepEqual(encodeWebZip(files),zip);
});

test('readback detects compressed corruption, header/name/CRC disagreement and truncation',()=>{
 const files=[{path:'index.html',bytes:Buffer.from('a real game with repeated repeated repeated data')}];const original=encodeWebZip(files);
 for(const index of [30,40,14,original.readUInt32LE(original.length-6)+16]){
  const bad=Buffer.from(original);bad[index]^=255;assert.throws(()=>verifyWebZip(bad,expected(files)),e=>e.code==='ZIP_INVALID');
 }
 assert.throws(()=>verifyWebZip(original.subarray(0,-1),expected(files)),e=>e.code==='ZIP_INVALID');
 assert.throws(()=>verifyWebZip(original,[{...expected(files)[0],sha256:'0'.repeat(64)}]),e=>e.code==='ZIP_INVALID');
});

test('export keeps every regular build file including dotfiles and nested dist; readback is from actual output',async t=>{
 const source={'index.html':'game','.keep':'hidden','dist/nested.js':'nested','node_modules/runtime.js':'runtime','assets/binary.dat':Buffer.from([255,0,13,10]),'空 白.txt':'你好'};
 const root=await fixture(t,source),options={dist:'dist',output:'builds/web.zip'};
 const preview=await exportItchZip(root,options,true);assert.deepEqual((await readdir(root)).sort(),['dist']);assert.equal(preview.readback,null);
 const result=await exportItchZip(root,options,false,preview.planHash);assert.equal(result.exitCode,0);assert.equal(result.readback.count,Object.keys(source).length);assert.equal(result.readback.contentsVerified,true);
 assert.deepEqual(result.readback.entries.map(e=>e.path).sort(),Object.keys(source).sort());
 const actual=await readFile(join(root,'builds/web.zip'));assert.equal(sha(actual),result.archiveHash);
 for(const [path,value]of Object.entries(source))assert.deepEqual(await readFile(join(root,'dist',path)),Buffer.from(value));
 const backupNames=await readdir(join(root,'.game-studio/backups'));assert.equal(backupNames.length,1);
 const backup=JSON.parse(await readFile(join(root,'.game-studio/backups',backupNames[0]),'utf8'));
 assert.equal(backup.changes.filter(x=>x.before!==x.after).length,1);assert.equal(backup.changes.at(-1).encoding,'base64');
});

test('source thresholds are advisory; over-count build still exports within ZIP32',async t=>{
 const files={'index.html':'game'};for(let i=0;i<1000;i++)files[`f${i}`]='';
 const root=await fixture(t,files),preview=await exportItchZip(root,{},true);
 assert.deepEqual(preview.rows.find(r=>r[0]==='files'),['files','1001','1000','over']);assert.match(preview.limits.source,/not a current platform guarantee/);
 const result=await exportItchZip(root,{},false,preview.planHash);assert.equal(result.exitCode,0);assert.equal(result.readback.count,1001);
 const rows=itchLimitRows([{path:'large',bytes:200000001},{path:'second',bytes:300000000}]);assert.equal(rows[1][3],'over');assert.equal(rows[2][3],'over');
});

test('missing build/top index yields not assessed without replacing existing target',async t=>{
 const root=await fixture(t,{'nested/index.html':'wrong place'});await writeFile(join(root,'old.zip'),'preserve');
 for(const dist of ['missing','dist'])for(const dryRun of [true,false]){
  const result=await exportItchZip(root,{dist,output:'old.zip'},dryRun);assert.equal(result.assessment,'not_assessed');assert.equal(result.exitCode,3);assert.deepEqual(result.wrote,[]);assert.equal(await readFile(join(root,'old.zip'),'utf8'),'preserve');
 }
});

test('preview hash rejects changed source, newly added file and changed destination without replacement',async t=>{
 for(const kind of ['source','added','target']){
  const root=await fixture(t);await writeFile(join(root,'old.zip'),'old');const options={output:'old.zip'};
  const preview=await exportItchZip(root,options,true);
  if(kind==='source')await writeFile(join(root,'dist/index.html'),'changed');
  if(kind==='added')await writeFile(join(root,'dist/new'),'new');
  if(kind==='target')await writeFile(join(root,'old.zip'),'user edit');
  await assert.rejects(exportItchZip(root,options,false,preview.planHash),e=>e.code==='FILE_CONFLICT');
  assert.equal(await readFile(join(root,'old.zip'),'utf8'),kind==='target'?'user edit':'old');
 }
});

test('explicit reviewed replacement retains previous ZIP bytes in the transaction backup',async t=>{
 const root=await fixture(t);const old=Buffer.from([0xff,0,1]);await writeFile(join(root,'game.zip'),old);
 const preview=await exportItchZip(root,{output:'game.zip'},true);await assert.rejects(exportItchZip(root,{output:'game.zip'},false),e=>e.code==='INVALID_ARGUMENT');
 const result=await exportItchZip(root,{output:'game.zip'},false,preview.planHash);assert.equal(result.readback.indexAtTop,true);
 const backups=await readdir(join(root,'.game-studio/backups'));const plan=JSON.parse(await readFile(join(root,'.game-studio/backups',backups[0]),'utf8'));
 assert.deepEqual(Buffer.from(plan.changes.at(-1).before,'base64'),old);
});

test('unsafe/symlink source or output-within-build is refused without dropping files',async t=>{
 const root=await fixture(t);await symlink(join(root,'dist/index.html'),join(root,'dist/link'));
 await assert.rejects(planItchZip(root,{}),e=>e.code==='UNSAFE_PATH');
 await assert.rejects(planItchZip(root,{dist:'../outside'}),e=>e.code==='UNSAFE_PATH');
 await assert.rejects(planItchZip(root,{output:'dist/game.zip'}),e=>e.code==='INVALID_ARGUMENT');
});

test('ZIP64 field capacity is separate from advisory source limits',()=>{
 assert.equal(zipInputBounds(Array.from({length:65535},(_,i)=>({path:`f${i}`,bytes:0}))),0);
 assert.equal(zipInputBounds([{path:'a',bytes:3000000000},{path:'b',bytes:3000000000}]),6000000000);
 assert.equal(zipInputBounds([{path:'large.bin',bytes:0x100000000}]),0x100000000);
 assert.throws(()=>zipInputBounds([{path:'bad',bytes:Number.MAX_SAFE_INTEGER+1}]),e=>e.code==='ASSESSMENT_INCOMPLETE');
});
