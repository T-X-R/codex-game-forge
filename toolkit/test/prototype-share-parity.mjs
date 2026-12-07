// Optional source comparison; Bash is not a product runtime dependency.
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
import { scaffoldPrototype, packagePrototype } from '../dist/prototype.js';
const repo=process.argv[2];if(!repo)throw Error('Pass retained source checkout path');
const artifact=await mkdtemp(join(tmpdir(),'studio-share-parity-'));
async function put(root,files){for(const [path,data]of Object.entries(files)){await mkdir(join(root,path,'..'),{recursive:true});await writeFile(join(root,path),data)}}
async function inventory(root,relative=''){let files=[];for(const entry of await readdir(join(root,relative),{withFileTypes:true})){const path=relative?`${relative}/${entry.name}`:entry.name;if(entry.isDirectory())files.push(...await inventory(root,path));else{const bytes=await readFile(join(root,path));files.push({path,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})}}return files.sort((a,b)=>a.path.localeCompare(b.path))}
const files={'index.html':'<html><script src="tune.js"></script><canvas></canvas></html>\n','tune.js':'panel','bot.js':'bot','brief.md':'brief','feel-log.md':'feel','REPORT.md':'report','evidence/log':'private','dist/old':'old','.secret':'private','.cache/a':'private','vendor/dist/library.js':'library','assets/.resource':Buffer.from([0,255,128,12]),'assets/.hidden/part.dat':'hidden part','assets/bot.js':'robot','assets/tune.js':'tune payload','assets/brief.md':'in-game letter','assets/evidence/letter.dat':'letter','vendor/node_modules/runtime.js':'runtime','node_modules/local.js':'local'};
for(const name of ['source','native'])await put(join(artifact,name,'game'),files);
const source=await promisify(execFile)('bash',[join(repo,'.claude/scripts/one-shot-share.sh'),'game','--root',join(artifact,'source')]);
await packagePrototype(join(artifact,'native'),'game','builds/game');
const sourceFiles=await inventory(join(artifact,'source/game/dist')),nativeFiles=await inventory(join(artifact,'native/builds/game'));
assert.deepEqual(nativeFiles,sourceFiles);assert.equal(nativeFiles.length,10);
for(const name of ['source','native'])await put(join(artifact,name),{'design/game-brief.md':'# Owner brief\n'});
const sourceNew=await promisify(execFile)('bash',[join(repo,'.claude/scripts/one-shot-new.sh'),'fresh','--root',join(artifact,'source')]);
await scaffoldPrototype(join(artifact,'native'),'fresh');
for(const name of ['source','native'])for(const dir of ['vendor','evidence']){const path=join(artifact,name,'prototypes/fresh',dir);assert.ok((await stat(path)).isDirectory());assert.deepEqual(await readdir(path),[])}
const report={artifact,sourceShareExit:0,sourceNewExit:0,shareFileNamesSizesHashesEqual:true,shareFileCount:nativeFiles.length,sourceRows:source.stdout.trim().split('\n'),scaffoldEmptyDirectoriesEqual:['vendor','evidence'],sourceNewRows:sourceNew.stdout.trim().split('\n'),normalization:'none for compared share bytes; scaffold compares only targeted empty-directory contract, not unrelated existing template differences'};
await writeFile(join(artifact,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({artifact,shareFileCount:nativeFiles.length,passed:true}));
