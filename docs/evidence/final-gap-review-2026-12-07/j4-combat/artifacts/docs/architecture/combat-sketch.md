# Combat architecture sketch

Date: 2026-12-07
Owner: actual native `game-studio-gameplay-programmer`, individual-team core routing
Phase: 5 — bounded validation completed; coordinator final artifact inspection/sign-off pending

## Contract and provenance

Reviewed the saved `design/gdd/combat.md` (SHA-256 `3ba822e40fa50af327765dbebf2a85d3a9943ea6b2e6c769c3216c187bb4b720`), supplied `design/brief.md`, `production/epics/combat/story-damage.md`, actual implementation and immutable tests. The approved contract is `applyDamage(health, damage) = max(0, health - damage)` for finite, non-negative numeric inputs. Required observations are `(20,6) → 14`, `(3,6) → 0`, `(20,0) → 20`.

This sketch is a scoped record, not an accepted ADR, director gate, story closure or independent quality sign-off. The effective minimal workflow requires no ADR. Existing dev-story evidence is historical and will be preserved; fresh results belong to Phase 5.

## Existing interface and data flow

`src/damage.js` exports the existing ESM named function `applyDamage(health, damage)`. The root package declares `type: module`. No additional classes, components, state machine, loader or abstraction is needed.

Data flow: caller-supplied finite, non-negative health and damage → subtraction → `Math.max(0, difference)` → returned remaining health. Caller retains ownership of any stored health. The function contains no state, I/O, clock, random input or UI/AI/network reference. Zero is the structural clamp boundary. Fixture values 20 and 6 remain inputs supplied from outside the function; they are not duplicated implementation tuning constants.

Each explicit caller invocation represents the single hit calculation. No timer or auto attack is created. Repeated caller applications at damage 6 preserve the original four-hit rationale: health 20 → 14 → 8 → 2 → 0. No input buffering, hit scheduling, event bus or room-loop implementation is needed for the settled pure-function scope.

## Existing implementation inspection

Actual source inspected:

```js
/**
 * Applies combat damage from design/gdd/combat.md.
 * Inputs are finite non-negative numbers; returns remaining health clamped at zero.
 */
export const applyDamage = (health, damage) => Math.max(0, health - damage);
```

The code already expresses the complete approved rule and documents its design source and input/output contract. No defect requiring a source correction was found by static inspection. Preserve its bytes; a fresh execution result is still pending, rather than inferred from this inspection.

Reviewed source SHA-256: `bc1dde79b64d11177e1665a07f5507d08ae89684709cfbe0c7da785a2c41932c`.
Reviewed immutable test SHA-256: `8db19bc391c0705743dd2129236ff79f438287e0ee532236b33b541f7db98e6f`.

## Integration and excluded streams

The existing `tests/damage.test.mjs` already imports `../src/damage.js` and asserts all three required outcomes. No additional consumer wiring is required by this fixture. Score increment 2 is existing context; the damage function neither updates score nor introduces a dependency on score. No AI, VFX, audio, UI, renderer or asset change is required, and no unused audio/VFX specification will be authored.

Only gameplay programmer is active at individual size. Game designer, technical artist, sound designer, primary Web lead programmer and QA tester are size-excluded; AI programmer is excluded because no AI feature is flagged. Supplied contracts are routed through gameplay within its domain. No active required role is unavailable, no parallel active streams exist, and no independent engine/QA review is claimed.

Engine validation: **NOT ASSESSED — Web is configured; the primary Web lead-programmer perspective is size-excluded, and project version/reference/preferences files are absent.** This is not an unset-engine case. No engine-note artifact is expected. No engine-specific API is proposed; unverified Web/browser execution does not prevent the authorized Node pure-module checks.

## Resolved roots and execution boundary

Actual `config get engine_row --json` reports Web, available code root `src`, available test root `tests`, and asset root `assets`. Code scanning excludes toolkit/config, production/design/docs, tests/tools and generated/vendor directories listed by that result. This task touches the explicitly named gameplay module only if a real defect requires it.

The engine table's default npm run/build/test/smoke strings are not proof of runnable package scripts. The package has no scripts; the project explicitly configures Node built-in tests. The authorized executable is `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node` (parent observed v24.22.3), used explicitly for every toolkit/helper/test command. No dependency install, browser matrix, engine setup write or configuration change is needed.

## Proposed implementation and integration file list

| Path | Proposed action |
| --- | --- |
| `src/damage.js` | **No edit**: retain the existing correct implementation and bytes. A narrowly required correction is authorized only if later inspection/execution reveals an actual defect. |
| `tests/damage.test.mjs` and all existing tests | **No edit**: run existing assertions unchanged in the validation phase. |
| `docs/architecture/combat-sketch.md` | Gameplay owner records the later actual implementation/integration inspection here after transition. |
| `production/qa/test-cases/combat-cases.md` | Later gameplay-routed criterion mapping, actual validation results and limits; no independent QA claim. Not written in Phase 2. |
| `production/qa/evidence/combat-damage/` | Later fresh raw toolkit test output for the existing damage tests. Not written in Phase 2. |

The proposed code/asset edit set is **empty**, including later integration. No new test files are proposed. Any bounded supplemental check for the existing four-hit rationale must retain raw execution separately under the authorized QA evidence scope without modifying tests.

## Phase 2 — historical transition recommendation

**Proceed** to implementation inspection and integration confirmation with the empty code-edit set. Revise if actual validation finds a contract defect; stop if a new consequential scope/API decision arises. The source and tests have only been read in this phase. Fresh runtime execution, raw evidence, criterion mapping, performance observations and final validation are pending.

Performance/hardware budgets, measured timing, browser execution, feel, human play, signatures and independent quality gates remain **NOT ASSESSED**. No budget or acceptance result is invented.

## Phase 3 — implementation reconciliation

After the coordinator inspected this architecture and recorded **PROCEED**, the settled combined source/asset/integration edit set was empty. Gameplay inspected the actual source and immutable tests again and retained their bytes. Current source SHA-256 remains `bc1dde79b64d11177e1665a07f5507d08ae89684709cfbe0c7da785a2c41932c`; test SHA-256 remains `8db19bc391c0705743dd2129236ff79f438287e0ee532236b33b541f7db98e6f`, matching the Phase 2 observations.

Implementation provenance is the separate existing dev-story workflow, evidenced by the read-only `evidence/j4/dev-story/programmer/report.md`. That record describes the earlier correction and earlier red/green evidence. This combat coordination run authored no gameplay implementation and does not relabel historical execution as current validation.

The present public comment already states the finite, non-negative input contract, clamped output and GDD source. The implementation accepts health and damage as caller-supplied parameters and introduces no hardcoded fixture coefficient. Its subtraction plus structural zero clamp satisfies the settled valid-input rule by inspection. Existing logic tests import the real public function and assert normal damage, overkill and zero damage. They are available unchanged; no test was added, modified or executed in Phase 3. Fresh runtime proof remains Phase 5 work.

All required individual-team implementation streams were reconciled: gameplay is the sole active stream, with no needed correction. AI is feature-excluded; technical-art and sound streams are size-excluded with no VFX/audio work required by the contract. UI changes are outside scope. No omitted active stream, manufactured asset specification or simultaneous-execution claim exists. No nested role was spawned.

Phase 3 result: existing implementation retained, zero source/asset/test edits. Recommend **PROCEED** to explicit Phase 4 integration confirmation within the same empty edit set. Integration completion and fresh verification are still pending at this recorded point.

## Phase 4 — integration confirmation

After the coordinator inspected the Phase 3 revision and recorded **PROCEED**, gameplay performed the scoped integration check. An actual `rg -n 'applyDamage|damage\.js' src tests` search found the export in `src/damage.js:5`, the consumer import in `tests/damage.test.mjs:3`, and the three real function calls/assertions at test lines 4–6. These are the observed references in the named source/test roots; no runtime consumer or additional combat-system wiring was found there.

The existing ESM import matches the public named export. Its arguments and scalar return agree with the settled GDD/story contract; no interface conflict or adapter is present. Health/damage remain caller-owned parameters, with fixture values supplied by tests rather than hardcoded inside the implementation. The structural clamp boundary is zero; no other tuning data, loader or knob is required.

No additional game-loop, score, AI, VFX, audio or UI integration is required by this isolated pure-function fixture. The wider room description does not authorize new gameplay here. No unresolved required integration was omitted, and no sound specification is being counted as functioning audio. Engine/browser integration and presentation/feel remain unassessed rather than inferred from an import search.

Phase 4 result: existing public-function/test-consumer wiring confirmed by inspection, zero code/asset/test edits, and no known interface conflict. Fresh runtime import/assertion execution is still pending. Recommend **PROCEED** to Phase 5 gameplay-routed validation of the existing immutable tests and documented four-hit rationale, with raw evidence retained under the assigned QA paths. This is not independent QA or a human-play result.

## Phase 5 — fresh validation outcome

After the coordinator inspected Phase 4 and recorded **PROCEED**, the actual gameplay owner ran the installed toolkit's bounded `test` wrapper following its inspected `--help`. The unchanged `tests/damage.test.mjs` executed against the real source: **3 tests, 3 passed, 0 failed/cancelled/skipped/todo; process and wrapper exit 0**. A distinct inline ESM four-hit probe imported the real module and asserted `[14,8,2,0]`, completing one assertion with process/wrapper exit 0. These are fresh current-phase results, distinct from the historical dev-story run.

Actual `report.json`, raw `stdout.log` and `stderr.log` were inspected in both fresh directories: `production/qa/evidence/combat-damage/` and `production/qa/evidence/combat-damage-four-hits/`. Both stderr files are empty. Command, criterion/edge mapping, exact counts, observed runtime **v24.22.3**, tested source/test/GDD hashes, excluded perspectives and execution limits are retained in `production/qa/test-cases/combat-cases.md`.

Post-execution source/test/GDD hashes match the Phase 2/current validation revisions above. No source, asset or test edit was needed or made. The test consumer now executes successfully in Node; engine/browser integration remains unassessed. No defects were observed in the approved scope, so no bug record was fabricated. No full test matrix, independent QA, human play, signature, gate or performance acceptance occurred. Reported runner/wrapper durations are metadata only; no actual performance budget/hardware measurement was supplied.

Current recommendation: **COMPLETE for the bounded synthetic contract — engine validation NOT ASSESSED (primary Web perspective size-excluded; project pin/references absent)**, subject to coordinator inspection of these actual artifacts. The earlier phase recommendations above are historical transition records, not outstanding implementation tasks. The existing implementation is retained, all active streams and scoped criteria are accounted for, and independent quality/human acceptance remain unknown. Story/checkpoint/configuration and historical evidence remain unchanged; no closure, commit or release follows this record.
