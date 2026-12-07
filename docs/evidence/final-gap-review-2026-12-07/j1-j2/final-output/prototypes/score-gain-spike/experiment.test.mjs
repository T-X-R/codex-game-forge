// PROTOTYPE - NOT FOR PRODUCTION
// Question: Do two new inputs yield six points regardless of idle count?
// Date: 2026-12-07
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

const control = process.env.SCORE_GAIN_INCORRECT_CONTROL === '1';
let source = readFileSync(new URL('./observed-rule.js', import.meta.url), 'utf8');
if (control) source = source.replace('score + 3', 'score + 2');
const context = vm.createContext({});
vm.runInContext(source, context);
const idleCounts = control ? [60] : [0, 1, 2, 60, 1000, 100000];

for (const idleCount of idleCounts) {
  test(`two inputs separated by ${idleCount} idle frames yield six points deterministically${control ? ' (deliberately incorrect +2 control)' : ''}`, () => {
    const results = [];
    for (let repeat = 0; repeat < 3; repeat++) {
      let score = context.awardScore(0, true);
      const first = score;
      for (let frame = 0; frame < idleCount; frame++) score = context.awardScore(score, false);
      const afterIdle = score;
      score = context.awardScore(score, true);
      const second = score;
      for (let frame = 0; frame < 7; frame++) score = context.awardScore(score, false);
      results.push({ first, afterIdle, second, afterTrailingIdle: score });
      console.log(JSON.stringify({ control, idleCount, repeat, ...results.at(-1) }));
      assert.equal(second, 6);
      assert.equal(first, 3);
      assert.equal(afterIdle, 3);
      assert.equal(score, 6);
    }
    assert.deepEqual(results, Array(3).fill(results[0]));
  });
}
