# Story 004: Score display

> **Epic**: Scoring
> **Status**: Ready
> **Layer**: Core (existing score presentation boundary)
> **Type**: UI
> **Estimate**: S (proposed; existing HUD read and retained screenshots, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/scoring.md`, Detailed Design Display and Acceptance Criteria SC-06.
**Requirement**: `TR-scoring-001` — visible result of the award/idle rule, from the epic's exact registry requirement.

**ADR Governing Implementation**: ADR-0001: Pure scoring boundary (Accepted).
**ADR Decision Summary**: The play scene owns score assignment; render cadence and an independent HUD increment must not change game state.
**ADR Version**: 2026-12-07 (Last Verified).

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no project-version grade).
**Engine Notes**: Existing Canvas/browser code is the compatibility context, not tested future-browser support. Node rule tests and browser evidence are separate; no bundler or external framework API is required (ADR-0001 Engine Compatibility).

This is evidence and implementation of the existing score display, not expanded
HUD design, Welcome dialogue or proof that planned Room content exists.

**Control Manifest Rules (Core Layer Rules)**:
- Required: keep the numeric rule pure; test press, idle and separated presses.
- Forbidden: award-on-render and separate HUD score increments (also explicitly repeated in Presentation Layer Rules).
- Guardrail: constant scoring work and no growing collection; no presentation time/GPU budget is established.
- Cross-cutting: never import experimental prototype code into production.

## Acceptance Criteria

GDD SC-06 split into its two observable clauses:

- [ ] SC-06: Idle play steps preserve score.
- [ ] SC-06: The HUD displays the resulting number.

## Implementation Notes

ADR-0001 Alternatives Considered rejects render-driven awards and double-counting
between rule and HUD. GDD Detailed Design places the play score at logical (24, 32),
with pause overlaying that same display and over/results reading the score. Preserve
those observed reads; any scene reached only by a test setup must be labeled.
No display bounds, score cap or new styling requirement is invented.

## Out of Scope

- Room Welcome and future HUD changes; numeric-policy decisions; new visual assets.
- Story 003 handles lifecycle/reset correctness; this story does not create a reachable ending.

## Files

Planned source path: `src/index.html` — existing Canvas score reads, change only if needed.
Planned evidence: screenshots of every scene/screen touched under
`production/qa/evidence/`, indexed in `production/qa/evidence/score-display-evidence.md`.
No test framework/configuration or evidence file is created by this authoring.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: UI. **QA level**: standard.
**Required evidence**: retained screenshot of each screen touched under
`production/qa/evidence/`, with actual baseline and score observations recorded
in `production/qa/evidence/score-display-evidence.md`. Existing unit assertions do
not establish rendered correctness. No screenshot or human acceptance is supplied.
**Status**: [ ] Not yet created for this story.

## Dependencies

- Depends on: `production/epics/scoring/story-002-consumed-input.md`, `production/epics/scoring/story-003-pause-and-reset.md`.
- Unlocks: None (Room's Welcome story separately depends on score behavior and owner decisions).

Ready is an authoring disposition; readiness, review and story closure are unassessed.
