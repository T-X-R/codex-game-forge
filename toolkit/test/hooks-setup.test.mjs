import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, writeFile, rm, realpath, symlink, access } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { planHooksSetup, inspectHooks, hookCommand } from '../dist/hooks/setup.js';
import { applyInstall, planInstall, loadManifest } from '../dist/install.js';
import { runtimeFiles } from '../dist/runtime.js';
import { metadata } from '../dist/metadata.js';
import { resourcePath } from '../dist/resources.js';
const events = ['SessionStart', 'PreToolUse', 'PostToolUse', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Stop'];
const absent = async path => { await assert.rejects(access(path), { code: 'ENOENT' }); };
async function fixture(t, ready = true, version = metadata.version) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio-hooks-setup-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const put = async (path, content) => { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), content); };
  await put('project.yaml', 'schema_version: 1\n');
  if (ready) {
    for (const [path, text] of Object.entries(await runtimeFiles())) await put(path, text);
    await put('.game-studio/package.json', JSON.stringify({ dependencies: { [metadata.name]: version } }));
    await put(`.game-studio/node_modules/${metadata.name}/package.json`, JSON.stringify({ name: metadata.name, version }));
    // A ready install precondition only; launcher execution is tested separately using an actual child process.
    await put(`.game-studio/node_modules/${metadata.name}/dist/cli.js`, '');
  }
  return { root, put, read: path => readFile(join(root, path), 'utf8') };
}

test('setup merges existing hooks without losing unrelated config; repeat is idempotent; removal restores exact bytes', async t => {
  const { root, put, read } = await fixture(t);
  const original = '{\r\n "custom_setting": {"keep": true},\r\n "hooks": {\r\n  "PreToolUse": [{"matcher":"my-tool", "custom":7, "hooks":[{"type":"command","command":"user-hook","timeout":8}]}],\r\n  "UnknownFutureEvent": [{"hooks":[{"type":"command","command":"future-hook"}]}]\r\n }\r\n}\r\n';
  await put('.codex/hooks.json', original);
  await applyInstall(await planInstall(root, { 'kept.txt': 'other owned resource' }, metadata.version));
  const dry = await planHooksSetup(root);
  assert.equal(await read('.codex/hooks.json'), original); await absent(join(root, '.game-studio/hook.cjs'));
  await applyInstall(dry);
  const merged = JSON.parse(await read('.codex/hooks.json')), before = JSON.parse(original);
  assert.deepEqual(merged.custom_setting, before.custom_setting);
  assert.deepEqual(merged.hooks.UnknownFutureEvent, before.hooks.UnknownFutureEvent);
  assert.deepEqual(merged.hooks.PreToolUse[0], before.hooks.PreToolUse[0]);
  for (const event of events) {
    const ours = merged.hooks[event].flatMap(group => group.hooks).filter(h => h.statusMessage === `Codex Game Studio: ${event}`);
    assert.equal(ours.length, 1, event); assert.equal(ours[0].type, 'command');
    const encoded = ours[0].command.match(/ -EncodedCommand ([A-Za-z0-9+/=]+)$/);
    if (process.platform === 'win32') assert(encoded, 'Windows hook command must use encoded PowerShell');
    const invocation = encoded ? Buffer.from(encoded[1], 'base64').toString('utf16le') : ours[0].command;
    assert(invocation.includes('hook.cjs'));
  }
  const inspection = await inspectHooks(root);
  assert.deepEqual([...inspection.events].sort(), [...events].sort()); assert.equal(inspection.trust, 'unknown'); assert.equal(inspection.execution, 'not_assessed');
  assert.deepEqual((await planHooksSetup(root)).changes, []);
  const removal = await planHooksSetup(root, true);
  assert.equal(await read('.codex/hooks.json'), JSON.stringify(merged, null, 2) + '\n');
  await applyInstall(removal);
  assert.equal(await read('.codex/hooks.json'), original); await absent(join(root, '.game-studio/hook.cjs'));
  assert.equal(await read('kept.txt'), 'other owned resource');
  assert.deepEqual(Object.keys((await loadManifest(root)).manifest.files), ['kept.txt']);
});

test('fresh setup removes only owned hook files and preserves an identical preexisting launcher', async t => {
  const { root, put, read } = await fixture(t);
  const template = await readFile(await resourcePath('studio/codex/hook.cjs.template'), 'utf8');
  await put('.game-studio/hook.cjs', template);
  await applyInstall(await planHooksSetup(root));
  assert.equal((await loadManifest(root)).manifest.files['.game-studio/hook.cjs'], undefined);
  await applyInstall(await planHooksSetup(root, true));
  await absent(join(root, '.codex/hooks.json')); assert.equal(await read('.game-studio/hook.cjs'), template);
  const fresh = await fixture(t); await applyInstall(await planHooksSetup(fresh.root));
  await applyInstall(await planHooksSetup(fresh.root, true));
  await absent(join(fresh.root, '.codex/hooks.json')); await absent(join(fresh.root, '.game-studio/hook.cjs'));
});

test('user changes after setup block both replacement and removal without changing bytes', async t => {
  for (const path of ['.codex/hooks.json', '.game-studio/hook.cjs']) {
    const { root, put, read } = await fixture(t); await applyInstall(await planHooksSetup(root));
    const before = await read(path), changed = path.endsWith('.json') ? JSON.stringify({ ...JSON.parse(before), userAdded: true }) : `${before}\n// user customization\n`;
    await put(path, changed); const manifest = await read('.game-studio/install.json');
    await assert.rejects(planHooksSetup(root), { code: 'FILE_CONFLICT' });
    await assert.rejects(planHooksSetup(root, true), { code: 'FILE_CONFLICT' });
    assert.equal(await read(path), changed); assert.equal(await read('.game-studio/install.json'), manifest);
    assert((await inspectHooks(root)).warnings.some(w => w.includes(path)));
  }
});

test('unowned marker entries, invalid config and a different existing launcher cannot be claimed', async t => {
  for (const [text, code] of [
    ['{broken', 'INVALID_HOOK_CONFIG'], ['{"hooks":[]}', 'INVALID_HOOK_CONFIG'],
    ['{"hooks":{"Stop":[{}]}}', 'INVALID_HOOK_CONFIG'],
    [JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'custom', statusMessage: 'Codex Game Studio: Stop' }] }] } }), 'FILE_CONFLICT'],
  ]) {
    const { root, put, read } = await fixture(t); await put('.codex/hooks.json', text);
    await assert.rejects(planHooksSetup(root), { code }); assert.equal(await read('.codex/hooks.json'), text);
    await absent(join(root, '.game-studio/install.json')); await absent(join(root, '.game-studio/hook.cjs'));
  }
  const { root, put, read } = await fixture(t); await put('.game-studio/hook.cjs', 'user launcher\n');
  await assert.rejects(planHooksSetup(root), { code: 'FILE_CONFLICT' }); assert.equal(await read('.game-studio/hook.cjs'), 'user launcher\n');
  await absent(join(root, '.codex/hooks.json'));
});

test('setup needs the exact ready runtime, but removal works with a missing runtime', async t => {
  const { root, put, read } = await fixture(t, false);
  await put('.codex/hooks.json', '{"hooks":{}}');
  await assert.rejects(planHooksSetup(root), { code: 'RUNTIME_UNAVAILABLE' });
  assert.equal(await read('.codex/hooks.json'), '{"hooks":{}}'); await absent(join(root, '.game-studio/install.json'));
  const mismatch = await fixture(t, true, '999.0.0');
  await assert.rejects(planHooksSetup(mismatch.root), { code: 'UNSUPPORTED_MIGRATION' });
  const ready = await fixture(t); await applyInstall(await planHooksSetup(ready.root));
  await rm(join(ready.root, '.game-studio/node_modules'), { recursive: true });
  await assert.rejects(planHooksSetup(ready.root), { code: 'RUNTIME_UNAVAILABLE' });
  await applyInstall(await planHooksSetup(ready.root, true)); await absent(join(ready.root, '.codex/hooks.json'));
});

test('a setup plan detects edits made between planning and apply', async t => {
  const { root, put, read } = await fixture(t); await put('.codex/hooks.json', '{"hooks":{}}');
  const plan = await planHooksSetup(root); await put('.codex/hooks.json', '{"hooks":{},"added_later":true}');
  await assert.rejects(applyInstall(plan), { code: 'FILE_CONFLICT' });
  assert.equal(await read('.codex/hooks.json'), '{"hooks":{},"added_later":true}'); await absent(join(root, '.game-studio/hook.cjs'));
});

test('POSIX command quoting runs exact paths containing quotes and shell metacharacters', { skip: process.platform === 'win32' }, async t => {
  const { root, put } = await fixture(t, false);
  const node = join(root, "node ' $HOME ; & `echo bad`"), launcher = join(root, "hook ' $(touch POISON) &.cjs");
  await symlink(process.execPath, node);
  await put(launcher.slice(root.length + 1), 'process.stdout.write(JSON.stringify(process.argv.slice(1)));');
  const child = spawnSync('sh', ['-c', hookCommand(node, launcher, 'PreToolUse', 'linux')], { cwd: root, encoding: 'utf8' });
  assert.equal(child.status, 0, child.stderr); assert.deepEqual(JSON.parse(child.stdout), [launcher, 'PreToolUse']); await absent(join(root, 'POISON'));
});

test('Windows command isolates all executable arguments inside a literal encoded PowerShell script', () => {
  const node = "C:\\tools ' and & %TEMP%\\node.exe", launcher = "D:\\game $HOME ` & ' %(x)\\hook.cjs";
  const command = hookCommand(node, launcher, 'Stop', 'win32');
  assert.match(command, /^powershell\.exe -NoProfile -NonInteractive -EncodedCommand [A-Za-z0-9+/=]+$/);
  const script = Buffer.from(command.split(' ').at(-1), 'base64').toString('utf16le');
  // Parse the PowerShell literal grammar independently and recover the exact three intended arguments.
  const parsed = /^& '((?:''|[^'])*)' '((?:''|[^'])*)' '((?:''|[^'])*)'; exit \$LASTEXITCODE$/.exec(script);
  assert(parsed); assert.deepEqual(parsed.slice(1).map(s => s.replaceAll("''", "'")), [node, launcher, 'Stop']);
  assert(!command.includes(node)); assert(!command.includes(launcher));
});
