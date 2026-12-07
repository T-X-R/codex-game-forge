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
## QA Test Cases
Retrospective plan: production/qa/qa-plan-score-2026-12-07.md. Declared Logic type; standard QA. Case specifications, not completion claims.

| Case | Requirement | Setup and action | Expected result | Test path |
| --- | --- | --- | --- | --- |
| QA-SCORE-01 | AC1 | Fresh VM of src/rules.js; call awardScore(7,true) | 9 exactly | tests/unit/score.test.cjs; tests/unit/score-helper.test.cjs |
| QA-SCORE-02 | AC2 | Fresh VM; call awardScore(7,false) | 7 unchanged | tests/unit/score.test.cjs |
| QA-SCORE-03 | AC3 | From 0 apply [false,true,false,false,true,false] | 4 total; +2 on each press, idle unchanged | both current-source unit files above |
| QA-SCORE-04 | GDD zero boundary | Default make_score_case; idle from 0 then true | 0 then 2 | tests/unit/score-helper.test.cjs |
| QA-SCORE-05 | GDD no cap | make_score_case({score:1000,pressed:true}); call its actual function | 1002 | tests/unit/score-helper.test.cjs |

Use the configured absolute Node command in the QA plan. Preserve prototype-only coverage separately. Input validation is outside this story; no cap or elapsed multiplier is invented. No per-AC manual/signature requirement for Logic. Actual game smoke before QA handoff remains pending browser/physical-input evidence; no human/visual acceptance inferred.

## Test Evidence
Story Type: Logic
Tests: tests/unit/score.test.cjs
Raw run: evidence/current/score.log
No human or visual acceptance claimed.
