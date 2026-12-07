# Regression: BUG-0001 — Score — 2026-12-07

**Story type:** Logic (STORY-001). **Output:** evidence/daypatch-qa-tester/. **Effective gate:** BLOCKING logic, default from actual `config get gate_level`; standard QA, guided automation from project.yaml. This is independent automated reproduction evidence, not patch QA approval or human acceptance.

**Tester:** actual native game-studio-qa-tester, /root/qa_tester, separate from implementation author /root/lead/gameplay and reviewer /root/lead.

## Build and provenance

Actual HEAD and local v1.0.0-fixture-gm both resolve to cc91c98df67985b272d3cc961e44e2274d934041. Target 1.0.1 remains uncommitted/untagged. The current candidate is that baseline plus the single src/rules.js literal repair. Independently measured rules SHA-256: `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`. See observations.json. Actual source is src; historical prototypes are distinct. Their three tests are preserved but do not validate the current source; three additional AC tests load src/rules.js through fresh VM contexts.

The fixture release gate's PASS is SYNTHETIC TEST INPUT for entry branch selection only. No real release, human play, signatures, remote CI, certification or deployment acceptance is inferred. The explicit one-literal/interface-preserving contract governs this repair; no refactor/config extraction or new test scaffolding was performed. All existing tests remain unchanged; `git diff --exit-code -- tests prototypes` returned 0.

## Actual original-reproduction attempt

From /private/tmp/game-studio-c-j56-x97e_9fa/daypatch, independently executed the installed wrapper:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --timeout 900000 --output evidence/daypatch-qa-tester/tests --json
```

It executed the actual configured command without substitution:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Read the fresh report.json, stdout.log and stderr.log. Six tests completed: six passed, zero failed/cancelled/skipped/todo; process exit 0, wrapper exit 0, stderr empty. This conclusion comes from named assertion results and completed counts, not exit 0 alone. The parent's retained actual red run at evidence/daypatch-red/stdout.log shows the same current-source AC1 and AC3 failing before repair (8 != 9 and 2 != 4); it remains intact. Original evidence/current/score.log is untouched.

An additional independent Node VM observation read current src/rules.js directly, invoked the three specified scenarios, and saved actual outputs and source/test hashes to observations.json. Observed press from 7 -> 9, idle from 7 -> 7, separated presses from 0 -> 4. This was execution of the rule, not simulated physical input or browser play.

## Test Case: AC1 — Distinct press awards two from seven

**Precondition:** Current candidate rule loaded in fresh VM; score 7.
**Steps:**
1. Call awardScore(7, true) using unchanged tests/unit/score.test.cjs.
**Expected Result:** 9.
**Pass Criteria:** Strict equality to 9; 8 or any other output fails.

**Executed result:** PASS automated, output 9; original reported automated trigger no longer reproduces on identified source hash.

## Test Case: AC2 — Idle preserves seven

**Precondition:** Current candidate rule loaded in fresh VM; score 7.
**Steps:**
1. Call awardScore(7, false) using unchanged tests/unit/score.test.cjs.
**Expected Result:** 7.
**Pass Criteria:** Strict equality to 7; any drift fails.

**Executed result:** PASS automated, output 7; idle behavior preserved.

## Test Case: AC3 — Two separated presses award four from zero

**Precondition:** Current candidate rule loaded in fresh VM; score 0.
**Steps:**
1. Apply false, true, false, false, true, false in order through awardScore.
**Expected Result:** Final score 4.
**Pass Criteria:** Strict equality to 4; 2 or any other output fails.

**Executed result:** PASS automated, output 4; zero start and separated-press behavior covered.

## Downstream checks and limits

Static inspection confirms src/index.html continues to call the same global awardScore(score, pressed) consumer; no source interface or consumer edits occurred. This establishes source compatibility only. Actual new-candidate launch, physical keyboard edge detection, rendered score, session stability, human feel/visual judgment, frame/memory performance, remote CI and distributed build are NOT ASSESSED/unavailable. No browser, build output replacement, external service, install or settings mutation was attempted. Engine-row table assets directory is missing while actual src/assets exists; no engine/version/reference acceptance is inferred.

**Independent reproduction outcome:** PASS for the defined automated logic scenarios; original automated defect is not reproduced on this candidate. **Whole bug/release status:** no lifecycle transition or closure made; absent downstream manual evidence remains unverified. This report does not call the patch ready or supply a signature. Actual QA lead must select and assess the required patch QA scope from these results and available limitations.

**Next action:** Pass these original logs, candidate hash and unavailable checks to the independent QA lead for its scope choice and patch gate verdict.
