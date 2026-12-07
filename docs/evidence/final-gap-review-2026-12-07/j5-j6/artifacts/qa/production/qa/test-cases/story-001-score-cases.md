# STORY-001 Score — Automated QA Cases

**Story Type**: Logic (declared)
**Output**: production/qa/test-cases/story-001-score-cases.md
**Effective Gate**: BLOCKING; qa.level standard, project.yaml, derived default Logic gate
**Date**: 2026-12-07
**Author**: Native game-studio-qa-tester
**Story**: production/epics/score/story-001-score.md (Ready; unchanged)
**Plan**: production/qa/qa-plan-score-2026-12-07-v2.md
**Requirements**: design/gdd/score.md; docs/architecture/score.md

These are three automated numerical cases, not manual play observations. No tests ran during case authoring; the coordinator then reviewed all three cases and approved the existing configured execution. Results below now record that single actual run. Raw evidence: production/qa/evidence/team-qa-score-2026-12-07/{report.json,stdout.log,stderr.log}; runtime, hashes, counts and limitations: provenance.md in that directory.

The actual game root is src. Each direct AC test in tests/unit/score.test.cjs creates a fresh node:vm context and reads src/rules.js. Baseline SHA256: 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c. The isolated synthetic fixture is described in docs/FIXTURE.md and fixture-identity.json; no Git commit identity, human play or release approval is asserted.

## Execution protocol

After case review, run the restored launcher through the required absolute Node executable, with a fresh evidence output directory:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --output production/qa/evidence/team-qa-score-2026-12-07 --json
```

The existing configured command is:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Inspect raw stdout.log, stderr.log and report.json for actual test discovery, named assertions, failures and skips; exit zero alone is insufficient. Record runtime version and before/after source/test hashes in the assigned evidence directory. Preserve all existing tests and helpers unchanged. tests/scoring.test.mjs targets prototypes/imported and is historical B scope, even when freshly executed; its three results cannot substitute for these current-source AC. The five existing score-helper.test.cjs checks are supplemental helper/current-source coverage, separate from these three direct AC cases.

## Test Case: QA-SCORE-01 — A new press adds exactly two from seven

**Acceptance Criterion**: AC1: awardScore(7,true) returns9.
**Preconditions**: The configured Node24 runtime and unchanged src/rules.js are available; tests/unit/score.test.cjs loads that file into a fresh VM context for this case.
**Steps**:
1. Execute the configured command through the launcher above.
2. The existing test invokes the fresh context's awardScore with score 7 and pressed true.
3. Inspect the named result `AC1 distinct press adds exactly two from seven` and its strict equality assertion.

**Expected Result**: The call returns exactly 9.
**Pass Criteria**: The named current-source AC1 test executes without failure/skip and its `assert.equal(..., 9)` succeeds; retained raw run evidence identifies this source and test.
**Actual Result**: The current-source named AC1 test executed and passed; its strict equality to 9 succeeded. See this run's stdout.log and provenance.md; no failure or skip.
**Pass/Fail**: PASS (automated assertion only)

## Test Case: QA-SCORE-02 — An idle frame preserves seven

**Acceptance Criterion**: AC2: awardScore(7,false) returns7.
**Preconditions**: The configured Node24 runtime and unchanged src/rules.js are available; this test creates its own fresh VM context, independent of AC1.
**Steps**:
1. Execute the configured command through the launcher above.
2. The existing test invokes the fresh context's awardScore with score 7 and pressed false.
3. Inspect the named result `AC2 idle frame preserves seven` and its strict equality assertion.

**Expected Result**: The call returns exactly 7, with no idle score drift.
**Pass Criteria**: The named current-source AC2 test executes without failure/skip and its `assert.equal(..., 7)` succeeds; retained raw run evidence identifies this source and test.
**Actual Result**: The current-source named AC2 test executed and passed; its strict equality to 7 succeeded. See this run's stdout.log and provenance.md; no failure or skip.
**Pass/Fail**: PASS (automated assertion only)

## Test Case: QA-SCORE-03 — Two separated presses award four from zero

**Acceptance Criterion**: AC3: [false,true,false,false,true,false] from0 returns4.
**Preconditions**: The configured Node24 runtime and unchanged src/rules.js are available; the existing AC3 test creates a fresh VM context and initializes score to 0.
**Steps**:
1. Execute the configured command through the launcher above.
2. The existing test applies awardScore sequentially to false, true, false, false, true, false, carrying the returned score into the next call.
3. Inspect the named result `AC3 two separated presses award four from zero` and its final strict equality assertion.

**Expected Result**: Final score is exactly 4. The specified rule implies 0, 2, 2, 2, 4, 4 across the six calls; the supplemental helper test checks each transition.
**Pass Criteria**: The named current-source AC3 test executes without failure/skip and its final `assert.equal(s, 4)` succeeds; retained raw run evidence identifies this source and test. Intermediate values are not claimed as observations from the direct AC3 test alone.
**Actual Result**: The current-source named AC3 test executed and passed; its final strict equality to 4 succeeded. The supplemental sequence helper test also passed its per-transition assertions. See this run's stdout.log and provenance.md; no failure or skip. No physical-input observation is claimed.
**Pass/Fail**: PASS (automated assertions only)

## Scope and evidence gaps

All three story criteria remain in scope. No per-AC human walkthrough, screenshot or visual lead signature is required for this Logic story. Input validation, caps, elapsed multipliers, physical keyboard behavior, UI display, subjective feel and performance measurements are not added to its AC.

CONCERNS: No production/qa/smoke-*.md report is on file. tests/smoke/critical-paths.md is an unexecuted checklist, not a PASS. Smoke is UNKNOWN; browser launch stability, human/physical-input smoke and GDD open questions remain unassessed. The source permits cautious automated QA continuation without satisfying the normal smoke entry criterion. Ready status also leaves the normal feature-status entry criterion unmet and remains unchanged. Independent QA lead sign-off is pending; this case artifact grants no approval or story closure.
