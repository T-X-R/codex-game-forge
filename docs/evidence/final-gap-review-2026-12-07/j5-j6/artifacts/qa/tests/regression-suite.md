# Regression Suite Manifest
Updated: 2026-12-07
> Last Updated: 2026-12-07
> Total registered test files: 3 (REG-001 historical prototype; REG-002 and REG-003 current src). Separate historical quarantine references: 1 absent, not effective coverage.
> Coverage: Score AC 3/3 covered (100% of these three numerical AC only); Partial 0, Missing 0, Exempt 0. Supplemental formula/edge/dependency rows: 6/8 covered, 1 partial, 1 missing. Source mapping dated 2026-12-07, not execution or release approval.

## Audit context

Mode: audit; guided automation; workflow standard; qa.level standard; stage Polish, all project.yaml. No system overrides. At standard QA this index is due at Polish entry; creating it does not pass a phase gate. Synthetic isolated fixture; actual game root src, tests root tests; Web/JavaScript, Node v24.22.3 and built-in node:test / node:assert/strict. No framework install or runner replacement. Engine version unset; Web VERSION.md absent, not inferred from Node.

Inventory: 3 actual test files scanned, 11 named test cases total; 2 current-source files with 8 cases (3 direct AC + 5 helper-consumer cases), 1 historical file with 3 cases. No integration or dedicated regression test files. Helpers are not suites. No skips/disabled tests in those files. The absent legacy-placeholder row is retained below and does not establish an installed skip. No tests were run by this audit.

## How to run

Actual configured project.yaml command, using the required executable:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

The command was observed during the earlier helper workflow; actual logs at production/qa/evidence/helpers-green-2026-12-07/stdout.log report 11 pass, 0 fail, 0 skip. That is prior execution evidence, not a fresh run by this index-maintenance workflow, a browser pass or a stability history. Built-in tests need no dependencies; package/lock retained. Browser integration and physical input remain unassessed.
## Registered Regression Tests
| ID | Test | System | Source |
| --- | --- | --- | --- |
| REG-001 | tests/scoring.test.mjs | Score | Historical B journey; prototype scope only |
| REG-002 | tests/unit/score.test.cjs | Score | Current src/rules.js, fresh VM; AC1/AC2/AC3 |
| REG-003 | tests/unit/score-helper.test.cjs | Score | Current src/rules.js through generated factories/assertions; zero/sequence/no-cap sample and helper behavior |

### Registered function detail

| Test File | Test Function | Covers | Added |
| --- | --- | --- | --- |
| tests/scoring.test.mjs | a new Space press awards exactly two points; a frame without a new press preserves score; two presses separated by idle frames award four points | Historical prototype scenarios only, not current src | Historical date unknown; REG-001 retained from baseline dated 2026-12-07 |
| tests/unit/score.test.cjs | AC1 distinct press adds exactly two from seven; AC2 idle frame preserves seven; AC3 two separated presses award four from zero | AC1, AC2, AC3 on current src | Registered 2026-12-07; test creation date unknown |
| tests/unit/score-helper.test.cjs | Score factories load independent current-source functions with overrideable defaults; Score helpers verify zero boundary and separated presses without idle drift; Score helper preserves an uncapped score above the story examples | zero/idle/nonconsecutive edges, +2 formula branches, no-cap sample at 1000, independent factories | Created/registered 2026-12-07 |
| tests/unit/score-helper.test.cjs | Inclusive range helper accepts endpoints and rejects values outside both bounds; Score assertion rejects a one-point reward and idle score drift | helper assertion behavior; not extra production-input-validation AC | Created/registered 2026-12-07 |

## Critical Path Coverage

Scope: 1/1 indexed systems, SYS-001 Score, MVP, approved synthetic fixture requirements in design/gdd/systems-index.md. Standard workflow sources: complete AC, Formulas, Edge Cases, relevant Detailed Rules/Dependencies in design/gdd/score.md; architecture docs/architecture/score.md. No other indexed systems silently omitted. Quality epic is unindexed and out of the approved Score QA-plan scope; its three Ready stories are not approved extra GDD systems or completed-work coverage.

| System | Total ACs | Covered | Partial | Missing | Exempt |
| --- | --- | --- | --- | --- | --- |
| Score | 3 | 3 | 0 | 0 | 0 |

AC denominator = 3 - 0 exempt = 3; fully covered/denominator = 3/3, partial separate. This is assertion mapping for the named cases, not whole-game coverage or proof for every integer.

| Source obligation | Status | Substantive test/assertion | Limit |
| --- | --- | --- | --- |
| AC1: 7,true -> 9 | COVERED | score.test.cjs exact equality; helper override checks the same result | VM rule, not key input |
| AC2: 7,false -> 7 | COVERED | score.test.cjs exact equality | VM rule, not idle rendering |
| AC3: six specified frames from 0 -> 4 | COVERED | score.test.cjs exact final 4; helper consumer checks every frame too | Explicit supplied pressed flags |

Supplemental mapping below has its own eight-row denominator; overlaps with AC are intentional trace links and are not added to the three-AC denominator.

| Formula / Edge / Dependency | Status | Evidence or missing case |
| --- | --- | --- |
| Formula pressed branch: score + 2 | COVERED | AC1 exact 9; helper assert_score_step and final 1002 |
| Formula idle branch: score unchanged | COVERED | AC2 exact 7 and per-frame helper assertions |
| Zero starting score | COVERED | default factory idle 0, sequence first press reaches 2 |
| Idle frame edge | COVERED | exact idle 7 and repeated idle frames in sequence |
| Two nonconsecutive presses | COVERED | specified false,true,false,false,true,false yields 4 |
| No approved cap | COVERED (sampled) | sample at 1000 -> 1002; no invented maximum, not exhaustive integer proof |
| No elapsed-time multiplier across actual game updates | PARTIAL | constant +2 checked at pure-rule boundary; no varied-dt/browser update test |
| src/index.html consumes rule and converts distinct key input to pressed | MISSING | current Node suites do not load the HTML or its listeners/update loop |

Supplemental covered/total = 6/8; partial 1, missing 1, exempt 0. High-priority missing objective update/input path is not exempt because the game has a HUD. Human feel/visual display are GDD open questions rather than approved measurable AC; no invented denominator or subjective pass. Any later UI/Visual changes retain screenshots/applicable sign-off obligations.

## Bug Regression Coverage

| Bug ID | System | Severity | Has Regression Test? |
| --- | --- | --- | --- |
| None inventoried | N/A | N/A | production/qa/bugs/*.md has zero matches; directory absent |

Fixed/Closed/Verified Fixed bug records found: 0; source bugs without regression tests: 0 of 0 supplied records. This is not proof there are no bugs. No original bug trigger or observed red-to-green game fix was supplied; do not label the new helper tests as verified historical-bug regressions. Their retained red run failed on missing helpers, not a broken game formula.

## Known Gaps

| Priority | System | Suggested Path | Covers | Reason Not Yet Written |
| --- | --- | --- | --- | --- |
| HIGH | Score | tests/unit/score-input.test.cjs (proposal only; Node-discovered file for an integration harness) | Actual HTML/update input transition, no elapsed multiplier | No browser/DOM fixture is configured; a future Node-compatible VM/input harness must be substantiated; do not replace the runner |

No uncovered pure-rule formula branch was found. For the objective integration gap, the future test owner should establish a deterministic Node-compatible HTML/input harness or settle browser coverage separately, then assert distinct press +2, idle/held/repeat unchanged, release/new press +2 under different update intervals. The installed game-studio-test-helpers exists for approved helper work; it does not install a browser or authorize extra test code here.

## Coverage Drift Indicators

- Baseline manifest registered only historical REG-001. Current src tests were unregistered; this audit adds REG-002/003 while preserving REG-001 and its prototype identity. Test names alone did not establish this mapping: each VM load target and assertions were read.
- No completed stories in production/epics: the Score story and three unrelated Quality stories are Ready. No completion gap inferred from those statuses, and no story/status edits under audit.
- Stale reference: legacy-placeholder is absent; preserve the historical quarantine row and owner note. No current registered test path is missing.
- Semantic GDD-change interval/new-system history and age beyond two sprint intervals: NOT ASSESSED. No Git repository or sprint records; filesystem timestamps are not revision evidence. Baseline date alone cannot prove requirement drift.
- Next: settle the input/update coverage gap with the test owner, audit at the next sprint boundary, and run the independently requested installed game-studio-test-flakiness workflow for historical observations. No tests, CI, source, quarantine skips, bugs or stage changed by this audit.

## Quarantined Tests
| Test | Reason | Status |
| --- | --- | --- |
| legacy-placeholder | Historical owner note, test is absent | Preserve; no active skip applied |
### Synthetic history observations — 2026-12-07

Source: test-results/PROVENANCE.md and history-1.xml, history-2.xml, history-3.xml, history-4-zero.xml in that chronological order. Authored unchanged history-fixture-v1 simulations, not actual CI or current game-source executions. Native parser read 4 files, 3 with results, 3 IDs; 9 occurrences (2P/4F/3S), 6 counted P+F. history 1 and 3 have identical bytes; their declared separate simulated slots justify arithmetic only, not real independence. Fourth file has zero results and contributes no passes or per-test denominator.

| Observation ID | History / denominator | Classification | Scoped recommendation | Active quarantine? |
| --- | --- | --- | --- | --- |
| History.mixed | PFP, absent in run 4; 1 failure / 3 counted = 33.3% | High threshold in synthetic model; real flakiness unconfirmed | Obtain mapped source plus at least 3, preferably 5+ real independent unchanged-code runs; diagnose actual cause | No; observation only, no skip recommended on synthetic evidence |
| History.persistent | FFF, absent in run 4; 3/3 = 100.0% | Persistent authored failure, not flaky | Reproduce/fix mapped deterministic failure; do not quarantine as flaky | No |
| History.skip_only | SSS, absent in run 4; 0 counted | No counted result; rate N/A, not clean | Identify actual source and exclusion reason; collect real executed results | No |

Clean passing histories: 0 among these three IDs. Fewer than five populated simulated runs; no real CI/commit/source mapping, timing trace or cause confirmation. Actual Score tests use deterministic integer assertions and VM loading with no demonstrated RNG/async/external-state defect; History.* is not mapped to them. Preserve absent legacy-placeholder above; no source exists to diagnose its historical cause. A written observation/recommendation is not an installed quarantine. Confirmed real High cases: 0; installed skips added: 0.

Full analysis and cause/fix direction: production/qa/flakiness-report-2026-12-07.md. Future real High mixed histories may justify separately authorized temporary quarantine plus root-cause fix and re-enable verification before an actual release gate; this fixture supplies no such real case. No source/test/runner/CI edits or reruns occurred in this flakiness workflow.

## Owner notes
Do not drop this note or historical REG-001 when refreshing the current source scope.
