import { readFile, readdir, stat } from 'node:fs/promises';
import { safePath } from './files.js';
export type CheckRow = string[];
export async function optionalText(root: string, path: string) {
  try { return await readFile(await safePath(root, path), 'utf8'); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null; throw error; }
}
async function evidenceExists(root: string, path: string) {
  try { return (await stat(await safePath(root, path))).isFile(); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false; throw error; }
}
function sections(text: string) {
  const result = new Map<string, string[]>(); let section = '', comment = false;
  for (const line of text.split(/\r?\n/)) {
    if (comment) { if (line.includes('-->')) comment = false; continue; }
    if (/^\s*<!--/.test(line)) { comment = !line.includes('-->'); continue; }
    if (line.startsWith('## ')) { section = line.slice(3).trimEnd(); if (!result.has(section)) result.set(section, []); continue; }
    if (/^---\s*$/.test(line)) { section = ''; continue; }
    result.get(section)?.push(line);
  }
  return result;
}
export function keepRows(brief: string | null, config: string | null): CheckRow[] {
  if (brief === null) return [['not_assessed', 'keep', 'no brief.md']];
  const keep = sections(brief).get('Keep');
  if (!keep) return [['not_assessed', 'keep', 'the brief has no Keep section']];
  if (config === null) return [['not_assessed', 'keep', 'no config.js']];
  const source = config.split(/\r?\n/).map(line => line.replace(/^\s*\/\/.*$/, '').replace(/\s\/\/.*$/, '')).join(' ');
  const rows: CheckRow[] = []; let lines = 0, pinned = 0;
  for (const line of keep) {
    if (!/^[-*]\s+\S/.test(line)) continue;
    const text = line.replace(/^[-*]\s+/, '').trimEnd().replaceAll('\t', ' '), number = String(++lines), marker = /\s+pins:\s*/.exec(text);
    if (!marker) { rows.push(['keep', number, 'unpinned', text]); continue; }
    pinned++;
    for (const entry of text.slice(marker.index + marker[0].length).split(',').map(s => s.trim()).filter(Boolean)) {
      const match = /^([A-Za-z_][A-Za-z0-9_]*)\s+(\S+)$/.exec(entry);
      if (!match) { rows.push(['keep', number, 'unreadable', entry]); continue; }
      const [, key, want] = match;
      const found = new RegExp(`[^A-Za-z0-9_$]["']?${key}["']?\\s*:\\s*`).exec(' ' + source);
      let rest = found ? (' ' + source).slice(found.index + found[0].length) : '';
      if (rest.startsWith('{')) rest = /[^A-Za-z0-9_]value\s*:\s*([^\s,}]+)/.exec(rest.split('}')[0] ?? '')?.[1] ?? '';
      const now = /^[^\s,}]+/.exec(rest)?.[0];
      const normalize = (value: string) => value.replace(/["']/g, '');
      const a = normalize(want!), b = normalize(now ?? ''), numberPattern = /^[-+]?(?:[0-9]+\.?[0-9]*|\.[0-9]+)$/;
      rows.push(['keep', number, !now ? 'gone' : a === b || numberPattern.test(a) && numberPattern.test(b) && Number(a) === Number(b) ? 'same' : 'changed', key!, want!, now ?? '-']);
    }
  }
  return [['keep', 'lines', String(lines), 'pinned', String(pinned)], ...rows];
}
export async function checklistRows(root: string, brief: string | null): Promise<CheckRow[]> {
  if (brief === null) return [];
  const parts = sections(brief), counts = new Map<string, number>(), items: {id:string; text:string}[] = [], systems: {name:string; mark:string}[] = [];
  function add(prefix: string, raw: string) {
    const text = raw.trim(); if (!text || /^(?:[A-Za-z]+: )?\[/.test(text)) return;
    const number = (counts.get(prefix) ?? 0) + 1; counts.set(prefix, number); items.push({id: prefix + number, text});
  }
  let section = '', comment = false;
  for (const line of brief.split(/\r?\n/)) {
    if (comment) { if (line.includes('-->')) comment = false; continue; }
    if (/^<!--/.test(line)) { comment = !line.includes('-->'); continue; }
    if (line.startsWith('## ')) { section = line.slice(3); continue; }
    if (section === 'Features' && /^- \[[ xX]\] /.test(line)) add('F', line.slice(6));
    if (section === 'Look and references' && line.startsWith('- ')) add('L', line.slice(2));
    if (section === 'Your systems' && line.startsWith('- ')) {
      const mark = / · (thin stand-in|later)(?: |$)/.exec(line)?.[1];
      if (mark && !line.startsWith('- [')) systems.push({name: line.slice(2).split(' · ')[0]!.toLowerCase().replace(/^(a|an|the) /, ''), mark});
      if (mark !== 'later') add('S', line.slice(2));
    }
  }
  for (const [section, prefix] of [['First minute','M'],['Challenge','C']]) {
    const text = (parts.get(section!) ?? []).filter(line => line.trim()).join(' ');
    let beat = '';
    for (const part of text.replace(/[.!?]["')]* +/g, '$&\n').split('\n')) {
      if (beat && /^[a-z]/.test(part)) beat += part;
      else { add(prefix!, beat); beat = part; }
    }
    add(prefix!, beat);
  }
  const declared = new Map((await optionalText(root,'evidence/checklist.tsv') ?? '').split(/\r?\n/).filter(Boolean).map(line => {const cells=line.split('\t');return [cells[0]!,cells];}));
  const rows: CheckRow[]=[];
  for(const item of items){
    const entry=declared.get(item.id), evidence=entry?.[2]||'-', note=entry?.[3]??'';
    let status=entry?.[1]??'unlisted';
    if(!['pass','missing','broken','not_assessed'].includes(status)||status==='not_assessed'&&!note)status='unlisted';
    if(status==='pass' && (evidence.includes('/')||/\.(png|jpe?g|webp|tsv|txt|ya?ml|json)$/.test(evidence) ? !await evidenceExists(root,evidence) : !/[0-9]/.test(evidence))) status='noevidence';
    rows.push(['checklist',item.id,status,evidence,item.text,note]);
  }
  for(const system of systems)for(const feature of items.filter(item=>item.id.startsWith('F'))){
    if(system.name&&feature.text.toLowerCase().includes(system.name)&&(system.mark==='later'||!feature.text.toLowerCase().includes('thin stand-in')))rows.push(['conflict',system.name,system.mark,feature.id,feature.text.toLowerCase()]);
  }
  return rows;
}
export async function briefWordRows(root: string, brief: string | null): Promise<CheckRow[]> {
  if(brief===null)return [];
  const text=(sections(brief).get('In your words')??[]).join('\n');
  const pattern=/(2\.5 ?d|2d|3d|isometric|top[- ]down|side[- ]on|side[- ]scroll(ing|er)?|first[- ]person|third[- ]person|pixel[- ]art|low[- ]poly|voxel|vector|hand[- ]drawn|cel[- ]shaded|claymation|like [A-Z][^ ,.;:!?()"]*( [A-Z][^ ,.;:!?()"]*){0,2}|[A-Z][^ ,.;:!?()"]*-like)/gi;
  const words=new Map<string,string>();for(const match of text.matchAll(pattern)){const word=match[0].replace(/^like /i,'').replace(/-like$/i,'');if(!words.has(word.toLowerCase()))words.set(word.toLowerCase(),word);}
  const entries=(await optionalText(root,'evidence/brief-words.tsv')??'').split(/\r?\n/).map(line=>line.split('\t'));
  const rows:CheckRow[]=[];
  for(const [key,word]of words){const entry=entries.find(row=>row[0]?.toLowerCase()===key),how=entry?.[1],shot=entry?.[2];
    rows.push(!how?['briefword',word,'unlisted']:how.startsWith('miss:')?['briefword',word,'missed',how.slice(5).trimStart()]:shot&&await evidenceExists(root,shot)?['briefword',word,'shown',shot]:['briefword',word,'unlisted',`no shot at ${shot||'-'}`]);}
  return rows;
}
export async function emojiRows(root: string, brief: string | null): Promise<CheckRow[]> {
  if(/emoji/i.test(brief??''))return [];
  const rows:CheckRow[]=[];
  for(const file of (await readdir(root)).sort()){
    if(!/\.(html|js)$/.test(file)||file==='bot.js')continue;
    const text=await optionalText(root,file);let hits=0;
    for(const [index,line]of (text??'').split('\n').entries())if(/[\u{1f000}-\u{1ffff}\ufe0f]/u.test(line)){rows.push(['art','emoji',`${file}:${index+1}`]);if(++hits===5)break;}
  }
  return rows;
}
export function overlapRows(rows: CheckRow[]): CheckRow[] {
  const texts: {scene:string;box:number[];text:string}[]=[]; const seen=new Set<string>();
  for(const row of rows.filter(row=>row[0]==='text')){const key=[row[1],row[3],row[7]].join('\t');if(seen.has(key))continue;seen.add(key);const box=row[3]?.split(',').map(Number);if(box?.length===4&&box.every(Number.isFinite))texts.push({scene:row[1]!,box,text:row[7]??''});}
  const result:CheckRow[]=[];
  for(let i=0;i<texts.length;i++)for(let j=i+1;j<texts.length;j++){const a=texts[i]!,b=texts[j]!;if(a.scene!==b.scene||a.text===b.text)continue;const[x0,y0,x1,y1]=a.box as[number,number,number,number], [u0,v0,u1,v1]=b.box as[number,number,number,number];const w=Math.min(x1,u1)-Math.max(x0,u0),h=Math.min(y1,v1)-Math.max(y0,v0);if(w>0&&h>0&&w*h*4>=Math.min((x1-x0)*(y1-y0),(u1-u0)*(v1-v0)))result.push(['overlap',a.scene,a.text,b.text]);}
  return result;
}
export async function inspectPrototypeSelfCheck(project: string, folder: string, only: 'all'|'keep'|'checklist'='all') {
  const root=await safePath(project,folder);
  await readFile(await safePath(root,'index.html'));
  const brief=await optionalText(root,'brief.md'),rows:CheckRow[]=[];
  if(only!=='checklist')rows.push(...keepRows(brief,await optionalText(root,'config.js')));
  if(only!=='keep')rows.push(...await checklistRows(root,brief));
  if(only==='all')rows.push(...await briefWordRows(root,brief),...await emojiRows(root,brief));
  return {project,folder,rows,qualityAssessed:false,executionAssessed:false};
}
