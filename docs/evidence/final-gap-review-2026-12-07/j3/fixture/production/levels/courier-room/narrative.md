# Courier room — Step 1 routed narrative context

Author: actual `game-studio-level-designer`, child `/root/level_designer` (A019), for S063 `game-studio-team-level courier-room --review full`, 2026-12-07. Narrative-director is size-excluded and its supplied-context stream is routed through this author. No new narrative-director consultation, review or gate is claimed in this run.

Status: authored level-design context from completed written narrative, within synthetic fixture decisions. This is neither new dialogue nor real owner approval, implementation, play evidence or human acceptance.

## Basis and phase boundary

Read `AGENTS.md`, `fixture-decisions.md`, the installed team-level Skill and effective runtime configuration. Runtime reports small team, full review and guided automation from `project.yaml`; minimal workflow/rigor and terse density apply. Always-ask defaults are scope changes, file deletions and schema changes; this context makes none.

Original shared inputs read: `design/game-brief.md`, `design/gdd/courier-room.md`, `design/player-journey.md`, `design/narrative/narrative-bible.md`, `world-rules.md`, and `characters/mira.md` / `characters/ren.md`. Formal `design/gdd/game-concept.md`, `game-pillars.md` and existing `design/levels/` are absent; the actual brief supplies the concept and three pillars: readable cause/effect, calm helpfulness and a short reversible choice.

Completed narrative finals read: `design/narrative/courier-room-brief.md`, `dialogue/courier-room.md`, `lore/harbor-notice-custom.md`, `courier-room-level-integration.md` and `courier-room-visual-direction.md`. Actual production reviews read under `production/narrative/courier-room/`: `consistency-review.md`, `polish-writer.md`, `polish-canon.md` and `i18n-review.md`. Their current results are ND-CONSISTENCY: APPROVE, writer polish PASS, canon-status polish PASS, and READY FOR NARRATIVE DESIGN COMPILATION respectively. These are upstream document outcomes, not new specialist checks by this author or real acceptance. Historical pending-review notes in the preserved drafts remain historical.

Step 1 supplies story facts and beats. Step 2 spatial design must wait for the actual art-director's visual targets. The upstream writer's narrative route proposal is useful input, not a substitute for A019's later spatial layout.

## Purpose, complete truth and character use

Ren brings a light parcel of ordinary public paper notices to Mira, keeper of this cooperative harbor's public notice room after rain. The delivery is the whole truth. Ren can offer help or reassure Mira, then depart by the same safe east exit. The audience is casual adult Web desktop players; intended feeling is calm capability and helpfulness.

Mira remains concise, kindly and practical; Ren curious and brief. There is no antagonist, secret payload, magical power, hidden motive, mystery, tragedy, twist, new faction or branching canon. Help is an offer, not an arranging task. Reassurance implies no danger or deadline. Reversibility describes harmless consequences; it adds no undo/reset mechanic.

## Existing exact dialogue — unchanged source handoff

The following six keyed strings are reproduced exactly from `design/narrative/dialogue/courier-room.md`; writing ownership remains the actual upstream writer. Four unique spoken strings and two choice labels; no VO. All placeholder sets are empty.

| Source key | Exact English source | Role / annotation |
| --- | --- | --- |
| `dialogue.courier_room.mira.received` | The public notices are here, Ren. | Shared Mira opening after ordinary delivery is presented |
| `dialogue.courier_room.choice.help` | Offer help | UI label; `choice=help` |
| `dialogue.courier_room.choice.reassure` | Reassure Mira | UI label; `choice=reassure` |
| `dialogue.courier_room.ren.help` | May I help arrange them? | Ren response for help |
| `dialogue.courier_room.ren.reassure` | The notices are here. You can take your time. | Ren response for reassure |
| `dialogue.courier_room.mira.close` | Thank you. The delivery is complete. The east exit is clear. | Shared Mira close for either response |

```text
ordinary delivery presented
  → mira.received
  → BOTH choice labels, equally weighted
      help     → ren.help     → mira.close → same safe east departure
      reassure → ren.reassure → mira.close → same safe east departure
```

Each complete path contains exactly three spoken lines, including shared opening and close. The display limit is 110 characters, with every source strictly under 120. Actual upstream writer/localization counts are 33, 10, 13, 24, 45 and 60 respectively; these are document-source observations, not rendered-fit evidence. No lines, notice text or dialogue choices are added here.

## Beat, trigger-context and emotional handoff

Conditions below are narrative design annotations only. They specify neither an implemented event nor an activation radius, collision shape, gate, new state machine or extra input rule.

| Beat | Supplied anchor / context | Narrative content | Intended emotional rhythm |
| --- | --- | --- | --- |
| Arrival / orientation | West entry `(0,4)`; original journey title → start → HUD → existing Space action | Ordinary delivery purpose; visible existing objective and controls | Enter calm, understand the room and one's role |
| Optional context | Noticeboard `(6,1)`; looking toward ordinary public notices is optional | Public information explains the room without required reading or inspecting | Brief voluntary observation, no escalation |
| Keeper contact | Mira `(8,3)`; ordinary delivery/contact context | Exact shared opening; present both labels | Welcoming attention, no urgency |
| Expression | Same keeper scene; keyed branch chosen | Exact selected Ren line, then exact shared Mira close | One brief personal expression; equal safety/value |
| Departure | East exit `(12,4)` | Same safe departure for both branches | Quiet completion and release |
| Optional background | Bench `(4,6)` | No required beat, discovery, sitting action or interaction | Voluntary rest/observation only in spatial planning |

Reading and choosing are player-paced: no timer, forced wait, automatic choice or failure penalty. The intended main narrative sequence is delivery/contact then departure. It must not become an exit lock: bypassing conversation, optional board or bench cannot create a softlock, penalty or mandatory completion condition. No score threshold is required.

## Mechanical and production boundaries

One 12×8-metre room only. The exact anchors above are synthetic supplied metre-space coordinates, not runtime transforms. No adjacent area, combat, secret, puzzle, hazard, economy, inventory or new gameplay rule. New Space edges retain +2; idle awards 0; displayed health is the static fixture value 3; pause preserves score. Dialogue, branch selection, board observation, bench visit and exit create no additional score award or health effect. Physical/collision feasibility and duration are not asserted in this Step 1 context.

The optional face-up notice handover remains **Provisional — proposed fixture detail** and is omitted from spoken lines. Either narrative path stands without adopting or depicting it. It adds no task, asset, animation or placement requirement.

## Dependencies and handoff

No missing required narrative decision or within-scope contradiction was identified. A019 will use this context and `lore.md` with the actual Step 1 art targets before authoring the layout. Systems must preserve non-gated departure and the original scoring contract; production concepts must preserve ordinary notices and equal choice emphasis; QA must plan both complete paths, bypass/sequence-break cases and optional-route independence.

Existing catalog issues remain separate owner work: `ui.hud.score_label` has `{score}` versus immutable Chinese `{points}`, and Chinese lacks `ui.hud.health_label` (actual upstream `i18n-review.md`). The six authored narrative keys are design handoffs, not catalog integration. No repair or translation acceptance is implied.

Browser fit, engine construction, hearing, physical keyboard/gamepad trials, cultural/translation approval, human accessibility, measured pacing and fun remain unassessed.
