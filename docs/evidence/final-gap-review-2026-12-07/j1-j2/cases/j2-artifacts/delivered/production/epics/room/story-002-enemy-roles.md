# Story 002: Enemy roles

> **Epic**: Room
> **Status**: Blocked — BLOCKED: ADR-0002 is Proposed; perception/health and related encounter parameters remain unresolved
> **Layer**: Feature
> **Type**: Logic
> **Estimate**: L (proposed; two distinct behaviors and transitions after parameters are decided, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/room.md`, Detailed Rules, Formulas, Dependencies and Acceptance Criteria RM-02.
**Requirement**: `TR-room-002` — Patrol Drone and Gate Keeper implement their distinct roles (`docs/architecture/tr-registry.yaml`).

**ADR Governing Implementation**: ADR-0002: Room enemy state machines (**Proposed**, not governing Accepted coverage).
**ADR Decision Summary**: The proposal would let an enemy behavior module own transitions and consume player observations without directly awarding player score. Exact perception/health parameters remain unresolved; this is proposed guidance only.
**ADR Version**: 2026-12-07 (Date; Last Verified absent).

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no project-specific compatibility risk grade).
**Engine Notes**: ADR-0002 Engine Compatibility selects Web JavaScript; no new package or engine integration has been approved. No engine/API applicability or implementation approval is implied.

BLOCKED: ADR-0002 is Proposed — accept it with
`$game-studio-architecture-decision accept ADR-0002` once decided. This story
does not run that command or preselect acceptance. The owner must also resolve
actual parameters and the Room loop dependency; acceptance alone will not supply
missing design values. The epic's coverage remains `❌ No ADR (ADR-0002 Proposed)`.

**Control Manifest Rules (Feature Layer Rules)**:
- Required: None recorded in the selected Accepted ADR set.
- Forbidden: None separately recorded for Feature.
- Guardrail: None recorded; do not invent AI timing or health/damage budgets.
- Engine API constraints: none established for enemy APIs; ADR-0002 is explicitly excluded from active rules.
- Cross-cutting: never import experimental prototype code into production.

## Acceptance Criteria

RM-02 made observable using only Room Detailed Rules:

- [ ] Both named enemy types, Patrol Drone and Gate Keeper, are present; the current planned count remains two.
- [ ] Patrol Drone patrols until it sees the player, pursues within the room and returns on lost sight.
- [ ] Gate Keeper stays at the exit as the stationary exit guard.

## Implementation Notes

The only implementation direction is the explicitly Proposed ADR-0002 Decision,
summarized above. Do not treat it as an Accepted pattern or select health, damage,
speed, perception ranges, reward amounts or recovery rules. Room Formulas explicitly
approves none of the enemy numeric values. Gate Keeper is optional only for a
later cut choice; RM-02 currently still requires it. No cut is authorized here.
The registry's active entity status is planned content, not implemented presence.

## Out of Scope

- Room loop mechanics, Welcome/Narrative text, art/audio production and combat expansion.
- Accepting ADR-0002, picking parameters or cutting Gate Keeper.

## Files

Tentative planned paths within the actual roots; reconcile only after decisions:

- `src/enemies.js` — proposed new behavior module matching the ADR proposal; filename is a planning target, not an adopted architecture decision.
- `src/index.html` — proposed Room wiring after its loop contract is decided.
- `tests/unit/room/enemies.test.mjs` — planned JavaScript/`node:test` behavior evidence.

No game/test code, module file, dependency or configuration is created here. The
configured test command runs prototype scoring only and will not discover this
planned file; a future scoped run must retain actual results.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Logic. **QA level**: standard; tests are not waived.
**Required evidence**: `tests/unit/room/enemies.test.mjs` must exist and pass with
retained actual results for both decided roles and transitions. Content presence
must be observed in the actual Room integration; a file count alone is insufficient.
No current code or evidence implements either named enemy.
**Status**: [ ] Not yet created.

## Dependencies

- Depends on: `production/epics/room/story-001-room-loop.md`.
- Decision prerequisites: ADR-0002 decided/Accepted and actual enemy parameters resolved by their owners; no declared ADR-dependency metadata exists to substitute for these prerequisites.
- Unlocks: None specified by the sources.

Design approval, engine applicability, main-game acceptance and human play remain unassessed.
