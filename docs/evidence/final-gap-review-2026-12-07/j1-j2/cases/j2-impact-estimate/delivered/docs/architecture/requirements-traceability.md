# Requirements traceability
Synthetic fixture baseline mapping, not a coverage approval.

| Requirement | GDD | ADR | Existing evidence |
|---|---|---|---|
| TR-scoring-001 | design/gdd/scoring.md | ADR-0001 | tests/scoring.test.mjs; C-J1 red/green |
| TR-scoring-002 | design/gdd/scoring.md | ADR-0001 | source observation; integration evidence only as actually retained |
| TR-room-002 | design/gdd/room.md | ADR-0002 Proposed | no implemented enemy evidence |

## Superseded Requirements
| Date | GDD | Requirement | Changed To | ADRs Affected | Resolution |
|---|---|---|---|---|---|
| 2026-12-07 | design/gdd/scoring.md | TR-scoring-001 tuning: gain G = 2 points per consumed Space hit; S_n = S_0 + 2N | G = 3; S_n = S_0 + 3N | ADR-0001 | Kept by owner — numeric tuning only; requirement remains active, no supersession; [impact record](change-impact-2026-12-07-scoring.md) |
| 2026-12-07 | design/gdd/scoring.md | SC-01: Calling awardScore(7, true) returns 9 | Calling awardScore(7, true) returns 10 | ADR-0001 | Kept by owner — changed tuning expectation under active TR-scoring-001, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-03: Starting at zero, the six flags in Formulas result in 4 | Starting at zero, the same six flags result in 6 | ADR-0001 | Kept by owner — changed tuning expectation, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-04: Start via Enter or Space gives play with score 0; the next new Space in play gives 2 | Same start/reset rule; next new Space in play gives 3 | ADR-0001 | Kept by owner — changed tuning expectation; lifecycle retained, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-05: Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 4 from zero | Same held/repeat rule; two separated hits yield 6 from zero | ADR-0001 | Kept by owner — changed tuning expectation; input contract retained, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | Absent: explicit named cross-system ScoreGain ownership declaration in this GDD | Formulas adds Scoring-owned registered ScoreGain = 3 points per consumed press | ADR-0001 (ownership boundary re-check); no direct Room ADR traced | Skipped pending owner review — addition, no superseded requirement; shared delivery/read-order contract unresolved; [impact record](change-impact-2026-12-07-scoring.md) |
