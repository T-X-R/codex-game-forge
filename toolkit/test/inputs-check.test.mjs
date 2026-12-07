import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {inspectInputs} from '../dist/inputs-check.js';
async function fixture(t){const p=await mkdtemp(join(tmpdir(),'studio-inputs-'));t.after(()=>rm(p,{recursive:true,force:true}));return p;}
async function put(p,f,s){await mkdir(join(p,f,'..'),{recursive:true});await writeFile(join(p,f),s);}
test('ordered input observations preserve duplicates, blank bytes and literal/glob directory counts',async t=>{
 const p=await fixture(t);await put(p,'docs/a.md',' \t\r\n');await put(p,'docs/.hidden.md','x');await put(p,'docs/sub/b.md','text');await mkdir(join(p,'empty'));
 const r=await inspectInputs(p,['missing','docs/a.md','docs/','docs/*/','docs/**/*.md','docs\\?.md','docs/.hidden.md','docs/.hidden.md','empty']);
 assert.deepEqual(r.rows.map(x=>x.status),['ABSENT','EMPTY','FOUND','FOUND','FOUND','EMPTY','FOUND','FOUND','EMPTY']);
 assert.equal(r.rows[2].matches,3);assert.equal(r.rows[2].first,'docs/.hidden.md');assert.equal(r.rows[3].matches,1);assert.equal(r.rows[4].matches,3);assert.equal(r.rows[8].matches,0);
 assert.deepEqual(r.counts,{inputs:9,found:5,empty:3,absent:1,unassessed:0});assert.equal(r.qualityAssessed,false);
 assert.equal((await inspectInputs(p,['.'])).rows[0].status,'FOUND');
});
test('from file/text specs append after positional inputs and validate before scanning',async t=>{
 const p=await fixture(t);await put(p,'docs/a1.md','x');await put(p,'list.txt','# ignore\r\n docs/a[0-9].md \r\n\r\ndocs/[!z]*.md\n');
 const r=await inspectInputs(p,['absent'],{from:'list.txt'});assert.deepEqual(r.rows.map(x=>x.status),['ABSENT','FOUND','FOUND']);
 assert.equal((await inspectInputs(p,[],{fromText:'docs/a1.md\n'})).counts.found,1);
 for(const spec of ['../out','/tmp/out','C:\\out','docs/../out','x\ty'])await assert.rejects(inspectInputs(p,[spec]),{code:'INVALID_ARGUMENT'});
 await assert.rejects(inspectInputs(p,[]),{code:'INVALID_ARGUMENT'});
 await assert.rejects(inspectInputs(p,['docs'],{from:'../outside'}),{code:'UNSAFE_PATH'});
});
test('unreadable scope never becomes EMPTY or ABSENT; partial positive evidence remains explicit',async t=>{
 const p=await fixture(t),outside=await fixture(t);await put(outside,'real','secret');await mkdir(join(p,'docs'));await symlink(join(outside,'real'),join(p,'docs/link'),'file');
 const r=await inspectInputs(p,['docs/','docs/link','docs/*']);assert.ok(r.rows.every(x=>x.status==='UNASSESSED'));assert.ok(r.unassessed.length);assert.equal(r.complete,false);
 await put(p,'docs/real','yes');const positive=await inspectInputs(p,['docs/']);assert.equal(positive.rows[0].status,'FOUND');assert.equal(positive.rows[0].complete,false);assert.equal(positive.rows[0].matches,null);
});
