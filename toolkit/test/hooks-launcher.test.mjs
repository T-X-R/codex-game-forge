import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, writeFile, rm, realpath, access } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { resourcePath } from '../dist/resources.js';
import { metadata } from '../dist/metadata.js';
const success = output => ({ schemaVersion: 1, command: 'hooks dispatch', status: 'ok', data: { output }, artifacts: [], warnings: [] });
async function fixture(t, scenario = { reply: success({}) }) {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio-hook-launcher-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  const state = join(root, '.game-studio'); await mkdir(state);
  const launcher = join(state, 'hook.cjs'); await writeFile(launcher, await readFile(await resourcePath('studio/codex/hook.cjs.template')));
  await writeFile(join(state, 'scenario.json'), JSON.stringify(scenario));
  await writeFile(join(state, 'run.cjs'), `
const fs = require('node:fs'), path = require('node:path');
const source = JSON.parse(fs.readFileSync(path.join(__dirname, 'scenario.json'), 'utf8'));
const counter = path.join(__dirname, 'count.txt');
const count = fs.existsSync(counter) ? Number(fs.readFileSync(counter, 'utf8')) + 1 : 1;
fs.writeFileSync(counter, String(count));
const input = fs.readFileSync(0);
fs.writeFileSync(path.join(__dirname, 'observed.json'), JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd(), input: input.toString('base64') }));
if (count <= (source.lockAttempts || 0)) {
  process.stdout.write(JSON.stringify({ status: 'blocked', error: { code: 'INSTALL_LOCKED', message: 'fixture writer still running' } }));
  process.exitCode = 4;
} else {
  if (source.stderr) process.stderr.write(source.stderr);
  process.stdout.write(Object.hasOwn(source, 'raw') ? source.raw : JSON.stringify(source.reply));
  process.exitCode = source.exitCode || 0;
}
`);
  const run = (event = 'PreToolUse', input = Buffer.from('{"native":"input"}'), extra = []) => spawnSync(process.execPath, [launcher, event, ...extra], { input, encoding: 'utf8', cwd: tmpdir(), timeout: 8000, maxBuffer: 3 * 1024 * 1024 });
  return { root, state, run, observed: async () => JSON.parse(await readFile(join(state, 'observed.json'), 'utf8')),
    count: async () => Number(await readFile(join(state, 'count.txt'), 'utf8')) };
}
function nativeReply(child) {
  assert.equal(child.error, undefined); assert.equal(child.signal, null);
  const output = JSON.parse(child.stdout); assert.equal(child.stdout.trim().split('\n').length, 1);
  assert.equal(Object.hasOwn(output, 'status'), false); assert.equal(Object.hasOwn(output, 'command'), false); assert.equal(Object.hasOwn(output, 'data'), false);
  return output;
}

test('launcher forwards exact stdin and project arguments, unwraps only native output, and excludes child diagnostics', async t => {
  const output = { systemMessage: 'review observation', hookSpecificOutput: { hookEventName: 'PreToolUse', additionalContext: 'actual context' } };
  const fixtureState = await fixture(t, { reply: { ...success(output), warnings: ['CLI envelope only'], artifacts: [{ path: 'not-native' }] }, stderr: 'child diagnostic\n' });
  const input = Buffer.from('{"hook_event_name":"PreToolUse","text":"中文 ☃"}\r\n');
  const child = fixtureState.run('PreToolUse', input);
  assert.equal(child.status, 0); assert.deepEqual(nativeReply(child), output); assert.equal(child.stderr, '');
  assert.deepEqual(await fixtureState.observed(), { args: ['hooks', 'dispatch', 'PreToolUse', '--project', fixtureState.root, '--json'], cwd: fixtureState.root, input: input.toString('base64') });
});

test('assessed PreToolUse denial is forwarded as native JSON without an exit-code-only denial', async t => {
  const output = { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: 'invalid staged game data' } };
  const { run } = await fixture(t, { reply: success(output) });
  const child = run(); assert.equal(child.status, 0); assert.deepEqual(nativeReply(child), output);
  assert.equal(nativeReply(child).hookSpecificOutput.permissionDecision, 'deny');
});

test('empty successful lifecycle output remains empty and does not request another turn', async t => {
  const { run } = await fixture(t);
  for (const event of ['SessionStart', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Stop']) {
    const child = run(event); assert.equal(child.status, 0, event); assert.deepEqual(nativeReply(child), {});
  }
});

test('unassessed, malformed, wrong-command and failing child envelopes fail visibly for PreToolUse', async t => {
  for (const scenario of [
    { raw: 'not JSON\n' }, { raw: '{"status":"ok"}\nextra' },
    { reply: { ...success({}), status: 'not_assessed', error: { message: 'coverage unavailable' } } },
    { reply: { ...success({}), command: 'another command' } },
    { reply: success([]) }, { reply: success(null) }, { reply: success({}), exitCode: 1 },
  ]) {
    const { run } = await fixture(t, scenario); const child = run(); const reply = nativeReply(child);
    assert.equal(child.status, 0); assert.equal(reply.hookSpecificOutput.hookEventName, 'PreToolUse');
    assert.equal(reply.hookSpecificOutput.permissionDecision, 'deny'); assert.match(reply.hookSpecificOutput.permissionDecisionReason, /NOT ASSESSED/);
  }
});

test('every non-Pre failure warns with exit 1, never exit 2 or permission/continuation directives', async t => {
  const { run } = await fixture(t, { reply: { status: 'not_assessed', error: { message: 'no handler result' } }, exitCode: 3 });
  for (const event of ['SessionStart', 'PostToolUse', 'SubagentStart', 'SubagentStop', 'PreCompact', 'Stop']) {
    const child = run(event), reply = nativeReply(child);
    assert.equal(child.status, 1, event); assert.deepEqual(Object.keys(reply), ['systemMessage']); assert.match(reply.systemMessage, /NOT ASSESSED: no handler result/);
    assert.equal(reply.continue, undefined); assert.equal(reply.hookSpecificOutput, undefined);
  }
});

test('actual pinned runner reports missing runtime instead of implicitly restoring or producing a normal response', async t => {
  const { state, run } = await fixture(t);
  await writeFile(join(state, 'run.cjs'), await readFile(await resourcePath('studio/codex/run.cjs.template')));
  await writeFile(join(state, 'package.json'), JSON.stringify({ dependencies: { [metadata.name]: metadata.version } }));
  const pre = run(), preReply = nativeReply(pre); assert.equal(pre.status, 0);
  assert.equal(preReply.hookSpecificOutput.permissionDecision, 'deny'); assert.match(preReply.hookSpecificOutput.permissionDecisionReason, /restore --project/);
  const stop = run('Stop'); assert.equal(stop.status, 1); assert.match(nativeReply(stop).systemMessage, /NOT ASSESSED/);
  await assert.rejects(access(join(state, 'node_modules')), { code: 'ENOENT' });
});

test('input bound and unsupported invocation stop before launching the child', async t => {
  for (const [event, input, extra] of [
    ['PreToolUse', Buffer.alloc(1024 * 1024 + 1, 97), []],
    ['PreToolUse', Buffer.from('{}'), ['unexpected']],
    ['UnknownEvent', Buffer.from('{}'), []],
  ]) {
    const { state, run } = await fixture(t); const child = run(event, input, extra), reply = nativeReply(child);
    assert.equal(child.status, event === 'PreToolUse' ? 0 : 1);
    assert.match(reply.systemMessage ?? reply.hookSpecificOutput.permissionDecisionReason, /NOT ASSESSED/);
    await assert.rejects(access(join(state, 'observed.json')), { code: 'ENOENT' });
  }
});

test('install-lock retry recovers a transient writer and exhausts to a visible failure', async t => {
  const recovered = await fixture(t, { reply: success({ systemMessage: 'ready after lock' }), lockAttempts: 2 });
  const ok = recovered.run(); assert.equal(ok.status, 0); assert.equal(nativeReply(ok).systemMessage, 'ready after lock'); assert.equal(await recovered.count(), 3);
  const locked = await fixture(t, { reply: success({}), lockAttempts: 99 });
  const blocked = locked.run(), output = nativeReply(blocked); assert.equal(blocked.status, 0);
  assert.equal(output.hookSpecificOutput.permissionDecision, 'deny'); assert.match(output.hookSpecificOutput.permissionDecisionReason, /writer still running/);
  assert.equal(await locked.count(), 8);
});
