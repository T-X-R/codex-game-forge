# Design Change Impact Report

GDD: `design/gdd/scoring.md`
Assessment date: 2026-12-07
Changes detected: 7 heading-bounded sections plus the document preamble.
ADRs referencing this GDD: 1.
Review: **TD-CHANGE-IMPACT skipped — Solo mode**.

## Authorization and evidence boundary

This is isolated synthetic fixture work. Supplied owner choices are test inputs,
not real player acceptance or prior review approvals. The current request
authorizes this dated record and relevant rows in the existing traceability
section, plus the preceding narrow metadata-note correction. Reuse that approval.
No ADR status/decision, registry, TR-ID, story, code, GDD, manifest rule, estimate,
version acceptance, configuration, stage or commit change is authorized here.
The later estimate is a separate read-only workflow.

## Change Summary: scoring.md

Compared revisions: local synthetic baseline HEAD
`3adcfa951741e8184acdc05a2da4141b8e9d58de`
(“Synthetic C-LIVE fixture baseline before scoring documentation revision”)
versus the current working tree. The GDD is modified and the staged diff is empty.
The primary comparison `git diff HEAD -- design/gdd/scoring.md` is nonempty;
no HEAD~1 fallback was needed. External diff/textconv were disabled.
The exact full diff and complete relevant baseline/current sections follow below.

| Changed range / heading | Baseline lines | Current lines | Actual change |
| --- | --- | --- | --- |
| Preamble | 1–17 | 1–19 | Revision note and implemented +3 evidence status |
| Summary | 18–21 | 20–23 | Two points becomes three |
| 1. Overview | 22–31 | 24–33 | Literal 2 becomes 3; separately implemented provenance |
| 2. Detailed Design / Core mechanics | 32–50 | 34–52 | Award exactly two becomes exactly three |
| 3. Formulas | 51–64 | 53–68 | G=2→3; 2N→3N; even→divisible by three; examples 9→10 and 4→6; explicit ScoreGain owner declaration added |
| 6. Acceptance Criteria | 95–117 | 99–121 | SC-01/03/04/05 numerical expectations and evidence note synchronize |
| Open Questions and Follow-Up Work | 130–139 | 134–143 | Original-award wording and prospective work updated to completed arithmetic evidence |
| Version History | 140–144 | 144–150 | Fixture revision entry added |

Seven sections changed; preamble is listed separately, not counted as a section.
No headings were added, deleted, renamed or moved. Unchanged sections:
4. Edge Cases, 5. Dependencies, Evidence and Provenance; the State, persistence
and API subsection is also unchanged. Dated initial-document statements in the
unchanged provenance are historical limits, not evidence that HEAD is absent now.

Key architecture-relevant changes: owner tuning +2→+3, and explicit naming of
Scoring-owned cross-system ScoreGain. The existing score-return, state assignment,
input consumption, pause and reset contracts remain textually intact.

## Downstream GDDs to re-check

The actual entity registry was readable with no parser diagnostics: two entities,
no items/formulas and one constant. Only ScoreGain is owned by the exact path
`design/gdd/scoring.md`; Patrol Drone and Gate Keeper are Room-owned and unchanged
by this diff. ScoreGain is active, value 3, unit points_per_consumed_press,
referenced_by Scoring and `design/gdd/room.md`.
The Scoring self-reference is not another downstream GDD.

Room Overview and Formulas now both say 3. The earlier failed cross-GDD audit
recorded Room's 2; `production/evidence/c-j2/design-resolution.json` explicitly
corrected only that numeric conflict afterward. Preserve the historical FAIL.
Room's score-read/Welcome ordering and reciprocal dependency documentation still
need review; no new GDD rewrite or passing re-audit is claimed.

## ADR discovery, denominator and traceability

Effective workflow: standard for scoring, source rigor:standard; guided automation
and solo review from project.yaml. review_gate.skillGates=skip.
The actual ADR observer was run once, after fixture metadata normalization.

| Candidate | Observed lifecycle | Layer | Direct Scoring table reference | Standard selection |
| --- | --- | --- | --- | --- |
| ADR-0001 | Accepted | Foundation | TR-scoring-001 and TR-scoring-002 | Selected |
| ADR-0002 | Proposed | Feature | None; table names Room/TR-room-002 | Excluded |

Candidates 2; selected N=1; directly referencing M=1; table references X=1 ADR,
prose-only Y=0 ADR; N−M=0. Checked 1 ADR. 1 references scoring.md
(1 in a requirements table, 0 in prose only).
The basename/path search and both bounded requirements tables were inspected.
ADR-0002 is not counted in M or described as verified unaffected.

The existing requirements-traceability.md is readable but partial: it maps the
two Scoring IDs and TR-room-002, while TR-room-001 and TR-room-003 exist in
tr-registry.yaml without matrix rows. Both ADRs omit ADR Dependencies; dependsOn
is null, not proof that indirect dependencies do not exist. The optional
docs/registry/architecture.yaml is missing: its dependency coverage is
**NOT ASSESSED**. No direct declared downstream ADR link was found.
Room's epic and stories supply functional Scoring dependencies separately.

ADR-0001 is missing Decision Makers, ADR Dependencies, Risks and Related.
ADR-0002 additionally lacks Context, Consequences and other observer-listed
sections. A comprehensive architecture review/acceptance-quality assessment is
**NOT ASSESSED**; this impact check does not supply it.

## Not Affected

No whole ADR is assigned Still Valid. Within ADR-0001, TR-scoring-002 remains
present and unchanged: input consumption, pause and reset retain the same
documented lifecycle. This is a bounded requirement observation.

## Needs Review (1)

### ADR-0001: Pure scoring boundary

Impact classification: **Needs Review**. Lifecycle remains **Accepted**.

What the ADR assumed, from the actual Context:
> The baseline reverse-design record has +2 awards, idle preservation and reset/pause integration. The numeric award is an owner tuning choice and may be changed independently of this ownership decision.

What the GDD now says, Formulas:
> The cross-system registered constant **ScoreGain** is 3 points per consumed press; this GDD owns it.

The bounded Context, Decision and Consequences extracts were read with the
installed Markdown section observer. Decision keeps awardScore pure, scene
assignment exactly once, reset zero, pause before scoring, explicit rule and
integration checks, and no production imports of prototype code. Consequences:
> Numeric tuning keeps this decision while its exact tests and observed GDD must stay synchronized. Enemy logic is outside this ADR.

TR-scoring-001 still exists; its registry wording deliberately says
“owner-selected gain”. The old concrete tuning is replaced, not the active
requirement. The selected GDD baseline alone is not assumed to be the ADR's
authored revision: the ADR's own Context explicitly establishes its +2 assumption.

**Numeric resolution selected by the owner: Keep ADR-0001 as it is.**
Rationale: +2→+3 is deliberately delegated tuning; the pure-function/state
ownership stays the same. This resolves that numeric choice without forcing a
Still Valid classification or editing the decision.

**Separate consequential concern remains unresolved:** naming ScoreGain as a
shared owned fact introduces an explicit cross-system contract to assess for
Room/HUD/Welcome. The registry establishes documentary ownership and references;
it does not establish a runtime config/API, delivery mechanism or update/read
ordering. Scoring Dependencies does not explicitly name Room, and Room story 003
documents unresolved activation/predicate/read order. Changing same-step order
could change the observed Welcome branch. Do not infer that the numeric Keep
choice approves a new distribution API, ownership transfer, state write or
ordering. Registration alone does not prove any runtime architecture changed.
No owner resolution of this separate effect is supplied; retain Needs Review
and pending owner/architecture assessment. No revision fields or replacement ADR
are selected. The source's follow-up question is not needed to save the authorized
report with this expressly unresolved outcome.

Recommended action: keep the numeric ownership decision unchanged as selected;
the architecture owner must separately settle shared delivery/read ordering and
reciprocal documentation before the affected integration is treated as resolved.

## Likely Superseded (0)

No contradiction to the actual pure-function ownership decision was established.
No ADR is selected for Superseded. No requirement/TR-ID is deleted or retired.

## Existing epic, story and test references

- `production/epics/scoring/EPIC.md`: TR-scoring-001/002 and SC-01–08.
- `production/epics/scoring/story-001-pure-score-rule.md`: SC-01/02/03 already
  expect 10/7/6; planned direct-main test `tests/unit/scoring/rule.test.mjs`.
- `production/epics/scoring/story-002-consumed-input.md`: SC-04/05 already
  expect next gain 3 and two hits 6; planned
  `tests/integration/scoring/input.test.mjs`.
- Scoring story-003-pause-and-reset.md and story-004-score-display.md keep
  SC-07/08 and SC-06 respectively; unchanged lifecycle/display clauses need their
  own retained main-game verification.
- `production/epics/room/EPIC.md` consumes Scoring and remains Blocked.
  Room story-001-room-loop.md depends on scoring lifecycle;
  story-003-welcome-score-branches.md depends on Room story 001 and Scoring story
  002 and explicitly retains the unresolved ordering contract.
- `production/epics/room/story-002-enemy-roles.md` addresses TR-room-002 under
  Proposed ADR-0002, with unresolved parameters; numeric propagation does not
  unblock it.
- Existing `tests/scoring.test.mjs` has three assertions for 10, 7 and 6.
  It loads `prototypes/imported/rules.js` through node:vm, not src/rules.js.
  Planned story tests are not present and the configured test command discovers
  only this prototype test. None of these stories is closed or rewritten.

## Retained J1/J2 evidence and limits

J1 red/stdout.log actually records two failed arithmetic assertions (9 versus 10,
4 versus 6) and one pass. green/stdout.log records three passes with the original
labels. final-label-check/stdout.log records the corrected three/six labels and
three passes. These are past results, not execution in this workflow.

The supplemental browser-host/report.json has capture/browser exits 0,
replayComplete true and hookless false. Sampled state is title/play zero then
play score 6 at step 181; there is no sampled intermediate visible 3. Retained
host diagnostics are documented in implementation-record.md and remain limits.
The earlier failed capture is not erased by the successful supplemental replay.
Physical keys, full held/repeat, pause/reset/focus and human acceptance remain
**NOT ASSESSED** beyond actual retained evidence.

`production/evidence/c-j1/main-fixture-integration.json` records an explicit
synthetic copy of the +3 rule to src/rules.js; tests still target the prototype.
That copy is not a separate implementation workflow or main-game acceptance.
J2 numeric correction and layer normalization are fixture decisions, not review
approvals. Web version is unset, historical references are template snapshots,
and project-specific Knowledge Risk/engine applicability remains **NOT ASSESSED**.
No game, tests, build, browser, network or install was run here.

## Exact authorized writes and resolutions

Preceding correction applied only stale layer-absence prose:
`docs/architecture/control-manifest.md` (introductory metadata and unresolved-input
note), `production/epics/scoring/EPIC.md` (observer note), and
`production/epics/room/EPIC.md` (related ADR note).
The canonical observer now reads Foundation/Feature. No rules, criteria, statuses,
dates, estimates or versions were changed by that correction.

Propagation write set:
1. Create this previously absent dated report, with selections/pending outcomes.
2. Append the six exact rows below to the existing Superseded Requirements table
   in `docs/architecture/requirements-traceability.md`, preserving its old bytes.
3. Update this record with verified applied outcomes.

Selected ADR Status edits: **none**. Numeric Keep changes no ADR.
The legacy table heading does not make tuning updates/additions superseded
requirements. TR-scoring-001 and TR-scoring-002 stay active. Documentary ScoreGain
addition is marked pending review, not falsely resolved.

| 2026-12-07 | design/gdd/scoring.md | TR-scoring-001 tuning: gain G = 2 points per consumed Space hit; S_n = S_0 + 2N | G = 3; S_n = S_0 + 3N | ADR-0001 | Kept by owner — numeric tuning only; requirement remains active, no supersession; [impact record](change-impact-2026-12-07-scoring.md) |
| 2026-12-07 | design/gdd/scoring.md | SC-01: Calling awardScore(7, true) returns 9 | Calling awardScore(7, true) returns 10 | ADR-0001 | Kept by owner — changed tuning expectation under active TR-scoring-001, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-03: Starting at zero, the six flags in Formulas result in 4 | Starting at zero, the same six flags result in 6 | ADR-0001 | Kept by owner — changed tuning expectation, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-04: Start via Enter or Space gives play with score 0; the next new Space in play gives 2 | Same start/reset rule; next new Space in play gives 3 | ADR-0001 | Kept by owner — changed tuning expectation; lifecycle retained, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | SC-05: Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 4 from zero | Same held/repeat rule; two separated hits yield 6 from zero | ADR-0001 | Kept by owner — changed tuning expectation; input contract retained, no requirement supersession |
| 2026-12-07 | design/gdd/scoring.md | Absent: explicit named cross-system ScoreGain ownership declaration in this GDD | Formulas adds Scoring-owned registered ScoreGain = 3 points per consumed press | ADR-0001 (ownership boundary re-check); no direct Room ADR traced | Skipped pending owner review — addition, no superseded requirement; shared delivery/read-order contract unresolved; [impact record](change-impact-2026-12-07-scoring.md) |

## Application outcome

Applied: report saved and six traceability rows appended and read back. The prior
traceability header, mappings and sections were preserved. No ADR mutation was
selected or applied; ADR-0001 remains Accepted, ADR-0002 remains Proposed, with
their Decision and dates unchanged. Numeric Keep was recorded as selected; its
actual outcome is unchanged ADR content. No requirement was retired.
Separate shared-contract owner review, Room blockers and wider architecture
review remain pending. No replacement or in-place ADR revision was authorized.
A later accepted/revised architecture decision may require a separately
authorized manifest update and re-check of the named dependent stories; none is
performed here.

Review: **TD-CHANGE-IMPACT skipped — Solo mode**.
**Verdict: COMPLETE — change impact report saved.** Applied outcomes above do not
resolve the pending shared-contract concern or Room blockers.

## Exact baseline-to-working-tree diff

```diff
diff --git a/design/gdd/scoring.md b/design/gdd/scoring.md
index 31a0a25..c2772ab 100644
--- a/design/gdd/scoring.md
+++ b/design/gdd/scoring.md
@@ -1,5 +1,7 @@
 # Scoring — Design Document
 
+> Revision note: the fixture owner synchronized the observed +3 rule after actual C-J1 execution. The original reverse-document artifact is retained in the native case evidence and the synthetic Git baseline. Earlier source-observation limits below remain dated limits, not claims of new execution.
+
 > **Reverse-documented from implementation** — generated by game-studio-reverse-document
 > from `prototypes/imported/index.html`, `prototypes/imported/rules.js` and
 > `prototypes/imported/config.js` on `2026-12-07`, at commit `unavailable`.
@@ -13,19 +15,19 @@
 **verified-by**: pending review  
 **System**: scoring  
 **Workflow**: standard, resolved for system `scoring` from `rigor:standard`; automation guided from `project.yaml`. Tuning-knob and edge-case overrides are unset.  
-**Implementation Status**: Current prototype scoring rule implemented; browser integration and design intent pending review. Future +3 tuning is not implemented.
+**Implementation Status**: Current prototype scoring rule implemented; browser integration and design intent pending review. The approved +3 arithmetic was implemented and tested in C-J1; broader integration and human acceptance remain partial.
 
 ## Summary
 
-The imported Web prototype adds two points when a simulation step in play consumes a new Space press; an idle step preserves score. Score is displayed during play and retained through pause, with reset returning it to zero. The brief describes a tiny replayable scoring room, but the balance rationale and desired player experience remain unconfirmed.
+The imported Web prototype adds three points when a simulation step in play consumes a new Space press; an idle step preserves score. Score is displayed during play and retained through pause, with reset returning it to zero. The brief describes a tiny replayable scoring room, but the balance rationale and desired player experience remain unconfirmed.
 
 ## 1. Overview
 
 **Purpose and scope**: Record the implemented scoring rule and its input, scene, reset and display integration in `prototypes/imported/`. This is a single-system document, not a description of the separate configured main-game root `src`.
 
-**Current behavior**: `awardScore(score, pressed)` adds the literal `2` when its second argument is truthy and returns the original score otherwise (`rules.js:1`). The play scene passes `pressed('Space')` (`index.html:124`), a boolean derived from the per-step hit set.
+**Current behavior**: `awardScore(score, pressed)` adds the literal `3` when its second argument is truthy and returns the original score otherwise (`rules.js:1`). The play scene passes `pressed('Space')` (`index.html:124`), a boolean derived from the per-step hit set.
 
-**Confirmed scope**: `design/game-brief.md` distinguishes the implemented +2 from a proposed +3. The user's synthetic fixture decision authorizes documentation and a separate tuning specification, not player acceptance, release approval or a code change in this task. No future room, combat, enemy, dialogue, localization or expanded HUD behavior is inferred as implemented.
+**Confirmed scope**: `design/game-brief.md` now records the separately implemented +3 change and its limited test evidence. The original documentation task authorized no code change. A later separately authorized C-J1 prototype change implemented +3; this revision records that observed change without player acceptance or release approval. No future room, combat, enemy, dialogue, localization or expanded HUD behavior is inferred as implemented.
 
 **Intent**: The brief's stated goal is a tiny replayable Web scoring room. Why two points were originally selected, how score should support a challenge, and what feeling it should produce are **INTENT UNKNOWN — inferred from implementation, not confirmed**. No player-fantasy or safe tuning-range requirement is established by this standard-tier record.
 
@@ -33,7 +35,7 @@ The imported Web prototype adds two points when a simulation step in play consum
 
 ### Core mechanics
 
-1. **Award**: Each play update passes the current score and new-Space boolean to `awardScore`; a true value adds exactly two (`index.html:121`, `rules.js:1`). There is no combo, multiplier, random award, passive gain, score cost or score threshold in this path.
+1. **Award**: Each play update passes the current score and new-Space boolean to `awardScore`; a true value adds exactly three (`index.html:121`, `rules.js:1`). There is no combo, multiplier, random award, passive gain, score cost or score threshold in this path.
 2. **Idle preservation**: With no Space hit, the function returns the current score unchanged. Play time still advances by the fixed step (`index.html:124`).
 3. **Input consumption**: Non-repeat `keydown` events add their `event.code` to `hit`; OS repeat events do not. `pressed` checks set membership. After one scene update, `step()` clears all hits (`index.html:67`, `index.html:154`). Holding a key alone does not generate further awards. Multiple Space events before one step collapse into one set entry; separate awards require hits consumed in separate play steps.
 4. **Reset and entry**: `reset()` initializes `{ t: 0, score: 0, gained: '' }` (`index.html:103`). Title accepts Enter or Space, resets and enters play without running a play update that step. Over accepts R or Enter; results accepts Enter; both reset and enter play (`index.html:114`, `index.html:136`, `index.html:143`). No normal gameplay transition into over/results is implemented in this page.
@@ -50,17 +52,19 @@ The global function `awardScore(score, pressed)` returns a value without changin
 
 ## 3. Formulas
 
+The cross-system registered constant **ScoreGain** is 3 points per consumed press; this GDD owns it.
+
 | Rule | Expression | Definitions and domain | Evidence |
 | --- | --- | --- | --- |
-| Award or preserve | `S_next = P ? S + G : S` | `S`: current score in points; `P`: truthy press flag, boolean at the play call site; `G = 2` points per consumed Space hit | `rules.js:1`; `index.html:124` |
-| Repeated awards, no intervening reset | `S_n = S_0 + 2N` | `N`: nonnegative integer count of play steps consuming a Space hit; algebraic consequence of the award rule, not a second stored formula | Same call site and input consumption |
+| Award or preserve | `S_next = P ? S + G : S` | `S`: current score in points; `P`: truthy press flag, boolean at the play call site; `G = 3` points per consumed Space hit | `rules.js:1`; `index.html:124` |
+| Repeated awards, no intervening reset | `S_n = S_0 + 3N` | `N`: nonnegative integer count of play steps consuming a Space hit; algebraic consequence of the award rule, not a second stored formula | Same call site and input consumption |
 | Reset | `S = 0` | New run score in points | `index.html:106` |
 
-The normal initialized path starts at zero and produces nonnegative even scores until reset, subject to JavaScript Number precision. Tests also call the function with `S = 7`; even-only input is not a function precondition. No score cap, validated input range or documented safe range for the gain exists. There is no finite maximum or overflow policy specified; JavaScript numeric limits are not an approved gameplay range.
+The normal initialized path starts at zero and produces nonnegative scores divisible by three until reset, subject to JavaScript Number precision. Tests also call the function with `S = 7`; a multiple-of-three input is not a function precondition. No score cap, validated input range or documented safe range for the gain exists. There is no finite maximum or overflow policy specified; JavaScript numeric limits are not an approved gameplay range.
 
-Examples defined by the existing tests: `awardScore(7, true) = 9`; `awardScore(7, false) = 7`; flags `[false, true, false, false, true, false]` starting at zero produce four. These are inspected assertions, not newly executed results (`tests/scoring.test.mjs:7`, `:8`, `:9`).
+Examples defined by the existing tests: `awardScore(7, true) = 10`; `awardScore(7, false) = 7`; flags `[false, true, false, false, true, false]` starting at zero produce six. These are inspected assertions, not newly executed results (`tests/scoring.test.mjs:7`, `:8`, `:9`).
 
-The gain lives in `prototypes/imported/rules.js:1`, not `config.js`. Although `config.js:4` says every tuning value lives there, its actual entries are seed and volume; no scoring knob/range is defined. The existing literal remains the user-approved destination for the separately specified +3 change. Original balance rationale: **INTENT UNKNOWN**; no measured balance concern is asserted.
+The gain lives in `prototypes/imported/rules.js:1`, not `config.js`. Although `config.js:4` says every tuning value lives there, its actual entries are seed and volume; no scoring knob/range is defined. The existing literal was the user-approved destination of the separately implemented +3 change. Original balance rationale: **INTENT UNKNOWN**; no measured balance concern is asserted.
 
 ## 4. Edge Cases
 
@@ -98,16 +102,16 @@ Status describes source evidence only. No test execution, browser session, scree
 
 | ID | Observable pass condition for current implementation | Evidence and status |
 | --- | --- | --- |
-| SC-01 | Calling `awardScore(7, true)` returns 9 | Implemented; assertion present at `tests/scoring.test.mjs:7`, not run here |
+| SC-01 | Calling `awardScore(7, true)` returns 10 | Implemented; assertion present at `tests/scoring.test.mjs:7`, not run here |
 | SC-02 | Calling `awardScore(7, false)` returns 7 | Implemented; assertion present at `tests/scoring.test.mjs:8`, not run here |
-| SC-03 | Starting at zero, the six flags in Formulas result in 4 | Implemented; assertion present at `tests/scoring.test.mjs:9`, not run here |
-| SC-04 | Start via Enter or Space gives play with score 0; the next new Space in play gives 2 | Source-observed; browser/input integration unverified |
-| SC-05 | Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 4 from zero | Source-observed; existing unit test only covers supplied flags, not DOM events |
+| SC-03 | Starting at zero, the six flags in Formulas result in 6 | Implemented; assertion present at `tests/scoring.test.mjs:9`, not run here |
+| SC-04 | Start via Enter or Space gives play with score 0; the next new Space in play gives 3 | Source-observed; browser/input integration unverified |
+| SC-05 | Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 6 from zero | Source-observed; existing unit test only covers supplied flags, not DOM events |
 | SC-06 | Idle play steps preserve score, and the HUD displays the resulting number | Rule assertion exists; HUD/browser integration unverified |
 | SC-07 | Pause entry, paused updates and resume preserve score; simultaneous Space/pause or Space/resume gives no award | Source-observed; no corresponding automated test in the inspected file |
 | SC-08 | Reset/retry through the existing over/results controls returns score to 0 | Source-observed handlers; entry into over/results not established by gameplay |
 
-**Partial or missing evidence**: Unit assertions cover the pure rule only. Normal end-of-run transitions, physical input, pause/reset integration, rendering, numeric limits and owner intent are not verified by those tests. These gaps do not imply authorization to add mechanics. Future +3 is absent by design in this current-state record.
+**Partial or missing evidence**: Unit assertions cover the pure rule only. Normal end-of-run transitions, physical input, pause/reset integration, rendering, numeric limits and owner intent are not verified by those tests. These gaps do not imply authorization to add mechanics. The later +3 implementation has actual unit and one replay evidence; unexercised edge cases remain unassessed.
 
 **Prospective definition of done for validation** (not a completion claim):
 
@@ -135,10 +139,12 @@ Each unanswered question below is **INTENT UNKNOWN — inferred from implementat
 2. Is collapsing multiple presses within one simulation step intentional, and should a pending hit survive focus loss?
 3. Should scoring have a cap, validated numeric domain, persistence or a real end-of-run condition, or remain the current minimal loop?
 
-Specific next work: author the separately authorized Tuning quick spec for the literal +2→+3; leave this observed-current GDD at +2. Later implementation must trace the proposed delta, update meaningful rule expectations and verify unchanged input/reset/pause behavior. Story authoring/readiness is a separate handoff; no story, ADR, registry entry or checkpoint is created here. A balance check would require actual targets or feedback before claiming +3 improves play.
+Specific next work: the quick spec and separately authorized +2→+3 arithmetic implementation now have C-J1 evidence. Preserve the changed rule expectations and separately verify remaining input/reset/pause behavior. Story authoring/readiness is a separate handoff; no story, ADR, registry entry or checkpoint is created here. A balance check would require actual targets or feedback before claiming +3 improves play.
 
 ## Version History
 
 | Date | Author | Change |
 | --- | --- | --- |
 | 2026-12-07 | Codex using game-studio-reverse-document | Initial standard-tier scoring GDD from the inspected prototype and test definitions; intent and runtime validation pending |
+
+| 2026-12-07 | Synthetic fixture owner input | Synchronize observed +3 arithmetic after C-J1; source/proof in production/evidence/c-j1/score-gain-implementation; no new gameplay or acceptance. |
```

## Relevant complete baseline sections

Baseline: 3adcfa951741e8184acdc05a2da4141b8e9d58de:design/gdd/scoring.md

```markdown
## 1. Overview

**Purpose and scope**: Record the implemented scoring rule and its input, scene, reset and display integration in `prototypes/imported/`. This is a single-system document, not a description of the separate configured main-game root `src`.

**Current behavior**: `awardScore(score, pressed)` adds the literal `2` when its second argument is truthy and returns the original score otherwise (`rules.js:1`). The play scene passes `pressed('Space')` (`index.html:124`), a boolean derived from the per-step hit set.

**Confirmed scope**: `design/game-brief.md` distinguishes the implemented +2 from a proposed +3. The user's synthetic fixture decision authorizes documentation and a separate tuning specification, not player acceptance, release approval or a code change in this task. No future room, combat, enemy, dialogue, localization or expanded HUD behavior is inferred as implemented.

**Intent**: The brief's stated goal is a tiny replayable Web scoring room. Why two points were originally selected, how score should support a challenge, and what feeling it should produce are **INTENT UNKNOWN — inferred from implementation, not confirmed**. No player-fantasy or safe tuning-range requirement is established by this standard-tier record.


## 2. Detailed Design

### Core mechanics

1. **Award**: Each play update passes the current score and new-Space boolean to `awardScore`; a true value adds exactly two (`index.html:121`, `rules.js:1`). There is no combo, multiplier, random award, passive gain, score cost or score threshold in this path.
2. **Idle preservation**: With no Space hit, the function returns the current score unchanged. Play time still advances by the fixed step (`index.html:124`).
3. **Input consumption**: Non-repeat `keydown` events add their `event.code` to `hit`; OS repeat events do not. `pressed` checks set membership. After one scene update, `step()` clears all hits (`index.html:67`, `index.html:154`). Holding a key alone does not generate further awards. Multiple Space events before one step collapse into one set entry; separate awards require hits consumed in separate play steps.
4. **Reset and entry**: `reset()` initializes `{ t: 0, score: 0, gained: '' }` (`index.html:103`). Title accepts Enter or Space, resets and enters play without running a play update that step. Over accepts R or Enter; results accepts Enter; both reset and enter play (`index.html:114`, `index.html:136`, `index.html:143`). No normal gameplay transition into over/results is implemented in this page.
5. **Pause gating**: P or Escape during play switches to pause and returns before time or score updates. Pause only checks P/Escape to resume; the resume step does not award score. A Space hit consumed during pause is cleared, not queued (`index.html:123`, `index.html:132`, `index.html:154`).
6. **Display**: Play draws the numeric score at logical coordinates (24, 32). Pause overlays that same play display; over/results also draw it, and results text includes score (`index.html:128`, `index.html:133`, `index.html:138`, `index.html:145`). This is source-observed rendering logic, not screenshot evidence.

### State, persistence and API

`state.score` is a JavaScript Number initialized to zero, stored in the in-memory run state. `state.t` and `state.gained` accompany it but do not modify awards. No save, high-score storage or cross-load persistence is present in the inspected scoring path.

Scenes are title, play, pause, over, results and figures. Only play calls `awardScore`. Figures advances time without scoring. The loop uses a 1/60-second simulation step; a hit is consumed by the first step that processes it, including when a frame runs multiple steps (`index.html:29`, `index.html:152`, `index.html:160`). Awards are per consumed input, not per second or render frame.

The global function `awardScore(score, pressed)` returns a value without changing state itself. The play scene owns assignment back to `state.score`. The existing `window.game` exposes state/scene getters and `press`, `hold`, `step` and `events` for checks (`index.html:171`). `press('Space')` supplies a hit; `hold('Space', true)` changes only `down` and cannot itself award points. These are existing interfaces, not new requirements.


## 3. Formulas

| Rule | Expression | Definitions and domain | Evidence |
| --- | --- | --- | --- |
| Award or preserve | `S_next = P ? S + G : S` | `S`: current score in points; `P`: truthy press flag, boolean at the play call site; `G = 2` points per consumed Space hit | `rules.js:1`; `index.html:124` |
| Repeated awards, no intervening reset | `S_n = S_0 + 2N` | `N`: nonnegative integer count of play steps consuming a Space hit; algebraic consequence of the award rule, not a second stored formula | Same call site and input consumption |
| Reset | `S = 0` | New run score in points | `index.html:106` |

The normal initialized path starts at zero and produces nonnegative even scores until reset, subject to JavaScript Number precision. Tests also call the function with `S = 7`; even-only input is not a function precondition. No score cap, validated input range or documented safe range for the gain exists. There is no finite maximum or overflow policy specified; JavaScript numeric limits are not an approved gameplay range.

Examples defined by the existing tests: `awardScore(7, true) = 9`; `awardScore(7, false) = 7`; flags `[false, true, false, false, true, false]` starting at zero produce four. These are inspected assertions, not newly executed results (`tests/scoring.test.mjs:7`, `:8`, `:9`).

The gain lives in `prototypes/imported/rules.js:1`, not `config.js`. Although `config.js:4` says every tuning value lives there, its actual entries are seed and volume; no scoring knob/range is defined. The existing literal remains the user-approved destination for the separately specified +3 change. Original balance rationale: **INTENT UNKNOWN**; no measured balance concern is asserted.


## 6. Acceptance Criteria

Status describes source evidence only. No test execution, browser session, screenshot or human verification was performed for this documentation task.

| ID | Observable pass condition for current implementation | Evidence and status |
| --- | --- | --- |
| SC-01 | Calling `awardScore(7, true)` returns 9 | Implemented; assertion present at `tests/scoring.test.mjs:7`, not run here |
| SC-02 | Calling `awardScore(7, false)` returns 7 | Implemented; assertion present at `tests/scoring.test.mjs:8`, not run here |
| SC-03 | Starting at zero, the six flags in Formulas result in 4 | Implemented; assertion present at `tests/scoring.test.mjs:9`, not run here |
| SC-04 | Start via Enter or Space gives play with score 0; the next new Space in play gives 2 | Source-observed; browser/input integration unverified |
| SC-05 | Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 4 from zero | Source-observed; existing unit test only covers supplied flags, not DOM events |
| SC-06 | Idle play steps preserve score, and the HUD displays the resulting number | Rule assertion exists; HUD/browser integration unverified |
| SC-07 | Pause entry, paused updates and resume preserve score; simultaneous Space/pause or Space/resume gives no award | Source-observed; no corresponding automated test in the inspected file |
| SC-08 | Reset/retry through the existing over/results controls returns score to 0 | Source-observed handlers; entry into over/results not established by gameplay |

**Partial or missing evidence**: Unit assertions cover the pure rule only. Normal end-of-run transitions, physical input, pause/reset integration, rendering, numeric limits and owner intent are not verified by those tests. These gaps do not imply authorization to add mechanics. Future +3 is absent by design in this current-state record.

**Prospective definition of done for validation** (not a completion claim):

- [ ] Execute the existing rule tests against the documented baseline and retain actual results.
- [ ] Verify start, distinct presses, repeat suppression, idle, pause priority/resume, retry and displayed score in the actual browser integration.
- [ ] Obtain owner clarification of unresolved intent and any desired numeric policy; retain unknowns until decided.

```

## Relevant complete current sections

Target: design/gdd/scoring.md working tree

```markdown
## 1. Overview

**Purpose and scope**: Record the implemented scoring rule and its input, scene, reset and display integration in `prototypes/imported/`. This is a single-system document, not a description of the separate configured main-game root `src`.

**Current behavior**: `awardScore(score, pressed)` adds the literal `3` when its second argument is truthy and returns the original score otherwise (`rules.js:1`). The play scene passes `pressed('Space')` (`index.html:124`), a boolean derived from the per-step hit set.

**Confirmed scope**: `design/game-brief.md` now records the separately implemented +3 change and its limited test evidence. The original documentation task authorized no code change. A later separately authorized C-J1 prototype change implemented +3; this revision records that observed change without player acceptance or release approval. No future room, combat, enemy, dialogue, localization or expanded HUD behavior is inferred as implemented.

**Intent**: The brief's stated goal is a tiny replayable Web scoring room. Why two points were originally selected, how score should support a challenge, and what feeling it should produce are **INTENT UNKNOWN — inferred from implementation, not confirmed**. No player-fantasy or safe tuning-range requirement is established by this standard-tier record.


## 2. Detailed Design

### Core mechanics

1. **Award**: Each play update passes the current score and new-Space boolean to `awardScore`; a true value adds exactly three (`index.html:121`, `rules.js:1`). There is no combo, multiplier, random award, passive gain, score cost or score threshold in this path.
2. **Idle preservation**: With no Space hit, the function returns the current score unchanged. Play time still advances by the fixed step (`index.html:124`).
3. **Input consumption**: Non-repeat `keydown` events add their `event.code` to `hit`; OS repeat events do not. `pressed` checks set membership. After one scene update, `step()` clears all hits (`index.html:67`, `index.html:154`). Holding a key alone does not generate further awards. Multiple Space events before one step collapse into one set entry; separate awards require hits consumed in separate play steps.
4. **Reset and entry**: `reset()` initializes `{ t: 0, score: 0, gained: '' }` (`index.html:103`). Title accepts Enter or Space, resets and enters play without running a play update that step. Over accepts R or Enter; results accepts Enter; both reset and enter play (`index.html:114`, `index.html:136`, `index.html:143`). No normal gameplay transition into over/results is implemented in this page.
5. **Pause gating**: P or Escape during play switches to pause and returns before time or score updates. Pause only checks P/Escape to resume; the resume step does not award score. A Space hit consumed during pause is cleared, not queued (`index.html:123`, `index.html:132`, `index.html:154`).
6. **Display**: Play draws the numeric score at logical coordinates (24, 32). Pause overlays that same play display; over/results also draw it, and results text includes score (`index.html:128`, `index.html:133`, `index.html:138`, `index.html:145`). This is source-observed rendering logic, not screenshot evidence.

### State, persistence and API

`state.score` is a JavaScript Number initialized to zero, stored in the in-memory run state. `state.t` and `state.gained` accompany it but do not modify awards. No save, high-score storage or cross-load persistence is present in the inspected scoring path.

Scenes are title, play, pause, over, results and figures. Only play calls `awardScore`. Figures advances time without scoring. The loop uses a 1/60-second simulation step; a hit is consumed by the first step that processes it, including when a frame runs multiple steps (`index.html:29`, `index.html:152`, `index.html:160`). Awards are per consumed input, not per second or render frame.

The global function `awardScore(score, pressed)` returns a value without changing state itself. The play scene owns assignment back to `state.score`. The existing `window.game` exposes state/scene getters and `press`, `hold`, `step` and `events` for checks (`index.html:171`). `press('Space')` supplies a hit; `hold('Space', true)` changes only `down` and cannot itself award points. These are existing interfaces, not new requirements.


## 3. Formulas

The cross-system registered constant **ScoreGain** is 3 points per consumed press; this GDD owns it.

| Rule | Expression | Definitions and domain | Evidence |
| --- | --- | --- | --- |
| Award or preserve | `S_next = P ? S + G : S` | `S`: current score in points; `P`: truthy press flag, boolean at the play call site; `G = 3` points per consumed Space hit | `rules.js:1`; `index.html:124` |
| Repeated awards, no intervening reset | `S_n = S_0 + 3N` | `N`: nonnegative integer count of play steps consuming a Space hit; algebraic consequence of the award rule, not a second stored formula | Same call site and input consumption |
| Reset | `S = 0` | New run score in points | `index.html:106` |

The normal initialized path starts at zero and produces nonnegative scores divisible by three until reset, subject to JavaScript Number precision. Tests also call the function with `S = 7`; a multiple-of-three input is not a function precondition. No score cap, validated input range or documented safe range for the gain exists. There is no finite maximum or overflow policy specified; JavaScript numeric limits are not an approved gameplay range.

Examples defined by the existing tests: `awardScore(7, true) = 10`; `awardScore(7, false) = 7`; flags `[false, true, false, false, true, false]` starting at zero produce six. These are inspected assertions, not newly executed results (`tests/scoring.test.mjs:7`, `:8`, `:9`).

The gain lives in `prototypes/imported/rules.js:1`, not `config.js`. Although `config.js:4` says every tuning value lives there, its actual entries are seed and volume; no scoring knob/range is defined. The existing literal was the user-approved destination of the separately implemented +3 change. Original balance rationale: **INTENT UNKNOWN**; no measured balance concern is asserted.


## 6. Acceptance Criteria

Status describes source evidence only. No test execution, browser session, screenshot or human verification was performed for this documentation task.

| ID | Observable pass condition for current implementation | Evidence and status |
| --- | --- | --- |
| SC-01 | Calling `awardScore(7, true)` returns 10 | Implemented; assertion present at `tests/scoring.test.mjs:7`, not run here |
| SC-02 | Calling `awardScore(7, false)` returns 7 | Implemented; assertion present at `tests/scoring.test.mjs:8`, not run here |
| SC-03 | Starting at zero, the six flags in Formulas result in 6 | Implemented; assertion present at `tests/scoring.test.mjs:9`, not run here |
| SC-04 | Start via Enter or Space gives play with score 0; the next new Space in play gives 3 | Source-observed; browser/input integration unverified |
| SC-05 | Held Space and repeat keydowns cause no additional award; two hits in separate play steps yield 6 from zero | Source-observed; existing unit test only covers supplied flags, not DOM events |
| SC-06 | Idle play steps preserve score, and the HUD displays the resulting number | Rule assertion exists; HUD/browser integration unverified |
| SC-07 | Pause entry, paused updates and resume preserve score; simultaneous Space/pause or Space/resume gives no award | Source-observed; no corresponding automated test in the inspected file |
| SC-08 | Reset/retry through the existing over/results controls returns score to 0 | Source-observed handlers; entry into over/results not established by gameplay |

**Partial or missing evidence**: Unit assertions cover the pure rule only. Normal end-of-run transitions, physical input, pause/reset integration, rendering, numeric limits and owner intent are not verified by those tests. These gaps do not imply authorization to add mechanics. The later +3 implementation has actual unit and one replay evidence; unexercised edge cases remain unassessed.

**Prospective definition of done for validation** (not a completion claim):

- [ ] Execute the existing rule tests against the documented baseline and retain actual results.
- [ ] Verify start, distinct presses, repeat suppression, idle, pause priority/resume, retry and displayed score in the actual browser integration.
- [ ] Obtain owner clarification of unresolved intent and any desired numeric policy; retain unknowns until decided.

```

