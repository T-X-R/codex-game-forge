// Generated 2026-12-07. Based on: design/gdd/score.md (Formulas, Edge Cases).
const assert = require('node:assert/strict');

function assert_in_range(value, min, max, label = 'value') {
  assert.ok(value >= min && value <= max,
    `${label}: expected ${value} in inclusive range [${min}, ${max}]`);
}

module.exports = { assert_in_range };
