import { readFile, mkdir, open, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { stringify } from 'yaml';
import { StudioError } from './contract.js';
import { safePath, hash } from './files.js';
import { metadata } from './metadata.js';
import { applyInstall, type Change, type InstallPlan } from './install.js';
import { writeNewDirectory } from './prototype.js';
import { readImportFiles } from './prototype-import.js';
import { capturePrototype, parseConsole } from './capture.js';
import { inspectPrototypeSelfCheck, optionalText, overlapRows, type CheckRow } from './prototype-self-check-observations.js';
export { inspectPrototypeSelfCheck } from './prototype-self-check-observations.js';

type Capture = Awaited<ReturnType<typeof capturePrototype>>;
type RuntimeReport = Extract<Capture,{replayComplete:boolean}>;
type Artifact = {path:string;sha256:string;bytes:number};
interface Receipt { kind:'prototype-self-check/1'; id:string; folder:string; seed:number; keys:string; time:string; sourceHash:string; sourceStable:boolean; played:boolean; captures:{lane:string;report:string;artifacts:Artifact[]}[]; rows:CheckRow[] }
function invalid(message:string):never{throw new StudioError('INVALID_ARGUMENT',message);}
function tsv(rows:CheckRow[]){return rows.map(row=>row.map(value=>value.replaceAll('\t',' ').replace(/[\r\n]/g,' ')).join('\t')).join('\n')+'\n';}
async function fingerprint(project:string,folder:string){
  const files=await readImportFiles(await safePath(project,folder));
  const entries=Object.entries(files).filter(([path])=>!path.startsWith('evidence/')&&!['brief.md','feel-log.md','REPORT.md'].includes(path)).sort(([a],[b])=>a<b?-1:a>b?1:0);
  return {hash:hash(JSON.stringify(entries.map(([path,bytes])=>[path,hash(bytes)]))),entries};
}
async function state(project:string,folder:string){
  const runsPath=`${folder}/evidence/self-check.runs`,latestPath=`${folder}/evidence/self-check-latest.json`;
  const runs=await optionalText(project,runsPath),latest=await optionalText(project,latestPath);
  return {runsPath,latestPath,runs,latest,count:(runs??'').split(/\r?\n/).filter(line=>line.trim()).length};
}
async function locked<T>(project:string,folder:string,action:()=>Promise<T>):Promise<T>{
  const evidence=await safePath(project,`${folder}/evidence`);await mkdir(evidence,{recursive:true});
  const path=await safePath(project,`${folder}/evidence/self-check.lock`);let handle;
  try{handle=await open(path,'wx',0o600);}catch(error){if((error as NodeJS.ErrnoException).code==='EEXIST')throw new StudioError('CHECK_LOCKED','Another self-check or interrupted run holds this folder lock; inspect it before recovery',4);throw error;}
  try{await handle.writeFile(String(process.pid));return await action();}finally{await handle.close();await unlink(path);}
}
function runtimeRows(report:RuntimeReport,lane:string):CheckRow[]{
  const rows:CheckRow[]=[];
  for(const row of report.rows){
    if(row[0]==='done')rows.push(['lane',lane,...row.slice(3,6)]);
    else if(row[0]==='steptime')rows.push(['measure','step-time',lane,row[2]??'',row[3]??'',row[1]??'']);
    else if(['scene','end','left','noexit','stuck','crash','error','nonfinite','saved','staged','recovered','norecover'].includes(row[0]!))rows.push([row[0]!,lane,...row.slice(1)]);
    else if(row[0]==='uncaught')rows.push(['uncaught',lane,row[1]??'']);
    else if(row[0]==='digits')rows.push(row);
    else if(row[0]==='console')rows.push(['console',lane,...row.slice(1)]);
    else if(row[0]==='screen')rows.push(['screen',lane,row[4]??'unknown']);
    else if(['text','textunmapped'].includes(row[0]!))rows.push([row[0]!,lane,...row.slice(2)]);
    else if(row[0]==='webgl'||row[0]==='ua')rows.push([row[0]==='ua'?'browser':'webgl',...row.slice(1)]);
    else if(row[0]==='not_assessed')rows.push(['not_assessed',lane,...row.slice(1)]);
  }
  for(const [index,message] of report.console.filter(message=>!message.startsWith('RUN|')).entries()) rows.push(['console',lane,String(index+1),message]);
  for(const message of report.uncaught)rows.push(['error',lane,'browser',message]);
  const shot=report.artifacts.files.find(file=>file.path.endsWith('/screenshot.png'));
  if(shot)rows.push(['shot',lane,shot.path]);
  return rows;
}
export async function runPrototypeSelfCheck(project:string,folder:string,options:{keys:string;seed?:number;browser?:string;dryRun?:boolean;browserArgs?:string[]}){
  if(!options.keys.trim())invalid('Provide actual start/play keys');
  const seed=options.seed??1;if(!Number.isSafeInteger(seed)||seed<1)invalid('seed must be a positive integer');
  const initial=await inspectPrototypeSelfCheck(project,folder),budget=await state(project,folder);
  if(budget.count>=2)throw new StudioError('RUN_BUDGET','This round already played twice; record the outcome, or use a specific targeted capture for a remaining fix',2);
  if(options.dryRun)return {project,folder,rows:initial.rows,played:false,planned:true,exitCode:0,remaining:2-budget.count,qualityAssessed:false};
  return locked(project,folder,async()=>{
    const before=await state(project,folder);if(before.count>=2)throw new StudioError('RUN_BUDGET','This round already played twice',2);
    const snapshot=await fingerprint(project,folder),id=randomUUID(),output=`${folder}/evidence/self-check/${id}`,time=new Date().toISOString();
    const rows:CheckRow[]=[['time',time],...initial.rows],captures:Receipt['captures']=[],exitCodes:number[]=[];
    async function run(lane:string,extra:{stopSteps?:number;quietFromStep?:number;traceFromStep?:number}={}):Promise<RuntimeReport|null>{
      try{
        const report=await capturePrototype(project,folder,`${output}/${lane}`,{browser:options.browser,browserArgs:options.browserArgs,seed,log:options.keys,timeoutMs:60000,...extra});
        exitCodes.push(report.exitCode);
        if(!('artifacts'in report))return null;
        captures.push({lane,report:`${output}/${lane}/report.json`,artifacts:report.artifacts.files});
        return report;
      }catch(error){if(!(error instanceof StudioError)||!['DEPENDENCY_MISSING','ASSESSMENT_UNAVAILABLE'].includes(error.code))throw error;rows.push(['not_assessed',lane,error.message]);return null;}
    }
    const play=await run('play');
    const played=!!play&&play.rows.some(row=>row[0]==='done')&&!play.rows.some(row=>row[0]==='not_assessed');
    let countedRuns=before.runs;
    if(played){countedRuns=(before.runs??'')+id+'\n';await applyInstall({project,version:metadata.version,changes:[{path:before.runsPath,before:before.runs,after:countedRuns}]});}
    if(play)rows.push(...runtimeRows(play,'play'));
    if(!played)rows.push(['not_assessed','scripted run','No completed game run; no successful execution is inferred']);
    else if(play!.exitCode!==130) {
      const at=play!.rows.find(row=>row[0]==='playinput')?.[1],step=at===undefined?NaN:Number(at);
      if(play!.hookless||!Number.isSafeInteger(step)||step<0)rows.push(['not_assessed','responds','No instrumented action reached play; hookless hidden-state response is not assessed']);
      else {
        const action=await run('response-input',{traceFromStep:step,stopSteps:step+60});
        const quiet=action?.exitCode===130?null:await run('response-quiet',{traceFromStep:step,quietFromStep:step,stopSteps:step+60});
        const a=action?.rows.filter(row=>row[0]==='screen').at(-1)?.[3],b=quiet?.rows.filter(row=>row[0]==='screen').at(-1)?.[3];
        if(!action||!quiet||action.exitCode!==0||quiet.exitCode!==0||!a||!b)rows.push(['not_assessed','responds','A response replay failed or did not finish']);
        else rows.push(['responds',a===b?'same':'changed',String(step)]);
      }
    }
    const after=await fingerprint(project,folder),sourceStable=after.hash===snapshot.hash;
    if(!sourceStable)rows.push(['not_assessed','source','Game bytes changed during the check; observations do not establish the current game']);
    rows.push(...overlapRows(rows));
    const unique=[...new Map(rows.map(row=>[JSON.stringify(row),row])).values()];
    const receipt:Receipt={kind:'prototype-self-check/1',id,folder,seed,keys:options.keys,time,sourceHash:snapshot.hash,sourceStable,played,captures,rows:unique};
    const artifacts=await writeNewDirectory(project,`${output}/summary`,{'report.json':Buffer.from(JSON.stringify(receipt,null,2)+'\n')},false);
    const latest=JSON.stringify({path:`${output}/summary/report.json`,sha256:artifacts.files[0]!.sha256})+'\n';
    const reportPath=`${folder}/evidence/self-check.tsv`,oldReport=await optionalText(project,reportPath);
    await applyInstall({project,version:metadata.version,changes:[{path:before.runsPath,before:countedRuns,after:countedRuns},{path:before.latestPath,before:before.latest,after:latest},{path:reportPath,before:oldReport,after:tsv(unique)}]});
    return {project,folder,id,output,rows:unique,played,remaining:2-before.count-(played?1:0),exitCode:[130,124,5].find(code=>exitCodes.includes(code))??(!played||!sourceStable||unique.some(row=>row[0]==='not_assessed')?3:play!.exitCode),qualityAssessed:false};
  });
}
function verdicts(input:Record<string,string>){
  if(Object.keys(input).sort().join(',')!=='boots,outlines,shot')invalid('Provide exactly boots, shot, outlines');
  return ['boots','shot','outlines'].map(id=>{
    const raw=input[id]!,match=/^(pass|fail|not_run)(?::([^:]*)(?::(.*))?)?$/.exec(raw);
    if(!match||match[1]==='pass'&&match[2]!==undefined||match[1]==='not_run'&&(match[2]!=='not-assessed'||!match[3]?.trim()))invalid(`Invalid ${id} result: use pass, fail[:reason], or not_run:not-assessed:<why>`);
    return {id,result:match[1]!,...(match[1]==='not_run'?{mark:'not assessed',why:match[3]}:match[2]!==undefined?{why:[match[2],match[3]].filter(Boolean).join(':')}:{} )};
  });
}
async function checkedReceipt(project:string,folder:string,latest:string|null){
  if(latest===null)throw new StudioError('EVIDENCE_MISSING','Run the native self-check first; authored self-check.tsv is not execution evidence',3);
  let pointer:{path:string;sha256:string};try{pointer=JSON.parse(latest);}catch{throw new StudioError('EVIDENCE_INVALID','Invalid self-check receipt pointer',4);}
  if(!pointer.path?.startsWith(`${folder}/evidence/self-check/`)||!pointer.path.endsWith('/summary/report.json')||!/^[a-f0-9]{64}$/.test(pointer.sha256))throw new StudioError('EVIDENCE_INVALID','Invalid self-check receipt location/hash',4);
  const raw=await readFile(await safePath(project,pointer.path));if(hash(raw)!==pointer.sha256)throw new StudioError('EVIDENCE_CHANGED','Self-check receipt changed',4);
  const receipt=JSON.parse(raw.toString('utf8')) as Receipt;
  if(receipt.kind!=='prototype-self-check/1'||receipt.folder!==folder||!Array.isArray(receipt.captures)||!Array.isArray(receipt.rows))throw new StudioError('EVIDENCE_INVALID','Receipt does not match this game',4);
  const guards:Change[]=[{path:pointer.path,before:raw.toString('base64'),after:raw.toString('base64'),encoding:'base64'}],reports=new Map<string,RuntimeReport>();
  for(const capture of receipt.captures){
    const prefix=`${folder}/evidence/self-check/${receipt.id}/${capture.lane}/`;
    if(!['play','response-input','response-quiet'].includes(capture.lane)||capture.report!==prefix+'report.json'||!Array.isArray(capture.artifacts))throw new StudioError('EVIDENCE_INVALID','Capture identity does not match this round',4);
    for(const artifact of capture.artifacts){
      if(!artifact.path.startsWith(prefix))throw new StudioError('EVIDENCE_INVALID','Capture artifact belongs to another round',4);
      const bytes=await readFile(await safePath(project,artifact.path));if(hash(bytes)!==artifact.sha256||bytes.length!==artifact.bytes)throw new StudioError('EVIDENCE_CHANGED',`Capture artifact changed: ${artifact.path}`,4);
      const before=bytes.toString('base64');guards.push({path:artifact.path,before,after:before,encoding:'base64'});
    }
    if(!['report.json','browser.log'].every(file=>capture.artifacts.some(item=>item.path===prefix+file)))throw new StudioError('EVIDENCE_INVALID','Capture needs both original report and browser log',4);
    const report=JSON.parse(await readFile(await safePath(project,capture.report),'utf8')) as RuntimeReport;
    const observed=parseConsole(await readFile(await safePath(project,prefix+'browser.log'),'utf8'));
    if(report.source!==folder||report.seed!==receipt.seed||report.log!==receipt.keys||JSON.stringify(report.rows)!==JSON.stringify(observed.rows)||JSON.stringify(report.uncaught)!==JSON.stringify(observed.uncaught))throw new StudioError('EVIDENCE_INVALID','Capture report does not match source/seed/keys/raw browser rows',4);
    reports.set(capture.lane,report);
  }
  return {receipt,guards,reports};
}
export async function recordPrototypeSelfCheck(project:string,folder:string,input:Record<string,string>,dryRun=false){
  const declared=verdicts(input);
  async function plan(){
    const before=await state(project,folder),checked=await checkedReceipt(project,folder,before.latest),{receipt,reports}=checked;
    if(receipt.played&&(before.runs??'').split(/\r?\n/).filter(Boolean).at(-1)!==receipt.id)throw new StudioError('EVIDENCE_INVALID','This receipt is not part of the active round',4);
    const snapshot=await fingerprint(project,folder);
    if(!receipt.sourceStable||receipt.sourceHash!==snapshot.hash)throw new StudioError('EVIDENCE_CHANGED','Game bytes differ from this round; no current-game pass can be recorded',4);
    const observations=await inspectPrototypeSelfCheck(project,folder),rows=observations.rows,errors:string[]=[];
    const play=reports.get('play'),playCapture=receipt.captures.find(c=>c.lane==='play'),shot=playCapture?.artifacts.find(a=>a.path.endsWith('/screenshot.png'));
    const bad=play?.rows.some(row=>['crash','error','nonfinite','badinput','botfail'].includes(row[0]!)||row[0]==='uncaught'&&Number(row[1])>0||row[0]==='screen'&&row[4]==='blank');
    const completed=receipt.played&&play?.exitCode===0&&play.replayComplete&&play.rows.some(row=>row[0]==='done')&&play.rows.some(row=>row[0]==='screen'&&row[4]==='drawn');
    if(input.boots==='pass'&&(!completed||bad||play?.uncaught.length))errors.push('boots pass requires a completed, drawn, error-free actual run');
    if(input.shot==='pass'&&(!completed||!shot))errors.push('shot pass requires the current round actual play PNG');
    // A figures page report plus intact PNG proves capture provenance, not distinct outlines.
    const figuresReport=`${folder}/evidence/figures/report.json`,figuresPng=`${folder}/evidence/figures/screenshot.png`;
    const figuresText=await optionalText(project,figuresReport);
    if(input.outlines==='pass'){
      let figures: {status?:string;exitCode?:number;page?:string;url?:string;capturedAt?:string;attempts?:{exitCode:number;screenshot:boolean}[]} | null;
      try{figures=JSON.parse(figuresText??'null');}catch{figures=null;}
      let scene:string|null=null;try{scene=new URL(figures?.url??'').searchParams.get('scene');}catch{/* Refuse malformed capture metadata below. */}
      const capturedAt=Date.parse(figures?.capturedAt??''),attempts=figures?.attempts;
      const recorded=figures?.status==='recorded'&&figures.exitCode===0&&figures.page===`${folder}/index.html`&&scene==='figures'&&Number.isFinite(capturedAt)&&capturedAt>=Date.parse(receipt.time)&&Array.isArray(attempts)&&attempts.length>0;
      if(!recorded)errors.push('outlines pass requires a figures page-shot report from this round');
      try{
        const bytes=await readFile(await safePath(project,figuresPng));
        if(!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])))errors.push('figures is not a PNG');
        else {
          const content=bytes.toString('base64');checked.guards.push({path:figuresPng,before:content,after:content,encoding:'base64'});
          const index=attempts?.findLastIndex(attempt=>attempt?.screenshot===true&&attempt.exitCode===0)??-1;
          if(index<0)errors.push('No successful figures process attempt');
          else for(const suffix of ['png','stderr.log','stdout.log']){
            const path=`${folder}/evidence/figures/attempt-${index+1}.${suffix}`,raw=await readFile(await safePath(project,path));
            if(suffix==='png'&&!raw.equals(bytes))errors.push('Figures PNG differs from the successful raw attempt');
            const before=raw.toString('base64');checked.guards.push({path,before,after:before,encoding:'base64'});
          }
        }
      }catch(error){if((error as NodeJS.ErrnoException).code!=='ENOENT')throw error;errors.push('Figures PNG or actual attempt logs missing');}
    }
    if(rows.some(row=>row[0]==='briefword'&&row[2]==='unlisted'))errors.push('Every brief word needs shown evidence or an explicit miss');
    if(rows.some(row=>row[0]==='art'&&row[1]==='emoji'))errors.push('Unrequested emoji remains in game code');
    if(rows.some(row=>row[0]==='checklist'&&['unlisted','noevidence'].includes(row[2]!)))errors.push('Every checklist item needs a valid declared outcome and evidence for pass');
    if(rows.some(row=>row[0]==='conflict'))errors.push('Features exceed a Your systems mark');
    const nearestPath=`${folder}/evidence/nearest-game.txt`,nearest=await optionalText(project,nearestPath),line=nearest?.split(/\r?\n/).find(line=>line.startsWith('Nearest game:'))??'';
    const match=/^Nearest game:\s*([^;]+);(.*)$/.exec(line);
    if(!match||/^(none|no game|nothing|n\/a|na|tbd|unknown|-+|\?+|<name>)$/i.test(match[1]!.trim())||!match[1]!.trim()||!/differs in\s*[^\s<]/.test(match[2]!))errors.push('Nearest game must name a game and a concrete difference');
    if(errors.length)throw new StudioError('CHECK_RECORD_REFUSED',errors.join('; '),2);
    const document={kind:'check-run/1',assessment:'native evidence and declaration validation',engine:'web',time:receipt.time,round:receipt.id,sourceHash:receipt.sourceHash,receipt:JSON.parse(before.latest!).path,
      checks:[...declared.map(entry=>({...entry,evidence:entry.id==='shot'?shot?.path:entry.id==='outlines'?(entry.result==='pass'?figuresPng:undefined):playCapture?.report})),{id:'brief-words',result:'pass',missed:rows.filter(row=>row[0]==='briefword'&&row[2]==='missed')},{id:'emoji',result:'pass'},{id:'nearest-game',result:'pass',evidence:nearestPath}],
      brief_checklist:rows.filter(row=>row[0]==='checklist').map(row=>({id:row[1],result:row[2]==='pass'?'pass':row[2]==='not_assessed'?'not_run':'fail',why:row[2]==='not_assessed'?row[5]:row[2],evidence:row[3],item:row[4]})),
      observations:receipt.rows,qualityAssessed:false,humanAcceptanceAssessed:false,limits:'Shot appropriateness, distinct outlines, checklist semantics and originality remain caller judgments. Native validation checks current run identity and recorded artifacts, not visual quality or fun.'};
    const target=`${folder}/evidence/check-run.yaml`,prior=await optionalText(project,target);
    const changes:Change[]=[...checked.guards,...snapshot.entries.map(([path,bytes])=>({path:`${folder}/${path}`,before:bytes.toString('base64'),after:bytes.toString('base64'),encoding:'base64' as const})),
      {path:before.latestPath,before:before.latest,after:null},{path:before.runsPath,before:before.runs,after:null},{path:target,before:prior,after:stringify(document)}];
    for(const path of ['brief.md','evidence/checklist.tsv','evidence/brief-words.tsv','evidence/nearest-game.txt','evidence/figures/report.json']){const p=`${folder}/${path}`,value=await optionalText(project,p);changes.push({path:p,before:value,after:value});}
    return {plan:{project,version:metadata.version,changes} satisfies InstallPlan,document};
  }
  if(dryRun)return {...await plan(),dryRun:true};
  return locked(project,folder,async()=>{const result=await plan();await applyInstall(result.plan);return {document:result.document,wrote:`${folder}/evidence/check-run.yaml`,roundClosed:true,qualityAssessed:false};});
}
