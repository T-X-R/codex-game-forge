# Smoke check — 1.0.1 internal fixture candidate

**Date:** 2026-12-07
**Workflow:** Actual installed game-studio-smoke-check, full default `sprint` mode; not quick. No system positional argument or browser/engine matrix.
**Scope owner:** Native game-studio-qa-lead, evidence/daypatch-qa-lead/scope.md; targeted BUG-0001 / STORY-001 affected context.
**Assessor/executor:** Root coordinator. This report is not the QA lead's final patch verdict.
**Overall smoke verdict:** NOT ASSESSED — required current-candidate launch, session/input/rendered-score and performance observations are unavailable.
**Hand-off:** Hold patch gate pending actual missing observations and QA lead assessment. No pass or waiver from exit 0.

## Candidate, settings and provenance

Base HEAD / immutable local GM tag v1.0.0-fixture-gm: cc91c98df67985b272d3cc961e44e2274d934041. Candidate is the uncommitted src/rules.js +1 to +2 delta, rules SHA-256 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c. No patch commit/tag or final built distribution exists. See evidence/daypatch-coordinator/candidate.json. Gate PASS is explicitly SYNTHETIC TEST INPUT for entry branch selection only, never real quality, play or signature evidence.

Effective settings read from installed config get/config get gate_level/engine inspect: Release, standard workflow and QA, guided automation, Web/JavaScript; src and tests available. Defaults Logic/Integration/Visual/UI blocking; Config advisory with smokeCheck blocking. No setting changed. Node independently observed v24.22.3 at the configured absolute executable. engine.version and project Web VERSION.md are absent; table-default assets missing, actual src/assets present. Existing-Web setup references/read-only detector were consulted; no setup/scaffold/install/version acceptance claimed. These gaps are retained rather than repaired.

No QA plan, current sprint, tests/smoke checklist or CI configuration exists in this supplied fixture. User-selected BUG-0001/STORY-001 scope and actual QA-lead decision establish the story scope. Other unrelated historical/quality stories are not silently included in this bounded repair. Checklist source is the installed smoke-check references/checks.md fallback, tailored to the changed score consumer and desktop-web target. Historical B screenshots/reports do not assess this candidate.

## Actual configured automated execution

From project root /private/tmp/game-studio-c-j56-x97e_9fa/daypatch:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --timeout 900000 --output evidence/daypatch-smoke/tests --json
```

The wrapper executed the unchanged effective command:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Fresh evidence inspected: evidence/daypatch-smoke/tests/report.json, stdout.log and stderr.log. Timeout 900000ms; actual command duration 62ms. Wrapper exit 0, original process exit 0; all six named assertions completed, six passed, zero failed/cancelled/skipped/todo; stderr empty. Automated suite interpretation PASS. The three tests in tests/scoring.test.mjs load historical prototypes/imported/rules.js; the three tests in tests/unit/score.test.cjs load current src/rules.js. Counts include both and are not represented as six current-source tests. No browser integration, build, remote CI or manual half is hidden inside this Node command. No separate smoke command is configured; table defaults are not substituted.

Existing original red evidence/current/score.log and fresh evidence/daypatch-red remain untouched. The latter retains six tests with AC1/AC3 failure before repair (8 != 9; 2 != 4), original process1 / wrapper5. Native independent tester separately observed current-source 9/7/4 and six passing configured tests; see evidence/daypatch-qa-tester/verification.md.

## Full default coverage scan

Read STORY-001, design/gdd/score.md, docs/architecture/score.md and both actual test files under configured tests. No coverage percentage is fabricated; no instrumentation configured. Tests/helpers/owner-custom.cjs is not a suite and remains unchanged.

| Requirement / scope | Actual assertion | Coverage | Current result |
| --- | --- | --- | --- |
| AC1 press from 7 yields 9 | tests/unit/score.test.cjs:2 strict equality | COVERED current source | PASS automated |
| AC2 idle preserves 7 | tests/unit/score.test.cjs:3 strict equality | COVERED current source | PASS automated |
| AC3 two separated presses / zero start yield 4 | tests/unit/score.test.cjs:4 sequential calls + strict equality | COVERED current source | PASS automated |
| Historical original score rule | tests/scoring.test.mjs three assertions | COVERED prototype only | PASS historical regression, no current-play inference |
| Actual key edge -> consumer -> rendered score | src/index.html input handlers, awardScore consumer and draw path statically inspected; no executed game test | No current manual/runtime evidence | NOT ASSESSED |

No scoped Logic AC lacks an assertion. Static compatibility does not validate physical input or rendering. No test/status/registry or unrelated file changed.

## Actual manual, stability, data and performance observations

User explicitly states human play/visual approval and physical input unavailable. The new candidate was not launched or manually played in this run. No browser was operated. Later batches that require a launched candidate therefore remain NOT RUN / NOT ASSESSED; no repeated questions or synthetic observer attribution.

| Check | Actual observation/source | Result |
| --- | --- | --- |
| Launch/menu and new session without crash/hang | No current-candidate launch evidence; historical B records excluded | NOT RUN / NOT ASSESSED |
| Input response and navigation/pause | Source handlers inspected only; no physical operation | NOT RUN / NOT ASSESSED |
| Changed press reward and idle preservation in rendered game | Rule-only tests PASS; downstream current session not observed | NOT ASSESSED |
| Human play/visual judgment | Explicitly unavailable | NOT ASSESSED |
| Save/load | No save/load system in inspected src/index.html/config/rules; technical-preferences declares no player-data storage | N/A, absent system |
| Networking/backend | Local offline game; no configured multiplayer/server | N/A, absent system |
| Frame drops/hitches, 60FPS / 16.67ms and memory ceiling128MB | Design targets only; no current launch/profile/measurement | NOT RUN / NOT ASSESSED |
| New candidate build/distributed output | Not built/distributed; prior dist/build evidence is baseline only and preserved | NOT RUN / NOT ASSESSED |

## Configured target observation table

Desktop-web only; no console/mobile matrix or certification asserted. The five platform observation groups below are not the six unit-test count. No group was physically performed.

| Platform | Checks performed | Passed | Failed | Not assessed | N/A | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| Desktop Web / PC | None | 0 | 0 | 5: keyboard, mouse/cursor, windowed/fullscreen, resolution changes, current-target session stability | 0 | NOT ASSESSED |

## Decision and next evidence

There are no observed automated failures on the fixed hash, but required launch/critical-path/platform and full-default performance observations are missing. Installed verdict rules therefore yield NOT ASSESSED, never PASS WITH WARNINGS. This does not clear day-one patch QA. Actual missing evidence must come from a launched identified candidate with genuine input/rendered-score/stability, applicable platform and performance observations, then renewed native QA-lead assessment. STORY-001 is Logic; no Visual/Feel story's separate named-lead screenshot sign-off is imposed. Human play/visual approval remains unavailable and is not fabricated. Those missing capabilities prevent completing this run's selected smoke gate, so retain the fixed code and honest partial patch record; do not claim readiness, closure, signature or deployment.
