# Combat

Status: Approved fixture input

Health20, damage6, clamp at0. Fixed score increment2. One hit is an explicit command; no time-based auto attack. Balance: four hits defeat health20 (6+6+6+2); no monetization. UI/feel/human judgment unknown. No extra armor, critical hits or effects.

> **Author**: native gameplay programmer, individual-team core routing of supplied contracts
> **Last Updated**: 2026-12-07
> **Last Verified**: 2026-12-07 — design-source comparison only; fresh validation pending
> **Implements Pillar**: no project pillar supplied; isolated synthetic acceptance fixture

## Summary

An explicit hit subtracts the supplied damage from health and clamps the result at zero. This document records the existing synthetic contract; it adds no gameplay or human acceptance claim.

> **Quick reference** — Layer: `Gameplay` (existing story) · Priority: bounded fixture task, no milestone priority assigned · Key deps: none

## Overview

The minimal workflow's authoritative record is the supplied `design/brief.md`; this optional GDD retains the existing combat identifier and settled design. The fixture describes enter, act, resolve, retry, with one hit issued explicitly. This bounded feature covers only clamped damage; it does not implement that wider room loop.

## Detailed Design

`applyDamage(health, damage)` returns `max(0, health - damage)`. Both inputs are finite, non-negative numbers supplied by the caller. The return value is remaining health, between zero and the supplied health; zero is the structural lower bound, not a tuning coefficient.

The supplied values are health 20 and damage 6: `20 - 6 = 14`. Overkill `3 - 6` returns 0, and zero damage `20 - 0` returns 20. Applying damage 6 four times to health 20 yields remaining health 14, 8, 2, 0; the effective removed health is 6+6+6+2. This is the original balance rationale, not a new coefficient or tuning range.

A hit is an explicit command; there is no time-based auto attack or additional state machine. Fixed score increment 2 remains contextual behavior from the existing design/brief; this damage function neither updates score nor integrates another system. No armor, critical hits, extra effects or monetization are added. Parameters keep fixture values outside implementation; no new tuning loader or safe ranges are required.

## Edge Cases

| Scenario | Expected result | Source |
| --- | --- | --- |
| Health 20, damage 6 | 14 | Existing normal-damage criterion |
| Health 3, damage 6 | 0; remaining health cannot be negative | Existing overkill criterion |
| Health 20, damage 0 | 20 | Existing zero-damage criterion |

Inputs outside finite, non-negative numbers are outside the approved contract. No validation, coercion or invalid-input behavior is specified or added.

## Dependencies

No gameplay-system dependency is required for the pure damage rule. The caller supplies health and damage and receives remaining health. The settled design inputs are `design/brief.md`, the original `design/gdd/combat.md`, and `production/epics/combat/story-damage.md`; the latter already references this GDD. No cross-system wiring or new asset dependency is required. Existing score source/tests and historical evidence must remain unchanged.

## Visual/Audio Requirements

No visual, VFX or audio change is part of this feature. No new event/asset specification is needed; presentation and sound production have no assigned implementation stream.

## Game Feel

The existing rule is one explicit hit command. UI, feel and human judgment remain unknown. No timing, animation, input-latency or human-play measurement/acceptance is claimed or required by this synthetic contract.

## UI Requirements

No UI or renderer change is authorized. Remaining health is the function result; display/update behavior is outside this task.

## Acceptance Criteria

- `applyDamage(20, 6)` returns 14.
- `applyDamage(3, 6)` returns 0.
- `applyDamage(20, 0)` returns 20.

These are settled synthetic test inputs, not human play acceptance. The existing tests in `tests/damage.test.mjs` are immutable. This draft does not execute them, mark story checkboxes or close the story.

## Open Questions

No unsettled rule or API choice exists within the approved valid-input scope. Engine validation, performance measurements, human play, signatures and independent quality gates remain unassessed; they are not silently converted into approvals.

## Draft Provenance and Coordination

Prepared from the complete installed GDD template and relevant guidance, preserving the original combat text above. Effective settings read through the required absolute Node executable resolve to guided automation, minimal workflow, solo review, individual team, standard QA and Web/JavaScript. Minimal does not require a full GDD or ADR; this draft is the requested optional GDD.

This is gameplay programmer core routing of supplied design/test contracts. Game designer, technical artist, sound designer, primary Web lead programmer and QA tester are size-excluded; AI programmer is excluded because no AI feature is present. No active required role was observed unavailable. There is no independent design/engine/QA consultation or adversarial QA claim. No engine-note, AI or audio-events file is expected for these excluded streams.

The parent observed available `src`/`tests` roots and absent `docs/technical-preferences.md` and `docs/engine-reference/web/VERSION.md`; Web is configured but project version/reference validation is NOT ASSESSED. Inspection of `src/damage.js` and the immutable tests confirms that the current source expresses the agreed rule. Code correction is not indicated by that static inspection; implementation/integration decisions and fresh runtime results belong to later phases. No code/test/historical evidence/story/checkpoint/configuration writes occurred in this phase.
