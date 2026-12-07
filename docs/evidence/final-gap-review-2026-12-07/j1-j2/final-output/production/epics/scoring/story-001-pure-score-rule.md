# Story 001: Pure score rule

> **Epic**: Scoring
> **Status**: Ready
> **Layer**: Core
> **Type**: Logic
> **Estimate**: S (proposed; three rule assertions and one production rule file, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/scoring.md`, Formulas and Acceptance Criteria SC-01–03.
**Requirement**: `TR-scoring-001` — owner-selected gain, idle preservation and separated-press accumulation, from `docs/architecture/tr-registry.yaml`.

**ADR Governing Implementation**: ADR-0001: Pure scoring boundary (Accepted).
**ADR Decision Summary**: Keep awardScore pure, returning the next number without global mutation; the play scene owns assignment. Test press, idle and separated presses.
**ADR Version**: 2026-12-07 (Last Verified).

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no project-version risk grade).
**Engine Notes**: ADR-0001 Engine Compatibility uses ordinary JavaScript and existing browser input/Canvas; no bundler or external framework API is required. Node tests and browser evidence are separate; source-only assessment cannot certify future browsers.

The GDD records the prototype. This story targets the separate main-game rule
under `src`, as assigned by the master architecture. Existing implementation and
prototype tests do not close this story or verify main-game acceptance.

**Control Manifest Rules (Core Layer Rules)**:
- Required: pure numeric return without global mutation; tests assert press, idle and separated presses.
- Forbidden: award-on-render and independently incrementing score from both rule and HUD.
- Guardrail: constant work per update; allocate no growing collection. No measured milliseconds or GPU budget is supplied.
- Cross-cutting: never import experimental prototype code into production.

## Acceptance Criteria

From GDD Acceptance Criteria and Formulas:

- [ ] SC-01: Calling `awardScore(7, true)` returns 10.
- [ ] SC-02: Calling `awardScore(7, false)` returns 7.
- [ ] SC-03: Starting at zero, `[false, true, false, false, true, false]` results in 6.

## Implementation Notes

ADR-0001 Decision mandates a pure rule and rule tests; Performance Implications
mandates constant work and no growing collection. ScoreGain = 3 is the owning
GDD's current value, not a number selected by the ADR. Preserve the existing
literal-storage exception. Test `src/rules.js` directly without importing prototype
code. Use the actual `node:test` JavaScript framework; template Vitest/TypeScript
paths are defaults and do not apply. No implementation or test runs occur here.

## Out of Scope

- Story 002 handles DOM input consumption; Story 003 pause/reset; Story 004 display.
- No cap, overflow, invalid-input, focus-loss or balance-intent policy is selected.

## Files

Planned paths, to be reconciled during separately authorized implementation:

- `src/rules.js` — preserve or change only if necessary for these criteria.
- `tests/unit/scoring/rule.test.mjs` — planned direct main-rule tests using `node:test`.

The configured command currently runs only `tests/scoring.test.mjs`, which loads
the prototype. It does not discover this planned file; retain an explicit scoped
run result later. No configuration/dependency change is authorized here.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Logic. **QA level**: standard; tests are not waived.
**Required evidence**: `tests/unit/scoring/rule.test.mjs` must exist and pass with
actual retained run evidence against `src/rules.js`. File presence or prototype
passes alone are insufficient.
**Status**: [ ] Not yet created for this story. No closure or human acceptance supplied.

## Dependencies

- Depends on: None.
- Unlocks: `production/epics/scoring/story-002-consumed-input.md`.

Ready is the authoring disposition; formal story-readiness and closure have not run.
