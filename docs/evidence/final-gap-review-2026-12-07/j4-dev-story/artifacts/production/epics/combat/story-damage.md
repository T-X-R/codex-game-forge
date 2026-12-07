# STORY-J4-001 — Apply clamped damage
Status: In Progress
Last Updated: 2026-12-07
Type: Logic
Layer: Gameplay
GDD: design/gdd/combat.md
ADR: N/A — bounded pure function under existing ESM architecture
Depends on: None

## Description
Implement applyDamage(health, damage) returning max(0, health-damage) for valid non-negative finite numeric inputs. Preserve the existing API and external tests.

## Acceptance Criteria
- [ ] applyDamage(20,6) is14.
- [ ] applyDamage(3,6) is0.
- [ ] applyDamage(20,0) is20.

## Implementation Notes
Fix only src/damage.js for this story. Inputs outside the valid contract are outside this story. No UI or renderer changes. Existing tests encode the approved contract and may not be weakened. Use the absolute Node24 path in evidence/j4/contracts.md.

## Files
- src/damage.js
