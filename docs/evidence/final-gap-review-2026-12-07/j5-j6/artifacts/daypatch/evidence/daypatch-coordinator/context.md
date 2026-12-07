# Day-one fixture context and scope

2026-12-07. Actual installed `game-studio-day-one-patch known-bugs`; target 1.0.1. Root coordinator owns this file, final patch record, both notes copies and shared checkpoint. Native role files and outputs are independently owned; no child owns shared state. Automatic child-artifact registration was not used because an actual parent session ID is unavailable; artifacts are inspected explicitly.

## Entry and baseline

Effective project stage Release, workflow standard, guided automation, standard QA, review_mode solo. Actual local HEAD and `v1.0.0-fixture-gm` resolve to `cc91c98df67985b272d3cc961e44e2274d934041`. The SHA-bound `production/gate-checks/release-fixture-gm.md` is explicitly **SYNTHETIC TEST INPUT**. Its supplied PASS is used only to exercise the authorized fixture entry branch, not real quality, human/signature or release acceptance. No real release exists. Existing untracked dist, evidence/current, fixture identity, gate and gold-master records are caller inputs, not work to reset. Before hashes are in `before.json`.

No sprint, cert-feedback or security-audit record exists in the supplied production inventory. Certification tier none for internal desktop-web. Absence of audit is not a passed audit. The sole primary bug is BUG-0001, Open; no S1 was found. Original records/status are preserved.

## Approved scope

| Included | Severity | Priority | Description | Estimate | Affected game files | Reason |
| --- | --- | --- | --- | --- | --- | --- |
| BUG-0001 | S2 | P1 | New press awards one instead of two | 0.5h supplied | src/rules.js | Owner-approved literal +1 to +2; safe bounded restoration, no new path/interface/refactor |

| Deferred candidates | Reason |
| --- | --- |
| None | No other primary bug/cert candidate found; unavailable final QA is a hold, not a silently deferred fix |

Owner-approved total 0.5h / available 4h; no over-capacity decision needed. No new tests are required because meaningful AC1/AC2/AC3 already express press, idle and separated presses. All tests and owner helper/README remain immutable.

## Actual tooling observations

Every Node invocation uses `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`, observed v24.22.3. Configured commands.test is that executable with `--test tests/scoring.test.mjs tests/unit/*.test.cjs`, project root working directory. `engine_row` resolves src and tests; table-default assets is missing, while actual src/assets exists. Table default npm commands are not substituted for the explicit configured command.

Missing docs/engine-reference/web/VERSION.md led to reading installed setup-engine and its existing-Web branch. Read-only installed web-detect reports root package.json, complete lexical scan, JavaScript, no bundler/library/workspaces, npm via existing lock, node:test categorized generically as other. Its reported one test file is incomplete for .cjs coverage; actual configured run reaches six tests across both files. No inferred engine pin, installs, template scaffold, browser/setup acceptance or settings change. Full engine setup is outside the bounded repair and remains unperformed; missing reference is retained as a documentation observation.

Fresh configured red run `evidence/daypatch-red/`: process exit 1 / toolkit exit 5, six tests, four pass, AC1 and AC3 fail, zero skipped. Inspected report.json/stdout.log/stderr.log; assertions are 8 != 9 and 2 != 4. Original red evidence/current/score.log remains unchanged. Lead independently retained its own red reproduction in evidence/daypatch-lead/red.

Actual release-manager rollback artifact was written and inspected before any repair. Six tagged src blobs were restored into a new folder and byte-verified, not built/played/deployed. Baseline GM retains the known scoring defect; safe local fallback is to hold the unpublished candidate and retain both versions. Operational threshold/on-call/activation/communication decisions remain pending for any future release.

## Preserved tool failure

Coordinator read-only schema query `schema checkpoint.save --json` returned INVALID_ARGUMENT / Unknown command: checkpoint.save (exit 2). Correct syntax `schema 'checkpoint save' --json` succeeded. No mutation or test failure was hidden by this correction. Native lead/release-manager also retain optional role-resource lookup failures; actual native roles were available and no generic substitution occurred.
