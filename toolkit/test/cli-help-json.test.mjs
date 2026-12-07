import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const cli = fileURLToPath(new URL('../dist/cli.js', import.meta.url));
const run = args => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('leaf JSON help returns one result for single-word and grouped read/write commands', () => {
  for (const name of ['version', 'config get', 'config set', 'prototype import']) {
    const args = name.split(' ');
    const result = run([...args, '--help', '--json']);
    assert.equal(result.status, 0, result.stdout + result.stderr);
    assert.equal(result.stderr, '');
    assert.equal(result.stdout.trim().split('\n').length, 1);
    const body = JSON.parse(result.stdout);
    assert.equal(body.schemaVersion, 1);
    assert.equal(body.command, name);
    assert.equal(body.status, 'ok');
    assert.equal(body.error, null);
    assert.deepEqual(body.artifacts, []);
    const schema = run(['schema', name, '--json']);
    assert.equal(schema.status, 0, schema.stdout);
    const expected = JSON.parse(schema.stdout).data;
    assert.equal(body.data.description, expected.description);
    assert.deepEqual(body.data.options, expected.options);
    // Help requires neither the write command's mandatory operands nor a project.
    const text = run([...args, '--help']);
    assert.equal(text.status, 0);
    assert.equal(text.stderr, '');
    assert.equal(text.stdout, `game-studio ${name}\n${expected.description}\n\n${Object.entries(expected.options).map(([key, value]) => `  --${key}${value.type === 'string' ? ' <value>' : ''}: ${value.description}`).join('\n')}\n`);
  }
});

test('JSON help retains invalid-option rejection instead of bypassing command validation', () => {
  const result = run(['version', '--help', '--json', '--project', '.']);
  assert.equal(result.status, 2);
  const body = JSON.parse(result.stdout);
  assert.equal(body.status, 'failed');
  assert.equal(body.error.code, 'INVALID_ARGUMENT');
});
