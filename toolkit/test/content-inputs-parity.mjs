// Optional source comparison; requires Bash. Not part of the portable *.test.mjs suite.
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {inspectInputs} from '../dist/inputs-check.js';
import {contentBand,summarizeContentGap,readPlannedContent,scanContentFiles} from '../dist/content-count.js';
const source=resolve(process.argv[2]??'..'),root=await mkdtemp(join(tmpdir(),'content-input-source-'));
const put=async(path,text)=>{await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),text);};
const run=(script,args,input)=>execFileSync('bash',[join(source,'.claude/scripts',script),...args],{encoding:'utf8',input});
const tsv=text=>text.trimEnd().split('\n').map(row=>row.split('\t'));
try{
 await put('docs/a.md',' \r\n');await put('docs/.hidden.md','x');await put('docs/sub/b.md','text');await mkdir(join(root,'empty'));
 const specs=['absent','docs/a.md','docs/','docs/*/','docs/**/*.md','docs\\?.md','docs/.hidden.md','docs/.hidden.md','empty','docs/[ab].md'];
 const old=tsv(run('inputs-check.sh',['--root',root,...specs]));const current=await inspectInputs(root,specs);
 assert.deepEqual(current.rows.map(row=>[row.status,row.spec,String(row.matches),row.first??'-']),old.slice(4));
 assert.deepEqual(Object.entries(current.counts).filter(([k])=>k!=='unassessed').map(([k,v])=>[k,String(v)]),old.slice(0,4));
 console.log('inputs: statuses, duplicate order, file/glob/folder counts and first paths match');
 for(const[f,s]of [['0','0'],['0','100'],['99','200'],['1','2'],['1999','2000'],['3','2']]){
  const row=tsv(run('content-count.sh',['band',f,s]))[0],n=contentBand(f,s);assert.deepEqual([`${n.found}/${n.specified}`,n.band??'-',n.percent??'-',n.rule],row.slice(1));
 }
 const gap='A\titems\t2\t4\nB\tlevels\t3\t0\nC\tquests\tUnspecified\t2\nD\tcharacters\t2\tNOT ASSESSED\nshort\trow\n';
 const oldGap=tsv(run('content-count.sh',['gap'],gap)),g=summarizeContentGap(gap),oldTotals=Object.fromEntries(oldGap.filter(row=>!['ROW','EXCLUDED'].includes(row[0])).map(row=>[row[0],row[1]]));
 for(const[n,k]of [['specified','total_specified'],['found','total_found'],['gap','total_gap'],['gapPercent','gap_pct'],['unbuilt','unbuilt'],['unbuiltPercent','unbuilt_pct'],['systems','systems']])assert.equal(String(g.totals[n]),oldTotals[k]);
 assert.deepEqual(g.rows.map(row=>['ROW',row.system,row.type,row.specified,row.found,row.gap,row.percent??'-',row.band??'-',row.low===null?'-':row.low?'yes':'no']),oldGap.filter(row=>row[0]==='ROW'));
 assert.deepEqual(g.excluded.map(row=>['EXCLUDED',row.system,row.type,row.reason]),oldGap.filter(row=>row[0]==='EXCLUDED'));
 console.log('content arithmetic: boundary bands, truncated percentages, gaps and exclusions match');
 await put('design/registry/entities.yaml','entities:\n  - name: Hero\n    source: design/gdd/a.md\n    status: active\n  - name: Hero\n    source: design/gdd/b.md\n  - name: Old\n    status: Deprecated\nitems:\n  - name: Hero\n    status: planned\nformulas:\n  - name: Damage\n');
 const registry=await readPlannedContent(root),oldRegistry=tsv(run('content-count.sh',['--root',root,'registry']));
 assert.deepEqual(registry.rows.map(row=>[row.action,row.section,row.name,row.source,...(row.action==='SKIPPED'?['deprecated']:[])]),oldRegistry.filter(row=>['PLANNED','SKIPPED'].includes(row[0])));
 for(const[key,n]of [['planned_total',registry.plannedTotal],['deprecated_skipped',registry.deprecatedSkipped],['no_status',registry.noStatus],['duplicate_names',registry.duplicateNames]])assert.equal(String(n),oldRegistry.find(row=>row[0]===key)[1]);
 assert.deepEqual(registry.sources.map(row=>['source',row.source,String(row.count)]),oldRegistry.filter(row=>row[0]==='source'));
 console.log('content registry: planned/skipped order, status/duplicate totals and source grouping match');
 const paths={godot:['assets/data/items/loot/a.json','assets/items/not-data.json','assets/UI/menu.tscn','src/characters/enemies/Boss.tscn','src/items/not.json','src/dialogue/not.csv'],unity:['Assets/Loose/SwordItem.asset','Assets/Items/A.prefab','Assets/Levels/L.unity'],unreal:['Content/Quests/Q.uasset','Content/Maps/M.umap'],web:['data/levels/one.json','assets/data/items/one.json','src/characters/a.json']};
 for(const engine of ['godot','unity','unreal','web']){
  for(const path of paths[engine])await put(`${engine}/${path}`,'x');
  const project=join(root,engine),native=await scanContentFiles(project,{engine,files:true}),legacy=tsv(run('content-count.sh',['--root',project,'found','--engine',engine,'--files']));
  assert.deepEqual(Object.entries(native.found).map(([type,count])=>['found',type,String(count)]),legacy.filter(row=>row[0]==='found'),engine);
  assert.deepEqual(native.by.map(row=>['by',row.type,row.name,String(row.count)]),legacy.filter(row=>row[0]==='by'),engine);
  assert.deepEqual(native.files.map(row=>['FILE',row.type,row.path]),legacy.filter(row=>row[0]==='FILE'),engine);
 }
 console.log('content found: four engines, all per-type/per-folder totals and file ordering match');
}finally{await rm(root,{recursive:true,force:true});}
