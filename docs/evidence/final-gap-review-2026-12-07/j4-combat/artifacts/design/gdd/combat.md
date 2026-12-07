# Combat
Status: Approved fixture input
Health20, damage6, clamp at0. Fixed score increment2. One hit is an explicit command; no time-based auto attack. Balance: four hits defeat health20 (6+6+6+2); no monetization. UI/feel/human judgment unknown. No extra armor, critical hits or effects.

> **Author**: coordinator from native gameplay-programmer core routing
> **Last Updated**: 2026-12-07
> **Last Verified**: 2026-12-07 — settled design comparison; execution recorded separately
> **Implements Pillar**: no project pillar supplied; isolated synthetic fixture

## Summary

An explicit hit subtracts the supplied damage from health and clamps the result at zero. This optional minimal-workflow GDD records the existing synthetic contract; the supplied `design/brief.md` remains authoritative.

> **Quick reference** — Layer: `Gameplay` (existing story) · Priority: bounded fixture task, no milestone priority assigned · Key deps: none

## Overview

The fixture describes enter, act, resolve, retry, with one hit issued explicitly. This bounded feature covers clamped damage; the wider room loop requires no implementation here.

## Detailed Design

`applyDamage(health, damage)` returns `max(0, health - damage)`. Both inputs are finite, non-negative numbers supplied by the caller. The result is remaining health, between zero and the supplied health. Zero is the structural lower bound; fixture values remain caller inputs rather than implementation tuning constants.

Health 20 and damage 6 produce 14. Overkill `3 - 6` produces 0; zero damage `20 - 0` produces 20. Four explicit hits of damage 6 yield remaining health 14, 8, 2, 0, preserving the existing balance rationale of effective damage 6+6+6+2.

There is no time-based auto attack or additional state machine. Fixed score increment 2 remains contextual behavior from the brief; this function neither updates score nor requires cross-system wiring. No armor, critical hits, effects, monetization, tuning loader or new safe ranges are introduced.

## Edge Cases

| Scenario | Expected result |
| --- | --- |
| Health 20, damage 6 | 14 |
| Health 3, damage 6 | 0; remaining health cannot be negative |
| Health 20, damage 0 | 20 |

Inputs outside finite, non-negative numbers are outside the approved contract. No validation, coercion or invalid-input behavior is specified.

## Dependencies

No gameplay-system dependency is required for the pure damage rule. The caller supplies health and damage and receives remaining health. Design sources are `design/brief.md` and the original combat text retained above. `production/epics/combat/story-damage.md` already references this GDD and fixes the public API. Existing score source/tests and historical evidence must remain unchanged. No ADR is required at the configured minimal workflow.

## Visual/Audio Requirements

No visual, VFX or audio change is required. No event/asset specification or presentation stream is needed for this feature.

## Game Feel

One hit remains an explicit command. UI, feel and human judgment remain unknown. No timing, animation, input-latency or human-play acceptance is required by the synthetic contract.

## UI Requirements

Remaining health is the function result. Display/update behavior is outside this task; no UI or renderer change is required.

## Acceptance Criteria

- `applyDamage(20, 6)` returns 14.
- `applyDamage(3, 6)` returns 0.
- `applyDamage(20, 0)` returns 20.

These are settled synthetic test inputs, not human play acceptance. Existing `tests/damage.test.mjs` remains immutable. Execution evidence is separate from design approval; this document does not close the story or supply independent QA sign-off.

## Open Questions

No unsettled rule or API choice exists in the approved valid-input scope. Web version/reference validation, performance measurements, human play, signatures and independent quality gates remain unassessed.

## Cross-References

The supplied brief and existing combat story define this scope. The native gameplay programmer's routed draft is `production/combat/combat-gdd-draft.md`; architecture and validation evidence follow in their assigned workflow artifacts. No other system GDD dependency is introduced.
