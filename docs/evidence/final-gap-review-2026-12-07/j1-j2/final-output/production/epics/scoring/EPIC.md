# Epic: Scoring

> **Layer**: Core (includes the architecture's Foundation input/reset boundary)
> **GDD**: design/gdd/scoring.md
> **Architecture Module**: pure rules.js awardScore; index.html input, fixed-step state assignment and reset
> **Status**: Ready
> **Stories**: 4 stories (4 Ready, 0 Blocked; none Complete)
> **Manifest Version**: 2026-12-07
> **Engine**: Web / JavaScript; engine.version unset, no bundler
> **Engine Risk**: NOT ASSESSED — no project-specific risk rating in ADR-0001 or applicable VERSION.md row

## Stories

| # | Story | Type | Status | ADR |
| --- | --- | --- | --- | --- |
| 001 | [Pure score rule](story-001-pure-score-rule.md) | Logic | Ready | ADR-0001 |
| 002 | [Consumed input](story-002-consumed-input.md) | Integration | Ready | ADR-0001 |
| 003 | [Pause and reset](story-003-pause-and-reset.md) | Integration | Ready | ADR-0001 |
| 004 | [Score display](story-004-score-display.md) | UI | Ready | ADR-0001 |

## Overview

Deliver and validate the Scoring-owned +3 consumed-press rule, idle preservation,
input consumption, pause/reset lifecycle and score display. The GDD documents the
imported prototype; the master architecture separately assigns production ownership
to `src/rules.js` and `src/index.html`. Existing prototype tests do not establish
main-game acceptance. This planning epic is not Complete, design approval or human
acceptance. General intent, numeric policy and browser/main-game evidence remain
unassessed. No new endpoint, scoring incentive or ending mechanic is inferred.

Sources: [GDD Overview, Detailed Design and Acceptance Criteria](../../../design/gdd/scoring.md),
[master architecture](../../../docs/architecture/architecture.md),
[systems index](../../../design/gdd/systems-index.md).

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
| --- | --- | --- |
| ADR-0001: Pure scoring boundary (Accepted; version 2026-12-07) | Pure awardScore returns a number; scene assigns once per consumed hit, reset zero, pause before score; test the rule and pause/reset; never import prototype code into production | NOT ASSESSED — ordinary JavaScript context, no project-specific grade |

The observer reports Foundation layer metadata and no declared ADR dependencies; missing
Decision Makers, ADR Dependencies, Risks and Related remain omissions, not approvals.

## GDD Requirements

Requirement text is copied from [TR registry](../../../docs/architecture/tr-registry.yaml).

| TR-ID | Requirement | ADR Coverage |
| --- | --- | --- |
| TR-scoring-001 | One consumed press awards the owner-selected gain; idle preserves score and separated presses accumulate. | ADR-0001 ✅ Accepted |
| TR-scoring-002 | Input consumption, pause and reset preserve the documented lifecycle. | ADR-0001 ✅ Accepted |

**Requirements covered by Accepted ADRs**: 2 / 2.
**Untraced Requirements**: None.

## Definition of Done

- Every story implemented, reviewed and closed with `$game-studio-story-done`; existing implementation does not close a newly authored story.
- Every acceptance criterion SC-01 through SC-08 of `design/gdd/scoring.md` verified against the intended baseline, with prototype and main-game evidence distinguished.
- Logic and Integration stories have passing tests in resolved test root `tests` at `qa.level: standard`, with retained actual results. Existing `tests/scoring.test.mjs` loads the prototype; its presence or past pass is not main-game acceptance.
- Visual/Feel and UI stories retain screenshots in `production/qa/evidence/` (each screen touched for UI; a lead sign-off too for Visual/Feel).
- Unspecified focus-loss, numeric-domain, run-ending and design-intent policy is retained as unknown or resolved by its owner before any scope expansion; do not invent a fix or mechanic.

## Authoring limitations and review

- `PR-EPIC skipped — Solo mode`; no producer, director or engine approval is claimed.
- Broader architecture review is missing. The control manifest is the explicitly authorized bounded Accepted-ADR extraction, not evidence of a prior review pass.
- Synthetic fixture decisions are test inputs. Source-observed behavior, a file, a test or an epic's Ready status does not establish human acceptance, content completion or formal story readiness.
