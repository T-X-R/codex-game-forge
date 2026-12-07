// Generated 2026-12-07. Based on: design/gdd/score.md; docs/architecture/score.md.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { assert_in_range } = require('../helpers/game_assertions.cjs');
const { make_score_case, assert_score_step } = require('../helpers/score_factory.cjs');

test('Score factories load independent current-source functions with overrideable defaults', () => {
  const first = make_score_case();
  const second = make_score_case({ score: 7, pressed: true });
  assert.equal(first.score, 0);
  assert.equal(first.pressed, false);
  assert.notEqual(first.awardScore, second.awardScore);
  assert_score_step(first.score, first.pressed, first.awardScore(first.score, first.pressed));
  assert_score_step(second.score, second.pressed, second.awardScore(second.score, second.pressed));
});

test('Score helpers verify zero boundary and separated presses without idle drift', () => {
  const { awardScore } = make_score_case();
  let score = 0;
  for (const pressed of [false, true, false, false, true, false]) {
    const next = awardScore(score, pressed);
    assert_score_step(score, pressed, next);
    score = next;
  }
  assert.equal(score, 4);
});

test('Score helper preserves an uncapped score above the story examples', () => {
  const { awardScore, score, pressed } = make_score_case({ score: 1000, pressed: true });
  const next = awardScore(score, pressed);
  assert_score_step(score, pressed, next);
  assert.equal(next, 1002);
});

test('Inclusive range helper accepts endpoints and rejects values outside both bounds', () => {
  assert_in_range(0, 0, 2, 'score');
  assert_in_range(2, 0, 2, 'score');
  for (const value of [-1, 3, NaN]) {
    assert.throws(() => assert_in_range(value, 0, 2, 'score'), { code: 'ERR_ASSERTION' });
  }
});

test('Score assertion rejects a one-point reward and idle score drift', () => {
  assert.throws(() => assert_score_step(7, true, 8), { code: 'ERR_ASSERTION' });
  assert.throws(() => assert_score_step(7, false, 8), { code: 'ERR_ASSERTION' });
});
