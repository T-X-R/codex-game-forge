# Systems Index: Signal Room
> **Status**: Synthetic fixture design input
> **Source Concept**: design/game-brief.md

## Overview
Observed scoring and the proposed Signal Room wrapper share one small Web fixture. This index is test input, not a completed design review.

## Systems Enumeration
| # | System Name | Category | Priority | Status | Design Doc | Depends On |
|---|---|---|---|---|---|---|
| 1 | Scoring | Core | MVP | Implemented, validation partial | design/gdd/scoring.md | input and fixed-step lifecycle |
| 2 | Room | Gameplay | MVP | In Design | design/gdd/room.md | Scoring |

## Dependency Map
### Foundation Layer
Input and fixed-step lifecycle within scoring.
### Core Layer
Scoring.
### Feature Layer
Room, depends on Scoring.
### Presentation Layer
HUD and Welcome dialogue remain later planned work within Room, not separate completed systems.

## Design Order
Scoring, then Room. Review the intentional stale ScoreGain in Room before treating the pair as consistent.
