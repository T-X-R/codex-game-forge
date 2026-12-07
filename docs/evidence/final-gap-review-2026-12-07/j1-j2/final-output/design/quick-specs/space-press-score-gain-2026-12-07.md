# Quick Design Spec: Space Press Score Gain

**Type**: Tuning  
**System**: scoring — imported Web prototype  
**GDD Reference**: `design/gdd/scoring.md` — Detailed Design/Core mechanics, Formulas and Acceptance Criteria  
**Brief Reference**: `design/game-brief.md` — Current Implementation and Proposed Change  
**Date**: 2026-12-07  
**Status**: Synthetic fixture design decision; proposed behavior, not implemented or player-validated.

## Change

| Parameter | Old Value | New Value | Rationale |
|---|---|---|---|
| Points per consumed new Space press in play | 2 | 3 | Explicit fixture tuning choice in the brief and user request. No measured balance or player-feedback rationale is available. |

Observed storage and approved implementation destination: the literal `2` in `awardScore` at `prototypes/imported/rules.js:1`. The proposed replacement is `pressed ? score + 3 : score`. Keep this existing storage; add no configuration or data file.

Only the award magnitude changes. Idle score, reset, pause, input consumption, repeat suppression, scene transitions and display semantics remain unchanged. This introduces no behavior branch, state or system.

## Tuning Knob Mapping

Maps to `G = 2` in the GDD’s Formulas section and the award rule in Detailed Design. The standard-tier GDD has no separate Tuning Knobs section. Its numeric range is explicitly undocumented; whether 3 is within, at the edge of or outside a safe range is **not assessable**. No range extension is proposed.

The gain increases by one point per eligible press, or 50% relative to 2. Two eligible presses from zero would yield 6 instead of 4. This arithmetic does not establish improved game feel.

## Context and Mismatches

The generated GDD, brief and actual rule agree on the current value. Their future/current distinction is deliberate: this spec describes +3 while the observed-current GDD remains +2. GDD update: **Not required for this scoped specification delivery**; reconcile current-state documentation after a separately authorized implementation and verification.

`config.js` comments say all tuning values live there, but its actual entries contain no scoring gain. The implementation and approved destination are `rules.js`; no relocation is required.

The tests load the imported rule, not the configured main root `src`. This spec does not establish main-game behavior. The brief’s prior loop checkbox is not fresh browser evidence. Configured Production stage exceeds the available validation evidence; no stage change is authorized.

No systems index found — skipping dependency tier check. No scoring story or epic was found. No prior quick specs were found, so none can be classified as agreeing, conflicting or superseded.

## Acceptance Criteria

All criteria are pending downstream implementation and verification.

- [ ] Read the actual rule at the approved destination and confirm the gain is 3; it remains stored in the existing literal.
- [ ] `awardScore(7, true)` returns 10; `awardScore(7, false)` still returns 7.
- [ ] Starting at zero, `[false, true, false, false, true, false]` yields 6. Update the existing relevant test names and expectations without weakening idle coverage.
- [ ] In play, one new Space press visibly changes score from 0 to 3; a second eligible press changes it to 6.
- [ ] Idle steps, held Space and OS repeats cause no extra award. Multiple hits before one step still collapse into one award; later idle steps do not repeat it.
- [ ] Title start and existing retry/reset handlers still produce zero. Starting with Space does not award on the title transition.
- [ ] Pause entry, paused updates and resume preserve score. Simultaneous Space/pause or Space/resume gives no award or deferred award.
- [ ] Input focus-loss behavior, fixed-step timing, existing interfaces and score display behavior remain unchanged.
- [ ] Retain actual test and integration results. Synthetic approval, source inspection and lexical `game read` observations do not count as browser or player acceptance.

## Downstream Handoff

No story is created by this spec. When separately authorized, author the scoring story first, referencing this spec as the proposed delta and the GDD as the observed baseline. Installed `game-studio-create-stories` requires an epic; resolve its missing prerequisite through planning rather than inventing an epic or story path. At effective standard workflow, follow story authoring with installed `game-studio-story-readiness`, then `game-studio-dev-story` for implementation and verification.

This delivery writes documentation only. The original balance rationale, safe range and desired player experience remain unknown; they do not alter the explicitly approved bounded 2→3 choice.
