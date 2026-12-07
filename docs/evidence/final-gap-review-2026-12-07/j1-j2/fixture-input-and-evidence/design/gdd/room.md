# Signal Room — system design
> **Status**: Approved synthetic fixture design input; not player acceptance

## Summary
Layer: Feature. Priority: MVP. One room, two enemy types and one conversation are proposed; none is claimed implemented by this document.

## Overview
The planned room reuses scoring from design/gdd/scoring.md. Registered ScoreGain is 3 points per consumed press. This previously stale cross-system value was explicitly corrected by the synthetic fixture owner after the retained failed audit. The scoring GDD owns this constant.

## Player Fantasy
One understandable action produces visible progress. Avoid hidden multipliers and unexplained losses. No human enjoyment observation is supplied.

## Detailed Rules
The planned Signal Room has one entry and one exit. Enter starts play; Space uses scoring. Proposed content is exactly 2 enemy types: Patrol Drone and Gate Keeper. One dialogue scene, Welcome, branches on whether the player has scored. Enemy presentation, combat and narrative remain future work.
Patrol Drone patrols until it sees the player, pursues within the room and returns on lost sight. Gate Keeper stays at the exit; this is an optional second enemy for a later cut choice, not existing content.

## Formulas
Use ScoreGain = 3 points per eligible press, synchronized to the owning Scoring GDD after the retained failed audit. No enemy damage, health or reward numbers are approved here; do not invent them. Scoring output feeds the HUD and Welcome branch.

## Edge Cases
Idle, held input and pause must not create an award. A missing optional enemy must be reported as unimplemented content, not an empty count. A missing Welcome text may use an explicitly marked placeholder only after later implementation approval.

## Dependencies
Depends on scoring's consumed-input rule and reset lifecycle. The future HUD displays scoring output. Narrative owns Welcome text. Enemy behavior needs its proposed architecture decision, not a fabricated acceptance.

## Tuning Knobs
ScoreGain belongs to scoring. No room-owned numeric range is provided.

## Acceptance Criteria
- RM-01: One Signal Room entry/start/exit loop is reachable and resets score on a new run.
- RM-02: Both named enemy types are present with the distinct roles described above; this criterion is pending implementation and the Proposed enemy ADR.
- RM-03: Welcome has a no-score and a scored branch, using the existing score without awarding more points itself.

## Cross-References
- design/gdd/scoring.md
- design/registry/entities.yaml
