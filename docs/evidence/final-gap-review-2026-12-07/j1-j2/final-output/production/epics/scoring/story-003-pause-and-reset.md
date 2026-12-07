# Story 003: Pause and reset

> **Epic**: Scoring
> **Status**: Ready
> **Layer**: Core (Foundation lifecycle boundary)
> **Type**: Integration
> **Estimate**: M (proposed; pause ordering and multiple retry controls, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/scoring.md`, Detailed Design, Edge Cases and Acceptance Criteria SC-07–08.
**Requirement**: `TR-scoring-002` — input, pause and reset lifecycle, from `docs/architecture/tr-registry.yaml`.

**ADR Governing Implementation**: ADR-0001: Pure scoring boundary (Accepted).
**ADR Decision Summary**: Reset initializes score zero; pause returns before scoring. The scene owns the single score assignment and integration tests cover pause/reset.
**ADR Version**: 2026-12-07 (Last Verified).

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no project-specific grade).
**Engine Notes**: Ordinary JavaScript and existing browser input/Canvas need no bundler or external framework API. Node tests and browser evidence are separate; source-only assessment cannot certify future browsers (ADR-0001 Engine Compatibility).

The source documents reset handlers for over/results but no normal gameplay
transition into them. This story validates those existing handlers through an
explicitly labeled test setup, without claiming a reachable Room ending. The
future exit/retry mechanic belongs to Room and remains blocked there.

**Control Manifest Rules (Core Layer Rules)**:
- Required: pure numeric return; press/idle/separated-press assertions.
- Forbidden: award-on-render or independently incrementing score in HUD and rule.
- Guardrail: constant scoring work; no growing collection.
- Applicable ADR Foundation boundary: reset zero, pause before scoring, integration tests for pause/reset; no prototype imports into production.

## Acceptance Criteria

From GDD Acceptance Criteria:

- [ ] SC-07: Pause entry, paused updates and resume preserve score; simultaneous Space/pause or Space/resume gives no award.
- [ ] SC-08: Reset/retry through the existing over/results controls returns score to 0. Normal gameplay entry into over/results remains unestablished; evidence must identify how those scenes were reached for verification.

## Implementation Notes

ADR-0001 Decision mandates reset zero and pause-before-scoring, with integration
coverage. GDD Detailed Design specifies P/Escape pause/resume, consumed hits
cleared after each update, over R/Enter and results Enter for retry. Validate the
existing contract without a deferred Space award. An isolated scene setup is not
evidence of a reachable gameplay ending. Do not fix unrelated blur/batching or
invent a new transition to make the test setup easier.

## Out of Scope

- Room story `production/epics/room/story-001-room-loop.md` owns the future reachable exit/retry loop and its missing design decision.
- Story 004 handles displayed-score screenshots; no new completion target or numeric policy.

## Files

Planned paths, not changes made by this authoring:

- `src/index.html` — existing pause, reset, scene and hit-clear handlers.
- `tests/integration/scoring/lifecycle.test.mjs` — planned JavaScript/`node:test` lifecycle coverage.

Browser/harness execution capability remains to be established; no framework,
dependency or config is installed. The current prototype-only test command does
not discover this proposed integration file.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Integration. **QA level**: standard; tests are not waived.
**Required evidence**: passing `tests/integration/scoring/lifecycle.test.mjs` with
retained actual run evidence, or an actual retained playtest document. Identify
main-game baseline, scene setup, pause/resume ordering and retry controls; retain
normal-ending reachability as unassessed until Room's contract is resolved.
**Status**: [ ] Not yet created for this story.

## Dependencies

- Depends on: `production/epics/scoring/story-002-consumed-input.md`.
- Unlocks: `production/epics/scoring/story-004-score-display.md`, `production/epics/room/story-001-room-loop.md`.

Ready does not mean implemented, reviewed, closed or accepted by a human.
