// Manual cross-reader and retained-source check. Python is verification only,
// never a runtime dependency of the native exporter or ordinary test suite.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { exportItchZip } from '../dist/itch-zip.js';
const root=resolve(process.argv[2]??'..');const artifact=await mkdtemp(join(tmpdir(),'studio-itch-parity-'));
const files={'index.html':Buffer.from('<canvas>Game</canvas>'),'.hidden':Buffer.from('keep hidden'),'dist/nested.txt':Buffer.from('nested'),'a b.bin':Buffer.from([255,128,0,13,10]),'图像.png':Buffer.from([0,3,7]),'empty':Buffer.alloc(0)};
for(const [path,bytes]of Object.entries(files)){await mkdir(join(artifact,'dist',path,'..'),{recursive:true});await writeFile(join(artifact,'dist',path),bytes)}
const options={dist:'dist',output:'native.zip'},preview=await exportItchZip(artifact,options,true);const native=await exportItchZip(artifact,options,false,preview.planHash);
const old=spawnSync('bash',[join(root,'.claude/scripts/itch-zip.sh'),'--root',artifact,'--dist','dist','--out','source.zip','--tool','python'],{encoding:'utf8'});
await writeFile(join(artifact,'source.stdout'),old.stdout);await writeFile(join(artifact,'source.stderr'),old.stderr);
assert.equal(old.status,0,old.stderr||old.stdout);
const expected=Object.entries(files).map(([path,bytes])=>({path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})).sort((a,b)=>a.path.localeCompare(b.path));
const py='import json,sys,zipfile,hashlib\nfor path in sys.argv[1:]:\n with zipfile.ZipFile(path) as z:\n  assert z.testzip() is None\n  print(json.dumps([dict(path=n,bytes=len(z.read(n)),sha256=hashlib.sha256(z.read(n)).hexdigest()) for n in z.namelist()],ensure_ascii=False))\n';
const check=spawnSync('python3',['-c',py,join(artifact,'native.zip'),join(artifact,'source.zip')],{encoding:'utf8'});
assert.equal(check.status,0,check.stderr);const [nativeRead,sourceRead]=check.stdout.trim().split('\n').map(line=>JSON.parse(line).sort((a,b)=>a.path.localeCompare(b.path)));
assert.deepEqual(nativeRead,expected);assert.deepEqual(sourceRead,expected);
const selected=new Set(['dist','top','files','unpacked','largest','entries']);const oldRows=old.stdout.trim().split('\n').map(line=>line.split('\t')).filter(row=>selected.has(row[0]));const newRows=native.rows.filter(row=>selected.has(row[0]));
assert.deepEqual(newRows,oldRows);
const report={artifact,sourceExit:old.status,nativeExit:native.exitCode,observationsEqual:true,nativeZipReadByPython:true,sourceZipReadByPython:true,allNamesSizesHashesEqual:true,nativeReadback:native.readback,normalizations:'none for compared observations/content; tool/output path/archive byte length/timestamps/compression representation differ by implementation',runtimeDependency:'Node built-ins only'};
await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({artifact,cases:1,...report},null,2));
