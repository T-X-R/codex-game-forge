# Score
## Overview
The score rule is an approved synthetic fixture requirement.
## Player Experience
A distinct press has a predictable reward; no idle score drift.
## Detailed Rules
A new press adds exactly2; no press leaves the supplied score unchanged. Nonnegative integer inputs supplied by the game; input validation outside this story.
## Formulas
score_next = pressed ? score + 2 : score. No cap was approved.
## Edge Cases
Zero starting score; idle frame; two nonconsecutive presses. No elapsed-time multiplier.
## Acceptance Criteria
AC1: starting7, pressedtrue yields9. AC2: starting7, pressedfalse yields7. AC3: six frames false/true/false/false/true/false from0 yield4.
## Dependencies
src/rules.js is consumed by src/index.html; tests can load that exact function with node:vm. No engine/runtime dependency.
## Open Questions
Human feel, visual display and physical keyboard behavior on the new candidate have not been assessed.
