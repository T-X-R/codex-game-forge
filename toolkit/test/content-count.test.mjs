import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {contentBand,summarizeContentGap,readPlannedContent,scanContentFiles} from '../dist/content-count.js';
async function fixture(t){const p=await mkdtemp(join(tmpdir(),'studio-content-count-'));t.after(()=>rm(p,{recursive:true,force:true}));return p;}
async function put(p,f,s){await mkdir(join(p,f,'..'),{recursive:true});await writeFile(join(p,f),s);}
test('bands use exact integer edges, truncate tenths and keep zero denominator unknown',()=>{
 for(const [f,s,band,pct]of [['0','2','NOT STARTED','0.0'],['99','200','EARLY','49.5'],['100','200','IN PROGRESS','50.0'],['1999','2000','IN PROGRESS','99.9'],['3','2','COMPLETE','150.0'],['0','0',null,null]]){const r=contentBand(f,s);assert.equal(r.band,band);assert.equal(r.percent,pct);}
 assert.equal(contentBand('9007199254740993','18014398509481986').percent,'50.0');assert.throws(()=>contentBand('1.2','2'),{code:'INVALID_ARGUMENT'});
});
test('gap retains ordered exclusions, clamped row shortfall, signed total and zero denominator',()=>{
 const r=summarizeContentGap('A\titems\t2\t4\nB\tlevels\t3\t0\nC\tquests\tUnspecified\t2\nD\tcharacters\t2\tNOT ASSESSED\nshort\trow\n');
 assert.equal(r.rows.length,2);assert.equal(r.rows[0].gap,'0');assert.equal(r.rows[1].low,true);assert.deepEqual(r.excluded.map(x=>x.system),['C','D','short']);
 assert.equal(r.totals.gap,'1');assert.equal(r.totals.unbuilt,'3');assert.equal(r.totals.gapPercent,'20.0');assert.equal(r.read,5);
 assert.equal(summarizeContentGap('A\titems\t1\t3').totals.gapPercent,'-200.0');assert.equal(summarizeContentGap('A\titems\t0\t1').totals.gapPercent,null);
 assert.equal(summarizeContentGap('').exitCode,3);
});
test('registry observations preserve source order, status diagnostics and within-section duplicates',async t=>{
 const p=await fixture(t);await put(p,'design/registry/entities.yaml','entities:\n  - name: Hero\n    source: design/gdd/a.md\n    status: active\n  - name: Hero\n    source: design/gdd/b.md\n  - name: Old\n    status: Deprecated\nitems:\n  - name: Hero\n    status: planned\nformulas:\n  - name: Damage\n');
 const r=await readPlannedContent(p);assert.equal(r.plannedTotal,3);assert.equal(r.deprecatedSkipped,1);assert.equal(r.noStatus,1);assert.equal(r.duplicateNames,1);assert.deepEqual(r.statusOther.values,['planned']);assert.deepEqual(r.rows.map(x=>x.action),['PLANNED','PLANNED','SKIPPED','PLANNED']);
 await put(p,'design/registry/entities.yaml','entities: [broken');const bad=await readPlannedContent(p);assert.equal(bad.registry.state,'layout');assert.equal(bad.plannedTotal,null);assert.equal(bad.exitCode,4);
 const missing=await readPlannedContent(await fixture(t));assert.equal(missing.registry.state,'missing');assert.equal(missing.plannedTotal,null);
});
test('engine file observations preserve data locks, per-folder counts and exact roots',async t=>{
 const p=await fixture(t);await put(p,'assets/data/items/loot/a.json','{}');await put(p,'assets/items/wrong.json','{}');await put(p,'assets/UI/menu.tscn','x');await put(p,'src/characters/enemies/Boss.tscn','x');await put(p,'src/items/no.json','{}');await put(p,'src/dialogue/no.csv','x');
 const r=await scanContentFiles(p,{engine:'godot',files:true});assert.equal(r.found.items,1);assert.equal(r.found.levels,2);assert.equal(r.found.characters,1);assert.equal(r.found.dialogue,0);assert.equal(r.by.find(x=>x.type==='items'&&x.name==='loot').count,1);assert.equal(r.complete,true);
 const unity=await fixture(t);await put(unity,'Assets/Loose/SwordItem.asset','x');await put(unity,'Assets/Items/A.prefab','x');assert.equal((await scanContentFiles(unity,{engine:'Unity'})).found.items,2);
 const unreal=await fixture(t);await put(unreal,'Content/Quests/Q.uasset','x');await put(unreal,'Content/Maps/M.umap','x');assert.equal((await scanContentFiles(unreal,{engine:'unreal'})).found.quests,1);
 const web=await fixture(t);await put(web,'data/levels/one.json','{}');assert.equal((await scanContentFiles(web,{engine:'web'})).found.levels,1);
});
test('configured roots and unknown coverage are explicit instead of zero',async t=>{
 const p=await fixture(t);await put(p,'project.yaml','engine:\n  name: Godot\n  code_root: game_code\n');await put(p,'game_code/characters/Boss.tscn','x');const r=await scanContentFiles(p);assert.equal(r.found.characters,1);assert.ok(r.roots.some(x=>x.path==='game_code'&&x.state==='present'));
 const empty=await scanContentFiles(await fixture(t),{engine:'web'});assert.equal(empty.exitCode,4);assert.equal(empty.found.items,null);
 const unknown=await scanContentFiles(await fixture(t));assert.equal(unknown.exitCode,3);
 const outside=await fixture(t);await put(outside,'one.json','{}');await mkdir(join(p,'assets/data/items'),{recursive:true});await symlink(join(outside,'one.json'),join(p,'assets/data/items/unsafe.json'),'file');
 const partial=await scanContentFiles(p);assert.equal(partial.complete,false);assert.equal(partial.found.items,null);assert.ok(partial.unassessed.length);
 await mkdir(join(p,'design/registry'),{recursive:true});await symlink(join(outside,'one.json'),join(p,'design/registry/entities.yaml'),'file');
 const blocked=await readPlannedContent(p);assert.equal(blocked.registry.state,'unavailable');assert.equal(blocked.plannedTotal,null);assert.ok(blocked.unassessed.length);
});
