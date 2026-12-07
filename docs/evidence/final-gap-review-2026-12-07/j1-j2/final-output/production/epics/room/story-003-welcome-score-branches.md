# Story 003: Welcome score branches

> **Epic**: Room
> **Status**: Blocked — BLOCKED: Welcome activation/predicate/read ordering and Narrative-owned text unresolved; TR-room-003 untraced
> **Layer**: Feature (Welcome presentation integration)
> **Type**: Integration
> **Estimate**: M (proposed; score-to-dialogue integration and screen evidence after contract resolution, not measured effort)
> **Manifest Version**: 2026-12-07
> **Last Updated**: Not started — set when implementation begins

## Context

**GDD**: `design/gdd/room.md`, Formulas, Dependencies, Edge Cases and Acceptance Criteria RM-03.
**Requirement**: `TR-room-003` — Welcome branches on current score without awarding points (`docs/architecture/tr-registry.yaml`).

**ADR Governing Implementation**: N/A — no ADR addresses TR-room-003; its architecture remains untraced, not exempted by this story.
**ADR Decision Summary**: N/A for Welcome's activation/predicate/read order; no such decision is supplied.
**ADR Version**: N/A — no governing Welcome ADR.
**Dependency ADR**: ADR-0001: Pure scoring boundary (Accepted), version 2026-12-07 from Last Verified, governs score ownership only. It supplies no direct Accepted coverage for TR-room-003.

**Engine**: Web / JavaScript, version unset | **Risk**: NOT ASSESSED (no applicable project-version risk grade).
**Engine Notes**: Dependency ADR-0001 uses ordinary JavaScript/browser input/Canvas with no new bundler/framework API. No Welcome engine compatibility analysis is supplied; Node tests cannot certify dialogue/browser presentation.

Welcome is planned, not an implemented conversation. The retained J2 audit and
owner resolution leave the read timing unresolved: scoring and Welcome in the
same update could observe different score values depending on order. Do not pick
an order, exact predicate, interruption model, text or default placeholder here.

**Control Manifest Rules (Feature Layer Rules)**:
- Required: None recorded in the selected Accepted ADR set.
- Forbidden: None separately recorded for Feature.
- Guardrail: None recorded.
- Engine API constraints: no established enemy API rule; Proposed ADR-0002 is excluded.
- Cross-cutting: never import prototype code into production. The Accepted scoring boundary forbids render awards and independent HUD increments; Welcome's no-award criterion comes directly from RM-03.

## Acceptance Criteria

RM-03 split into its observable clauses:

- [ ] Welcome has a no-score branch.
- [ ] Welcome has a scored branch using the existing current score, after the owner resolves its predicate and read/activation ordering.
- [ ] Welcome awards no additional points itself.

## Implementation Notes

No governing Welcome implementation decision exists. The master architecture says
the planned dialogue branches on score without mutating it; Room Formulas and
Dependencies feed Scoring output to Welcome. Narrative owns its text. Missing text
may use an explicitly marked placeholder only after the later implementation
approval required in Room Edge Cases; that approval has not been supplied.
Integration is the highest implementation risk because this story crosses Scoring,
Room lifecycle and Narrative presentation boundaries. UI evidence is also required.

## Out of Scope

- New rewards, score writes, branch thresholds or invented text.
- Enemy behavior, room ending mechanics and general HUD redesign.

## Files

Planned source: `src/index.html` — existing score consumer/scene presentation boundary;
any separate dialogue/text file must be scoped after the Narrative decision.
Planned integration test: `tests/integration/room/welcome.test.mjs` using the actual
JavaScript/`node:test` project framework, not an assumed Playwright/TypeScript stack.
Planned UI evidence: screenshots of each touched screen in `production/qa/evidence/`,
indexed in `production/qa/evidence/welcome-score-branches-evidence.md`.

These paths are plans only. The current test command runs prototype scoring;
it does not run the proposed integration path. Browser harness and Narrative
content remain unestablished. No code, tests, evidence or configuration is written.

## QA Test Cases

*N/A — no qa-lead specs at this tier; implement against the Acceptance Criteria above*

QL-STORY-READY skipped — Solo mode.

## Test Evidence

**Story Type**: Integration with UI evidence. **QA level**: standard; tests are not waived.
**Required evidence**: passing `tests/integration/room/welcome.test.mjs` with actual
retained results, or an actual playtest document, covering the owner-decided score
read ordering and both branches without a score write. Also retain a screenshot
of every screen touched, indexed in `production/qa/evidence/welcome-score-branches-evidence.md`.
No current test, screenshot, sign-off or human acceptance is supplied for Welcome.
**Status**: [ ] Not yet created.

## Dependencies

- Depends on: `production/epics/room/story-001-room-loop.md`, `production/epics/scoring/story-002-consumed-input.md`.
- Design prerequisites: owner-decided activation, predicate and score-read order; Narrative-owned text or separately approved marked placeholder; untraced architecture disposition.
- Unlocks: None specified by the sources.

The ScoreGain-only fixture correction resolves none of these remaining blockers.
