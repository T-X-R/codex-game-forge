# Signal Room

## Goal
A tiny replayable Web scoring room for a clearly labeled synthetic migration fixture. Existing source is playable; no human acceptance is supplied.

## Core Loop
Enter starts play. A new Space press adds score. Idle frames preserve score. Pause and retry remain the starter behavior.

## Current Implementation
prototypes/imported/index.html loads config.js and rules.js. awardScore currently adds 2 for a new press, unchanged on idle; tests/scoring.test.mjs checks this existing rule.

## Proposed Change
Owner fixture decision: change the existing gain from 2 to 3 per new Space press; no new mechanics/states, no change to idle/reset/pause. Classification approved: Tuning. Existing storage is the literal in prototypes/imported/rules.js; no new settings/data file required for this bounded change. Any range not evidenced is undocumented.

## Build Order
1. Document existing scoring before tuning.
2. Specify and implement +3 scoring with meaningful tests.
3. Later add one room, a basic attack/health loop, one patrol enemy, one branch dialogue, HUD and two languages; these are future approved test-design inputs, not implemented facts.

## Must-Haves
- [x] Existing score input loop (observed in prior B fixture; current checks still need actual evidence).
- [ ] +3 scoring change and updated relevant tests.
- [ ] Current planning/GDD/ADR/story/QA documents.

## Scope and Unknowns
No actual user playtest, external service, publishing or production release. Product configured stage Production is intentionally ahead of documentation; report the mismatch without changing stage. No external task tracker or deferred required-document exemption applies.
