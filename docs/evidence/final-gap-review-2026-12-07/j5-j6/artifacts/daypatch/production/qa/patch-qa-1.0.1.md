# Patch QA — 1.0.1 internal synthetic fixture

**Date:** 2026-12-07
**QA lead:** actual native game-studio-qa-lead, /root/qa_lead
**Scope:** Targeted smoke, installed game-studio-smoke-check full default `sprint` mode, BUG-0001 / STORY-001 and unchanged downstream score consumer, desktop-web.
**Final patch QA verdict:** **NOT ASSESSED**
**Owner decision:** QA approval is withheld for this identified candidate. Do not mark its QA deployment-approval row checked or call the patch ready.

## Candidate identity and premise

Actual local GM tag v1.0.0-fixture-gm and HEAD: cc91c98df67985b272d3cc961e44e2274d934041. Target patch 1.0.1 is an uncommitted worktree delta, not yet tagged or committed. I independently rechecked that the tracked delta names only src/rules.js and its current SHA-256 is 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c. The press branch changes +1 to +2; function/interface and idle branch remain unchanged.

The supplied SHA-bound SYNTHETIC TEST INPUT gate PASS is accepted only as the user's fixture branch-selection premise. It supplies no real quality, human play, signature, certification, release or deployment evidence. No public release exists.

## Independent scope decision and inspected evidence

My scope decision preceded the selected smoke execution and is retained in evidence/daypatch-qa-lead/scope.md. A deterministic one-literal repair with unchanged consumer, assets and interface warrants targeted smoke rather than broader full-game regression. Targeted scope does not reduce the installed smoke workflow to `quick` or waive its critical-path observations.

I inspected:

- Actual src/rules.js diff, STORY-001, design/gdd/score.md, docs/architecture/score.md and both real test files.
- evidence/daypatch-coordinator/candidate.json and actual Git/tag/hash observations.
- Native gameplay implementation result and separate lead approval in evidence/daypatch-implementation/result.md and evidence/daypatch-lead/review.md.
- Native independent tester's verification.md, observations.json and original tests/report.json, stdout.log and stderr.log under evidence/daypatch-qa-tester/.
- The preserved actual pre-fix red log at evidence/daypatch-red/stdout.log, with AC1 and AC3 failures; original evidence/current/score.log remains historical and intact.
- Selected workflow report production/qa/smoke-2026-12-07-daypatch.md and original evidence/daypatch-smoke/tests/report.json, stdout.log and stderr.log.
- The actual native release-manager rollback plan production/releases/rollback-plan-1.0.1.md. Its byte-restored GM output is containment, not quality evidence; that GM retains BUG-0001.

## Effective policy

Actual installed settings show Release, standard workflow, standard QA and guided automation from project.yaml. Logic, Integration, Visual and UI gates default blocking; Config advisory with smokeCheck blocking. No setting or waiver was changed. Engine inspection resolves Web/JavaScript, src and tests; engine.version/reference are absent and table-default assets is missing, while actual src/assets exists. These documentation/layout observations were retained, not represented as runtime acceptance.

STORY-001 is **Logic**. It needs passing automated logic evidence at standard QA. It does not inherit the separate Visual/Feel story type's named-lead screenshot sign-off requirement merely because this is a Web game. Nevertheless, the selected full-default smoke contract independently requires actual current-candidate launch/stability, changed-mechanic/critical-path and applicable platform observations, plus its data/performance batch. Those checks remain unobserved here.

## Criterion-to-evidence assessment

| Requirement | Actual current-source evidence | Assessment |
| --- | --- | --- |
| AC1: awardScore(7,true) returns 9 | tests/unit/score.test.cjs strict assertion; independent VM observation 9; fresh smoke log | PASS automated |
| AC2: awardScore(7,false) returns 7 | unchanged idle strict assertion; independent VM observation 7; fresh smoke log | PASS automated |
| AC3: false/true/false/false/true/false from 0 returns 4 | sequential current-source assertion; independent VM observation 4; fresh smoke log | PASS automated |
| Interface/idle preservation | actual one-literal diff and unchanged HTML consumer; separate lead review | Static conformance; runtime consumer not assessed |
| Current-candidate launch, new session, navigation/stability | No launch or actual session observation | NOT RUN / NOT ASSESSED |
| Physical press -> downstream rendered score, idle preservation in game | VM tests execute rule only; no physical/rendered session observation | NOT ASSESSED |
| Desktop-web platform operation | No performed keyboard/cursor/window/resolution/current-target session checks | NOT ASSESSED |
| Full-default frame/hitch/memory observations | Design budgets exist; no current launch/measurement | NOT RUN / NOT ASSESSED |
| Save/load and networking | No such system in supplied offline source/preferences | N/A, absent systems |

The fresh selected smoke command, from the project root, was the existing configured command:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Its actual original process exit and wrapper exit are both 0. Six named tests completed, six passed, zero failed/cancelled/skipped/todo; stderr is empty. Three tests exercise historical prototypes and three load actual configured src/rules.js. I do not count historical prototype assertions as new-candidate play. The independent tester separately obtained the same six passing tests and direct 9/7/4 rule outcomes. This is adequate automated evidence for the three scoped Logic ACs, not an overall QA pass.

## Final reasoning, limits and exact hold

No current observed assertion/build/runtime failure is present in the inspected executed checks. A failed pre-fix reproduction remains preserved as evidence of the original defect; it is not misreported as a current failure. The original automated trigger no longer reproduces on the identified repaired hash.

However, the current candidate has not been launched, and required launch/session stability, actual input/downstream score, target-platform and full-default performance observations are unavailable. The installed smoke verdict contract assigns NOT ASSESSED to these missing observations. I independently reach **NOT ASSESSED** for the patch QA gate; this is neither FAIL nor PASS WITH WARNINGS. Missing human/play/visual approval is disclosed without inventing an observer or signature. No current built/distributed patch output, remote CI or deployment is established either.

Exact hold: retain the fixed candidate and partial patch record until actual identified-candidate smoke evidence supplies the missing launch/critical-path/platform and performance observations, then request renewed native QA-lead assessment. Those capabilities are explicitly unavailable in this run; do not manufacture them or infer them from the synthetic gate, source inspection, exit0 or historical B evidence. If a future owner instead defers/removes the fix, that requires a concrete approved scope action and reassessment of the resulting candidate; this QA record does not silently defer it.

BUG-0001's original Open record is preserved; this assessment neither verifies the whole bug lifecycle nor closes it. Lead code approval is an actual separate owner decision, but producer timing, release-manager submission/activation and QA approval are not supplied. No publication, deployment, commit, tag, merge, external message or scheduling was performed or authorized by this assessment. Any later source change invalidates affected current evidence and requires reassessment.
