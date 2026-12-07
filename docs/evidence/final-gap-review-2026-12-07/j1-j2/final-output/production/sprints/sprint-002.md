# Sprint 2 — 2026-12-07 to 2026-12-09

Synthetic fixture planning inputs are test inputs, not real player acceptance or
measured team history. This plan records future work, not implementation or QA.

## Sprint Goal

Establish main-game +3 arithmetic and consumed-input criterion evidence for
scoring-001 and scoring-002.

Milestone: Fixture Scope, production/milestones/fixture-scope.md.
Milestone goal: “Finish bounded scoring criterion evidence and prepare one simple
patrol enemy; no human fun/feel or release claim.”
This sprint promises scoring evidence only; Patrol Drone remains an unresolved
milestone risk. No optional milestone feature is cut by this plan.

## Goal Prerequisites

| Needed to show the goal | Status |
| --- | --- |
| Main-game pure rule, src/rules.js | exists; presence is not acceptance |
| Input/scene/fixed-step entry, src/index.html, with src/config.js and src/tune.js | exists; runtime/startup verification unassessed |
| Accepted scoring ownership, docs/architecture/adr-0001-scoring.md | exists, supplied Accepted decision; not a new architecture approval |
| tests/unit/scoring/rule.test.mjs and retained main-rule results | built by scoring-001; currently absent |
| tests/integration/scoring/input.test.mjs and retained results, or actual criterion-specific playtest documentation | built by scoring-002; currently absent |
| Available DOM-capable verification harness or actual playtest capability | missing/unestablished; no selected story builds general harness setup |
| Declared project startup command/configuration for browser verification | missing; src/index.html exists, package.json has no dev/start/serve/build/smoke script |
| Sprint-specific QA plan | missing; chosen handoff is creation before implementation |

This is a criterion-evidence goal, not a playable/end-to-end or human-play claim.
File presence does not prove execution. Missing setup is not silently added to a
story. Remedies are: pull in an actual Ready setup story (none found; its
dependencies, story-count and capacity effects would need assessment); author its
story first with game-studio-create-stories; or reword the goal to a narrower
demonstrable result if input verification remains unavailable. No remedy is
executed by this plan; evidence capability must be resolved before dependent work.

## Capacity

| Measure | Hours | Team working days |
| --- | --- | --- |
| Tori, confirmed synthetic gross availability | 12 | 1.5 |
| 20% buffer | 2.4 | 0.3 |
| Net available | 9.6 | 1.2 |
| Carryover commitment | 2 | 0.25 |
| New Must Have commitment | 4 | 0.5 |
| Total committed | 6 | 0.75 |
| Unallocated net capacity before unknown effort | 3.6 | 0.45 |
| Optional scoring backlog | 8 | 1.0 |
| All known scoring effort | 14 | 1.75 |
| Excess if all optional work is attempted | 4.4 | 0.55 |

Dates are 2026-12-07 through 2026-12-09, not three full working days.
Conversion is the settled 8 hours/day. Estimates are synthetic owner assumptions:
carryover 2 hours; each other Ready scoring story 4 hours. Preserve source labels
S/M/M/S as uncalibrated proposals; these hours are not a measured S/M/L scale.
No measured velocity, actual preceding effort or completed story is supplied.

QA-plan preparation, harness/startup resolution, review, smoke and sign-off effort
are unknown and not included as fabricated zero-hour tasks. The 3.6 hours is not
proof that these obligations fit. Optional work is not automatically committed.
Four real Ready scoring stories are represented, below balanced's 6–10 range
because the actual eligible backlog is smaller; no padding is added.

## Tasks

All paths below are actual existing story files. Tori is the confirmed sole
maintainer for this fixture. Story criteria and evidence requirements are retained
unchanged; these summaries do not replace them.

### Must Have (Critical Path)

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- |
| scoring-002 | [Story 002: Consumed input](../epics/scoring/story-002-consumed-input.md), source M | Tori | 0.5 (4h) | scoring-001 first; ADR-0001; real verification capability | SC-04: Enter/Space start at 0, next new play Space gives 3; SC-05: held/repeat gives no extra award, separate play-step hits yield 6; retain main-game integration results or actual playtest documentation |

Carryover scoring-001 is also committed, solely in its table below.

### Should Have

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- |
| scoring-003 | [Story 003: Pause and reset](../epics/scoring/story-003-pause-and-reset.md), source M; optional | Tori | 0.5 (4h) | scoring-002; browser/harness capability | SC-07: pause/paused/resume and simultaneous Space preserve score; SC-08: over/results retry resets 0; label isolated scene setup, retain ending reachability as unassessed |

### Nice to Have

| ID | Task | Agent/Owner | Est. Days | Dependencies | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- |
| scoring-004 | [Story 004: Score display](../epics/scoring/story-004-score-display.md), source S; optional | Tori | 0.5 (4h) | scoring-002 and scoring-003 | SC-06: idle preserves score and HUD displays result; screenshots of every touched screen, indexed in production/qa/evidence/score-display-evidence.md |

Optional allocation is backlog in YAML; source story files remain Ready.
Room stories are excluded from the sprint selection, not removed from milestone
scope: room-001 Blocked (source M, hours unknown), room-002 Blocked (source L,
hours unknown, covers both enemy roles), room-003 Blocked (source M, hours unknown,
Welcome). Gate Keeper and Welcome remain planned optional milestone scope;
Patrol Drone remains unfinished baseline scope.

## Carryover from Previous Sprint

| Task | Reason | New Estimate |
| --- | --- | --- |
| scoring-001 — [Story 001: Pure score rule](../epics/scoring/story-001-pure-score-rule.md), Tori; source S; retained priority must-have and current ready-for-dev | Criterion closure was not completed in the synthetic sprint001 assignment; not measured unfinished team work | 0.25 days / 2h, synthetic remaining-effort assumption |

Criteria: SC-01 awardScore(7,true)=10; SC-02 awardScore(7,false)=7;
SC-03 flags [false,true,false,false,true,false] from zero produce 6.
No dependencies. Required direct src/rules.js tests and actual retained results
at tests/unit/scoring/rule.test.mjs are absent. Prototype results do not close it.
Identity comes from greatest-numbered production/sprints/sprint-001.md and the
matching sprint: 1 YAML, not modification time. Status and priority are preserved;
no completion or reset is inferred. This story occurs once in the status list.

## Risks

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| No measured velocity; QA/setup/review effort unknown | High | High: 6h story commitment may understate total load | Resolve and estimate before dependent work; retain buffer and 3.6h unallocated capacity; keep optional work optional |
| Missing verified harness/startup and input evidence | High | High: scoring-002 goal may not be demonstrated | Resolve actual capability; use the prerequisite remedies above; do not invent a harness or call synthetic flags physical keys |
| Missing direct main-rule tests/results and sprint QA plan | High | High: no main-game acceptance or implementation handoff readiness | scoring-001 builds its scoped evidence; create QA plan before implementation |
| Optional scoring effort would exceed net capacity by 4.4h | High if all attempted | High: overcommitment | Commit only 6h; optional 8h remains visible and dependency-gated |
| Patrol Drone milestone prerequisite unresolved | High | High: full milestone cannot be promised | Owner resolves Proposed ADR-0002, parameters and Room loop; no new Blocked commitment or ADR acceptance here |
| Welcome ordering/predicate/text and Room exit/retry unresolved | High | High for future integration | Retain Blocked backlog; preserve unknowns and distinguish isolated reset setup from reachable gameplay |
| Existing evidence targets prototype, not main-game acceptance | High | High: false closure | Target src explicitly and retain criterion-specific results |
| Engine version/compatibility, performance and human acceptance unassessed | Unknown | Unknown | Preserve limits; no fabricated target, benchmark, fun/feel or release claim |

## Dependencies on External Factors

- Owner inputs: docs/fixture-j2-inputs.md and production/planning/sprint-decisions.md;
  these settle dates, gross hours, conversion, buffer, estimates and QA handoff.
- GDD: design/gdd/scoring.md; ownership: existing Accepted ADR-0001 only.
- Sequence: scoring-001 → scoring-002 → optional scoring-003 → optional scoring-004
  (scoring-004 also directly depends on scoring-002).
- QA plan must be created before implementation; no existing plan or sign-off is supplied.
- Browser verification/startup capability and associated effort remain unresolved.
  Current configured tests load prototypes/imported/rules.js and do not discover
  proposed main-game test paths.
- Enemy ADR-0002 remains Proposed. Room loop contract, enemy parameters and
  Welcome Narrative/ordering decisions remain owner work outside this sprint.
- No risk register exists; risks above are assessed from sprint contents only.
- Prior sprint assignment/capacity are synthetic, with no measured outcomes or velocity.

## Definition of Done

- [ ] All Must Have tasks, including carryover, completed and every task passes its acceptance criteria.
- [ ] Sprint-specific QA plan exists at production/qa/qa-plan-sprint-002-2026-12-07.md.
- [ ] All Logic/Integration stories have passing unit/integration tests.
- [ ] Sprint smoke check passed.
- [ ] QA sign-off report is APPROVED or APPROVED WITH CONDITIONS; retain any conditions.
- [ ] No S1/S2 bugs in delivered features.
- [ ] Design documents updated for deviations.
- [ ] Code reviewed and merged.

These are future completion criteria, not actions or acceptance claimed by planning.

## Planning Checks

PR-SPRINT skipped — Solo mode. No Producer feasibility pass is claimed.
Every-mode QA association check: production/qa does not exist; no qa-plan-*.md
candidate or sprint002-associated QA plan exists. Sprint-level test requirements
are undefined; QA sign-off at Production → Polish will be blocked without a plan.
QA plan: run game-studio-qa-plan for this sprint before implementation begins.
This is the settled synthetic owner disposition, not an executed handoff.
The workflow is installed. Intended output:
production/qa/qa-plan-sprint-002-2026-12-07.md (absent, not authored here).

Effective configuration: review solo, automation guided and engine Web from
project.yaml; workflow standard and granularity balanced from rigor:standard;
automation_always_ask defaults to scope_changes, file_deletions, schema_changes.
Config commands returned no warnings. Engine version is unset; historical Web
template pins are not installed project versions. Node v24.22.3 was used with the
specified runtime directory first in PATH.

No implementation, tests, QA execution, story edits, cut, commit or stage change
is authorized by this plan.
