import assert from 'node:assert/strict';
import test from 'node:test';
import { mkdtemp, mkdir, readFile, readdir, writeFile, rm, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { scaffoldPrototype, packagePrototype, collect } from '../dist/prototype.js';
async function fixture(t){const root=await mkdtemp(join(tmpdir(),'studio-share-'));t.after(()=>rm(root,{recursive:true,force:true}));return root}
async function put(root,files){for(const [path,bytes]of Object.entries(files)){const dest=join(root,path);await mkdir(join(dest,'..'),{recursive:true});await writeFile(dest,bytes)}}
const shipped={
 'index.html':'<html><script src="tune.js"></script><canvas></canvas></html>\n',
 'vendor/dist/library.js':'var library = true;\n',
 'assets/.resource':Buffer.from([0,255,128,13,10]),
 'assets/.internal/part.bin':Buffer.from([5,0,33]),
 'assets/bot.js':'var character = "robot";\n',
 'assets/tune.js':'var musical = true;\n',
 'assets/evidence/report.dat':'game collectible\n',
 'assets/brief.md':'in-game letter\n',
 'assets/feel-log.md':'in-game log\n',
 'assets/REPORT.md':'in-game report\n',
 'vendor/node_modules/runtime/index.js':'var runtime = true;\n',
 'node_modules/local/index.js':'var local = true;\n',
};
const excluded={'tune.js':'panel','bot.js':'bot','brief.md':'brief','feel-log.md':'feel','REPORT.md':'report','evidence/check.txt':'private','dist/old.js':'old','.local/secret':'private','.hidden':'private'};

test('package excludes only root working files and preserves all nested regular content byte-for-byte',async t=>{
 const root=await fixture(t);await put(join(root,'prototypes/game'),{...shipped,...excluded});
 const preview=await packagePrototype(root,'prototypes/game','builds/game',true);
 assert.deepEqual(preview.files.map(x=>x.path).sort(),Object.keys(shipped).map(x=>'builds/game/'+x).sort());await assert.rejects(stat(join(root,'builds/game')),{code:'ENOENT'});
 await packagePrototype(root,'prototypes/game','builds/game');
 for(const [path,bytes]of Object.entries(shipped))assert.deepEqual(await readFile(join(root,'builds/game',path)),path==='index.html'?Buffer.from('<html><canvas></canvas></html>\n'):Buffer.from(bytes));
 for(const path of Object.keys(excluded))await assert.rejects(stat(join(root,'builds/game',path)),{code:'ENOENT'});
 for(const [path,bytes]of Object.entries({...shipped,...excluded}))assert.deepEqual(await readFile(join(root,'prototypes/game',path)),Buffer.from(bytes));
});

test('default collect keeps previous recursive exclusions; package retains residual tune reference rejection and existing destination protection',async t=>{
 const root=await fixture(t);await put(join(root,'game'),shipped);
 const ordinary=await collect(join(root,'game'));assert.equal(ordinary['vendor/dist/library.js'],undefined);assert.equal(ordinary['assets/.resource'],undefined);assert.equal(ordinary['node_modules/local/index.js'],undefined);assert.ok(ordinary['assets/bot.js']);
 await put(join(root,'game'),{'assets/bad.json':'{"script":"tune.js"}'});
 await assert.rejects(packagePrototype(root,'game','builds/bad'),{code:'CHECK_FAILED'});await assert.rejects(stat(join(root,'builds/bad')),{code:'ENOENT'});
 await rm(join(root,'game/assets/bad.json'));await mkdir(join(root,'existing'));await writeFile(join(root,'existing/owner.txt'),'owner');
 await assert.rejects(packagePrototype(root,'game','existing'),{code:'FILE_CONFLICT'});assert.equal(await readFile(join(root,'existing/owner.txt'),'utf8'),'owner');
});

test('scaffold previews and creates real empty vendor/evidence directories without marker files or overwrite',async t=>{
 const root=await fixture(t);await put(root,{'design/game-brief.md':'# Actual brief\n'});
 const preview=await scaffoldPrototype(root,'game','Game','Question',true);assert.deepEqual(preview.directories,['prototypes/game/vendor','prototypes/game/evidence']);await assert.rejects(stat(join(root,'prototypes/game')),{code:'ENOENT'});
 const result=await scaffoldPrototype(root,'game','Game','Question');assert.deepEqual(result.directories,preview.directories);
 for(const path of result.directories){assert.ok((await stat(join(root,path))).isDirectory());assert.deepEqual(await readdir(join(root,path)),[])}
 assert.equal(await readFile(join(root,'prototypes/game/brief.md'),'utf8'),'# Actual brief\n');
 assert.ok(result.files.some(x=>x.path==='prototypes/game/assets/provenance.yaml'));assert.ok(!result.files.some(x=>x.path.endsWith('.gitkeep')));
 await writeFile(join(root,'prototypes/game/vendor/owner.js'),'owner');await assert.rejects(scaffoldPrototype(root,'game'),{code:'FILE_CONFLICT'});assert.equal(await readFile(join(root,'prototypes/game/vendor/owner.js'),'utf8'),'owner');
});
