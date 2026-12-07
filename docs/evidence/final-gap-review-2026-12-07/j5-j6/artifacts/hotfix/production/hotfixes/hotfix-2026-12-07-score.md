# Hotfix: BUG-0001 score restoration

Date: 2026-12-07  
Severity: S2 (confirmed by Tori: major scoring regression, game remains playable)  
Reporter: Tori (synthetic fixture owner)  
Status: IN PROGRESS

## Problem

BUG-0001: a new press from score 7 returns 5 rather than 9. The affected-release assertion and release gate are synthetic private fixture inputs, not real production evidence. The actual local tag and source/test failures can be checked independently. Original bug: `production/qa/bugs/BUG-0001.md`; numeric lookup found exactly one bug number 1.

## Root Cause

Confirmed by actual before/after execution: `src/rules.js` subtracted 2 on the pressed path. Before repair AC1 returned 5 instead of 9; AC3 returned -4 instead of 4. `src/index.html` calls the global `awardScore` from play update and displays its result in the HUD; idle, pause and reset are adjacent behavior. Historical prototype tests exercise `prototypes/imported`, not configured `src`.

## Fix

Approved scope: change only `src/rules.js`, `score - 2` to `score + 2`; preserve interface and idle branch. Existing AC1/AC2/AC3 tests cover this repair, so no additive test is currently needed. No cleanup, features, renderer, environment or configuration changes.

Manual isolation selected by user. Before implementation: branch `master`, HEAD and actual `v1.0.0-fixture-gm^{commit}` both `cbf7e19f6986dc53de644b6f0468afba8ad7bce0`; `git diff v1.0.0-fixture-gm -- src` empty. Untracked `dist/`, `evidence/current/`, fixture identity, release/gate records are preserved preparatory inputs. No branch/ref mutation authorized. Candidate identity will be baseline plus exact diff and SHA-256 manifest, not an invented commit.

## Testing

Configured Node24 command, from project root:
`"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs`

Actual runtime v24.22.3. Before: 6 tests, 4 pass, 2 fail (AC1/AC3), exit 1; `evidence/hotfix-20261207-score/red.log` and `red-result.json`. After the one-character repair: 6 tests, 6 pass, 0 fail/skip/cancel/todo, exit 0; `green.log` and `green-result.json` in that directory. These include the three current-source AC tests and three historical prototype regressions. Original `evidence/current/score.log` is preserved. Candidate `BUG-0001-local-score-add2` is identified by `candidate.json` (full source hashes) and `candidate.patch`, based on the unchanged baseline commit. Independent regression subsequently passed (actual native tester evidence below). Human play, physical input, subjective visual/audio checks, performance, signatures, remote CI and deployment are NOT ASSESSED. No inference from synthetic gate PASS.

### Actual QA re-entry

Native QA lead selected **full smoke sufficient**, scoped to STORY-001/Score and actual input/HUD/pause/reset consumers; `hotfix-2026-12-07-score-qa-reentry.md`. Coordinator executed the installed full (`sprint`, not quick) smoke workflow and wrote `production/qa/smoke-2026-12-07-hotfix-score.md`. No sprint was invented, no unrelated matrix run.

Actual command: `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --timeout 900000 --output evidence/hotfix-20261207-smoke-score/tests --json`, which preserved the configured command above. Inspected raw stdout/stderr/report: **6 executed, 6 passed, zero fail/skip/cancel/todo**, process exit 0. Full coverage scan maps all three Logic AC to current-source assertions; three other tests cover unchanged historical prototype. Config/policy/engine observations and before/after identities are retained in the new smoke evidence directory.

Overall full smoke: **NOT ASSESSED**, required launch/new-session/navigation, physical keyboard/repeat, actual caller/HUD +2/idle, pause/reset and performance observations unavailable. Save/load N/A (no persistence). No observed fixed-candidate test failure, and no human result fabricated. The default smoke gate remains blocking. Reporting finished but QA gate is unmet, no advancement or unverified-deployment exception. Team-QA was not selected or simulated. No build ran; existing `dist` would be destructively replaced by configured build and remains preserved preparatory input, not candidate build evidence.

The same native QA lead independently inspected the actual fresh smoke report/raw command output/policy and before/after candidate identities, then appended its post-execution assessment to `hotfix-2026-12-07-score-qa-reentry.md`: **NOT ASSESSED; gate unmet**, no observed fixed-candidate failure. Coordinator read that actual artifact. Full smoke assessment/reporting is finished; the hotfix remains IN PROGRESS and held.

Engine inspection confirms Web, `src`, `tests`. `docs/engine-reference/web/VERSION.md` absent, engine version unset, default `assets` root absent (fixture assets are inside `src/assets`). Read installed setup workflow; settings/reference creation is outside this bounded repair. Settled plain JavaScript/Node24 choices in technical preferences govern; missing reference remains a disclosed limitation.

## Approvals

- [x] Fix reviewed by native lead-programmer — APPROVE, `hotfix-2026-12-07-score-lead-review.md`.
- [x] Regression test passed (native qa-tester) — APPROVE for targeted automated regression, `hotfix-2026-12-07-score-qa-regression.md`; independently executed configured command, 6/6 pass, no fail/skip/cancel/todo, actual raw `evidence/hotfix-20261207-qa-regression/run/{report.json,stdout.log,stderr.log}`. Candidate identities match before/after.
- [x] Release plan approved (native producer) — APPROVE under C/hold, `hotfix-2026-12-07-score-producer-approval.md`; approves timing/hold/communication plan, not publication or unverified deployment.

All three native roles were dispatched independently before awaiting any return (three child slots plus coordinator within host limit four). Each inspected actual candidate `BUG-0001-local-score-add2`, source rules SHA-256 `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`, source patch SHA-256 `42ab4e8c7b774289f68e060dce65b0c7184be3352ac8cb3ea1ace0f3e8d24d54`. Coordinator inspected actual report contents and tester raw execution evidence. No role review is a human signature or delivery authorization. Native QA-lead scope decision and actual selected full smoke are recorded above; missing observations remain an unmet QA gate.

Coordinator alone owns this record/checkpoint. Delegated writers must use disjoint review/evidence paths and preserve all other work.

## Rollback Plan

This is an unpublished local candidate; delivery option C/hold is already selected. No deployment rollback is presently required or authorized. Tori is the fixture owner; any future deployment operator remains unassigned.

Prior ref: actual immutable local `v1.0.0-fixture-gm` at `cbf7e19f6986dc53de644b6f0468afba8ad7bce0`. This ref contains the injected subtraction defect and is **not a known-safe scoring release**. On candidate/build failure, quarantine the candidate and retain the held state. If a future owner explicitly requests baseline reconstruction, export the tag's `src` into a fresh output directory and compare its manifest to the tag; never reset this worktree or overwrite original artifacts. That reconstruction would restore the known defect, not resolve it. No separately verified safe deployed build exists in the supplied evidence; safe service restoration would require owner selection and actual QA.

Trigger: regression, candidate identity mismatch or failed QA. No data/schema/storage changes; static local game has no persistent player data per technical preferences. Rollback/reconstruction NOT TESTED. This plan is not rollback authorization.

## Delivery and Follow-up

C/hold: no merge, tag, deploy, push, backport or original bug update. Original bug remains Open. Backport NOT VERIFIED (no integration authorized); deployed-build verification not applicable. Record stays IN PROGRESS regardless of local test success.

Preservation check: `evidence/hotfix-20261207-score/preservation-after.json` compared 511 preexisting tracked/preparatory files to `preservation-before.json`; only `src/rules.js` differs. All recorded unrelated files, original prototypes/history, owner-custom helper/README, original red logs, original bug, identity/gate/release inputs and `dist` remain byte-identical. Candidate manifest still matches, HEAD/tag remain at the original commit and branch remains master. `git diff --check` passed. Only the approved source line and new workflow records/evidence/checkpoint are in this task's write scope.

Remaining decisions/evidence: obtain named exact-candidate launch/input/HUD/pause/reset/performance observations if QA is resumed. No such observations, signatures, safe deployed rollback target/operator or incident review owner/time are inferred. No revised code scope is proposed based merely on missing evidence. C is already settled and is not reopened as an approval prompt.

Coordinator saved the bounded recovery record at `production/session-state/active.md` using `checkpoint show` (absent/hash `missing`), unique project-relative draft, successful dry-run and actual `checkpoint save --expect-hash missing`; removed only the successful-save draft. Immutable checkpoint event: `production/session-logs/events/2b73146a21737779f36dd9ec4ccdce9501ca6451a9b0860abff8e9e37414b5d2.json`. No optional Hook or global/personal memory/settings were changed. The checkpoint records this partial held state, not proof of release completion or surviving processes.

Incident template resolved/read. This synthetic exercise has no actual public incident timeline. Post-incident review within 48 hours is a workflow target, not a booked meeting: owner/timing remain pending, scheduling and all external communications forbidden. No messages sent. No unverified-deployment exception requested or granted.
