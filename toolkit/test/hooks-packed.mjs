import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// Installed launcher contract fixtures, not native host delivery or trust acceptance.
export async function exercisePackedHooks(project, launcher, command) {
  const config = join(project, '.codex/hooks.json');
  const original = JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo unrelated' }] }] } });
  await writeFile(config, original);
  const nativeConfig = await readFile(join(project, '.codex/config.toml'), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  command(launcher, 'config', 'set', 'features.session_state', 'on', '--project', project);
  const preview = command(launcher, 'hooks', 'setup', '--project', project, '--dry-run');
  assert.equal(preview.data.trust, 'unknown');
  assert.equal(await readFile(config, 'utf8'), original);
  command(launcher, 'hooks', 'setup', '--project', project);
  assert.equal(command(launcher, 'hooks', 'setup', '--project', project).data.changes.length, 0);
  const doctor = command(launcher, 'doctor', '--project', project).data;
  assert.equal(doctor.hooks.trust, 'unknown');
  assert.equal(doctor.hooks.execution, 'not_assessed');
  assert.equal(doctor.hooks.events.length, 7);
  assert.equal(doctor.instructionDiagnostics.loadVerified, false);
  assert.ok(doctor.instructionDiagnostics.sources.some(source => source.path === '.agents/skills/game-studio-start/SKILL.md' && source.state === 'available'));
  for (const subcommand of ['skill', 'agents', 'compat']) {
    const data = command(launcher, 'instruction', subcommand, '--skill', 'game-studio-start', '--project', project).data;
    assert.equal(data.qualityAssessed, false);
    assert.equal(data.behaviorVerified, false);
    assert.ok(data.filesRead > 0);
    assert.ok(data.readFiles.some(file => file.path === '.agents/skills/game-studio-start/SKILL.md'));
  }
  assert.throws(() => command(launcher, 'instruction', 'agents', '--skill', 'all', '--role', 'game-studio-qa-tester', '--project', project),
    error => error.status === 2 && JSON.parse(error.stdout).error.code === 'INVALID_ARGUMENT');
  const event = (hook_event_name, extra = {}) => JSON.parse(execFileSync(process.execPath,
    [join(project, '.game-studio/hook.cjs'), hook_event_name], { cwd: project, encoding: 'utf8', timeout: 45000,
      input: JSON.stringify({ hook_event_name, cwd: project, session_id: 'packed-fixture-session', ...extra }) }));
  const start = event('SessionStart', { source: 'startup' });
  assert.match(start.hookSpecificOutput.additionalContext, /Session Context/);
  assert.equal(start.schemaVersion, undefined); // native output, not the CLI envelope
  const patch = '*** Begin Patch\n*** Add File: hook-unapplied.txt\n+allowed\n*** End Patch';
  const allowed = event('PreToolUse', { tool_name: 'apply_patch', tool_use_id: 'fixture-patch', tool_input: { command: patch } });
  assert.notEqual(allowed.hookSpecificOutput?.permissionDecision, 'deny');
  await assert.rejects(readFile(join(project, 'hook-unapplied.txt')), { code: 'ENOENT' });
  await mkdir(join(project, 'assets/data'), { recursive: true });
  const dataPath = join(project, 'assets/data/hook-fixture.json');
  await writeFile(dataPath, '{invalid');
  for (const args of [['init', '--quiet'], ['add', '--', 'assets/data/hook-fixture.json']]) execFileSync('git', args, { cwd: project });
  const denied = event('PreToolUse', { tool_name: 'Bash', tool_use_id: 'fixture-commit', tool_input: { command: 'git commit -m fixture' } });
  assert.equal(denied.hookSpecificOutput.permissionDecision, 'deny');
  assert.equal(await readFile(dataPath, 'utf8'), '{invalid');
  const post = event('PostToolUse', { tool_name: 'apply_patch', tool_use_id: 'fixture-post',
    tool_input: { command: '*** Begin Patch\n*** Add File: assets/data/hook-fixture.json\n+{invalid\n*** End Patch' },
    tool_response: 'Success. Updated the following files:\nA assets/data/hook-fixture.json\n' });
  assert.match(post.hookSpecificOutput.additionalContext, /FORMAT/);
  command(launcher, 'agent', 'expect', 'production/qa/hook-missing.md', '--session-id', 'packed-fixture-session', '--agent-id', 'fixture-child', '--project', project);
  const child = { agent_id: 'fixture-child', agent_type: 'game-studio-qa-tester' };
  event('SubagentStart', child);
  assert.match(event('SubagentStop', { ...child, stop_hook_active: false }).systemMessage, /missing|unfinished/i);
  const active = await readFile(join(project, 'production/session-state/active.md'));
  event('PreCompact', { trigger: 'manual', turn_id: 'fixture-turn' });
  const stop = event('Stop', { stop_hook_active: false, turn_id: 'fixture-turn' });
  assert.equal(stop.decision, undefined);
  const records = await readdir(join(project, 'production/session-logs/events'));
  event('Stop', { stop_hook_active: false, turn_id: 'fixture-turn' });
  assert.deepEqual(await readdir(join(project, 'production/session-logs/events')), records);
  assert.deepEqual(await readFile(join(project, 'production/session-state/active.md')), active);
  const after = await readFile(join(project, '.codex/config.toml'), 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  assert.equal(after, nativeConfig);
  return original;
}
