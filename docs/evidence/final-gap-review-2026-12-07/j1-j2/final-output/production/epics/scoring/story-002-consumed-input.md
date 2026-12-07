# Story 002: Consumed input

> **Epic**: Scoring
> **Status**: Ready
> **Layer**: Core (Foundation input boundary)
> **Type**: Integration
> **Estimate**: M (proposed; browser input and fixed-step integration evidence, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/scoring.md`, Detailed Design, Edge Cases and Acceptance Criteria SC-04–05.
**Requirement**: `TR-scoring-001`, `TR-scoring-002` — awards/accumulation and input lifecycle, from `docs/architecture/tr-registry.yaml`.

**ADR Governing Implementation**: ADR-0001: Pure scoring boundary (Accepted).
**ADR Decision Summary**: A pure score rule returns a number; the play scene assigns it exactly once per consumed Space hit. Input belongs to the fixed-step caller, not rendering or HUD.
**ADR Version**: 2026-12-07 (Last Verified).

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no project-version grade).
**Engine Notes**: Ordinary JavaScript and existing browser input/Canvas code; no bundler or external framework API required. Node fixture tests do not certify browser input; source-only assessment cannot certify future browsers (ADR-0001 Engine Compatibility).

This story establishes the GDD's observed prototype behavior in the separate
main-game baseline. Physical input, held-key and fixed-step integration have no
story-specific passing evidence yet. No new input policy is inferred.

**Control Manifest Rules (Core Layer Rules)**:
- Required: pure numeric rule; press, idle and separated-press tests.
- Forbidden: score changes on render or independent HUD increments.
- Guardrail: scoring does constant work and allocates no growing collection.
- Applicable ADR Foundation boundary: scene assigns exactly once per consumed hit; never import prototype code into production.

## Acceptance Criteria

From GDD SC-04 and SC-05, split into their observable clauses:

- [ ] SC-04: Start via Enter or Space gives play with score 0.
- [ ] SC-04: The next new Space in play gives 3.
- [ ] SC-05: Held Space and repeat keydowns cause no additional award.
- [ ] SC-05: Two hits in separate play steps yield 6 from zero.

## Implementation Notes

ADR-0001 Decision keeps state assignment in the scene. The GDD's Detailed Design
specifies non-repeat keydown → hit Set → one scene update → hit clear, and a
1/60-second fixed step. Preserve this source contract: multiple hits before a
step collapse; later steps do not reuse a consumed hit. Preserve title/reset
ordering so the start hit does not also award. Numeric unit flags alone cannot
verify DOM event behavior. No new batching or blur behavior is selected.

## Out of Scope

- Story 001 handles pure arithmetic; Story 003 pause/reset; Story 004 screenshots.
- No new ending mechanics, focus-loss fix, input platform or dependency install.

## Files

Planned, subject to implementation readback:

- `src/index.html` — existing input, update and scene boundaries.
- `src/rules.js` — integration contract; change only if necessary.
- `tests/integration/scoring/input.test.mjs` — planned JavaScript/`node:test` integration checks.

No browser automation framework or harness is established by this plan. A later
implementation must use an available harness or retain an actual playtest record;
do not call supplied input flags physical-key evidence. The current configured
test command targets prototype tests only and will not discover this planned file.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Integration. **QA level**: standard; tests are not waived.
**Required evidence**: passing `tests/integration/scoring/input.test.mjs` with
retained actual results under the main-game baseline, or retained actual playtest
documentation of these criteria. Distinguish synthetic flags, actual DOM input
and physical-key verification; record unexercised criteria as unassessed.
**Status**: [ ] Not yet created for this story.

## Dependencies

- Depends on: `production/epics/scoring/story-001-pure-score-rule.md`.
- Unlocks: `production/epics/scoring/story-003-pause-and-reset.md`, `production/epics/scoring/story-004-score-display.md`.

Ready is the authoring disposition, not proof that dependencies are Done or that
formal readiness, browser verification or human acceptance has passed.
