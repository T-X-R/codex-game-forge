import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,readdir,rm,symlink} from 'node:fs/promises';
import {join,dirname} from 'node:path';
import {tmpdir} from 'node:os';
import {planConfigInit} from '../dist/config-init.js';
import {planConfigSet} from '../dist/config-write.js';
import {applyInstall} from '../dist/install.js';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
async function fixture(t,files={}){const root=await mkdtemp(join(tmpdir(),'studio-config-init-'));t.after(()=>rm(root,{recursive:true,force:true}));for(const[p,s]of Object.entries(files)){await mkdir(dirname(join(root,p)),{recursive:true});await writeFile(join(root,p),s);}return root;}
const effects=r=>r.plan.changes.filter(c=>c.before!==c.after);
const absent=async(root,path)=>assert.rejects(readFile(join(root,path)),{code:'ENOENT'});
test('config-only preview is read-only and application enables explicit settings without attachment',async t=>{
 const root=await fixture(t,{'game.txt':'owned'}),r=await planConfigInit(root);
 assert.equal(r.action,'create');assert.deepEqual(effects(r),[{path:'project.yaml',before:null,after:'schema_version: 1\n'}]);
 assert.deepEqual(await readdir(root),['game.txt']);await applyInstall(r.plan);assert.equal(await readFile(join(root,'project.yaml'),'utf8'),'schema_version: 1\n');
 for(const p of ['.agents','.codex','.game-studio/run.cjs','.game-studio/package.json','production/stage.txt'])await absent(root,p);
 await applyInstall((await planConfigSet(root,'project.stage','Concept')).plan);assert.match(await readFile(join(root,'project.yaml'),'utf8'),/stage: Concept/);assert.equal(await readFile(join(root,'game.txt'),'utf8'),'owned');
 assert.equal((await planConfigInit(root)).action,'noop');
});
test('existing valid configuration is byte-preserving noop; malformed or unsupported configuration is refused',async t=>{
 const bytes='\ufeff# owner\r\nschema_version: 1\r\nproject:\r\n  name: "Own game" # retained\r\n';const root=await fixture(t,{'project.yaml':bytes});
 const r=await planConfigInit(root);assert.equal(r.action,'noop');assert.deepEqual(r.plan.changes,[]);await applyInstall(r.plan);assert.equal(await readFile(join(root,'project.yaml'),'utf8'),bytes);assert.deepEqual(await readdir(root),['project.yaml']);
 for(const text of ['schema_version: 2\n','schema_version: "1"\n','project: [bad',Buffer.from([0xff])]){const p=await fixture(t,{'project.yaml':text});await assert.rejects(planConfigInit(p),{code:'INVALID_CONFIG'});assert.deepEqual(await readFile(join(p,'project.yaml')),Buffer.isBuffer(text)?text:Buffer.from(text));}
});
test('legacy settings require explicit migration, including unmigrated and runtime fallback declarations',async t=>{
 for(const files of [{'production/stage.txt':'Production\n'},{'production/review-mode.txt':'none\n'},{'.claude/docs/technical-preferences.md':'## Engine & Language\n- **Engine**: Godot 4.6\n'},{'docs/technical-preferences.md':'## Other\n- **Primary**: godot-specialist\n'},{'docs/technical-preferences.md':Buffer.from([0xff])},{'production/migration-report.md':'Prior incomplete migration'}]){
  const p=await fixture(t,files);await assert.rejects(planConfigInit(p),{code:'MIGRATION_REQUIRED'});await absent(p,'project.yaml');await absent(p,'.game-studio');
 }
});
test('unconfigured preference templates and local overrides remain intact without inferred defaults',async t=>{
 const prefs='## Engine & Language\n- **Engine**: [TO BE CONFIGURED]\n';const local='features:\n  read_guard: false\n';const p=await fixture(t,{'docs/technical-preferences.md':prefs,'project.local.yaml':local});
 const r=await planConfigInit(p);await applyInstall(r.plan);assert.equal(await readFile(join(p,'project.yaml'),'utf8'),'schema_version: 1\n');assert.equal(await readFile(join(p,'project.local.yaml'),'utf8'),local);assert.equal(await readFile(join(p,'docs/technical-preferences.md'),'utf8'),prefs);
});
test('stale previews cannot overwrite a new config or conceal subsequently introduced legacy/local state',async t=>{
 for(const [path,text]of [['project.yaml','project:\n  name: Other\n'],['production/stage.txt','Production'],['project.local.yaml','features:\n  read_guard: false\n']]){
  const p=await fixture(t),r=await planConfigInit(p);await mkdir(dirname(join(p,path)),{recursive:true});await writeFile(join(p,path),text);
  await assert.rejects(applyInstall(r.plan),{code:'FILE_CONFLICT'});if(path!=='project.yaml')await absent(p,'project.yaml');assert.equal(await readFile(join(p,path),'utf8'),text);
 }
});
test('unsafe targets and invalid local config cannot be silently initialized',async t=>{
 const outside=await fixture(t,{'target':'schema_version: 1\n'}),p=await fixture(t);await symlink(join(outside,'target'),join(p,'project.yaml'),'file');await assert.rejects(planConfigInit(p),{code:'UNSAFE_PATH'});assert.equal(await readFile(join(outside,'target'),'utf8'),'schema_version: 1\n');
 const bad=await fixture(t,{'project.local.yaml':'['});await assert.rejects(planConfigInit(bad),{code:'INVALID_CONFIG'});await absent(bad,'project.yaml');
});
test('CLI bootstraps an empty folder, previews without writes and preserves approved settings',async t=>{
 const root=await fixture(t,{'owned.txt':'keep'}),cli=fileURLToPath(new URL('../dist/cli.js',import.meta.url));
 const run=(...args)=>{const r=spawnSync(process.execPath,[cli,'config',...args,'--project',root,'--json'],{encoding:'utf8'});assert.equal(r.signal,null);return {exit:r.status,...JSON.parse(r.stdout)};};
 const preview=run('init','--dry-run');assert.equal(preview.exit,0);assert.equal(preview.data.action,'create');assert.deepEqual(await readdir(root),['owned.txt']);
 assert.equal(run('init').exit,0);assert.equal(run('set','project.goal','sell').exit,0);
 const before=await readFile(join(root,'project.yaml'),'utf8');const again=run('init');assert.equal(again.data.action,'noop');assert.equal(await readFile(join(root,'project.yaml'),'utf8'),before);
 await absent(root,'.game-studio/run.cjs');assert.equal(await readFile(join(root,'owned.txt'),'utf8'),'keep');
});
