import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
const context = vm.createContext({});
vm.runInContext(await readFile(new URL('../prototypes/imported/rules.js', import.meta.url), 'utf8'), context);
test('a new Space press awards exactly three points', () => assert.equal(context.awardScore(7, true), 10));
test('a frame without a new press preserves score', () => assert.equal(context.awardScore(7, false), 7));
test('two presses separated by idle frames award six points', () => {
  let score = 0; for (const pressed of [false, true, false, false, true, false]) score = context.awardScore(score, pressed);
  assert.equal(score, 6);
});
