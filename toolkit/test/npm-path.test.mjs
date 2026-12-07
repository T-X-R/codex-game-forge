import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, realpath, rm, symlink } from 'node:fs/promises';
import { join, delimiter } from 'node:path';
import { tmpdir } from 'node:os';
import { test } from 'node:test';
import { npmPath } from '../dist/runtime.js';

async function fixture(t) {
  const root=await realpath(await mkdtemp(join(tmpdir(),'studio npm path spaces 测试 ')));
  const saved={ execPath:process.execPath, PATH:process.env.PATH, npm:process.env.npm_execpath };
  process.execPath=join(root,'isolated-node/bin/node'); process.env.PATH=''; delete process.env.npm_execpath;
  t.after(async()=>{process.execPath=saved.execPath; for(const [name,value] of [['PATH',saved.PATH],['npm_execpath',saved.npm]]) {
    if(value===undefined) delete process.env[name]; else process.env[name]=value;
  } await rm(root,{recursive:true,force:true});});
  return {root,async file(path,content='#!/usr/bin/env node\nthrow Error("Discovery must not execute npm");\n') {
    const absolute=join(root,path); await mkdir(join(absolute,'..'),{recursive:true}); await writeFile(absolute,content); return absolute;
  }};
}

test('npm_execpath retains priority, then original Node-adjacent installation',async t=>{
  const f=await fixture(t);
  const env=await f.file('env package/bin/npm-cli.js');
  const adjacent=await f.file('isolated-node/lib/node_modules/npm/bin/npm-cli.js');
  const path=await f.file('path package/node_modules/npm/bin/npm-cli.js');
  process.env.npm_execpath=env; process.env.PATH=join(f.root,'path package');
  assert.equal(await npmPath(),env);
  delete process.env.npm_execpath; assert.equal(await npmPath(),adjacent);
  await rm(adjacent); assert.equal(await npmPath(),path);
});

test('PATH-only Unix symlink resolves actual JS with spaces and never runs it', { skip:process.platform==='win32'?'Unix symlink fixture':false },async t=>{
  const f=await fixture(t); const entry=await f.file('separate npm/lib/node_modules/npm/bin/npm-cli.js');
  const bin=join(f.root,'separate npm/bin'); await mkdir(bin,{recursive:true});
  await symlink('../lib/node_modules/npm/bin/npm-cli.js',join(bin,'npm')); process.env.PATH=bin;
  assert.equal(await npmPath(),entry);
});

test('PATH npm.cmd layout resolves adjacent JS rather than passing the batch wrapper to Node',async t=>{
  const f=await fixture(t); const bin=join(f.root,'Program Files/nodejs');
  await f.file('Program Files/nodejs/npm.cmd','@echo off\r\nexit /b 97\r\n');
  const entry=await f.file('Program Files/nodejs/node_modules/npm/bin/npm-cli.js'); process.env.PATH=bin;
  assert.equal(await npmPath(),entry);
});

test('PATH order skips unusable shell shims and finds later actual npm CLI',async t=>{
  const f=await fixture(t); await f.file('first/npm','#!/bin/sh\nexit 97\n');
  const entry=await f.file('second/node_modules/npm/bin/npm-cli.js');
  process.env.PATH=[join(f.root,'first'),join(f.root,'second')].join(delimiter);
  assert.equal(await npmPath(),entry);
});

test('invalid environment entry and named shell script never become JavaScript candidates',async t=>{
  const f=await fixture(t); process.env.npm_execpath=await f.file('shim/npm','#!/bin/sh\nexit 97\n');
  await f.file('bad/node_modules/npm/bin/npm-cli.js','#!/bin/sh node\nexit 97\n');
  process.env.PATH=join(f.root,'bad');
  await assert.rejects(npmPath(),{code:'DEPENDENCY_MISSING',exitCode:3});
});

test('no npm rejects; missing/directory candidates cannot produce a false location',async t=>{
  const f=await fixture(t); const bin=join(f.root,'empty');
  await mkdir(join(bin,'node_modules/npm/bin/npm-cli.js'),{recursive:true}); process.env.PATH=bin;
  await assert.rejects(npmPath(),{code:'DEPENDENCY_MISSING',exitCode:3});
});
