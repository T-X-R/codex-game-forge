# ADR-0001: Pure scoring boundary

## Status
Accepted

## Date
2026-12-07

## Last Verified
2026-12-07

## Layer
Foundation

## Summary
Synthetic fixture owner architecture decision: keep the score rule pure and the fixed-step scene as the state owner. This is a supplied test decision, not a prior reviewer result.

## Context
The baseline reverse-design record has +2 awards, idle preservation and reset/pause integration. The numeric award is an owner tuning choice and may be changed independently of this ownership decision.

## Decision
Keep awardScore(score, pressed) pure; return the next numeric score without mutating global state. The play scene assigns the result exactly once per consumed Space hit. Reset initializes score to zero. Pause must return before scoring. Tests must assert press, idle and separated-press behavior; integration tests cover pause and reset. Never import experimental prototype code into production.

## Alternatives Considered
Reject award-on-render because rendering cadence must not change game state. Reject both rule and HUD independently incrementing score because it double-counts the same input.

## Performance Implications
The rule must do constant work per update and allocate no growing collection. No measured milliseconds or GPU claim is supplied.

## Engine Compatibility

| Field | Value |
|---|---|
| **Layer** | Foundation |
Ordinary JavaScript and existing browser input/Canvas code; actual Node 24.22.3 fixture tests and retained browser evidence are separate. No bundler or external framework API is required. Source-only assessment cannot certify future browsers.

## GDD Requirements Addressed
| TR-ID | GDD | Requirement | Coverage |
|---|---|---|---|
| TR-scoring-001 | design/gdd/scoring.md | One press awards the selected gain; idle preserves score and separated presses accumulate | Full |
| TR-scoring-002 | design/gdd/scoring.md | Input consumption, pause and reset preserve the documented lifecycle | Full |

## Consequences
Numeric tuning keeps this decision while its exact tests and observed GDD must stay synchronized. Enemy logic is outside this ADR.

## Migration Plan
Existing rules.js already has this boundary; missing integration checks remain real work.

## Validation Criteria
Run actual rule assertions and applicable browser integration; do not infer human play acceptance.
