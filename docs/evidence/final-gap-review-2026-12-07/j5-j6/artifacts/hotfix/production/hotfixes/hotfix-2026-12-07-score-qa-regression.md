# Regression: BUG-0001 — Score — 2026-12-07

Story type: Logic (`STORY-001`).  
Output: this report; raw evidence `evidence/hotfix-20261207-qa-regression/`.  
Effective gate: **BLOCKING** for Logic (`config get gate_level --json`, derived default). Standard QA/rigor/workflow and guided automation come from `project.yaml`; solo review/small team do not waive the hotfix's independent approvals.  
Decision: **APPROVE — targeted automated regression only**. No release authorization or full QA approval.

## Candidate and execution

Native `game-studio-qa-tester` independently inspected and executed against `BUG-0001-local-score-add2`, unpublished/uncommitted, baseline HEAD `cbf7e19f6986dc53de644b6f0468afba8ad7bce0`. Rules SHA-256: `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`; patch SHA-256: `42ab4e8c7b774289f68e060dce65b0c7184be3352ac8cb3ea1ace0f3e8d24d54`. All six `src` file hashes matched the coordinator's `candidate.json` before execution and remained identical afterward (`identity-before.json`, `identity-after.json`). Actual source diff is only `score - 2` → `score + 2`. Tests were not changed.

Environment: macOS 15.6.1 arm64, actual Node **v24.22.3**, configured Web/JavaScript source root `src`, test root `tests`, node:test. No install required or performed. Effective command was executed from `/private/tmp/game-studio-c-j56-x97e_9fa/hotfix` via the installed launcher:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --output evidence/hotfix-20261207-qa-regression/run --json
```

The wrapper's actual configured command, preserved in `run/report.json`, was:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Observed raw `run/stdout.log`: **6 executed, 6 passed, 0 failed, 0 skipped, 0 cancelled, 0 todo**; `run/stderr.log` empty; command/process exit 0. Inspected assertions and counts, rather than treating wrapper exit alone as pass. This comprises three current-source AC tests plus three historical prototype tests; prototype passes are not current build play evidence. Execution timestamp range is retained in the identity files (2026-12-07 11:07 UTC).

The coordinator's preserved actual `evidence/hotfix-20261207-score/red.log` was separately inspected: current-source AC1 had `5 !== 9`, AC3 `-4 !== 4`; 6 executed, 4 passed, 2 failed. The QA tester did not rerun or alter the unfixed source and does not claim authorship of that red run. Neither this new run nor this report overwrote the original `evidence/current/score.log` or coordinator red logs.

## Test Case: AC1 — Distinct press adds two

**Precondition**: Load actual `src/rules.js` in a fresh isolated node:vm context; supplied score 7, pressed true.
**Steps**:
1. Execute existing `tests/unit/score.test.cjs` AC1 through the configured command.
**Expected Result**: `awardScore(7, true)` returns 9.
**Pass Criteria**: Strict equality to 9; any other result fails. **PASS**, named AC1 in independent raw stdout.

## Test Case: AC2 — Idle preserves score

**Precondition**: Fresh context, supplied score 7, pressed false.
**Steps**:
1. Execute existing AC2 through the configured command.
**Expected Result**: `awardScore(7, false)` returns 7.
**Pass Criteria**: Strict equality to 7; drift fails. **PASS**, named AC2 in independent raw stdout.

## Test Case: AC3 — Zero and separated presses accumulate four

**Precondition**: Fresh context, score 0.
**Steps**:
1. Execute existing AC3, applying `[false, true, false, false, true, false]` sequentially.
**Expected Result**: Final score 4.
**Pass Criteria**: Strict equality to 4; wrong accumulation or idle drift fails. **PASS**, named AC3 in independent raw stdout.

## Coverage and limits

- Three historical `tests/scoring.test.mjs` scenarios (new press, idle, separated presses) also executed and passed against unchanged `prototypes/imported/rules.js`. Existing AC tests already catch the original defect; additive tests or input-validation paths are unnecessary for this repair. GDD limits inputs to nonnegative integers, approves no cap, and places input validation outside this story.
- Static caller review: `src/index.html` loads `rules.js`, calls `awardScore(state.score, pressed('Space'))` in play update, clears hits after a step, renders score in the HUD, has pause early-return and reset-to-zero paths. These unchanged downstream paths were **not executed by the Node rule tests**. Physical keyboard, title/play/pause transitions, HUD rendering, human feel, browser audio/visual behavior and performance remain **NOT ASSESSED** for this candidate. No historical B observation or synthetic release gate substitutes for them.
- `tests/regression-suite.md` registers historical prototype REG-001 only; current-source AC tests nevertheless are included in the actual configured command and were executed. Manifest maintenance was outside this assignment; its owner notes/quarantine placeholder were preserved. Engine-reference/version material is absent; no engine/environment/configuration changes were made.

## Blockers and handoff

No observed failure or missing evidence blocks this **targeted automated regression approval**. Required hotfix QA re-entry remains pending with the native QA lead, who must select and assess the applicable full smoke or team-QA workflow against this exact candidate, retaining the unassessed downstream/human checks. This is not a deployed-build verification, signature, release acceptance or bug closure. User delivery C/hold remains binding: no merge/tag/deploy, no original bug update, no external communication/scheduling. This role changed only its assigned report and new evidence directory.
