import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, rm, realpath, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { inspectShellCommands, checkCommandGuards, commandGuards } from '../dist/hooks/command-guards.js';

const git = (root, ...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
async function fixture(t, config = 'engine:\n  name: Godot\nmodes:\n  workflow: standard\n') {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'studio-command-guards-')));
  t.after(() => rm(root, { recursive: true, force: true }));
  git(root, 'init', '-b', 'feature'); git(root, 'config', 'user.name', 'Synthetic Fixture'); git(root, 'config', 'user.email', 'fixture@example.invalid');
  const put = async (path, text) => { await mkdir(dirname(join(root, path)), { recursive: true }); await writeFile(join(root, path), text); };
  await put('project.yaml', `schema_version: 1\n${config}`); await put('src/player.gd', 'var speed = load_data()\n');
  await put('assets/data/item.json', '{}');
  git(root, 'add', '.'); git(root, 'commit', '-qm', 'Synthetic baseline');
  const check = (command, cwd = root) => checkCommandGuards({ event: 'PreToolUse', toolName: 'Bash', command, sessionId: 'fixture', cwd }, root);
  return { root, put, check };
}
const commands = text => inspectShellCommands(text).commands.map(command => command.words.map(word => word.value));

test('shell observes executable positions, wrappers, shell scripts and substitutions, not quoted examples', () => {
  for (const text of ['echo "git commit -m x"', "printf '%s' 'git push origin main'", 'grep -rn "git tag v1" .', 'git log --grep "git merge"', 'command -v git commit']) {
    assert.equal(commands(text).filter(w => w[0] === 'git' && ['commit', 'push', 'tag', 'merge'].includes(w[1])).length, 0, text);
  }
  for (const text of ['git commit', 'env X=x sudo -u user /usr/bin/git commit', 'timeout -k 1 5s git commit', 'command -p git commit', 'Git commit', '"C:\\Program Files\\Git\\git.exe" commit', 'bash -lc "git commit"', "eval 'git commit'", 'echo "$(git commit)"', 'echo `git commit`', 'git \\\ncommit']) {
    assert(commands(text).some(w => /git(?:\.exe)?$/i.test(w[0]) && w.includes('commit')), text);
  }
  assert(commands('git commit > "$(git push origin main)"').some(w => w[0] === 'git' && w[1] === 'push'));
  assert.deepEqual(commands('git -c user.name="A B;C" -C "space dir" commit -m "x y"')[0], ['git', '-c', 'user.name=A B;C', '-C', 'space dir', 'commit', '-m', 'x y']);
});

test('heredocs, here-strings, comments, CRLF and directory scopes preserve actual command boundaries', () => {
  assert.deepEqual(commands("cat <<-'END-NOTES'\r\n\tgit commit\r\n\tEND-NOTES\r\ngit push origin main"), [['cat'], ['git', 'push', 'origin', 'main']]);
  assert.deepEqual(commands("bash <<'EOF'\ngit commit\nEOF"), [['git', 'commit']]);
  assert.deepEqual(commands("cat <<EOF\ntext $(git push origin main)\nEOF").filter(w => w[0] === 'git'), [['git', 'push', 'origin', 'main']]);
  assert.deepEqual(commands('echo "a<<b"; # git commit\ngit status'), [['echo', 'a<<b'], ['git', 'status']]);
  assert.deepEqual(commands("bash <<< 'git commit'"), [['git', 'commit']]);
  const scopes = inspectShellCommands('cd assets && (cd data; git commit); git push').commands;
  assert.deepEqual(scopes.map(c => c.directories.map(w => w.value)), [['assets', 'data'], ['assets']]);
  assert(!inspectShellCommands("@'\ngit commit\n'@", true).commands.some(c => c.words[0]?.value === 'git'));
  assert(inspectShellCommands('xargs git commit').unassessed.length);
  assert(inspectShellCommands("env -S 'git commit'").unassessed.length);
  assert(inspectShellCommands('bash -c "$script"').unassessed.length);
  assert(inspectShellCommands('git commit "unterminated').unassessed.length);
  const definition = inspectShellCommands('f() { git commit; }; echo defined');
  assert(definition.unassessed.length); assert(!definition.commands.some(c => c.words[0]?.value === 'git'));
  assert(inspectShellCommands("alias gc='git commit'; gc").unassessed.length);
});

test('only actual pending commits inspect staged JSON, and no commands are executed', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/data/item.json', '{bad'); git(root, 'add', '.');
  const head = git(root, 'rev-parse', 'HEAD'), index = await readFile(join(root, '.git/index'));
  assert.match((await check('git commit -m x')).deny, /item.json/);
  assert.equal((await check('echo "git commit -m x"')).deny, undefined);
  assert.equal((await check("cat <<'EOF'\ngit commit\nEOF")).deny, undefined);
  assert.match((await check("bash -c 'git commit -m x'")).deny, /item.json/);
  assert.equal(git(root, 'rev-parse', 'HEAD'), head); assert.deepEqual(await readFile(join(root, '.git/index')), index);
  assert.deepEqual(await commandGuards.run({ event: 'PostToolUse', toolName: 'Bash', command: 'git commit', cwd: root }, root), {});
});

test('index content wins over different working copies for JSON, GDD and cross-language markers', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/data/item.json', '{bad'); await put('src/player.gd', 'var speed = 9\n# TODO later\n');
  git(root, 'add', '.'); await put('assets/data/item.json', '{}'); await put('src/player.gd', 'var speed = load_data()\n');
  assert.match((await check('git commit')).deny, /not valid/);
  git(root, 'add', 'assets/data/item.json');
  const observed = await check('git commit');
  assert.match(observed.warning, /CODE: src\/player.gd/); assert.match(observed.warning, /STYLE: src\/player.gd/);
  await put('design/gdd/combat.md', 'Overview\n'); git(root, 'add', 'design');
  await put('design/gdd/combat.md', 'Overview Detailed Design Edge Cases Dependencies Acceptance Criteria');
  assert.match((await check('git commit')).warning, /missing section.*Detailed/);
});

test('all/clustered options read working files and messages are never pathspecs', async t => {
  const { put, check } = await fixture(t); await put('assets/data/item.json', '{bad');
  for (const command of ['git commit -am "change"', 'git commit -m "x" -a', 'git commit --all --message "x"']) assert.match((await check(command)).deny, /item.json/, command);
  for (const command of ['git commit -ma', 'git commit -m "--all assets/data/item.json"', 'git commit -F assets/data/item.json']) assert.equal((await check(command)).deny, undefined, command);
});

test('path-limited commits exclude unrelated index data, include mode retains it, and subdirectory paths resolve', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/data/item.json', '{bad'); git(root, 'add', 'assets/data/item.json');
  await put('src/player.gd', 'changed\n');
  assert.equal((await check('git commit -m x -- src/player.gd')).deny, undefined);
  assert.match((await check('git commit -i -m x -- src/player.gd')).deny, /item.json/);
  assert.match((await check('cd assets && git commit -m x -- data/item.json')).deny, /item.json/);
  assert.match((await check('git commit -- data/item.json', join(root, 'assets'))).deny, /item.json/);
  assert.match((await check('git -C assets commit -- data/item.json')).deny, /item.json/);
});

test('pending add selects tracked/untracked/ignored changes, respects order, dry-run and update', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/data/new.json', '{bad'); await put('.gitignore', 'assets/data/ignored.json\n'); await put('assets/data/ignored.json', '{bad');
  assert.match((await check('git add -A && git commit')).deny, /new.json/);
  assert.equal((await check('git add -u && git commit')).deny, undefined);
  assert.equal((await check('git add -n . && git commit')).deny, undefined);
  assert.equal((await check('git commit; git add -A')).deny, undefined);
  assert.equal((await check('git add -A; git commit -- src/player.gd')).deny, undefined);
  assert.doesNotMatch((await check('git add -A && git commit')).deny, /ignored.json/);
  assert.match((await check('git add -f assets/data/ignored.json && git commit')).deny, /ignored.json/);
  assert.equal(git(root, 'ls-files', 'assets/data/new.json'), '');
});

test('engine roots, flat roots, custom roots and workflow tiers produce advisory checks only', async t => {
  for (const [engine, code] of [['Unity', 'Assets'], ['Unreal', 'Source'], ['Web', '.'], ['Godot', 'game-code']]) {
    const { root, put, check } = await fixture(t, `engine:\n  name: ${engine}\n  code_root: ${code}\nmodes:\n  workflow: full\n`);
    if (engine === 'Unity') { git(root, 'mv', 'assets', 'assets-temp'); git(root, 'mv', 'assets-temp', 'Assets'); }
    const path = code === '.' ? 'player.ts' : `${code}/player.cs`;
    await put(path, 'health = 90; // FIXME later\n'); await put('design/gdd/combat.md', 'Overview Detailed Rules Edge Cases Dependencies Acceptance Criteria');
    await put('design/gdd/entity-registry.md', 'Registry'); await put('design/gdd/archive/old.md', 'Old'); git(root, 'add', '.');
    const result = await check('git commit'); assert.equal(result.deny, undefined);
    assert.match(result.warning, /CODE:/); assert.match(result.warning, /STYLE:/); assert.match(result.warning, /Player Fantasy/);
    assert.doesNotMatch(result.warning, /entity-registry|archive\/old/);
  }
  const { root, put, check } = await fixture(t, 'engine:\n  name: Godot\nmodes:\n  workflow: minimal\n');
  await put('design/gdd/combat.md', 'Nothing'); git(root, 'add', '.'); assert.doesNotMatch((await check('git commit')).warning ?? '', /DESIGN:/);
});

test('all engine data roots block malformed bytes; removed data and LFS without working copy remain distinguishable', async t => {
  const { root, put, check } = await fixture(t);
  const paths = ['Assets/Game/Data/a.JSON', 'Content/Data/b.json', 'assets/data/café.json', 'assets/data/space name.json'];
  if (process.platform !== 'win32') paths.push('assets/data/line\nbreak.json');
  for (const path of paths) await put(path, Buffer.from([0xff]));
  git(root, 'add', '.'); const result = await check('git commit');
  for (const path of paths) assert(result.deny.includes(path.split('/').at(-1)));
  git(root, 'reset', '--hard', 'HEAD');
  await put('assets/data/item.json', 'version https://git-lfs.github.com/spec/v1\noid sha256:abc\nsize 2\n'); git(root, 'add', '.'); await rm(join(root, 'assets/data/item.json'));
  const lfs = await check('git commit'); assert.equal(lfs.deny, undefined); assert.match(lfs.warning, /LFS pointer with no working copy/);
  git(root, 'add', '-u'); assert.equal((await check('git commit')).deny, undefined);
});

test('monorepo project filters parent paths and foreign repository commands cannot suppress local checks', async t => {
  const { root, put } = await fixture(t);
  await put('game/project.yaml', 'schema_version: 1\nengine:\n  name: Godot\n'); await put('game/assets/data/item.json', '{bad'); await put('assets/data/parent.json', '{bad'); git(root, 'add', '.');
  const game = join(root, 'game');
  const check = command => checkCommandGuards({ event: 'PreToolUse', toolName: 'Bash', command, cwd: game }, game);
  const selected = await check('git commit'); assert.match(selected.deny, /assets\/data\/item/); assert.doesNotMatch(selected.deny, /parent.json/);
  const other = await fixture(t);
  assert.equal((await check(`git -C '${other.root}' commit`)).deny, undefined);
  assert.match((await check(`git -C '${other.root}' commit; git commit`)).deny, /item.json/);
});

test('push destinations and release mutations warn without denial or fake test results', async t => {
  const { check } = await fixture(t);
  for (const ref of ['main', 'master', 'HEAD:main', 'feature:refs/heads/main', '+HEAD:release/1', 'refs/heads/release/1']) {
    const result = await check(`git push origin '${ref}'`); assert.match(result.warning, /protected branch/); assert.equal(result.deny, undefined);
  }
  assert.equal((await check('git push origin main:feature')).warning, undefined);
  for (const command of ['git tag v1', 'git tag -d v1', 'git merge feature', 'gh release create v1', 'gh release upload v1 x', 'butler push build channel', 'steamcmd +run_app_build app.vdf']) {
    const result = await check(command); assert.match(result.warning, /authorization/); assert.equal(result.deny, undefined);
  }
  for (const command of ['git tag', 'git tag -l', 'git tag --verify v1', 'git merge --abort', 'git merge --quit', 'gh release view v1', 'echo "gh release create v1"', 'echo "git push origin main"']) assert.equal((await check(command)).warning, undefined, command);
});

test('unsupported dynamic context, missing Git repo, invalid root and symlink working data never claim clean', async t => {
  const { root, put, check } = await fixture(t, 'engine:\n  name: Godot\n  code_root: ../outside\n');
  await put('src/player.gd', 'changed'); git(root, 'add', '.');
  assert.match((await check('git commit')).warning, /NOT_ASSESSED/);
  assert.match((await check('git -C "$target" commit')).warning, /NOT_ASSESSED/);
  assert.match((await check('git commit -p')).warning, /NOT_ASSESSED/);
  const empty = await realpath(await mkdtemp(join(tmpdir(), 'studio-guard-no-repo-'))); t.after(() => rm(empty, { recursive: true, force: true }));
  assert.match((await checkCommandGuards({ event: 'PreToolUse', toolName: 'Bash', command: 'git commit', cwd: empty }, empty)).warning, /NOT_ASSESSED/);
  await rm(join(root, 'assets/data/item.json')); await symlink(join(root, 'project.yaml'), join(root, 'assets/data/item.json'));
  assert.match((await check('git commit -a')).deny, /could not be validated/);
});


test('JSON and selection limitations are visible without broadening advisory checks into denials', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/data/item.json', '{"number":NaN}'); git(root, 'add', 'assets');
  assert.match((await check('git commit')).deny, /not valid/);
  await put('assets/data/item.json', '\ufeff{"number":1}'); git(root, 'add', 'assets');
  assert.equal((await check('git commit')).deny, undefined);
  git(root, 'checkout', '-b', 'main-feature');
  assert.equal((await check('git push')).warning, undefined);
  git(root, 'checkout', '-b', 'release/1');
  assert.match((await check('git push')).warning, /protected branch/);
  assert.equal((await check('git push')).deny, undefined);
  assert.match((await check('git commit --pathspec-from-file="$paths"')).warning, /NOT_ASSESSED/);
});

test('oversized unrelated staged artifacts cannot turn valid JSON into a blocking validation failure', async t => {
  const { root, put, check } = await fixture(t);
  await put('assets/texture.bin', Buffer.alloc(17 * 1024 * 1024));
  await put('assets/data/item.json', '{"health":100}'); git(root, 'add', 'assets');
  const result = await check('git commit');
  assert.equal(result.deny, undefined); assert.match(result.warning, /NOT_ASSESSED: assets\/texture.bin.*limit/);
});
