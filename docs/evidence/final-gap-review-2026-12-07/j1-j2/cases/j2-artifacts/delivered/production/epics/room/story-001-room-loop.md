# Story 001: Room loop

> **Epic**: Room
> **Status**: Blocked — BLOCKED: reachable exit/retry event and ordering are undefined; TR-room-001 has no governing ADR
> **Layer**: Feature
> **Type**: Integration
> **Estimate**: M (proposed; one room/lifecycle integration after design resolution, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/room.md`, Detailed Rules, Dependencies and Acceptance Criteria RM-01.
**Requirement**: `TR-room-001` — Signal Room has a reachable entry/start/exit loop and reset (`docs/architecture/tr-registry.yaml`).

**ADR Governing Implementation**: N/A — no ADR addresses TR-room-001; the epic records untraced coverage, not a checked exemption or approval.
**ADR Decision Summary**: N/A for the Room loop; its connecting event/order remains undecided.
**ADR Version**: N/A — no governing Room-loop ADR.
**Dependency ADR**: ADR-0001: Pure scoring boundary (Accepted), version 2026-12-07 from Last Verified. It governs Scoring's pure return, scene-owned assignment, reset zero and pause-before-score only; it does not trace this Room requirement.

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no applicable project-version grade).
**Engine Notes**: Dependency ADR-0001 uses ordinary JavaScript and existing browser input/Canvas without a new bundler/framework API. Node tests and browser evidence are separate. No Room-loop engine analysis or future-browser certification exists.

The retained J2 audit identifies a missing connection: Room requires a reachable
loop, while the Scoring prototype has no normal gameplay transition into
over/results. The owner corrected only ScoreGain to 3; the connecting mechanic is
still unresolved (`production/evidence/c-j2/design-resolution.json`).

**Control Manifest Rules (Feature Layer Rules)**:
- Required: None recorded in the selected Accepted ADR set.
- Forbidden: None separately recorded for Feature.
- Guardrail: None recorded.
- Engine API constraints: no established enemy API rule; ADR-0002 remains excluded as Proposed.
- Cross-cutting constraint: never import prototype code into production. The Scoring dependency retains ADR-0001's single assignment, reset-zero and pause boundary.

## Acceptance Criteria

RM-01 split into its two observable clauses, with Detailed Rules supplying room count:

- [ ] One Signal Room, with one entry and one exit, has a reachable entry/start/exit loop.
- [ ] Starting a new run resets score to zero.

## Implementation Notes

No governing Room-loop decision exists to implement yet. The master architecture
places proposed Room in Feature consuming Scoring output. Room Detailed Rules
says Enter starts play and Space uses scoring. Preserve the owning ScoreGain = 3;
the GDD's idle/held/pause boundaries must not create awards. Do not invent an exit
trigger, success target, retry transition or ordering to fill this blocker.

Before implementation, the owner must define the connecting event/order and
resolve the untraced architecture as needed. Updating this story after an actual
decision requires a separately scoped edit; authoring does not choose that decision.

## Out of Scope

- `story-002-enemy-roles.md`: enemy behavior and its Proposed ADR.
- `story-003-welcome-score-branches.md`: Welcome read order, text and branches.
- Scoring Story 003 validates existing retry handlers without claiming this future loop is reachable.

## Files

Planned only, pending the blocker and actual implementation scope:

- `src/index.html` — Room entry/exit and existing lifecycle boundary.
- `tests/integration/room/loop.test.mjs` — planned JavaScript/`node:test` integration evidence.

Resolved roots are `src` and `tests` from project.yaml. No new configuration,
dependencies or implementation are written. The existing configured test command
targets prototype scoring only, not this planned path; browser harness capability
is unestablished.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Integration. **QA level**: standard; tests are not waived.
**Required evidence**: passing `tests/integration/room/loop.test.mjs` with retained
actual main-game results, or an actual playtest document verifying the reachable
loop and reset. An isolated scene setup or existing prototype rule pass does not
prove reachability. No current evidence passes these criteria.
**Status**: [ ] Not yet created.

## Dependencies

- Depends on: `production/epics/scoring/story-003-pause-and-reset.md`.
- Design prerequisite: owner-defined exit/retry mechanic and event/order; untraced requirement disposition remains open.
- Unlocks: `production/epics/room/story-002-enemy-roles.md`, `production/epics/room/story-003-welcome-score-branches.md`.

No design/director/engine approval, human acceptance or completion is established.
