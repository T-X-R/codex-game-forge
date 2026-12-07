# STORY-001 — Score per distinct press
**Status**: Ready
**Type**: Logic
**System**: Score
**Estimate**: 0.5h synthetic planning input
**Last Updated**: 2026-12-07
**GDD**: design/gdd/score.md
**Architecture**: docs/architecture/score.md
## Acceptance Criteria
- AC1: awardScore(7,true) returns9.
- AC2: awardScore(7,false) returns7.
- AC3: [false,true,false,false,true,false] from0 returns4.
## Technical Context
Existing src/rules.js and src/index.html; Node24 built-in node:test and node:vm. No frontend rewrite.
## Test Evidence
Story Type: Logic
Tests: tests/unit/score.test.cjs
Raw run: evidence/current/score.log
No human or visual acceptance claimed.
