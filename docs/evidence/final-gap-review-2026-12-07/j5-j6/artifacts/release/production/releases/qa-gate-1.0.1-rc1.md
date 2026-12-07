# QA gate assessment — 1.0.1-rc1

Author: actual native `game-studio-qa-lead`. Date: 2026-12-07. **Overall QA: NOT ASSESSED; release approval is not granted.** This is an independent evidence assessment of a synthetic local working-copy candidate, not a human signature, formal stage gate, story closure or permission to release.

## Candidate and policy

- Candidate: `production/releases/candidate-1.0.1-rc1.json`, ID `sha256:1e7401b41f43373f5e1b56f51e76840a0609309ce371e28bf6d746d0299bb14f`; source digest `sha256:6b2935d37e542a6802a8138bb11d0270407c154c598af68e09637313ec34c9e3`. QA independently verified all 17 frozen inputs before and after evidence inspection. Package and lock versions are `1.0.1-rc1`. No Git repository or candidate release commit exists.
- Scope: internal desktop-Web folder, target 2026-12-08, existing score rule only. `src` is the configured game; `prototypes/` and B browser/build history are preserved historical inputs. Fixture identity, owner change list and producer plan were read. STOP/HOLD before Phase 6 is settled; no override exists.
- Effective settings read successfully: `qa.level: standard`, workflow/rigor standard, guided automation, small team, solo review, certification none, synthetic Release label, all from `project.yaml`. The label is not readiness evidence. `gate_level` derives from default testing strictness: Logic/Integration/Visual/UI blocking; Config advisory with `config.smokeCheck: blocking`. No warnings were returned and no settings changed.
- The actual Polish→Release policy was read, not run. At standard, all features, full candidate smoke PASS and zero open S1 remain required; content-complete audit, QA sign-off/localization and S2/S3 clearance are recommended. Other retained requirements remain applicable. Missing records never establish zero bugs or a pass.
- Engine inspection resolves Web/JavaScript, `src` and `tests`; engine version/reference is unset/missing, and table asset root `assets` is absent while actual assets are in `src/assets`. Parent performed the existing-Web inspection branch only. No engine/setup acceptance is inferred.

## Actual automated evidence and independent interpretation

Execution owner is native **DevOps engineer**, not QA lead or an invented QA tester. The QA-lead role routes automated execution to its execution owner; the coordinator confirmed assessment of DevOps's real run within the small roster. QA did not author a harness, rerun tests, mutate source or claim a tester workflow.

Inspected fresh raw evidence:
`production/evidence/release-devops-1.0.1-rc1/run-2026-12-07T11-31-43-921Z-s9kWId/`.

Actual command: `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test --test-reporter=tap tests/scoring.test.mjs tests/unit/score.test.cjs`. The TAP reporter is an output-only addition; the resolved files equal the complete configured `tests/scoring.test.mjs tests/unit/*.test.cjs` set. Runtime is v24.22.3, darwin arm64, execution 2026-12-07T11:31:43.922Z–11:31:44.039Z. Original process exit: 0. Raw TAP contains plan `1..6`, six named `ok` results and totals **6 tests / 6 pass / 0 fail / 0 cancelled / 0 skipped / 0 todo**; stderr is empty. This supports **PASS for the configured score suite**, not full-game regression or smoke acceptance.

| Actual assertion | Exercised source | Interpretation |
| --- | --- | --- |
| New Space press awards two; idle preserves score; two separated presses award four | `prototypes/imported/rules.js` via `tests/scoring.test.mjs` | 3 passing historical-prototype checks; not current source coverage |
| AC1: `awardScore(7,true) === 9` | `src/rules.js` via `tests/unit/score.test.cjs` | PASS: bounded current-source logic |
| AC2: `awardScore(7,false) === 7` | Same current-source test file | PASS: bounded current-source logic |
| AC3: six supplied false/true/false/false/true/false frames from zero yield four | Same current-source test file | PASS: bounded current-source logic; booleans are not physical keyboard input |

QA also inspected both build stdout/stderr streams, manifests and retained byte copies. Each actual existing build run produced 6 files / 9,558 bytes; both manifests are equal, and every retained build file matches its manifest and current `src`. Tooling hashes match the DevOps report. These corroborate deterministic static copying and inclusion only; assets were not loaded in a browser, and this was not a clean-machine or remote-CI execution.

## Criterion coverage and evidence rejection

No QA plan/current sprint is present; the explicit candidate milestone and assigned stories supply this bounded scope. The quality epic explicitly labels its records synthetic evidence exercises, not new implementation. No story status or Must Have classification was changed.

| Story/type | Verbatim criterion scope | Actual coverage / remaining requirement |
| --- | --- | --- |
| STORY-001 / Logic | AC1 returns 9; AC2 returns 7; AC3 supplied six frames return 4 | All three are asserted against current `src/rules.js` and passed in the fresh run. Human display/input are outside this bounded proof. |
| STORY-101 / Logic | Same AC1/AC2/AC3 as score story | Same three current-source assertions support it; this duplicate synthetic record does not add three independent tests. |
| STORY-102 / Config/Data | Score configuration must actually be exercised on the named candidate | NOT ASSESSED: `evidence/invalid/zero-report.md` is an authored zero-test counterexample. Fresh rule tests do not load `src/config.js` or boot the candidate, so they do not supply configuration smoke. |
| STORY-103 / Visual/Feel | Score feedback readable/consistent on touched screen; retained screenshot and actual lead approval required | NOT ASSESSED: `evidence/invalid/visual-report.md` has neither current-candidate screenshot/session nor actual lead approval. No QA level waives this retained evidence. |

All seven copied `evidence/verified-change/provenance.json` artifact hashes match, and all six current source files match its tested hotfix candidate. The copied red run actually records 4/6 pass and 2/6 fail (AC1: 5 instead of 9; AC3: -4 instead of 4), then copied green records 6/6 pass. Their execution directory is the separate hotfix fixture: they support the supplied change provenance, not a new execution here. These original failures remain preserved. Original B red/green/recovered records concern its prototype; its approximately 2.7-second browser replay is not candidate human play, soak or target-hardware performance. Authored `test-results/history-*.xml`, zero-test/visual counterexamples and synthetic player notes are excluded from real CI/acceptance claims.

The preserved regression manifest registers only historical REG-001 and a nonexistent legacy quarantine placeholder. It has not been edited; the current-source suite is observed through the configured command instead. No active skip was introduced and no broad regression completeness follows from that manifest.

## Critical paths and retained missing prerequisites

The installed smoke-check Skill, runners/checks/verdict references and actual help/config/engine outputs were read. Its full (`sprint`) PC assessment is saved at `production/qa/smoke-2026-12-07-release-1.0.1-rc1.md`: **NOT ASSESSED**. No current-candidate browser launch or human/physical input is available. Unobserved paths include launch/title/start, physical Space press/repeat/idle and score HUD, pause/resume/audio/mute, restart/scene progression, viewport/readability/accessibility, runtime console/asset loading/stability and performance/extended play. A source implementation is not an observed path.

`bug stats` found no bug files and reports `missingPaths: [production/qa/bugs]`, `qualityAssessed:false`. Its zero numeric buckets describe an empty discovery result. Actual S1/S2/S3/S4/unrated open/closed counts remain **NOT ASSESSED**; zero open S1 is unverified. No bug is closed or severity fabricated.

Retained prerequisites and owners:

- QA/user capability: current full smoke, physical input, UI/screenshots and Visual/Feel lead approval, configuration smoke, candidate regression scope, QA plan, actual bug registry/severity inventory and extended-play evidence.
- Hardware/compatibility owner: named supported hardware/browser/resolution scope, measured 60 FPS / 16.67 ms / 128 MB, load/size decisions and soak/memory evidence. Design budgets and local Node duration are not measurements of game performance.
- Release manager coordinates the unchanged checklist gaps: full-scope security audit, applicable legal/asset attribution, accessibility acceptance, balance review and content/audio/credits acceptance. Offline facts make conditional online/multiplayer work N/A; they do not clear the separate required full-scope security-audit item.
- QA's en-only source observations are in `localization-signoff-1.0.1-rc1.md`: translated-locale QA N/A; source proofreading/readability unknown and hardcoded text remains the recommended localization-readiness gap.
- Remote CI is unavailable. New CI configuration and local execution are distinct. `technical-director sign-off: not run (review_mode: solo)`; no excluded specialist or human signature is manufactured.

**Recommendation: do not approve release from these results.** The configured suite passes, but required current-candidate smoke and zero-open-S1 evidence, along with the other named prerequisites, remain unknown. Producer owns its independent go/no-go; STOP/HOLD already prevents all Phase 6 actions. Next evidence requires the actual owners/capabilities above; resolution effort and date feasibility are unknown, not waived.

## QA assessment provenance

Exclusive QA evidence: `production/evidence/release-qa-1.0.1-rc1/assessment-20261207T113118Z-a2675b35/`. It contains raw metadata command outputs, before/after candidate checks, copied-provenance checks and hashes of reviewed DevOps evidence. Use `assessment-devops-review-corrected.json`: an initial QA extractor incorrectly sliced the raw command's file arguments at index 3, dropping the prototype path from its derived list. The original extraction is preserved in `assessment-inputs-after-and-devops-review.json`; the corrected assessment selects non-option arguments and confirms the complete configured set. This was an assessment-extractor error, not a game test failure; raw execution evidence was unchanged. No test, game, old log, owner helper/README or shared checkpoint was edited.
