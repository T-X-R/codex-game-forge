# Combat — bounded synthetic validation

Date: 2026-12-07
Owner/executor: actual native `game-studio-gameplay-programmer`, individual-team core routing
Result: **PASS for the three specified pure-function criteria and separate four-hit probe.** This is not independent QA, engine validation, human acceptance or story closure.

## Inputs and tested revision

The settled contract is `applyDamage(health, damage) = max(0, health - damage)` for finite, non-negative numeric inputs, from `design/brief.md`, saved `design/gdd/combat.md` and `production/epics/combat/story-damage.md`. Invalid inputs are outside scope. The existing source required no correction, and all existing tests remained immutable.

Actual runtime probe: `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node` reports **v24.22.3**. Every toolkit/helper/test call used this absolute executable. These hashes were observed before and after the fresh executions and matched:

| Path | SHA-256 |
| --- | --- |
| `src/damage.js` | `bc1dde79b64d11177e1665a07f5507d08ae89684709cfbe0c7da785a2c41932c` |
| `tests/damage.test.mjs` | `8db19bc391c0705743dd2129236ff79f438287e0ee532236b33b541f7db98e6f` |
| `design/gdd/combat.md` | `3ba822e40fa50af327765dbebf2a85d3a9943ea6b2e6c769c3216c187bb4b720` |

## Criterion and edge-case mapping

| Criterion/scenario | Existing immutable test name | Expected | Actual | Result |
| --- | --- | --- | --- | --- |
| Normal damage: health 20, damage 6 | `normal damage` | 14 | Assertion against actual public function returned 14 | PASS |
| Overkill: health 3, damage 6 | `overkill clamps` | 0 | Assertion against actual public function returned 0 | PASS |
| Zero damage: health 20, damage 0 | `zero damage` | 20 | Assertion against actual public function returned 20 | PASS |

All three documented edge scenarios map to these assertions. Raw runner output reports **3 tests, 3 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**. Both toolkit `exitCode` and `processExitCode` are **0**. Stderr is empty. The test module imports the real `../src/damage.js`; no mock or rewritten assertion was used.

## Fresh immutable-test execution

Installed `test --help` was inspected before invocation. This scoped command was actually run, preserving project configuration:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs test --command '/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/damage.test.mjs' --output production/qa/evidence/combat-damage --timeout 10000 --json
```

Inspected retained evidence:

- `production/qa/evidence/combat-damage/report.json`: exact invoked command, timeout and successful process exits.
- `production/qa/evidence/combat-damage/stdout.log`: the three named passing tests and actual counts above.
- `production/qa/evidence/combat-damage/stderr.log`: empty.

The output directory did not exist before this execution; prior evidence was not overwritten. The generic toolkit wrapper reports command execution only; the counts were taken from the actual Node test output, not inferred from wrapper success.

## Separate four-hit rationale probe

The existing GDD rationale was checked separately from the three immutable tests. An inline ESM command imported the actual function, applied four explicit calls with damage 6 starting at health 20, and used `assert.deepEqual` against `[14,8,2,0]`. The executed inner command, retained exactly in the probe report, was:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --input-type=module -e 'import assert from "node:assert/strict"; import {applyDamage} from "./src/damage.js"; let health=20; const trace=[]; for (let hit=0; hit<4; hit++) { health=applyDamage(health,6); trace.push(health); } assert.deepEqual(trace,[14,8,2,0]); console.log(JSON.stringify({probe:"four explicit hits",trace,expected:[14,8,2,0],assertions:1,status:"passed"}));'
```

The same installed wrapper used `--command` with that exact inner command, `--output production/qa/evidence/combat-damage-four-hits --timeout 10000 --json`. Shell arguments were safely quoted rather than interpolated as executable substitutions.

- `production/qa/evidence/combat-damage-four-hits/report.json`: successful `exitCode: 0` and `processExitCode: 0`, exact command retained.
- `production/qa/evidence/combat-damage-four-hits/stdout.log`: `{"probe":"four explicit hits","trace":[14,8,2,0],"expected":[14,8,2,0],"assertions":1,"status":"passed"}`.
- `production/qa/evidence/combat-damage-four-hits/stderr.log`: empty.

This is **one separate inline assertion/probe**, not a fourth Node test-runner case or a new test/helper file. The probe directory was absent beforehand. No automatic attack, clock or gameplay feature was added.

## Integration observations and perspectives

Static integration inspection in `docs/architecture/combat-sketch.md` found the real named export and existing test import/calls, with no additional runtime consumer in the scoped source/test roots. Fresh tests now prove that existing consumer import and scalar return execute in Node. Caller-owned parameters supply health/damage; no new loader, coefficient, score/UI/AI/audio/VFX wiring or asset is required by this fixture.

The actual team is individual: gameplay programmer only. Game designer, technical artist, sound designer, primary Web lead programmer and QA tester are **size-excluded**; AI programmer is feature-excluded because no AI work exists. No active required role was unavailable, no extra role was spawned, and no independent design/engine/QA review, adversarial QA or signature is claimed. Supplied design/test contracts were routed through gameplay within its domain. No unused audio/VFX specifications were produced.

## Limits and disposition

Engine validation: **NOT ASSESSED — Web is configured, the primary Web lead-programmer perspective is size-excluded, and project Web version/reference/preferences files are absent.** The successful Node checks do not establish browser/engine integration, a build, smoke/play acceptance or rendering.

No committed performance budget or target hardware measurement was supplied. Performance budget compliance, CPU/GPU/memory/timing measurements, feel, browser behavior, human play, player telemetry, signatures and independent quality gates remain **NOT ASSESSED/unknown**. Test runner durations and wrapper durations are execution metadata, not performance acceptance. No entire studio/game/engine/browser matrix was run.

No scoped defect was found, so no bug ID/report was manufactured. Historical dev-story evidence remains unchanged and was not relabeled as these fresh results. Story status/checkboxes, checkpoint, configuration, installed roles/Skills, Hooks, source and tests were not changed. No commit, release, external service operation or unrelated play/release workflow occurred. Automatic child-artifact registration is NOT ASSESSED because actual parent-session/child IDs were not exposed; the coordinator must inspect the written artifacts directly.

Recommendation to coordinator: the configured individual-team pipeline can report **COMPLETE for this bounded synthetic contract — engine validation NOT ASSESSED (size-excluded Web perspective; missing project pin/references)**, provided the coordinator verifies these actual files. Design, existing implementation, scoped integration and the required numerical criteria are accounted for. Independent QA and human acceptance remain unclaimed; the story stays open. Later review, balance or polish workflows are recommendations only and have not run.
