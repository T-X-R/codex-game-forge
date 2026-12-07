# QA Cycle Plan v2: Feature Score

Date: 2026-12-07. Workflow: game-studio-team-qa, feature: score, --review solo.
Scope: production/epics/score/story-001-score.md (STORY-001), exactly 1 story, System Score. No sprint. Cycle date: 2026-12-07.
This versions the actual cycle plan; production/qa/qa-plan-score-2026-12-07.md remains unchanged as the prior retrospective plan.

## Context and ownership

Isolated synthetic fixture; see docs/FIXTURE.md and fixture-identity.json. The configured actual game is src; prototypes and old logs/history are historical B scope. No human play, remote CI, release or deployment is asserted.

Effective project.yaml settings: standard workflow/qa.level, guided automation, solo review, small team, stage Polish. The review override does not remove independent QA-lead strategy/sign-off. Always-ask defaults: scope_changes, file_deletions, schema_changes; none proposed. Derived gate_level: Logic/Integration/Visual/UI blocking, Config advisory with smoke blocking. No policy changes or waivers.

Coordinator owns this plan, final sign-off report and shared checkpoint. Native game-studio-qa-lead owns reply-only independent Phase 2 strategy and Phase 6 sign-off. Native game-studio-qa-tester owns production/qa/test-cases/story-001-score-cases.md and production/qa/evidence/team-qa-score-2026-12-07/ only. Writers are disjoint; no child owns checkpoints. No source/test/helper/README/story edits, fixes, installs, settings, hooks, Git operations, external actions or story closure.

Sources: production/epics/score/EPIC.md; full story; design/gdd/score.md; docs/architecture/score.md; project.yaml; docs/technical-preferences.md; installed team-qa evidence-and-verdict.md. No missing story/GDD/architecture references. No production/qa/bugs/*.md on file: 0 known open bugs, 0 known S1, 0 known S2, no unknown-severity reports. Absence is not proof of no defects.

## Classification and independent strategy

Phase 2 was performed by native game-studio-qa-lead, reply-only. The lead recommended authorized current-source automation while retaining unmet normal entry criteria, without issuing a sign-off verdict.

| Story | Type | Automated Required | Manual Required | Blocker? |
| --- | --- | --- | --- | --- |
| STORY-001, Ready | Logic, declared and confirmed by lead | Execute current-source node:test assertions for all 3 AC, inspect counts, failures/skips, source identity and raw logs | None for numerical AC; no screenshot/human signature requirement | No blocker to automation; smoke and story-status normal entry criteria unmet |

No classification or AC interpretation decision is pending. Required manual AC effort: 0 minutes. Browser/physical-input smoke effort is unavailable, not executed.

## Complete acceptance criteria and automation

- AC1: awardScore(7,true) returns9.
- AC2: awardScore(7,false) returns7.
- AC3: [false,true,false,false,true,false] from0 returns4.

GDD: a new press adds exactly 2; no press preserves score. Game supplies nonnegative integer inputs. Zero starting score and nonconsecutive presses are specified; no cap or elapsed multiplier is approved. Input validation is outside this story. Architecture preserves the plain awardScore global in src/rules.js, loaded through a fresh node:vm context; no format/bundler rewrite.

Engine: Web/JavaScript; code root src, test root tests, node:test with node:assert/strict. Engine inspection confirms those roots. engine.version is unset and docs/engine-reference/web/VERSION.md absent; installed setup workflow and its existing-Web branch were read without changing configuration. Node version must be freshly recorded by tester. These bounded VM tests do not establish browser compatibility or installed browser/engine capability.

Only this executable may invoke Node, including the toolkit wrapper:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --output production/qa/evidence/team-qa-score-2026-12-07 --json
```

It executes the existing configured command, without --suite, installs or a browser matrix:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

| AC | Existing current-source test | Exact expected assertion |
| --- | --- | --- |
| AC1 | tests/unit/score.test.cjs: AC1 distinct press adds exactly two from seven | 9 |
| AC2 | tests/unit/score.test.cjs: AC2 idle frame preserves seven | 7 |
| AC3 | tests/unit/score.test.cjs: AC3 two separated presses award four from zero | 4 |

tests/unit/score-helper.test.cjs adds five existing helper/current-source checks (isolated functions/defaults, zero/separated sequence, uncapped score, assertion helper checks). tests/helpers/game_factory.cjs reads src/rules.js. tests/scoring.test.mjs executes three prototype-targeted checks; report them separately as historical B scope, never as current-source AC evidence. Expected command discovery is 11 tests: 3 direct current-source AC, 5 helper/current-source checks, 3 prototype checks. Actual discovery/results must be inspected; this expectation is not a pass.

Tester retains report.json, stdout.log, stderr.log plus run provenance with exact command, runtime, timestamps, source/test hashes before/after, current-source versus prototype counts, AC mapping, failures/skips and limitations. Baseline src/rules.js SHA256: 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c. No Git repository is present, so no commit/branch identity is claimed. Use hashes for this candidate. Old evidence/current/score.log, helper/setup logs and synthetic CI history are not this run's evidence.

## Manual QA scope and cases

No redundant manual execution, screenshot or visual signature is required for this Logic-only scope. The explicitly requested case artifact will describe AC1–AC3 as automated cases, with Preconditions, numbered Steps, Expected Result, measurable Pass Criteria, Actual Result and Pass/Fail. Execution fields remain blank during authoring and may be filled only from the actual run. Coordinator inspects cases before authorized execution. No manual observation is inferred from automation.

## Smoke source and normal entry criteria

At cycle discovery there is no production/qa/smoke-*.md report to select as newest. Actual available smoke source tests/smoke/critical-paths.md is a generic unexecuted checklist with a placeholder mechanic; it asserts no verdict. The prior plan explicitly states browser/physical-input smoke is pending. Smoke classification: UNKNOWN — no report on file. No smoke PASS or FAIL is asserted. Launch stability, browser/physical input, HUD and target-hardware behavior did not run and remain unassessed.

The installed source explicitly permits cautious planning/QA continuation for UNKNOWN/no smoke report. The user authorized that continuation; it is not a smoke waiver or satisfaction of normal entry criteria.

| Normal entry criterion | Observed state |
| --- | --- |
| Smoke PASS/PASS WITH WARNINGS report exists for this candidate/scope | Unmet: no report, UNKNOWN |
| Stable game build without launch crashes | Not assessed: no launch evidence available; a numerical test pass cannot prove it |
| Feature story is In Progress/In Review/Complete | Unmet: STORY-001 remains Ready; no status change authorized |

## Out of scope

All quality exercise stories and every other epic are excluded. No story from the original one-story denominator is skipped. Historical B prototypes remain unchanged and separately labelled even when the configured command executes their tests. Browser/human/physical-input smoke, subjective feel, display/keyboard integration, performance measurements, remote CI, builds, release/gate workflows and story completion are outside this bounded execution. GDD open questions remain unassessed; they are not extra numerical AC. No new human decisions or signatures will be invented.

## Exit criteria and handoff

Every original-scope story receives an explicit automated/manual outcome and evidence gaps; unexecuted/blocked work never becomes PASS. Inspect actual current-source assertions, counts, failures/skips and raw logs, not exit 0 alone. For any observed failure, retain the actual failure description and route a formal native-tester bug report under the Skill's collision-safe BUG-NNNN procedure; S1 severity requires actual lead ruling. No fixing or test weakening is authorized.

Obtain native lead's independent Phase 6 reply using raw strategy, smoke source, complete results, gaps, bug inventory and verbatim installed verdict rules; do not seed its verdict. Save the actual returned report at production/qa/qa-signoff-score-2026-12-07.md with coordinator context kept distinct. Missing smoke remains an approval evidence gap. Report process COMPLETE/BLOCKED separately from QA verdict; COMPLETE describes finished reporting only. Save checkpoint through observed-hash dry-run and save, preserving surrounding state/history. Next action for an unassessed result is actual scoped smoke evidence and QA re-entry when available, with owner reconciliation of Ready status; no advancement or closure here.
