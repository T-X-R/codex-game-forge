# Flakiness Detection Results

Date: 2026-12-07  
Workflow: game-studio-test-flakiness scan  
Result: COMPLETE — synthetic-history analysis and report written; real-world flakiness NOT ASSESSED.  
Fixture provenance: docs/FIXTURE.md, fixture-identity.json and test-results/PROVENANCE.md (read before parsing). These are authored XML scenarios, not CI executions. No test run, rerun, skip, quarantine installation, source edit, remote action or release approval occurred in this workflow.

## Scope, identity and parser

Effective policy: guided automation, standard workflow and QA, Web/JavaScript, code root src, test root tests, node:test with node:assert/strict. project.yaml supplies all these settings; no system overrides. Engine.version is unset; local Node observed v24.22.3 through /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node. Existing package/lock and configured runner retained.

Discovery checked .github/, test-results/, reports/ and Saved/Logs/. Only the four XML files are statistical input; reports/ and Saved/Logs/ are absent, .github/workflows/tests.yml is configuration, not CI history. The separate earlier Node logs under production/qa/evidence/ establish their own bounded test runs only. In particular, helper red/green runs differ in helper availability and include an intentional missing-module failure; do not pool them as unchanged-code flakiness. evidence/current is prior local fixture evidence, not these XML runs.

Installed parser confirmed by --help and actually invoked:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs flakiness stats test-results/history-1.xml test-results/history-2.xml test-results/history-3.xml test-results/history-4-zero.xml --format junit --runs --all --json
```

The saved provenance declares chronological independent *simulated* runs at unchanged synthetic source/configuration identity history-fixture-v1. It supplies no real CI job ID, commit SHA, timestamp or mapping from History.* identifiers to executable tests. Native parser qualityAssessed=false and independenceAssessed=false; threshold labels are arithmetic observations. Identical contents: history-3.xml == history-1.xml. The supplied simulation provenance is the reason to retain both authored run slots for synthetic arithmetic; byte identity cannot establish two real runs. Without that declared simulation context they must not be assumed independent.

## Runs analysed

Files read: 4. Files with recognized results: 3. Tracked test IDs: 3. Authored result occurrences: 9 = 2 PASS + 4 FAIL + 3 SKIP; counted P+F occurrences: 6. No missing IDs, unknown outcomes, malformed XML or within-file duplicate test occurrences observed. Fewer than five populated simulated runs; individual samples are 3, 3 and 0 counted results.

| Chronological run | File | PASS | FAIL | SKIP | Recognized results | Interpretation |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | test-results/history-1.xml | 1 | 1 | 1 | 3 | Authored simulation |
| 2 | test-results/history-2.xml | 0 | 2 | 1 | 3 | Authored simulation |
| 3 | test-results/history-3.xml | 1 | 1 | 1 | 3 | Authored simulation; identical bytes to run 1 |
| 4 | test-results/history-4-zero.xml | 0 | 0 | 0 | 0 | Zero-result limitation, not a successful run |

## Per-test histories

A dash means absent, never PASS. SKIP does not enter P+F denominator. Rates use each test's counted results, not four files. Percentages truncated to one decimal; tier comparisons use exact ratios.

| Test ID | Run 1 | Run 2 | Run 3 | Run 4 | P / F / S | Counted P+F | Fail rate | Arithmetic classification |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| History.mixed | PASS | FAIL | PASS | absent | 2 / 1 / 0 | 3 | 1/3 = 33.3% | Mixed; High threshold (>25%) in simulation only |
| History.persistent | FAIL | FAIL | FAIL | absent | 0 / 3 / 0 | 3 | 3/3 = 100.0% | Persistent failure; no passing comparison, not flaky |
| History.skip_only | SKIP | SKIP | SKIP | absent | 0 / 0 / 3 | 0 | N/A (0 counted) | Skip-only, not clean |

## Findings and scoped recommendations

| Test | System | Fail Rate | Confidence | Likely Cause | Recommendation |
| --- | --- | --- | --- | --- | --- |
| History.mixed | History simulation, actual game system unmapped | 1/3, 33.3% | Arithmetic certain for declared simulation; real flakiness unconfirmed | Outcome was authored; no executable test source or diagnostic trace maps to ID | Collect real independent unchanged-code/source/configuration runs with raw logs (at least 3, preferably 5+); diagnose before any actual quarantine decision |
| History.persistent | History simulation, actual game system unmapped | 3/3, 100.0% | Synthetic persistent failure only | Authored failure elements; real cause unknown | Reproduce the mapped real failure and inspect assertion/inputs; fix deterministic failure rather than hiding it as flaky |
| History.skip_only | History simulation, actual game system unmapped | N/A | No execution observation | Authored skipped elements; no real skip reason/source | Locate real test and exclusion reason, restore execution in separately authorized work and collect results; do not classify as clean |

Native tiers: high 1, always-fail 1, no-result 1; suspected/moderate/low/below-low/none 0. These are parser rule counts, not confirmed production severity or active quarantine counts. There are no confirmed real High tests and no new active quarantine entries.

### Clean / no-flakiness findings

Zero pure-passing histories among these tracked IDs. PFP cannot be listed as clean merely because its last observed result passes. FFF is persistent failure; SSS and absent outcomes are missing execution evidence. The real helper run's 11 passes are a separate single current-source run and do not prove long-term stability.

### Source inspection and cause detail

Inspected actual tests/scoring.test.mjs, tests/unit/score.test.cjs, tests/unit/score-helper.test.cjs and generated helpers. They use exact integer assertions, explicit local arrays and VM-loaded pure awardScore functions; no RNG, timers, arbitrary sleeps, network, database or floating-point tolerance trigger was found. Historical scoring.test.mjs shares one VM for its own three tests but awardScore is currently pure; current direct tests and helper factories make fresh contexts. No evidenced order dependency, leak or readiness race follows from those facts. The base factory reads the exact local src/rules.js as the approved load fixture, not a remote/mutable test-data service. It retains no event listeners/resources requiring teardown.

These inspected sources are not mapped to History.mixed/persistent/skip_only. A code grep cannot diagnose their synthetic outcomes. No async/seed/epsilon change is justified for the actual Score rule. If future real failures show order/state coupling, retain the current fresh-VM pattern rather than introducing shared state. Concrete existing-runner fix direction (illustrative usage, not an applied source fix):

```js
const { make_score_case, assert_score_step } = require('../helpers/score_factory.cjs');
const { score, pressed, awardScore } = make_score_case({ score: 7, pressed: true });
assert_score_step(score, pressed, awardScore(score, pressed));
```

If mapped real code later shows async readiness, await its actual completion with cleanup; if a deterministic expectation is wrong, fix its sourced requirement/logic after reproducing it. Do not add arbitrary waits, weaken integer equality, replace the runner or invent a History source implementation.

### Quarantine boundary

The existing legacy-placeholder record is historical and absent; source-based cause diagnosis is unavailable. Preserve it and obtain the original test/reason/owner evidence before proposing reinstatement or exclusion. No skip is inferred from a manifest row.

For a future *real* mixed history with at least 3 independent unchanged-code counted runs and fail ratio >25%, the Skill recommends a temporary quarantine plus root-cause fix, as a separate implementation decision; re-enable after the fix and actual verification. Fewer than 3 is suspected with more data needed, not a skip recommendation. No such real confirmed case exists here; no current test exclusion or skip patch is recommended. Consequently no new runner exclusion mechanism is selected or claimed installed.

Owner should resolve any real quarantined-test cause before a future actual release gate, with follow-up execution evidence. This bounded synthetic acceptance has no real release schedule or publication. Recommendations below the retained manifest Quarantined Tests heading are explicitly observations, not active rows or completed actions.

## Data limitations

- Entire input history is synthetic. history-fixture-v1 is a supplied simulation identity, not an observed real commit/source snapshot.
- Only 3 populated simulations, fewer than 5; identical run 1/run 3 bytes require real provenance before any independence claim outside this fixture.
- history-4-zero.xml contains zero results; all three tests are absent there. It neither expands denominators nor proves zero failures.
- FFF provides no pass/fail variability; SSS provides no counted result. No missing/skip outcome becomes a pass.
- No real History.* executable source, real error trace, load/order correlation, CI environment metadata or actual exclusion decision exists.
- No browser runner, human/physical-input acceptance, remote CI or deployment evidence is available; none is implied by parser exit 0 or local Node results.

## Saved outputs and next action

Full report: production/qa/flakiness-report-2026-12-07.md. Scoped synthetic observations/recommendations added under tests/regression-suite.md Quarantined Tests; previous registration, audit coverage, historical quarantine row and owner note preserved. No test skipped, deleted, rerun or quarantined by this workflow.

Next: obtain real unchanged-source run provenance and mapped test source if real-world flakiness assessment is later requested; fix persistent failures directly, explain skip-only gaps, and resolve Score's separate input/update regression gap with its test owner. These recommendations are not scheduled tasks or completed implementation.
