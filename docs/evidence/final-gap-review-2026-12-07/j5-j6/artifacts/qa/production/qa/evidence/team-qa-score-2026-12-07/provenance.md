# Score QA run provenance

**Story Type**: Logic
**Output**: production/qa/evidence/team-qa-score-2026-12-07/
**Effective Gate**: BLOCKING; standard QA, derived Logic policy
**Date**: 2026-12-07
**Tester**: Native game-studio-qa-tester (automated execution; no human observations)

## Scope and candidate

Exactly STORY-001, production/epics/score/story-001-score.md, declared Logic, System Score. Plan: production/qa/qa-plan-score-2026-12-07-v2.md. Cases: production/qa/test-cases/story-001-score-cases.md. Source requirements: design/gdd/score.md and docs/architecture/score.md. This is the isolated synthetic fixture in docs/FIXTURE.md and fixture-identity.json, not a public release or new B play evidence.

Configured actual game: src; tests: tests. No Git repository is available; no commit/branch is asserted. Candidate identity is the before/after SHA256 table below. The main rules SHA256 matches the supplied fixture identity.

## Actual execution

- Absolute runtime: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node
- Freshly observed version: v24.22.3
- Host reported by wrapper: macos; engine Web; node:test with node:assert/strict and node:vm.
- UTC pre-run observation: 2026-12-07T11:09:57.750575+00:00
- UTC post-run raw-log/hash inspection: 2026-12-07T11:10:06.951635+00:00
- Those UTC observations bracket execution; they are not a process-duration measurement. Wrapper duration: 62 ms; node:test reported duration: 36.650833 ms.
- One configured test run executed; no --suite, build, browser, smoke, install or repeat run.
- report.json identifies project.yaml:commands.test as the command source. Process and wrapper exit codes: 0.

Wrapper invoked:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --kind test --output production/qa/evidence/team-qa-score-2026-12-07 --json
```

Existing configured command actually executed:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

## Raw results inspected

report.json, stdout.log and stderr.log were read after the run. stdout.log contains all 11 named passing results and totals: tests 11, suites 0, pass 11, fail 0, cancelled 0, skipped 0, todo 0. stderr.log is empty. No failed assertion, zero discovery, skip or source mutation was observed. This assessment uses named current-source assertions and raw counts, not exit zero alone.

| Result group | Existing file | Executed | Pass | Fail / skip | Scope |
| --- | --- | --- | --- | --- | --- |
| Direct numerical AC | tests/unit/score.test.cjs | 3 | 3 | 0 / 0 | Actual current src/rules.js |
| Supplemental helper/current-source checks | tests/unit/score-helper.test.cjs | 5 | 5 | 0 / 0 | Factory isolation/defaults, sequence/zero, uncapped score; assertion-helper acceptance/rejection checks. Not five extra story AC |
| Prototype-targeted checks | tests/scoring.test.mjs | 3 | 3 | 0 / 0 | Historical B prototype scope; freshly executed but not src acceptance |
| Entire configured command | All above | 11 | 11 | 0 / 0 | Keep the scopes separate |

## Acceptance criterion evidence

| Case | Complete story criterion | Actual named result in stdout.log | Result |
| --- | --- | --- | --- |
| QA-SCORE-01 | AC1: awardScore(7,true) returns9. | AC1 distinct press adds exactly two from seven | PASS: strict equality to 9 succeeded |
| QA-SCORE-02 | AC2: awardScore(7,false) returns7. | AC2 idle frame preserves seven | PASS: strict equality to 7 succeeded |
| QA-SCORE-03 | AC3: [false,true,false,false,true,false] from0 returns4. | AC3 two separated presses award four from zero | PASS: final strict equality to 4 succeeded |

The direct test file reads src/rules.js into fresh VM contexts. The helper factory also reads that exact current source. The raw runner prints assertion outcomes, not returned values; values above are established by the inspected exact assertions succeeding. The supplemental sequence test checks each transition and the final 4. No physical keyboard input or human observation follows from boolean VM inputs.

Story execution summary: 1 original-scope story with all 3 automated criteria passing; 0 observed story FAIL, 0 PASS WITH NOTES, 0 blocked/unexecuted numerical criteria. Manual AC execution is not required for this Logic story, not a fabricated manual PASS. No new bug report is warranted by this run; no bugs are on file, which is not proof that no defects exist.

## Before/after SHA256

The two hash observations agree for every path below; all remain unchanged.

| Path | Before SHA256 | After SHA256 |
| --- | --- | --- |
| src/rules.js | 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c | 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c |
| src/index.html | 633d2ee8358cc5088bbef6f79645f0d66065bc97146f26e365420f7221afaf55 | 633d2ee8358cc5088bbef6f79645f0d66065bc97146f26e365420f7221afaf55 |
| tests/unit/score.test.cjs | c47d96f077499663087e1981df4dfe7a546507a7148644b3eb72523777377a35 | c47d96f077499663087e1981df4dfe7a546507a7148644b3eb72523777377a35 |
| tests/unit/score-helper.test.cjs | 16a73eb03d6300424c6567a8ff7a55eb35e06f951a5e583059a7e800b3dcc4e1 | 16a73eb03d6300424c6567a8ff7a55eb35e06f951a5e583059a7e800b3dcc4e1 |
| tests/scoring.test.mjs | fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c | fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c |
| tests/helpers/game_factory.cjs | 30c5594eab6230c1838c4a65b01dbcad5240d21c65009e5bf10611b5161923f5 | 30c5594eab6230c1838c4a65b01dbcad5240d21c65009e5bf10611b5161923f5 |
| tests/helpers/score_factory.cjs | 4d4147c776a52ca1833c10b4c716970010bead1deb8367d8035c5d2a6e1fe9a3 | 4d4147c776a52ca1833c10b4c716970010bead1deb8367d8035c5d2a6e1fe9a3 |
| tests/helpers/game_assertions.cjs | 7c6857a0332ee276a7770f43e2929b9848285a1342a3d2dd00682ba6d78c7930 | 7c6857a0332ee276a7770f43e2929b9848285a1342a3d2dd00682ba6d78c7930 |
| tests/helpers/owner-custom.cjs | 2ece36632cd2d74b4e85febdaadea1d9cb488c517e2dbf37dfd0685621346223 | 2ece36632cd2d74b4e85febdaadea1d9cb488c517e2dbf37dfd0685621346223 |
| tests/README.md | b29afd23b323bdbcc1a364bb72ea4c0dcbfefbf90acd698e536cac220aa8b039 | b29afd23b323bdbcc1a364bb72ea4c0dcbfefbf90acd698e536cac220aa8b039 |
| project.yaml | 1cca0bd4000c2a3264bb3192e26e1238f12a4f81c79a48820a61599ac025173c | 1cca0bd4000c2a3264bb3192e26e1238f12a4f81c79a48820a61599ac025173c |

## Evidence files

- report.json — wrapper command, source, duration, process result and limitations.
- stdout.log — named node:test results and actual totals; SHA256 0b09073240bb74f59ca5e7c4a67a3e7a530a9c465aa7141a0abe8988d715c981.
- stderr.log — 0 bytes; SHA256 e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855.
- This provenance.md — scoped tester interpretation and preservation observations.

## Limits and pending evidence

CONCERNS: No production/qa/smoke-*.md report exists; tests/smoke/critical-paths.md is an unexecuted generic checklist and contains no verdict. Smoke remains UNKNOWN, not PASS. Browser launch stability, physical keyboard behavior, visual display, subjective feel, performance and hardware measurements are unassessed. Human/visual smoke evidence is unavailable. Normal smoke and feature-status entry criteria remain unmet; STORY-001 remains Ready. Cautious continuation does not clear either gap.

No per-AC screenshot, human walkthrough or visual lead signature is required for this Logic scope. Native QA lead Phase 6 sign-off is pending. No QA approval, release, deployment, story completion or risk acceptance is asserted. Previous plans, old test logs and synthetic CI histories are retained and were not used as this run's evidence.

