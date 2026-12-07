import assert from 'node:assert/strict';
import { test } from 'node:test';
import { commandIssues } from '../dist/content-commands.js';

test('documented CLI examples use real leaves, options and argument counts', () => {
  for (const example of [
    'game-forge --help', 'game-forge version --json',
    'game-forge init <directory> --engine web --dry-run',
    'node .game-studio/run.cjs config get [KEY] --json',
    'node .game-studio/run.cjs config set platform.targets \'["PC","Web"]\'',
    'game-forge capture prototypes/<name> --log "Enter ArrowRight:1.5 wait:1" --seed=7',
    'game-forge attach --project "a game 测试" --dry-run',
    'game-forge schema config get',
  ]) assert.deepEqual(commandIssues('Run `' + example + '`.'), [], example);
  for (const example of [
    'game-forge vanished --json', 'game-forge config disappeared',
    'game-forge status --dry-run', 'game-forge version extra',
    'game-forge config set key', 'game-forge attach --project',
    'game-forge version --json=true', 'game-forge schema config disappeared',
    'game-forge --project .',
  ]) assert.ok(commandIssues('`' + example + '`').some(x => x.code === 'INVALID_COMMAND_EXAMPLE'), example);
});

test('fenced examples support continuations and quoted shell punctuation without executing commands', () => {
  const valid = '```sh\n$ game-forge attach \\\n  --project "spaces & Unicode 测试" --dry-run # preview only\n```';
  assert.deepEqual(commandIssues(valid), []);
  for (const example of [
    'game-forge version && touch SENTINEL',
    'game-forge status > output.json',
    'game-forge attach --project "$(touch SENTINEL)"',
    'game-forge attach --project "unterminated',
  ]) assert.ok(commandIssues('```sh\n' + example + '\n```').some(x => x.code === 'UNSUPPORTED_COMMAND_EXAMPLE'), example);
});

test('only explicit complete toolkit command examples are checked, with source line diagnostics', () => {
  const text = 'Historical game-forge vanished is prose.\n`node .game-studio/run.cjs` is the launcher.\n' +
    '`npm test` is external.\n``game-forge removed --json``\n```sh\nnode .game-studio/run.cjs status --removed\n```';
  const issues = commandIssues(text);
  assert.equal(issues.length, 2);
  assert.match(issues[0].message, /line 4:/);
  assert.match(issues[1].message, /line 6:/);
});


test('obsolete terminal commands are rejected while Skill and runtime identifiers remain valid', () => {
  assert.deepEqual(commandIssues('Use `$game-studio-prototype` or `node .game-studio/run.cjs version --json`.'), []);
  for (const body of ['Run `game-studio version --json`.', '```sh\n$ game-studio init demo --engine web\n```']) {
    const issues = commandIssues(body);
    assert.equal(issues.length, 1);
    assert.equal(issues[0].code, 'INVALID_COMMAND_EXAMPLE');
    assert.match(issues[0].message, /Use game-forge/);
  }
});
