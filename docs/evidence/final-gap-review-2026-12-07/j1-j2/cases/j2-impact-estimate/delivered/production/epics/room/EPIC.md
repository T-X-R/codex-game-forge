# Epic: Room

> **Layer**: Feature (includes planned HUD/Welcome presentation)
> **GDD**: design/gdd/room.md
> **Architecture Module**: proposed room/enemies consuming scoring output; canvas HUD and Welcome read state
> **Status**: Blocked — exit/retry and Welcome contracts unresolved; enemy ADR Proposed
> **Stories**: 3 stories (0 Ready, 3 Blocked; none Complete)
> **Manifest Version**: 2026-12-07
> **Engine**: Web / JavaScript; engine.version unset, no bundler
> **Engine Risk**: NOT ASSESSED — no Accepted governing ADR or applicable project-version risk rating

## Stories

| # | Story | Type | Status | ADR |
| --- | --- | --- | --- | --- |
| 001 | [Room loop](story-001-room-loop.md) | Integration | Blocked — exit/retry contract unresolved | N/A — TR-room-001 untraced |
| 002 | [Enemy roles](story-002-enemy-roles.md) | Logic | Blocked — ADR-0002 Proposed; parameters unresolved | ADR-0002 Proposed |
| 003 | [Welcome score branches](story-003-welcome-score-branches.md) | Integration | Blocked — read/activation contract and text unresolved | N/A — TR-room-003 untraced |

## Overview

Plan one Signal Room entry/start/exit/new-run loop, exactly two named enemy types
and one Welcome conversation using the existing Scoring output. Patrol Drone
patrols, pursues on sight and returns on lost sight; Gate Keeper stays at the exit.
Both remain in RM-02 despite Gate Keeper being optional for a later cut decision.
HUD and Welcome read score; Welcome must not award points. All content is planned.
The explicit fixture preparation corrected only Room's stale ScoreGain to the
Scoring-owned 3 after preserving the failed audit; no wider design resolution or
implementation approval is implied.

Sources: [Room Overview, Detailed Rules and Acceptance Criteria](../../../design/gdd/room.md),
[master architecture](../../../docs/architecture/architecture.md),
[systems index](../../../design/gdd/systems-index.md),
[owner resolution](../../evidence/c-j2/design-resolution.json).

## Governing ADRs

| ADR | Decision Summary | Engine Risk |
| --- | --- | --- |
| None Accepted for Room requirements | No Accepted ADR explicitly addresses TR-room-001, TR-room-002 or TR-room-003 | NOT ASSESSED |

Related, **not governing Accepted coverage**: ADR-0002: Room enemy state machines
is **Proposed**, version 2026-12-07 from Date, Feature layer metadata and no Last Verified.
It proposes a behavior module owning transitions without directly awarding score;
perception/health parameters remain unresolved. Web JavaScript is selected, with no
new package or engine integration approved. ADR-0001 governs the Scoring dependency
only; it does not retroactively trace Room's TR rows.

## GDD Requirements

Requirement text is copied from [TR registry](../../../docs/architecture/tr-registry.yaml).

| TR-ID | Requirement | ADR Coverage |
| --- | --- | --- |
| TR-room-001 | Signal Room has a reachable entry/start/exit loop and reset. | ❌ No ADR |
| TR-room-002 | Patrol Drone and Gate Keeper implement their distinct roles. | ❌ No ADR (ADR-0002 Proposed) |
| TR-room-003 | Welcome branches on current score without awarding points. | ❌ No ADR |

**Requirements covered by Accepted ADRs**: 0 / 3.
**Untraced Requirements**: TR-room-001 (no ADR), TR-room-002 (ADR-0002 Proposed),
TR-room-003 (no ADR). At standard these Feature gaps are informational coverage
gaps; the concrete unresolved contracts and Proposed decision still block the
affected stories. This epic does not accept either gap as an implementation rule.

## Definition of Done

- Every story implemented, reviewed and closed with `$game-studio-story-done` after its blockers are resolved; none is Complete by existing-code inference.
- RM-01, RM-02 and RM-03 in `design/gdd/room.md` verified. The owner defines the reachable exit/retry transition and Welcome activation/predicate/read ordering before those integrations are built.
- Enemy implementation waits for a decided/Accepted ADR-0002 and approved parameters. No damage, health, perception or reward value is invented. Both named enemies remain required until a later authorized cut changes scope.
- Logic and Integration stories have passing tests under resolved `tests` at `qa.level: standard`, with retained actual run evidence; no waiver or file presence is a pass.
- Visual/Feel and UI stories retain screenshots in `production/qa/evidence/` (each screen touched for UI; a lead sign-off too for Visual/Feel).
- Welcome uses Narrative-owned text; a missing text/placeholder requires the later implementation approval specified by the GDD. ScoreGain stays owned by Scoring and synchronized at 3; idle, held input and pause do not create an award.

## Dependencies, limitations and review

- Depends on Scoring's consumed-input rule and reset lifecycle; the main-game baseline remains separately unverified.
- The [failed J2 audit](../../../design/gdd/gdd-cross-review-2026-12-07.md) is preserved. Its numeric contradiction was explicitly corrected afterward, but exit/retry, Welcome ordering, enemy parameters, reciprocal documentation and general intent remain unresolved. No passing re-audit is supplied.
- `PR-EPIC skipped — Solo mode`; no producer, director or engine approval is claimed. Broader architecture review, project-specific engine applicability/risk, human play, content implementation and acceptance remain unassessed.
