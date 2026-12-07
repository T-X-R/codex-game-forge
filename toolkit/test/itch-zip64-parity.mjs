// Optional independent ZIP64 reader probe; Python is not a runtime dependency.
import { mkdtemp, writeFile, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { crc32 } from 'node:zlib';
import assert from 'node:assert/strict';
import { encodeWebZip, verifyWebZip, zipEntryHeaders, zipEndRecords } from '../dist/itch-zip.js';
const artifact=await mkdtemp(join(tmpdir(),'studio-zip64-parity-'));
const bytes=Buffer.alloc(0),sha=createHash('sha256').update(bytes).digest('hex');
const files=Array.from({length:65535},(_,i)=>({path:i===0?'index.html':`f${i}`,bytes}));
const expected=files.map(file=>({path:file.path,bytes:0,sha256:sha}));
const path=join(artifact,'boundary.zip');await writeFile(path,encodeWebZip(files));
const actual=await readFile(path),native=verifyWebZip(actual,expected);assert.equal(native.count,65535);assert.equal(native.format,'ZIP64');
const content=Buffer.from('small content with real ZIP64 extra fields'),h=zipEntryHeaders('index.html',0xffffffff,0xffffffff,crc32(content),0xffffffff,0);
h.localExtra.writeBigUInt64LE(BigInt(content.length),4);h.localExtra.writeBigUInt64LE(BigInt(content.length),12);
h.centralExtra.writeBigUInt64LE(BigInt(content.length),4);h.centralExtra.writeBigUInt64LE(BigInt(content.length),12);h.centralExtra.writeBigUInt64LE(0n,20);
const start=30+h.name.length+h.localExtra.length+content.length,length=46+h.name.length+h.centralExtra.length;
const extras=Buffer.concat([h.local,h.name,h.localExtra,content,h.central,h.name,h.centralExtra,zipEndRecords(1,length,start,true)]),extraPath=join(artifact,'extra-fields.zip');
await writeFile(extraPath,extras);verifyWebZip(extras,[{path:'index.html',bytes:content.length,sha256:createHash('sha256').update(content).digest('hex')}]);
const python=await promisify(execFile)('python3',['-c',`import zipfile,json,sys,inspect
with zipfile.ZipFile(sys.argv[1]) as archive:
    names=archive.namelist()
    assert names == ['index.html'] + ['f'+str(i) for i in range(1,65535)]
    assert archive.testzip() is None
    assert all(archive.read(name) == b'' for name in names)
    result={'count':len(names),'namesEqual':True,'allBytesEqual':True,'crcPassed':True,'sourceConstructorAllowZip64Default':inspect.signature(zipfile.ZipFile).parameters['allowZip64'].default}
with zipfile.ZipFile(sys.argv[2]) as archive:
    assert archive.testzip() is None
    assert archive.read('index.html') == b'small content with real ZIP64 extra fields'
    result['zip64ExtraFieldsRead']=True
print(json.dumps(result))`,path,extraPath],{maxBuffer:1024*1024});
const report={artifact,path,archiveBytes:actual.length,nativeReadback:{count:native.count,format:native.format,indexAtTop:native.indexAtTop,contentsVerified:native.contentsVerified},independentPython:JSON.parse(python.stdout),scope:'Actual 65535-entry ZIP64 disk artifact; no >4GiB payload or browser/package lifecycle',sourceContract:'.claude/scripts/itch-zip.sh:103-107 uses ZipFile default allowZip64=True'};
await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report));
