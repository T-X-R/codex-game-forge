# Full smoke: BUG-0001 / Score

Date: 2026-12-07  
Mode: full (`sprint`), explicit single-story hotfix scope; no sprint invented  
Overall verdict: **NOT ASSESSED**  
Hand-off: **Do not advance the hotfix on this result. C/hold retained.**

## Build, scope and policy

Candidate `BUG-0001-local-score-add2`, uncommitted on actual HEAD/tag commit `cbf7e19f6986dc53de644b6f0468afba8ad7bce0`. Full six-file source manifest `evidence/hotfix-20261207-score/candidate.json`; rules SHA-256 `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`. Before/after identities under `evidence/hotfix-20261207-smoke-score/` match that exact candidate. Historical B builds/prototypes and synthetic release/gate assertions provide no current-build launch/human evidence.

Scope selected independently by native QA lead in `production/hotfixes/hotfix-2026-12-07-score-qa-reentry.md`: STORY-001/Score, rule and actual input/HUD/reset/pause consumers in `src/index.html`. One Logic story, three AC. No current QA plan/sprint or `production/qa/smoke-tests.md`/`tests/smoke` checklist exists. This run uses the installed full-smoke fallback, tailored by that QA lead decision. No unrelated quality epic or platform matrix is included. No `--platform` option was requested; configured distribution target is desktop-web.

Effective settings read again through installed runtime and saved as `config.json`, `gate-policy.json`, `engine.json` in this invocation's evidence directory: standard QA/workflow/rigor, guided automation, small team, solo review (project.yaml); `config.smokeCheck=blocking`, Logic/Integration/Visual/UI blocking and Config advisory (derived default). No setting warnings returned. Web/JavaScript `src` and `tests` roots exist. `engine.version` unset, `docs/engine-reference/web/VERSION.md` absent; default asset root `assets` absent, actual fixture assets inside `src/assets`. Settled Node24/plain JavaScript choices are documented in technical preferences. No settings, dependencies or engine references changed.

## Actual execution

Coordinator executed this installed workflow after all three actual Phase 5 APPROVE reviews and the native QA-lead scope decision. Execution identity files have UTC timestamps. Actual Node v24.22.3 is separately recorded in baseline and independent regression evidence.

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --timeout 900000 --output evidence/hotfix-20261207-smoke-score/tests --json
```

Actual configured child command, project-root working directory:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Inspected fresh `tests/report.json`, `tests/stdout.log`, `tests/stderr.log` and `launcher-result.json` under `evidence/hotfix-20261207-smoke-score/`. Configured timeout 900000 ms, reported process duration 70 ms; original process exit 0, wrapper status ok, no engine error, stderr empty. **6 tests executed, 6 pass, 0 fail/skip/cancel/todo**. Suite interpretation: PASS for named automated rule/prototype tests. This is not an overall smoke PASS. No XML/third-party runner results are expected for this configured node:test runner. No CI execution claimed; no root GitHub workflows, GitLab CI file or Jenkinsfile was found.

Three current-source assertions and three historical prototype assertions ran. Parent red/green and independent QA regression remain distinct retained runs; this fresh run is specifically required by the selected smoke workflow, not evidence of extra manual play. No build ran: tests exist, and the installed smoke workflow does not mandate a build in this branch. Existing `dist` remains a preparatory input, not this candidate's build; configured build would delete it and was not invoked. No browser, launch, physical device, audio, visual or human observation was performed.

## Coverage scan (full mode)

Read STORY-001, its Test Evidence fields, score GDD/architecture and actual test assertions. Story still Ready; no story status update is authorized. Its old `evidence/current/score.log` remains red and is superseded only for candidate assessment by these distinct new logs, never overwritten.

| Story / requirement | Coverage | Actual evidence |
| --- | --- | --- |
| STORY-001 Logic AC1: `(7,true)` gives 9 | COVERED | current-source AC1, PASS |
| STORY-001 Logic AC2: `(7,false)` preserves 7 | COVERED | current-source AC2, PASS |
| STORY-001 Logic AC3: separated presses from zero give 4 | COVERED | current-source AC3, PASS |
| Historical prototype rule regressions | COVERED in prototype scope | three named tests, PASS; no current-game play claim |

No missing Logic assertions for the approved repair. Coverage is this explicit hotfix scope only. `tests/regression-suite.md` retains historical REG-001/owner notes and is not treated as a current-source execution record. No Visual/Feel/UI story or extra signature requirement is invented for this rule change.

## Current-build critical/manual observations

Observation source: none supplied for this candidate; user explicitly states these checks are unavailable. No human prompt repeated, no attribution fabricated. Since launch is unconfirmed, dependent manual checks are **NOT RUN**, therefore **NOT ASSESSED** for the overall verdict.

| Required check | Actual status / evidence |
| --- | --- |
| Launch/menu stability, no crash/hang | NOT RUN / NOT ASSESSED: no current candidate launch |
| Start new session and basic navigation | NOT RUN / NOT ASSESSED: depends on launch |
| Physical input response / keyboard repeat suppression | NOT RUN / NOT ASSESSED: no physical input observation |
| Distinct Space press awards +2 through actual play caller and HUD | NOT RUN / NOT ASSESSED: only rule function executed |
| Idle score remains stable through actual caller/HUD | NOT RUN / NOT ASSESSED: only rule function executed |
| Pause/resume blocks idle scoring, reset initializes zero | NOT RUN / NOT ASSESSED: static review only |
| Full-mode save/load | N/A: no persistent save system in this offline fixture; no storage change |
| Full-mode frame drops/hitches / performance observation | NOT RUN / NOT ASSESSED: no play or measured profile |

No observed failure exists in this fixed-candidate run. Original BUG-0001 is S2/Open and remains unchanged under C/hold; its retained pre-fix failures do not become new fixed-candidate failures, and passing rule tests do not close it. Human feel/visual/audio acceptance, signatures, remote CI, deployment and deployed verification remain unavailable/unassessed; no borrowed B evidence.

## Verdict and next step

Installed smoke precedence: no actual failed test/build/manual check in this invocation; required launch/critical paths/data-performance observations are missing. Therefore **NOT ASSESSED**, not PASS or PASS WITH WARNINGS. Default blocking smoke policy remains unchanged. The assessment/report is finished, but the hotfix QA gate is unmet. No emergency unverified-deployment exception was requested or granted; delivery C makes it unnecessary and forbids advancement.

Next required evidence if work is later resumed: a named observation of this exact candidate's launch/new session/navigation, physical input/repeat, +2/idle HUD behavior, pause/reset and performance. Retain actual outcomes, rerun this full smoke assessment, and if an observed failure appears follow hotfix Phase 4 repair/reapproval/re-entry. No additional implementation is justified by missing observations alone. No merge/tag/deploy, original bug update, external messages or scheduling performed.
