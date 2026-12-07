# Signal Room

## Goal
A tiny replayable Web scoring room for a clearly labeled synthetic migration fixture. Existing source is playable; no human acceptance is supplied.

## Core Loop
Enter starts play. A new Space press adds score. Idle frames preserve score. Pause and retry remain the starter behavior.

## Current Implementation
prototypes/imported/index.html loads config.js and rules.js. awardScore now adds 3 for a new press, unchanged on idle; tests/scoring.test.mjs verifies the approved numeric contract. Actual red/green evidence is in production/evidence/c-j1/score-gain-implementation/. Browser replay was attempted but did not complete; browser behavior and human acceptance remain NOT ASSESSED.

## Proposed Change
Owner fixture decision: change the existing gain from 2 to 3 per new Space press; no new mechanics/states, no change to idle/reset/pause. Classification approved: Tuning. Existing storage is the literal in prototypes/imported/rules.js; no new settings/data file required for this bounded change. Any range not evidenced is undocumented.

## Build Order
1. Document existing scoring before tuning.
2. Specify and implement +3 scoring with meaningful tests.
3. Later add one room, a basic attack/health loop, one patrol enemy, one branch dialogue, HUD and two languages; these are future approved test-design inputs, not implemented facts.

## Must-Haves
- [x] Existing score input loop (observed in prior B fixture; current checks still need actual evidence).
- [x] +3 scoring change and updated relevant numeric test expectations (synthetic fixture implementation; no player signoff).
- [ ] Current planning/GDD/ADR/story/QA documents.

## Scope and Unknowns
No actual user playtest, external service, publishing or production release. Product configured stage Production is intentionally ahead of documentation; report the mismatch without changing stage. No external task tracker or deferred required-document exemption applies.

## Features
These are synthetic owner planning choices added after real J1 execution; unchecked items are not implemented or accepted.
- [x] Existing +3 scoring and idle arithmetic, with retained J1 rule/replay evidence.
- [ ] Pause/reset integration evidence for the existing controls.
- [ ] Patrol Drone behavior.
- [ ] Welcome dialogue branching.

## Keep
- Preserve the approved +3 arithmetic and idle behavior; synthetic fixture constraint, not a claimed human feeling.

## Avoid
- Do not remove implemented game behavior to simulate a scope cut.

## Out of scope
- External publication, network services and human acceptance claims.
- [-] Gate Keeper optional exit guard. · cut: one Patrol Drone is enough for this fixture scope (2026-12-07)
