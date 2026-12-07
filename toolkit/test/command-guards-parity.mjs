/** Manual source parity: executes retained hooks, never the proposed shell command. */
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, writeFile, readFile, rm, symlink, realpath } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { checkCommandGuards } from '../dist/hooks/command-guards.js';
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const retained = join(repo, '.claude');
const evidence = await realpath(await mkdtemp(join(tmpdir(), 'studio-command-guards-parity-')));
const git = (root, ...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const cases = [
  ['plain-invalid', 'git commit -m x', 'invalid'],
  ['global-options', 'git -c user.name="A B;C" -C . commit -m x', 'invalid'],
  ['wrapper', 'env X=x sudo -u fixture git commit -m x', 'invalid'],
  ['nested-shell', "bash -c 'git commit -m x'", 'invalid'],
  ['second-line', 'git status\ngit commit -m x', 'invalid'],
  ['line-continuation', 'git \\\ncommit -m x', 'invalid'],
  ['quoted-git', "'git' commit -m x", 'invalid'],
  ['literal-heredoc', "cat <<-'END'\r\n\tgit commit\r\n\tEND", 'invalid'],
  ['shell-heredoc', "bash <<'END'\ngit commit\nEND", 'invalid'],
  ['all-after-message', 'git commit -m "change" --all', 'working-invalid'],
  ['cluster-am', 'git commit -am change', 'working-invalid'],
  ['message-ma', 'git commit -ma', 'working-invalid'],
  ['message-is-not-path', 'git commit -m "assets/data/item.json"', 'working-invalid'],
  ['pathspec', 'git commit -- assets/data/item.json', 'working-invalid'],
  ['limited-excludes-index', 'git commit -- src/player.gd', 'invalid'],
  ['include-index', 'git commit -i -- src/player.gd', 'invalid'],
  ['subfolder', 'cd assets && git commit -- data/item.json', 'working-invalid'],
  ['add-new', 'git add -A && git commit', 'new-invalid'],
  ['add-update', 'git add -u && git commit', 'new-invalid'],
  ['add-dry', 'git add -n . && git commit', 'new-invalid'],
  ['add-after', 'git commit; git add -A', 'new-invalid'],
  ['valid-json', 'git commit', 'valid'],
  ['standard-gdd-code', 'git commit', 'advisory'],
  ['full-gdd', 'git commit', 'full'],
  ['minimal-gdd', 'git commit', 'minimal'],
  ['unity-data', 'git commit', 'unity-invalid'],
  ['unreal-data', 'git commit', 'unreal-invalid'],
  ['nonascii-data', 'git commit', 'unicode-invalid'],
  ['push-main', 'git push origin main', 'push'],
  ['push-master-ref', 'git push origin HEAD:refs/heads/master', 'push'],
  ['push-release', 'git push origin HEAD:release/1', 'push'],
  ['push-from-main-to-feature', 'git push origin main:feature', 'push'],
  ['push-quoted', 'git push origin "main"', 'push'],
  ['tag-create', 'git tag v1', 'push'],
  ['tag-delete', 'git tag -d v1', 'push'],
  ['tag-list', 'git tag -l', 'push'],
  ['merge', 'git merge feature', 'push'],
  ['merge-abort', 'git merge --abort', 'push'],
  ['release', 'gh release create v1', 'push'],
  ['release-view', 'gh release view v1', 'push'],
  ['deploy-itch', 'butler push build owner/game', 'push'],
  ['deploy-steam', 'steamcmd +run_app_build app.vdf', 'push'],
  ['quoted-tag-example', 'echo "git tag v1"', 'push'],
];
function observations(text) {
  return [...text.matchAll(/(?:DESIGN|CODE|STYLE): [^\n]+/g)].map(m => m[0].replace(/\\n.*$/, '')).sort();
}
const rows = [];
for (const [id, command, setup] of cases) {
  const root = join(evidence, id); await mkdir(root);
  const put = async (path, body) => { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), body); };
  git(root, 'init', '-b', 'feature'); git(root, 'config', 'user.name', 'Synthetic Fixture'); git(root, 'config', 'user.email', 'fixture@example.invalid');
  await put('project.yaml', `schema_version: 1\nengine:\n  name: Godot\nmodes:\n  workflow: ${['full', 'minimal'].includes(setup) ? setup : 'standard'}\n`);
  await put('src/player.gd', 'var speed = load_data()\n'); await put('assets/data/item.json', '{}');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'Synthetic baseline');
  await symlink(retained, join(root, '.claude'), process.platform === 'win32' ? 'junction' : 'dir');
  if (setup === 'invalid') { await put('assets/data/item.json', '{bad'); git(root, 'add', 'assets'); await put('src/player.gd', '# changed\n'); }
  if (setup === 'working-invalid') await put('assets/data/item.json', '{bad');
  if (setup === 'new-invalid') await put('assets/data/new.json', '{bad');
  if (setup === 'valid') { await put('assets/data/item.json', '{"hp":2}'); git(root, 'add', 'assets'); }
  if (['advisory', 'full', 'minimal'].includes(setup)) {
    await put('design/gdd/combat.md', 'Overview\n'); await put('src/player.gd', 'speed = 10\n# TODO later\n'); git(root, 'add', 'src', 'design');
  }
  if (setup.endsWith('-invalid') && ['unity', 'unreal', 'unicode'].includes(setup.split('-')[0])) {
    const path = setup.startsWith('unity') ? 'assets/Game/Data/item.JSON' : setup.startsWith('unreal') ? 'Content/Data/item.json' : 'assets/data/café.json';
    await put(path, '{bad'); git(root, 'add', '.');
  }
  const hook = setup === 'push' ? 'validate-push.sh' : 'validate-commit.sh';
  const original = spawnSync('bash', [join(retained, 'hooks', hook)], { cwd: root, encoding: 'utf8', timeout: 20_000,
    input: JSON.stringify({ tool_name: 'Bash', tool_input: { command }, cwd: root }), env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
  if (original.error) throw original.error;
  assert([0, 2].includes(original.status), `${id}: source crashed: ${original.stderr}`);
  let sourceMessage = original.stderr;
  try { const output = JSON.parse(original.stdout); sourceMessage += output.systemMessage ?? output.hookSpecificOutput?.additionalContext ?? ''; }
  catch { sourceMessage += original.stdout; }
  const native = await checkCommandGuards({ event: 'PreToolUse', toolName: 'Bash', command, cwd: root }, root);
  assert.equal(Boolean(native.deny), original.status === 2, `${id}: deny parity\nsource ${sourceMessage}\nnative ${JSON.stringify(native)}`);
  if (setup === 'push') {
    assert.equal(/protected branch/.test(native.warning ?? ''), /protected branch/.test(sourceMessage), `${id}: protected branch`);
    assert.equal(/This command runs/.test(native.warning ?? ''), /This command runs/.test(sourceMessage), `${id}: release action`);
  } else if (['advisory', 'full', 'minimal'].includes(setup)) assert.deepEqual(observations(native.warning ?? ''), observations(sourceMessage), `${id}: observations`);
  rows.push({ id, sourceStatus: original.status, nativeDeny: Boolean(native.deny), pass: true });
  await writeFile(join(root, 'source-output.json'), JSON.stringify({ status: original.status, stdout: original.stdout, stderr: original.stderr }, null, 2));
  await writeFile(join(root, 'native-output.json'), JSON.stringify(native, null, 2));
  await rm(join(root, '.claude'));
}
const sourceHashes = {};
for (const path of ['hooks/validate-commit.sh', 'hooks/validate-push.sh', 'scripts/write-guard.sh']) sourceHashes[path] = createHash('sha256').update(await readFile(join(retained, path))).digest('hex');
await writeFile(join(evidence, 'report.json'), JSON.stringify({ sourceHashes, passed: rows.length, cases: rows,
  correctionsExcludedFromParity: ['quoted commit examples are not executed', 'code markers read staged bytes', 'NUL-delimited paths include newlines', 'invalid UTF-8 and nonstandard JSON numbers reject', 'unavailable observations are explicit; no fake test results'] }, null, 2));
console.log(JSON.stringify({ passed: rows.length, evidence: join(evidence, 'report.json') }));
