import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, readFile, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { metadata } from '../dist/metadata.js';

const runtimeUrl = new URL('../dist/runtime.js', import.meta.url).href;
const upgradeUrl = new URL('../dist/upgrade.js', import.meta.url).href;
const processUrl = new URL('../dist/process.js', import.meta.url).href;
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(read, timeout = 5000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const value = await read();
    if (value) return value;
    await delay(20);
  }
  throw new Error('Fixture did not reach the expected process state');
}
const present = path => access(path).then(() => true, () => false);
const alive = pid => { try { process.kill(pid, 0); return true; } catch { return false; } };

async function fixture(t, mode) {
  const root = await mkdtemp(join(tmpdir(), 'game-studio-install-process-'));
  await mkdir(join(root, '.game-studio'));
  const original = JSON.stringify({ private: true, dependencies: { [metadata.name]: metadata.version } }) + '\n';
  await writeFile(join(root, '.game-studio/package.json'), original);
  // Restore can reach npm without an archive by using its existing lock.
  await writeFile(join(root, '.game-studio/package-lock.json'), '{}');
  const state = join(root, 'processes.json');
  const hang = `
    const { spawn } = require('node:child_process');
    const fs = require('node:fs');
    if (${JSON.stringify(mode)} === 'restore') fs.writeFileSync('package.json', '{"changedByNpm":true}');
    const child = spawn(process.execPath, ['-e', 'setInterval(() => {}, 1000)'], { stdio: 'ignore' });
    fs.writeFileSync(${JSON.stringify(state)}, JSON.stringify({ parent: process.pid, child: child.pid, ignoreScripts: process.env.npm_config_ignore_scripts }));
    setInterval(() => {}, 1000);
  `;
  const npm = join(root, 'npm-cli.js');
  if (mode === 'probe') {
    await writeFile(npm, `
      const fs = require('node:fs');
      fs.mkdirSync('node_modules/${metadata.name}/dist', {recursive:true});
      fs.writeFileSync('node_modules/${metadata.name}/dist/cli.js', ${JSON.stringify(hang)});
      fs.writeFileSync('package-lock.json', JSON.stringify({lockfileVersion:3,packages:{'':{},'node_modules/${metadata.name}':{version:'0.2.0'}}}));
    `);
  } else await writeFile(npm, hang);
  const driver = join(root, 'driver.mjs');
  const operation = mode === 'restore'
    ? `await restoreRuntime(${JSON.stringify(root)}, undefined, false, true)`
    : `await stageUpgrade({ project:${JSON.stringify(root)}, relativeRoot:'.game-studio/runtimes/test-generation', archiveBytes:Buffer.from('fixture'), version:'0.2.0', offline:true, bundle:{files:new Map()} })`;
  await writeFile(driver, `
    import { restoreRuntime } from ${JSON.stringify(runtimeUrl)};
    import { stageUpgrade } from ${JSON.stringify(upgradeUrl)};
    try { ${operation}; console.log(JSON.stringify({unexpectedSuccess:true})); }
    catch(error) { console.log(JSON.stringify({code:error.code,exitCode:error.exitCode})); process.exitCode=error.exitCode ?? 1; }
  `);
  const child = spawn(process.execPath, [driver], { env: { ...process.env, npm_execpath: npm }, stdio: ['ignore','pipe','pipe'] });
  let stdout = '', stderr = '';
  child.stdout.on('data', data => stdout += data); child.stderr.on('data', data => stderr += data);
  const closed = new Promise(resolve => child.once('close', (code, signal) => resolve({code,signal})));
  let pids;
  t.after(async () => {
    child.kill('SIGKILL');
    for (const pid of [pids?.child, pids?.parent]) if (pid && alive(pid)) { try { process.kill(pid, 'SIGKILL'); } catch {} }
    await closed;
    await rm(root, { recursive:true, force:true });
  });
  pids = await waitFor(() => readFile(state, 'utf8').then(JSON.parse, () => null));
  return { root, original, pids, child, closed, output: () => ({stdout,stderr}) };
}

for (const mode of ['restore', 'stage', 'probe']) {
  test(`${mode} cancellation stops descendants and preserves installation state`, { skip: process.platform === 'win32' ? 'POSIX signal injection; native Windows cleanup is separately assessed' : false, timeout: 10000 }, async t => {
    const f = await fixture(t, mode);
    f.child.kill('SIGTERM');
    const result = await f.closed;
    assert.equal(result.code, 130, JSON.stringify({result,...f.output()}));
    assert.equal(JSON.parse(f.output().stdout).exitCode, 130);
    await waitFor(() => !alive(f.pids.parent) && !alive(f.pids.child));
    assert.equal(await readFile(join(f.root,'.game-studio/package.json'),'utf8'), f.original);
    assert.equal(await present(join(f.root,'.game-studio/install.lock')), false);
    assert.equal(await present(join(f.root,'.game-studio/runtimes/test-generation')), false);
    if (mode !== 'probe') assert.equal(f.pids.ignoreScripts, 'true');
  });
}

test('installation process runner preserves environment and timeout status', async t => {
  const { runProcess } = await import(processUrl);
  const root = await mkdtemp(join(tmpdir(), 'game-studio-process-env-'));
  t.after(() => rm(root,{recursive:true,force:true}));
  const env = await runProcess(process.execPath, ['-e','process.stdout.write(process.env.npm_config_ignore_scripts)'],
    {cwd:root, env:{...process.env,npm_config_ignore_scripts:'true'}});
  assert.equal(env.exitCode, 0);
  assert.equal(env.stdout, 'true');
  const expired = await runProcess(process.execPath, ['-e','setInterval(()=>{},1000)'], {cwd:root,timeoutMs:100});
  assert.equal(expired.exitCode,124);
});
