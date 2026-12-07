// Optional maintainer source comparison. Bash is deliberately absent from portable *.test.mjs.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,dirname,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {inspectPrototypeImport} from '../dist/prototype-import.js';
const script=resolve(process.argv[2]??'../.claude/scripts/door-in.sh');
const root=await mkdtemp(join(tmpdir(),'studio-door-parity-'));
try{
 for(const [name,files]of Object.entries({game:{'index.html':'<title>Rain</title><script></script><canvas></canvas>','.hidden':'keep','dist/a.js':'keep','binary.bin':Buffer.from([0,255,13,10]),'node_modules/a.js':'skip'},export:{'index.html':'<title>Twine Story</title><tw-storydata></tw-storydata>'},single:{'named.html':'<title>One Page</title><script>setInterval(()=>{},100)</script>'}})){
  const source=join(root,name);await mkdir(source);for(const[p,data]of Object.entries(files)){await mkdir(dirname(join(source,p)),{recursive:true});await writeFile(join(source,p),data);}
  const input=name==='single'?join(source,'named.html'):source;
  const rows=execFileSync('bash',[script,input,'--dry-run','--root',root],{encoding:'utf8'}).trim().split('\n').map(line=>line.split('\t'));
  const result=await inspectPrototypeImport(root,input);
  assert.equal(result.kind,rows.find(row=>row[0]==='kind')[1]);assert.equal(result.name,rows.find(row=>row[0]==='name')[1]);assert.equal(result.directory+'/',rows.find(row=>row[0]==='dest')[1]);
  assert.deepEqual(result.files,rows.filter(row=>row[0]==='file').map(([,path,bytes,sha256])=>({path,bytes:Number(bytes),sha256})));
  assert.deepEqual(result.total,(([,files,bytes])=>({files:Number(files),bytes:Number(bytes)}))(rows.find(row=>row[0]==='total')));
  console.log(`${name}: source classification/name/destination/file hashes/totals match`);
 }
}finally{await rm(root,{recursive:true,force:true});}
