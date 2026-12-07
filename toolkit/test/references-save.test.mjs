import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, readdir, symlink } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { planReferencesSave, saveReferences } from '../dist/references-save.js';
import { applyInstall } from '../dist/install.js';
const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64');
async function fixture(t) {
  const base=await realpath(await mkdtemp(join(tmpdir(),'studio refs 空格 '))); const project=join(base,'project'); await mkdir(project);
  t.after(()=>rm(base,{recursive:true,force:true}));
  return {base,project,async file(path,bytes=png) { const absolute=join(base,path); await mkdir(join(absolute,'..'),{recursive:true}); await writeFile(absolute,bytes); return absolute; }};
}

test('explicit external and project-relative images preserve bytes, source labels, and first free cross-extension numbers',async t=>{
  const f=await fixture(t); const original=Buffer.from([255,216,255,0,128,255,217]);
  const external=await f.file('external reference.dat',png);
  await f.file('project/local.jpeg',original); await f.file('project/references/pasted-1.webp','occupied'); await f.file('project/references/pasted-3.png','also occupied');
  const result=await saveReferences(f.project,[{path:external,source:'Image #8'},'local.jpeg']);
  assert.equal(result.exitCode,0); assert.deepEqual(result.items.map(item=>[item.outcome,item.destination]),[['saved','references/pasted-2.png'],['saved','references/pasted-4.jpg']]);
  assert.equal(result.items[0].source,'Image #8'); assert.equal(result.items[0].resolvedPath,external);
  assert.deepEqual(await readFile(join(f.project,'references/pasted-2.png')),png); assert.deepEqual(await readFile(join(f.project,'references/pasted-4.jpg')),original);
  assert.equal(await readFile(join(f.project,'references/pasted-1.webp'),'utf8'),'occupied');
  await assert.rejects(readFile(join(f.project,'.game-studio/install.json')),{code:'ENOENT'});
});

test('byte deduplication covers arbitrary existing names and repeated inputs in the same batch',async t=>{
  const f=await fixture(t); const input=await f.file('input.png');
  await f.file('project/references/design approved.bin');
  const result=await saveReferences(f.project,[{path:input,source:'one'},{path:input,source:'two'}]);
  assert.deepEqual(result.items.map(item=>item.outcome),['kept','kept']); assert.ok(result.items.every(item=>item.destination==='references/design approved.bin'));
  assert.deepEqual(await readdir(join(f.project,'references')),['design approved.bin']);
  const gif=await f.file('gif.bin',Buffer.from('GIF89a payload'));
  const batch=await saveReferences(f.project,[gif,gif]); assert.deepEqual(batch.items.map(item=>item.outcome),['saved','kept']); assert.equal(batch.items[0].destination,batch.items[1].destination);
});

test('partial input success saves known bytes and retains each missing or unresolved attachment',async t=>{
  const f=await fixture(t); const image=await f.file('image');
  const result=await saveReferences(f.project,[{source:'attachment-unknown'},'absent.png',image]);
  assert.equal(result.exitCode,4); assert.deepEqual(result.items.map(item=>item.outcome),['not_assessed','missing','saved']);
  assert.match(result.items[0].reason,/actual exported image/); assert.deepEqual(await readFile(join(f.project,'references/pasted-1.png')),png);
});

test('no usable images or unknown IDs create neither references nor transaction directories',async t=>{
  const f=await fixture(t); await f.file('project/text.png','not an image'); await f.file('project/empty.png',Buffer.alloc(0));
  const before=await readdir(f.project);
  const result=await saveReferences(f.project,[{source:'Image #27'},'missing.png','text.png','empty.png',{path:'attachment://opaque'}]);
  assert.equal(result.exitCode,3); assert.equal(result.plan.changes.length,0); assert.deepEqual(await readdir(f.project),before);
  assert.ok(result.items.every(item=>item.outcome==='missing'||item.outcome==='not_assessed'));
});

test('dry-run plans fresh images without writes and does not claim they were saved',async t=>{
  const f=await fixture(t); const input=await f.file('input.png');
  const result=await saveReferences(f.project,[input,input],{dryRun:true});
  assert.equal(result.items[0].outcome,'planned'); assert.equal(result.items[1].action,'keep'); assert.equal(result.items[1].outcome,'planned'); assert.equal(result.plan.changes.length,1);
  assert.deepEqual(await readdir(f.project),[]);
});

test('known formats use observed signatures; explicit unknown image media retains .img without decoder claims',async t=>{
  const f=await fixture(t); const webp=Buffer.from('RIFF1234WEBPpayload');
  const paths=[await f.file('x.webp',webp),await f.file('x.gif',Buffer.from('GIF87apayload')),await f.file('x.data',Buffer.from('raw supplied pixels'))];
  const result=await saveReferences(f.project,[paths[0],paths[1],{path:paths[2],mediaType:'image/custom+binary',source:'explicit export'}]);
  assert.deepEqual(result.items.map(item=>item.destination),['references/pasted-1.webp','references/pasted-2.gif','references/pasted-3.img']);
  assert.equal(result.items[2].formatSource,'declared-media-type'); assert.equal(result.imageContentAssessed,false);
  assert.deepEqual(await readFile(join(f.project,'references/pasted-3.img')),Buffer.from('raw supplied pixels'));
  const unsupported=await saveReferences(f.project,[{path:paths[2],mediaType:'text/plain'}]); assert.equal(unsupported.exitCode,3);
});

test('transactions reject occupied new paths or changed kept bytes instead of overwriting user references',async t=>{
  const f=await fixture(t); const input=await f.file('input.png');
  const first=await planReferencesSave(f.project,[input]); await f.file('project/references/pasted-1.png','concurrent user content');
  await assert.rejects(applyInstall(first.plan),{code:'FILE_CONFLICT'}); assert.equal(await readFile(join(f.project,'references/pasted-1.png'),'utf8'),'concurrent user content');
  await f.file('project/references/known.png',png); const different=await f.file('different.gif',Buffer.from('GIF89adifferent'));
  const second=await planReferencesSave(f.project,[input,different]); await f.file('project/references/known.png','changed after planning');
  await assert.rejects(applyInstall(second.plan),{code:'FILE_CONFLICT'}); await assert.rejects(readFile(join(f.project,'references/pasted-2.gif')),{code:'ENOENT'});
});

test('reference directory symlinks cannot redirect writes; occupied directory numbers stay reserved', {skip:process.platform==='win32'?'POSIX symlink fixture':false},async t=>{
  const f=await fixture(t); const input=await f.file('input.png'); await mkdir(join(f.base,'outside')); await symlink(join(f.base,'outside'),join(f.project,'references'));
  await assert.rejects(saveReferences(f.project,[input]),{code:'UNSAFE_PATH'}); assert.deepEqual(await readdir(join(f.base,'outside')),[]);
  await rm(join(f.project,'references')); await mkdir(join(f.project,'references/pasted-1.png'),{recursive:true});
  const result=await saveReferences(f.project,[input]); assert.equal(result.items[0].destination,'references/pasted-2.png');
});
