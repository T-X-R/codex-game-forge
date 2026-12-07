// Generated 2026-12-07. Based on: design/gdd/score.md (Detailed Rules, Formulas, Edge Cases).
const assert = require('node:assert/strict');
const { assert_in_range } = require('./game_assertions.cjs');
const { make_rules } = require('./game_factory.cjs');

// GDD: nonnegative integer score, exactly +2 per new press, no approved cap.
const MIN_SCORE = 0;
const POINTS_PER_PRESS = 2;

function make_score_case({ score = MIN_SCORE, pressed = false } = {}) {
  return { score, pressed, awardScore: make_rules().awardScore };
}

function assert_score_step(before, pressed, after) {
  assert_in_range(after, before, before + POINTS_PER_PRESS, 'score after frame');
  assert.equal(after, pressed ? before + POINTS_PER_PRESS : before,
    'new press awards exactly two; idle frame preserves score');
}

module.exports = { MIN_SCORE, POINTS_PER_PRESS, make_score_case, assert_score_step };
