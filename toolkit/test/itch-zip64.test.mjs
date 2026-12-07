import assert from 'node:assert/strict';
import test from 'node:test';
import { crc32 } from 'node:zlib';
import { createHash } from 'node:crypto';
import { encodeWebZip, verifyWebZip, zipEntryHeaders, zipEndRecords, itchLimitRows } from '../dist/itch-zip.js';
const sha=b=>createHash('sha256').update(b).digest('hex');
const max32=0xffffffff;
let boundary;
function archive65535(){
 if(boundary)return boundary;
 const bytes=Buffer.alloc(0),files=Array.from({length:65535},(_,i)=>({path:i===0?'index.html':`f${i}`,bytes}));
 boundary={archive:encodeWebZip(files),expected:files.map(f=>({path:f.path,bytes:0,sha256:sha(bytes)}))};return boundary;
}
export function forcedSmallZip64(){
 const content=Buffer.from('actual small ZIP64 payload'),name='index.html';
 // ZIP64 may legally encode small values. Exercise all extra-field paths without allocating >4 GiB.
 const h=zipEntryHeaders(name,max32,max32,crc32(content),max32,0);
 h.localExtra.writeBigUInt64LE(BigInt(content.length),4);h.localExtra.writeBigUInt64LE(BigInt(content.length),12);
 h.centralExtra.writeBigUInt64LE(BigInt(content.length),4);h.centralExtra.writeBigUInt64LE(BigInt(content.length),12);h.centralExtra.writeBigUInt64LE(0n,20);
 const centralAt=h.local.length+h.name.length+h.localExtra.length+content.length,centralSize=h.central.length+h.name.length+h.centralExtra.length;
 return {archive:Buffer.concat([h.local,h.name,h.localExtra,content,h.central,h.name,h.centralExtra,zipEndRecords(1,centralSize,centralAt,true)]),expected:[{path:name,bytes:content.length,sha256:sha(content)}],centralAt,localExtraAt:30+h.name.length,centralExtraAt:centralAt+46+h.name.length};
}

test('65535 entries produce a real ZIP64 archive and preserve advisory over-count',()=>{
 const {archive,expected}=archive65535(),end=archive.length-22,locator=end-20,record=locator-56;
 assert.equal(archive.readUInt16LE(end+10),65535);assert.equal(archive.readUInt32LE(locator),0x07064b50);assert.equal(archive.readUInt32LE(record),0x06064b50);assert.equal(archive.readBigUInt64LE(record+32),65535n);
 const result=verifyWebZip(archive,expected);assert.equal(result.format,'ZIP64');assert.equal(result.count,65535);assert.equal(result.contentsVerified,true);assert.equal(result.indexAtTop,true);
 assert.deepEqual(itchLimitRows(expected)[0],['files','65535','1000','over']);
});

test('readback refuses corrupted ZIP64 locator, end-record size/version/count/offset and missing record',()=>{
 const {archive,expected}=archive65535(),end=archive.length-22,locator=end-20,record=locator-56;
 for(const at of [locator,locator+4,locator+8,locator+16,record+4,record+14,record+24,record+32,record+40,record+48]){
  const corrupt=Buffer.from(archive);corrupt[at]^=1;assert.throws(()=>verifyWebZip(corrupt,expected),e=>e.code==='ZIP_INVALID',`corruption at ${at}`);
 }
 const missing=Buffer.concat([archive.subarray(0,record),archive.subarray(end)]);assert.throws(()=>verifyWebZip(missing,expected),e=>e.code==='ZIP_INVALID');
 const unsafe=Buffer.from(archive);unsafe.writeBigUInt64LE(2n**60n,locator+8);assert.throws(()=>verifyWebZip(unsafe,expected),e=>e.code==='ZIP_INVALID');
});

test('ZIP64 size/offset fields preserve exact values past 32 bits without allocating huge content',()=>{
 const size=max32+2,offset=max32+9,h=zipEntryHeaders('large.bin',size,17,0,offset,8);
 assert.equal(h.local.readUInt16LE(4),45);assert.equal(h.local.readUInt32LE(18),max32);assert.equal(h.local.readUInt32LE(22),max32);
 assert.equal(h.localExtra.readBigUInt64LE(4),BigInt(size));assert.equal(h.localExtra.readBigUInt64LE(12),17n);
 assert.equal(h.central.readUInt32LE(20),17);assert.equal(h.central.readUInt32LE(24),max32);assert.equal(h.central.readUInt32LE(42),max32);
 assert.equal(h.centralExtra.readUInt16LE(2),16);assert.equal(h.centralExtra.readBigUInt64LE(4),BigInt(size));assert.equal(h.centralExtra.readBigUInt64LE(12),BigInt(offset));
 const end=zipEndRecords(70000,max32+3,max32+7),eocd=end.length-22;
 assert.equal(end.readBigUInt64LE(32),70000n);assert.equal(end.readBigUInt64LE(40),BigInt(max32+3));assert.equal(end.readBigUInt64LE(48),BigInt(max32+7));assert.equal(end.readUInt32LE(eocd+12),max32);assert.equal(end.readUInt32LE(eocd+16),max32);
});

test('ZIP64 extra fields are decoded against actual small payload and malformed extras fail',()=>{
 const f=forcedSmallZip64();assert.equal(verifyWebZip(f.archive,f.expected).format,'ZIP64');
 for(const at of [f.localExtraAt,f.localExtraAt+2,f.localExtraAt+4,f.localExtraAt+12,f.centralExtraAt,f.centralExtraAt+2,f.centralExtraAt+4,f.centralExtraAt+12,f.centralExtraAt+20]){
  const corrupt=Buffer.from(f.archive);corrupt[at]^=1;assert.throws(()=>verifyWebZip(corrupt,f.expected),e=>e.code==='ZIP_INVALID',`corruption at ${at}`);
 }
});
