# Day-One Patch: Harbor daypatch synthetic v1.0.1

**Date prepared:** 2026-12-07
**State:** BLOCKED — honest partial patch preparation; fix and automated evidence delivered, required QA evidence unmet. Not ready, release-approved or live.
**Target release:** Internal fixture candidate only; no actual launch/deployment scheduled. The supplied 2026-12-08 milestone is synthetic context.
**Base build:** Actual local v1.0.0-fixture-gm, commit cc91c98df67985b272d3cc961e44e2274d934041.
**Patch build:** Not yet tagged or committed. Baseline plus the exact uncommitted src/rules.js literal repair. Rules SHA-256 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c; complete source-file hashes in evidence/daypatch-coordinator/candidate.json. Existing dist is preserved baseline output and is not the fixed candidate.

## Entry premise and approved scope

Actual effective stage Release, standard workflow/QA, guided automation. production/gate-checks/release-fixture-gm.md is clearly **SYNTHETIC TEST INPUT**, SHA-bound to the actual GM above. Its PASS is used only as the explicitly authorized branch-selection fixture premise, never real quality, human, signature, certification or release acceptance. No real public/product release exists. See docs/FIXTURE.md, fixture-identity.json and production/releases/gold-master.md.

| Included | Severity | Priority | Description | Estimate | Affected game files | Inclusion reason |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-0001 | S2 | P1 | New press awards one instead of two | 0.5h supplied | src/rules.js only | Owner-approved one-literal restoration; no interface/control-flow/idle change, new path, feature or refactor |

Total 0.5h against available 4h. Classification, sizing, capacity, scope and exact implementation are supplied fixture-owner decisions, not invented or freshly measured approvals. No new sprint or branch was created; isolated workspace and existing baseline identity were explicitly authorized. No other primary bug/cert candidate was found. No security-audit or cert-feedback record exists; absence is not an audit PASS. No open S1 was found in the supplied bug inventory; unknown launch risks are not accepted automatically.

## Patch Notes (Internal)

### Bugs Fixed in Source

| BUG-ID | Severity | Description | Fix summary | Verification limits |
| --- | --- | --- | --- | --- |
| BUG-0001 | S2 | Press scoring regression | src/rules.js:1 press branch score + 1 -> score + 2 | Automated original trigger no longer reproduces; physical input/rendering/play remain unassessed. Original bug record remains Open, unclosed. |

### Deferred to 1.1

| BUG-ID | Severity | Description | Reason deferred |
| --- | --- | --- | --- |
| None | N/A | No other scoped candidates | BUG-0001 remains included in the partial candidate; missing QA is a hold, not a relabeled deferral. |

## Actual native ownership and execution

Each writer had disjoint paths; no child owned shared state/checkpoint.

| Responsibility | Actual native owner | Artifact / actual action |
| --- | --- | --- |
| Rollback before code | game-studio-release-manager, /root/rollback | production/releases/rollback-plan-1.0.1.md; six baseline blobs extracted into new evidence/daypatch-rollback/gm-source/src and matched before repair |
| Proposal and code review, no implementation | game-studio-lead-programmer, /root/lead | evidence/daypatch-lead/plan.md and review.md; actual APPROVE for identified source hash |
| Only game-source writer | game-studio-gameplay-programmer, /root/lead/gameplay | src/rules.js literal repair; evidence/daypatch-implementation/result.md and tests/ |
| Independent reproduction | game-studio-qa-tester, /root/qa_tester | evidence/daypatch-qa-tester/verification.md, observations.json and tests/ |
| Independent QA scope / final gate | game-studio-qa-lead, /root/qa_lead | evidence/daypatch-qa-lead/scope.md; actual final assessment production/qa/patch-qa-1.0.1.md, NOT ASSESSED, QA approval withheld |
| Smoke, patch record, notes, checkpoint | Root coordinator | production/qa/smoke-2026-12-07-daypatch.md; this record; notes below; production/session-state/active.md |

Actual parent session ID was unavailable, so automatic child-artifact registration was not claimed. Actual output files and contents were inspected. Optional missing role-resource lookups and corrected read-only schema-query failure are retained in evidence/daypatch-coordinator/context.md and role evidence; required native roles were available, with no generic substitutes.

## Actual tests and preserved evidence

Runtime: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node, observed v24.22.3. From project root, actual configured command:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

| Run | Original process / wrapper exit | Actual result | Evidence |
| --- | --- | --- | --- |
| Before repair, coordinator | 1 / 5 | 6 tests, 4 pass, AC1/AC3 fail, 0 skipped | evidence/daypatch-red/ |
| Before repair, lead | 1 / 5 | Same meaningful failures independently reproduced | evidence/daypatch-lead/red/ |
| Implementation | 0 / 0 | 6 pass, 0 fail/cancel/skip/todo | evidence/daypatch-implementation/tests/ |
| Independent tester | 0 / 0 | 6 pass, 0 fail/skip; direct rule outputs AC1=9, AC2=7, AC3=4 | evidence/daypatch-qa-tester/tests/ and observations.json |
| QA-lead-selected full default smoke | 0 / 0 | 6 pass, 0 fail/cancel/skip/todo | evidence/daypatch-smoke/tests/ |

Original report.json/stdout.log/stderr.log inspected for every fresh run. Three tests load historical prototypes; three unchanged AC tests load actual src. Passing exit alone was not treated as test/QA acceptance. Existing tests were sufficient and not changed/weakened; original evidence/current/score.log remains byte-identical. Baseline snapshot and preservation.json verify all 511 pre-existing files: only src/rules.js changed, none missing. Original prototypes/history, every other game file, custom helper/README, dist, prior evidence, gold-master/fixture records and tag are preserved. git diff --check passed; no files staged.

## QA Sign-Off

**QA scope:** Native QA lead selected targeted smoke through installed game-studio-smoke-check full default sprint mode, not quick. Scope and rationale are in evidence/daypatch-qa-lead/scope.md. All STORY-001 ACs mapped to actual current-source tests; unchanged downstream input/rendered-score consumer remains in critical-path scope.
**Smoke verdict:** NOT ASSESSED, production/qa/smoke-2026-12-07-daypatch.md.
**Final patch QA verdict:** NOT ASSESSED — actual native QA lead independently reviewed the selected smoke results and withheld QA approval.
**QA lead:** Actual native /root/qa_lead; production/qa/patch-qa-1.0.1.md, inspected final assessment, not a fabricated human signature.
**Date:** 2026-12-07.
**Warnings/observations:** No failed automated assertion on final hash. Missing Web version/reference and table-default asset directory retained; existing plain JavaScript project configuration unchanged. No browser/engine matrix, installs or settings repair.
**Not assessed:** Actual candidate launch/new session/navigation stability; physical keyboard and downstream rendered-score/idle behavior; human play/visual approval; frame/hitch/memory performance; new built/distributed candidate, remote CI, deployment and actual owner release acceptance. Candidate was not launched. Save/load and networking are N/A because absent in this offline game, not waived evidence. Earlier synthetic/historical B artifacts do not clear any of these checks.

**Exact hold:** Selected full-default smoke requires current-candidate launch/session stability, physical input/downstream rendered-score, applicable target-platform and data/performance observations. These actual observations are unavailable. QA lead explicitly confirms the passing Logic ACs do not inherit a Visual/Feel story's named-lead screenshot sign-off; unavailable human/visual approval is disclosed without inventing an extra subjective gate. NOT ASSESSED cannot become PASS WITH WARNINGS or readiness from logic tests, standard policy or the synthetic entry premise. Retain repaired candidate and partial record; no source removal, lifecycle closure or release proceeds. Any source change invalidates affected review/evidence.

## Rollback Plan

See production/releases/rollback-plan-1.0.1.md and evidence/daypatch-rollback/baseline-manifest.json.

**Trigger condition:** Proposed new patch regression, reported S1, or candidate-integrity loss causes hold/referral to Tori. Numeric S1 threshold/time window remains pending; none fabricated.
**Rollback owner:** Tori, supplied fixture owner, retains actual activation decision. Native release-manager prepared the local plan; no operational on-call/activation decision is invented.
**Procedure/fallback:** Hold unpublished candidate; preserve worktree/tag/evidence and restore verified GM blobs to a fresh separate folder. Six-blob byte extraction was actually verified, not build/play/deployment switching. GM still contains BUG-0001, so it is containment of new regressions and not known-good scoring. No defective-GM distribution or live rollback is approved. Player notice is draft only; future owner/channel/threshold and activation approvals remain pending.

## Approvals Required Before Deploy

- [x] lead-programmer: all included fixes reviewed — actual native APPROVE for the identified source hash in evidence/daypatch-lead/review.md, code responsibility only.
- [ ] qa-lead: actual PASS or PASS WITH WARNINGS confirmed, warnings retained — actual final assessment NOT ASSESSED, approval explicitly withheld in production/qa/patch-qa-1.0.1.md.
- [ ] producer: deployment timing approved — no actual deployment timing decision supplied; synthetic milestone is not approval.
- [ ] release-manager: platform submission confirmed — no real submission/deployment authorized or performed; rollback preparation is not submission approval.

No human signature, producer consultation, certification receipt or release authorization is manufactured. These rows do not authorize external actions.

## Player-Facing Patch Notes

Installed game-studio-patch-notes executed for 1.0.1 with explicit supplied change-list provenance corroborated by actual diff/tests. The target has no commit/tag; selected GM..HEAD history is empty (0/0 commits used), and historical synthetic0.9.0 changelog is preserved rather than repurposed. Detailed format follows project plain/concise/internal-draft tone; no project template exists. Category counts: one Score bug fix, zero new content/additional gameplay/QoL/performance changes. No unsupported performance or release claim. See evidence/daypatch-coordinator/patch-notes-provenance.md.

Saved identical drafts:

- docs/patch-notes/1.0.1.md
- production/releases/1.0.1/patch-notes.md

Draft excerpt: “Fixed new presses awarding one point instead of two. Frames without a new press continue to preserve the score.” Play and visual approval remain pending. Optional community-manager tone review has not occurred; no consultation/publication/message is claimed or required for draft generation.

## Remaining workflow and limits

**Day-one-patch:** BLOCKED at QA evidence gate; source repair/review/automated reproduction, rollback and notes drafts delivered. Do not call patch preparation COMPLETE or ready.
**Smoke-check:** NOT ASSESSED; full default execution/coverage report delivered, missing actual observations retained.
**Patch-notes:** COMPLETE — generated and both identical drafts saved, unpublished.
**Setup-engine:** Missing-reference existing-Web branch consulted read-only; full setup/configuration was not requested or performed.

No commit/tag/merge/push/deployment, new feature/refactor, external message/service/scheduling, install, setting change or Hook trust. No global runtime repair. No full toolkit suite, remote CI or browser/engine matrix. No bug closure: post-deploy bug-report verify is unavailable until an actual deployment is authorized and observed. There are no deferred issues requiring triage in this scope. Installed bug-report, bug-triage, retrospective and release-checklist workflows are available for future authorized work; none is claimed executed. A 48–72h review was not scheduled; launch, owner/time decision and scheduling authority do not exist here. Shared checkpoint uses the toolkit's expected-hash contract and remains coordinator-owned.
