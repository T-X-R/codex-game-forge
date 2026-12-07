# HUD Design: Courier room

> **Status**: In Review — authored synthetic fixture specification; product acceptance unassessed
> **Author**: Codex coordinator /root, executing installed game-studio-ux-design hud; no specialist consultation required or claimed
> **Last Updated**: 2026-12-07
> **Game**: Courier room
> **Platform Targets**: Web desktop, keyboard/mouse primary; standard gamepad Full; touch None (runtime config, project.yaml)
> **Related GDDs**: design/gdd/courier-room.md — sole system in design/gdd/systems-index.md
> **Accessibility Tier**: Basic — committed synthetic fixture choice in design/accessibility-requirements.md
> **Style Reference**: design/art/art-bible.md §§4, 7; completed nine-section fixture direction
> **Template**: HUD Design
> **Journey Phase(s)**: start → read HUD → Space action → Mira dialogue → help/reassure → pause/resume or safe exit

All creative choices are synthetic test inputs, not real owner approval or human acceptance. This specifies the persistent gameplay overlay and its dialogue/pause integration contract, not a new menu system or level. Guided/minimal/terse authoring with full review and small team are observed settings, not promotions. Implementation, tests and acceptance are separate.

Source identities: AGENTS.md; fixture-decisions.md; design/game-brief.md; design/player-journey.md; the systems index and sole GDD above; design/accessibility-requirements.md; design/art/art-bible.md; completed S065 design/narrative/dialogue/courier-room.md and routed visual/level integration; docs/localization/courier-room-contract.md; assets/data/strings/{locales,string-context,strings-en,strings-zh-CN}.json. Compiled narrative completion headers supersede preserved historical pending notes. Native writer /root/writer (A049) authored dialogue; localization lead /root/j3_localization_lead (A021) authored the localization contract. This coordinator does not claim their roles.

Pattern decision: design/ux/interaction-patterns.md is ABSENT. Proceed with no claimed existing patterns; later UI programmer must document EVERY new pattern there before implementation completion. This invocation creates no pattern library. Audio implementation is concurrent, not an authoring dependency.

---

## 1. HUD Philosophy

**Relationship with information:** Minimal but present. Health, score and the delivery objective keep the cause and effect readable; pause and mute remain reachable without taking focus. Only the supplied dialogue adds contextual information. Calm helpfulness means no urgency animation, countdown, penalty or reward for choosing one response.

**Visibility principle:** SHOW the five required persistent groups; CONTEXTUAL for the one dialogue and its two choices. Hide unsupported systems rather than adding speculative widgets.

**Rule of Necessity:** An element earns its place when it communicates the supplied courier action, current fixture state, safe objective or a required control without obscuring the room. This is derived from fixture-decisions.md, the brief's three pillars and the player journey, not measured player research. UI budget and Basic accessibility constrain every later section.

---

## 2. Information Architecture

### 2.1 Full Information Inventory

System enumeration: design/gdd/systems-index.md and actual design/gdd/*.md contain ONE system GDD, courier-room.md; ONE UI Requirements section matched; ZERO unmatched systems. The brief and systems index are context, not extra systems. Its six requirements are mapped individually:

| GDD requirement | Information / contract | HUD coverage |
| --- | --- | --- |
| R1 | Labelled score reflects game state | Score group, read-only snapshot, +2 new Space edge and no idle award (§4) |
| R2 | Fixture health 3 with text and icon | Health group (§4), no combat/damage mechanic |
| R3 | Objective and keyed two-choice dialogue | Objective plus one dialogue block and two equal choices; both paths return to the same safe exit (§§4–5) |
| R4 | Pause/mute keyboard/gamepad | Pause/Resume and Mute/Unmute actions, exact focus/input map (§9) |
| R5 | Locale-keyed labels and named placeholders | Actual English keys, numeric values and fallback/overflow contract (§4); no raw key display |
| R6 | Noncolor focus and reduced motion | Visible outline, redundant text/icon, static transitions and OS preference (§10) |

Additional generated/presented information from this system and journey: current pause/mute state; game-action hint; Mira/Ren speaker and current line; branch choice; score confirmation; UI activation confirmation; transient unavailable data/loading/error; environmental courier/keeper/door/board/optional bench. No inventory, currency, network, monetization, map, timer, XP, ammo, combat, damage numbers, death, boss, music or VO exists in the supplied scope.

### 2.2 Categorization

The settled required five groups are Must Show; the supplied one-dialogue/two-choice scope is Contextual. No hidden category substitutes for health or required sound feedback.

| Information Type | Always Show | Contextual | On Demand | Hidden (environmental / diegetic) | Reasoning |
| --- | --- | --- | --- | --- | --- |
| Health, labelled value 3 + health cross | X | — | — | — | Required fixture state, never color alone |
| Labelled score + game-action hint | X | — | — | — | Visible cause/effect and controls on arrival |
| Delivery objective | X | — | — | — | Current purpose, safe exit never gated by score |
| Pause/Resume control and state | X | — | — | — | Reachable control; Resume label identifies paused state |
| Mute/Unmute control and state | X | — | — | — | Page-lifecycle mute; action label conveys current inverse state |
| Speaker/current dialogue line | — | X | — | — | One block while the supplied scene is presented; no VO dependency |
| Help / reassure choices | — | X | — | — | Two equal controls only at choice step, not extra rewards |
| Branch result and delivery completion | — | X | — | — | Authored Ren line and shared Mira close in same block |
| Score / UI confirmation | — | X | — | — | Existing score/action state changes, no extra toast |
| Loading, no-data or error indication | — | X | — | — | Replace affected existing group; never display stale invented data |
| Full overflowed score/objective/choice text | — | — | X | — | Focused read-only viewport permits complete reading (§9) |
| Courier / keeper / exit / board / optional bench | — | — | — | X | World silhouettes; no new HUD map or inspect action |
| Unsupported systems listed above | — | — | — | — | N/A: absent from game scope, not secretly headless systems |

Coverage: courier-room.md 6/6 UI requirements specified; ALL-system inventory 1/1. Dialogue is counted in overlay budgeting, while world triggers and separate title/start screens remain their existing owners' responsibility. There are no other saved UX screen specifications to reconcile.

---

## 3. Layout Zones

### 3.1 Zone Diagram

Coordinates are percentages of the supported 16:9 viewport. The 2% inset is a project layout prescription, not a platform certification limit. The chosen 10% top band is within the supplied ≤18%; bottom 20% leaves a continuous 70% play region.

```text
x 0                 22                60                  100
y 0  +------------------------------------------------------+
     | Health       Score + Space/A       Objective          |
 10  +------------------------------------------------------+
     |                                                      |
     |          CLEAR GAME WORLD — 70% height                |
     |          no HUD, crosshair, toast or modal             |
 80  +------------------------------------------------------+
     | contextual speaker + current dialogue line            |
93.5 | Help       Reassure             Pause/Resume  Mute     |
100  +------------------------------------------------------+
```

### 3.2 Zone Specification Table

| Zone Name | Screen Position | Safe Zone Compliant | Primary Elements | Max Simultaneous Elements | Notes |
| --- | --- | --- | --- | --- | --- |
| Top-left | x2–20%, y2–8%; x22–58%, y2–8% | Required 2% outer inset | Health; score with integrated action hint | 2 | One row; score/hint divide its group's width without extra widget |
| Top-right | x60–98%, y2–8% | Required 2% inset | Objective | 1 | Single-line reading viewport; full overflow access (§9) |
| Center play | x0–100%, y10–80% | Not an edge-control zone | No overlay | 0 | Entire middle 70% remains clear even in dialogue/pause |
| Dialogue strip | x2–98%, y80–92.5% | Required 2% side inset | One dialogue block | 1 | Three reading lines at baseline, speaker included |
| Action row | y93.5–98%; choices x2–32%, x34–64%; pause x66–81%; mute x83–98% | Required side/bottom 2% inset | Two choices; pause/resume; mute/unmute | 4 | Choices hidden outside choice step; pause/mute positions remain stable |

**Safe zone margins by platform**:

| Platform | Top | Bottom | Left | Right | Notes |
| --- | --- | --- | --- | --- | --- |
| Web desktop 1280×720 | 14.4px | 14.4px | 25.6px | 25.6px | 2% required; include focus ring inside each allocated region |
| Web desktop 960×540 | 10.8px | 10.8px | 19.2px | 19.2px | Same 2%; rounded pixel bounds must remain inside inset |

No console/mobile/TV target is claimed. Focus ring and internal padding are included in element bounds. Minimum action-row height is 24.3px at 960×540 (32.4px at 1280×720); required control hitbox fits that row. Text/scroll overflow stays inside its region; no element may grow into the middle 70%. Layout fit remains to be measured.

---

## 4. HUD Element Specifications

### 4.1 Element Overview Table

Sizes below are required bounds, not observed runtime fit. Priority 1 is highest; all eight elements are MUST KEEP while applicable. Every update is a static replacement by the next rendered UI frame after an authoritative snapshot/event is available; no number tween, fade, pulse or sound playback originates in UI.

| Element Name | Zone | Always Visible | Visibility Trigger | Data Source | Update Frequency | Max Size (% screen W) | Min Readable Size at 960×540 | Overlap Priority | Accessibility Alt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Health | Top-left | Yes in room | Room active, including pause | Read-only game health snapshot, fixture 3 | Snapshot change | 18% | 21px value, 24px health icon | 1 | Label + number + cross |
| Score + action hint | Top-left | Yes in room | Room active | Read-only game score snapshot; source-key hint | Snapshot / input-context change | 36% | 21px score, 18px hint | 1 | Labelled number, full-value overflow access |
| Objective | Top-right | Yes in room | Room active | Keyed objective from game/presentation snapshot | Snapshot / locale change | 38% | 21px | 1 | Explicit text, ochre optional accent |
| Pause/Resume | Action row | Yes in room | Room active | Authoritative game paused status | State change | 15% | 18px, hitbox ≥24px high | 1 | Bounded labelled button, focus outline |
| Mute/Unmute | Action row | Yes in room | Room active | Audio manager's read-only mute status | State change | 15% | 18px, hitbox ≥24px high | 1 | Action label + stable button state |
| Dialogue block | Dialogue strip | No | Current authored scene line | Read-only dialogue key + speaker metadata | Explicit dialogue step / locale change | 96% | 18px, line height 22.5px | 1 | Speaker name and text always visible |
| Help choice | Action row | No | Shared opening choice step | Keyed help choice; branch annotation | Scene step / locale change | 30% | 18px, hitbox ≥24px high | 1 | Equal labelled button, branch help |
| Reassure choice | Action row | No | Same choice step | Keyed reassure choice; branch annotation | Scene step / locale change | 30% | 18px, hitbox ≥24px high | 1 | Equal labelled button, branch reassure |

### 4.2 Element Detail Blocks

**Health**
- Visual description: cream cross from ui_health.svg, fixed orientation, labelled number on charcoal panel at background opacity 0.85.
- Data displayed: ui.hud.health_label with named numeric health; fixture displays 3, no invented maximum/bar/combat.
- Update behavior: static snapshot replacement, no animation.
- Urgency states: none in this fixture. Missing/invalid snapshot replaces value with the localized unavailable indication plus !; never invent 0 or death.
- Interaction: display only; no game mutation.
- Player customization: fixed location/scale/opacity (§11).

**Score + action hint**
- Visual description: cream labelled number; action hint shares this group, not a ninth widget. The supplied ui_courier_badge.svg may identify the courier here without replacing the score label.
- Data displayed: ui.hud.score_label with numeric score. Integrated ui.hud.action_hint shows Space / A to identify the existing game action. Score gets 60% and hint 40% of the group width.
- Update behavior: read-only game snapshot, +2 for each new Space action edge; no increase on idle or UI activation. A activation on the focused play area maps to that same action (§9).
- Urgency states: none. Missing/invalid score uses unavailable indication; never invent a score or hide a stale value as current.
- Interaction: display only except overflow reading; no score adjustment or restart control. Full score digits remain readable through the focusable horizontal viewport when needed; no ellipsis, scientific shortening or score cap.
- Player customization: fixed styling; numeric overflow scroll is view state only.

**Objective**
- Visual description: cream single-line keyed objective with ochre accent, in top-right region.
- Data displayed: ui.hud.objective_label = Deliver the notice. The supplied shared dialogue close communicates completion/safe exit; do not invent a second objective or gate departure.
- Update behavior: snapshot/key/locale change only; no automatic completion from a score threshold or colour change.
- Urgency states: none; loading/unavailable states replace the same group. Missing string uses localization fallback contract.
- Interaction: display only except full-text overflow reading.
- Player customization: fixed position and styling.

**Pause/Resume**
- Visual description: cream labelled rectangular button; active focus has an outline and inset marker, not color alone.
- Data displayed: ui.actions.pause while playing; ui.actions.resume while paused. The latter is the explicit paused-state cue; no separate pause modal/widget.
- Update behavior: label follows acknowledged game status; keep previous valid status until acknowledgement, disable duplicate activation while pending.
- Urgency states: none; if status/action is unavailable replace label with unavailable indication and disable, leaving mute and other valid controls usable.
- Interaction: request pause/resume through game.press or explicit event bus; preserve score and dialogue step. User-requested pause focuses Resume; resume returns to previous valid focus.
- Player customization: no relocation; fixed hitbox.

**Mute/Unmute**
- Visual description: same bounded cream control; muted state has ui.actions.unmute plus persistent selected/pressed marker, audible state ui.actions.mute.
- Data displayed: acknowledged audio-manager status, never inferred from whether sound happened.
- Update behavior: immediate acknowledged static label/state change; mute persists for this page lifecycle, including pause/dialogue.
- Urgency states: none; unavailable audio status gives unavailable disabled control, not a false muted claim.
- Interaction: explicit mute request; M shortcut or control activation. UI emits room:ui for accepted control activations; no direct tone playback. Audio owner controls gesture startup and mute.
- Player customization: mute on/off only; no cross-session storage requirement.

**Dialogue block**
- Visual description: cream speaker prefix plus current source-key line on one charcoal reading panel (0.85 opacity); no portrait or additional widget.
- Data displayed: exact four spoken strings/speakers from design/narrative/dialogue/courier-room.md. Help path: Mira received → Ren help → Mira close. Reassure path: Mira received → Ren reassure → Mira close. No VO is requested.
- Update behavior: player-paced, one current spoken line, no automatic timeout. Opening is held with two choices; selecting one shows its Ren response; explicit activate on the block advances to shared close; next activate closes. Focus moves to the block after choice selection, while the two choice controls disappear.
- Urgency states: no timer/penalty. Missing line/key replaces block with fallback/unavailable content; back closes safely, never blocks exit.
- Interaction: after choice, block is a reading/advance surface using Enter/A or pointer click. Opening does not advance past an unanswered choice. Esc/B dismisses scene without choosing and restores play focus. Pause retains exact line/branch on resume.
- Player customization: no subtitle toggle; essential text stays shown while scene is active.

**Help choice**
- Visual description: equal size, weight and cream treatment to reassurance; no ochre/teal treatment implies moral preference.
- Data displayed: dialogue.courier_room.choice.help = Offer help. ui.actions.help = Help is a separate short HUD source entry, not an extra simultaneous choice or replacement for the writer label.
- Update behavior: appears alongside reassurance on opening; hides after accepted selection. Shows unavailable disabled state if choice data is not valid.
- Urgency states: none, no auto-selection.
- Interaction: request choice=help through the game-owned dialogue action path; emits room:ui upon accepted activation. No points, health or extra task.
- Player customization: fixed button; overflow access if required.

**Reassure choice**
- Visual description: exactly equal treatment to help.
- Data displayed: dialogue.courier_room.choice.reassure = Reassure Mira; distinct short ui.actions.reassure = Reassure remains available source, not another widget.
- Update behavior/urgency/customization: same as help.
- Interaction: request choice=reassure, same safe reconverged close/exit; no reward/penalty or new canon.

### 4.3 Data, localization, events and unavailable states

Game owns score, health, pause and dialogue progression; audio manager owns mute; localization owner supplies active locale and formatted source text. These are logical read-only inputs, not assertions that corresponding engine APIs or state fields already exist. UI owns only focus, reading viewport offsets and presentation. Bind to read-only snapshots; use game.press or the explicit event bus for actions; NEVER write game.state. Later programmer must bind these requirements to actual APIs without changing src/rules.js or tests/scoring.test.mjs.

UI emits room:ui for accepted pause/resume/mute/dialogue activations with action identity and input origin; rejected/disabled/repeated held activation emits nothing. A game action remains the existing game action, not an extra UI activation/score event. Audio owner observes score_awarded and room:ui and owns cue production; no direct UI tone playback and no polling UI to infer a score.

**S069 producer schema clarification — 2026-12-07, actual UX owner /root/hud_ux:** Dispatch on window with CustomEvent name room:ui and a detail object containing exactly these three fields: type = 'ui_activate'; action = one of 'pause', 'resume', 'mute', 'unmute', 'dialogue-select', 'dialogue-advance', 'dialogue-dismiss'; origin = one of 'keyboard', 'mouse', 'gamepad'. Action names identify the acknowledged committed action, not the prior state or button label; both help/reassure selections use 'dialogue-select'. Preserve the initiating origin through acknowledgement. Emit once AFTER successful acknowledgement and its visible result; emit nothing for rejection, disabled controls, held repeats, focus/hover, reading scroll, passive snapshot changes or the existing Space/A gameplay action. Game-side dialogue opening is not a UI activation. For dialogue, use the actual roomDialogue.request result's accepted flag; dispatchEvent's Boolean is not an action acknowledgement. The audio consumer requires type only and ignores action/origin metadata, as clarified in production/audio/courier-room/integration-plan.md on this date; metadata never changes cue selection, mute/startup policy or playback count. No player-facing copy, new choice, cue or state ownership is introduced.

Locale authority: assets/data/strings/locales.json, string-context.json and docs/localization/courier-room-contract.md. Use existing source keys above with exact named placeholders {score}/{health}; callers supply raw integers for locale-aware formatting. English source has 15 present entries. zh-CN has only score with incompatible {points}; reject it and use configured English fallback, retaining diagnostics, not silent repair. All other missing Chinese keys use the same fallback. No translation acceptance is implied.

Required helper copy is specified here for later source-owner ingestion, NOT falsely claimed present: ui.hud.action_hint → Space / A (max16); ui.hud.loading → Loading… (max24); ui.hud.unavailable → Unavailable (max24), all with empty placeholder sets. Later UI must use locale lookups and these exact source keys after authorized English ingestion; no hardcoded runtime copy or source-table write in S075. Input glyph names in the mapping are device labels, not additional prose.

Each group starts with localized loading text if its input/catalog is pending. Valid data replaces it; missing/invalid value becomes ! plus unavailable in the SAME group, with developer diagnostic. Missing source/invalid interpolation displays the fixed [Missing text] supplied by localization configuration, never raw keys or braces. Disabled controls are skipped by focus traversal. The absence of dialogue/choices normally hides them; an active broken dialogue uses its same block, offers Esc/B return and never traps focus. No asynchronous spinner/toast or ninth element.

Character limits after numeric interpolation: score/health/action labels24, objective48, dialogue and writer choices110 (strictly under120). Do not truncate full digits to force24; report boundary overflow, keep complete text accessible in its bounded reading viewport, and preserve the scoring rule. Horizontal viewports do not move automatically or animate. Normal locale expansion reflows spoken text within three lines; if content exceeds those lines, the same block becomes manually vertically scrollable before explicit advance. No new panel or center overlap.

---

## 5. HUD States by Gameplay Context

All transitions are instant/static (0ms animation); acknowledged changes appear by the next UI render frame. Do not replay held activation when leaving pause/dialogue or reconnecting input.

| Context | Elements Shown | Elements Hidden | Elements Modified | Transition Into This State |
| --- | --- | --- | --- | --- |
| Exploration / default | Health, score/hint, objective, pause, mute (5) | Dialogue and two choices | None | Start/return to room; preserve play focus, HUD mount takes none |
| Dialogue opening / choice | Five persistent groups + one dialogue block + two choices (8) | None of required groups | Dialogue has opening, equal choices; scene-request focus goes to help | Game-owned scene presentation; no new trigger/radius invented |
| Dialogue response / shared close | Five groups + dialogue block (6) | Two choices | Focused block advances one line at a time via Enter/A or click | Accepted branch then explicit advance; no automatic reading timer |
| Paused from exploration | Same five groups (5) | Dialogue/choices absent | Pause label becomes Resume, focus Resume | Esc/Start or pause action; preserve score |
| Paused from dialogue | Same shown groups as suspended dialogue (6 or8) | No extra modal | Dialogue/choices remain readable but disabled; focus Resume, mute remains usable | User pause suspends exact branch/line; resume restores prior valid focus |
| Combat | N/A — no combat feature, no combat-only HUD | All combat widgets absent | N/A | No legal trigger in this fixture; do not add ammo/hit/death rules |
| Cutscene / cinematic | N/A — no cutscene, VO or camera sequence | No cinematic overlay | N/A | Supplied dialogue row covers the actual text encounter |
| Loading / partial no-data | Same persistent group slots, plus current valid scene slots | No new spinner/toast | Affected slot says keyed loading; actions without authority disabled | Pending snapshot/catalog; replace within same slot when available |
| Invalid / empty/error | Same required slots; active broken scene keeps one block | Normally absent scene and choices stay absent | ! + unavailable, or configured missing-text fallback; never substitute fake0 | Invalid/missing input or key; Esc/B still dismisses broken scene |
| Muted | Same element count as current context | None | Unmute label + selected marker, no direct sound | Acknowledged mute change; preserved for page lifecycle |
| Exit / existing title screens | No room HUD after room is left | All room groups | No stale dialogue or notification replay | Existing navigation owner removes room overlay; no new exit gate |

Density only changes for the existing dialogue step or leaving the room; pause/mute never add a widget. Unexpected low/zero health is a data inconsistency, not permission to add a damage, death or recovery state. Re-entering the room binds the current authoritative snapshot; the UI does not reset score or health.

---

## 6. Information Hierarchy

The priority decision was settled before layout in §§1–2: health/score first, objective next, controls reachable, contextual dialogue equally readable. No priority permits dropping a required fixture element.

| Element | Priority Tier | Reasoning | What Replaces It If Hidden |
| --- | --- | --- | --- |
| Health | MUST KEEP in room | Explicit fixture-model value, labelled cross | Nothing; hiding it is a defect |
| Score + action hint | MUST KEEP in room | Readable +2 cause/effect and arrival controls | Nothing; overflow viewport preserves full text |
| Objective | MUST KEEP in room | Required clear delivery purpose | Nothing; world door supplements text |
| Pause/Resume | MUST KEEP in room | Safe reversible interruption | Nothing; shortcuts supplement control |
| Mute/Unmute | MUST KEEP in room | Required auditory access and page state | Nothing; M supplements control |
| Dialogue block | MUST KEEP while current scene line exists; ALWAYS HIDE otherwise | Essential text, no audio substitute | Nothing while active; no substitute needed when scene absent |
| Help choice | MUST KEEP at choice step; ALWAYS HIDE otherwise | One of two equal actions | Nothing; never choose automatically |
| Reassure choice | MUST KEEP at choice step; ALWAYS HIDE otherwise | Other equally valid action | Nothing; never choose automatically |

Nonessential panel decoration is CAN HIDE; it is not an additional HUD element or information channel. There are no SHOULD KEEP extras in this bounded fixture. If an implementation exceeds budget, remove duplicate toasts/decorative extras first, then hide only context-inapplicable elements. Never silently drop a MUST KEEP item, shrink text below minimum or expand into the play region; report a specification deviation before integration.

---

## 7. Visual Budget

Fixture limits replace template examples (no automatic 12%/22%, 65% opacity, console margin or extra settings commitments).

| Budget Constraint | Limit | Measurement Method | Current Estimate | Status |
| --- | --- | --- | --- | --- |
| Simultaneous visible HUD elements | ≤8 | Count semantic widgets including paused/suspended dialogue; labels/icons/hints inside a group do not create widgets | Exploration5, dialogue choice8, response6, pause5/6/8 | Document allocation only; runtime unmeasured |
| HUD occupied screen area, exploration | ≤30% | Union of visible element bounding rectangles including panels/rings, divided by viewport area | Specified bounds ≤6.87% with five groups | To verify at both sizes |
| HUD occupied screen area, dialogue/paused | ≤30% | Same method, all shown groups counted even disabled | Choice state specified bounds ≤21.57% | To verify |
| Combat occupied area | N/A, no combat | Confirm no combat-only widgets exist | No combat state or budget expansion | Scope N/A, not a combat test pass |
| Top-band allocation | ≤18% fixture; chosen10% | All top groups contained in y0–10% | Health/score/objective y2–8% | Layout prescription |
| Continuous center play region | ≥70% height; zero HUD inside it | Confirm y10–80% clear across full width | 70% clear, center40% rectangle also clear | Layout prescription |
| Panel background opacity | Exactly0.85 | Background layer alpha only; foreground text/icons fully opaque | All reading/control panels | To verify compositing |
| Text contrast | Normal≥4.5:1, large≥3:1 | Measure actual cream text/composite background, including light and dark room patches | Palette prescription only | Not measured here |
| Minimum rendered size at 960×540 | Body/controls18px; values/objective21px; heading27px if used; icons24px from intrinsic32 | Inspect actual text/icon/control rectangles | Art §7 scaled guidance | Fit/glyph/readability unassessed |
| Assets/performance | SVG icons≤4096bytes each, intrinsic32×32; no particles; 60FPS target | Separate asset/performance owner evidence | Two existing specified icons, no new art | Not assessed by this document |

No full-width decorative top/footer background may turn reserved empty space into extra occupied area. Per-group backgrounds stay in their bounds. Text, icon, speaker label, focus ring, scrollbar and hint are parts of their containing widget; an independent toast or heading IS an extra element and is prohibited. Drop order: extra decoration/duplicate feedback first, context-inapplicable scene elements next; required current elements never dropped. A fit failure returns to UX authoring within supplied constraints.

---

## 8. Feedback & Notification Systems

There are ZERO standalone transient toasts, so score/UI sounds always have visible state without exceeding eight elements. The following table covers every in-scope feedback type, including transient focus/pressed feedback; durable state is not timed away.

| Notification Type | Trigger System | Screen Position | Duration (ms) | Animation In / Out | Max Simultaneous | Priority | Queue Behavior | Dismissible? |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Score awarded | Existing game action / score snapshot | Existing score group | Current value persists until next snapshot/room exit | 0/0, static number | 1 | High cause/effect | Never queued; latest authoritative score replaces prior, no summed UI reward or duplicate toast | No separate dismissal |
| UI activation | Accepted control request / room:ui | Activated existing control/block | Focus persists until focus moves; acknowledged action label/state persists until next state | 0/0 | 1 per affected control | High | Never queued; one event per accepted input edge; rejected/held duplicates suppressed | Focus changes explicitly |
| Pause/mute confirmation | Game pause / audio mute acknowledgement | Existing action label/state | Until next corresponding acknowledgement | 0/0 | 1 per control | High | Independent state updates coexist; latest acknowledged status replaces prior, no stale replay | Reverse by same control |
| Branch / delivery confirmation | Game-owned dialogue step | Existing dialogue block | Player-paced until explicit advance/back | 0/0 | 1 line block | High story | Authored sequence only; response then shared close, never merge or skip lines on simultaneous input | Enter/A advance; Esc/B back |
| Loading / unavailable / invalid text | Snapshot or localization adapter | Affected existing group | While condition unresolved | 0/0 | 1 replacement per affected group, still ≤8 groups | Critical within its group | Bypasses queue; invalid state preempts its stale data, recovery replaces it with valid latest data | No, except scene can be closed |

**Notification queue rules**:
1. No combat exists; no combat-held queue or post-combat release is applicable. No loot/XP/achievement/hazard notification systems are invented.
2. Same-frame score events coalesce visually to the latest authoritative cumulative value; every +2 remains game-owned. UI never computes extra awards. Simultaneous score, mute and dialogue updates occupy separate existing groups and coexist.
3. Error/unavailable replaces only the affected group's stale value immediately, never queues or hides another valid group. Dialogue lines are not notifications and cannot be merged with score/UI feedback.
4. Pause preserves current authoritative data/scene. While paused no gameplay action is requested; on resume show latest valid snapshot, not queued historic messages. Leaving the room discards pending presentation and viewport offsets; never replay them on title/re-entry.
5. Important sound alternatives: score_awarded → visible labelled score; ui_activate → visible focus/acknowledged control state or dialogue step. No VO/music/ambient cue is scoped. No auditory cue may be the sole carrier of state. Audio timing/gain implementation belongs to the concurrent audio owner, not this document.

---

## 9. Platform Adaptation

| Platform | Safe Zone | Resolution Range | Input Method | HUD-Specific Notes |
| --- | --- | --- | --- | --- |
| Web desktop | 2% each edge (§3) | Supported960×540 and1280×720; logical1280×720 | Keyboard/mouse primary; standard gamepad Full | Same element placement/count; scale artwork/typography0.75 at minimum; measure both sizes, no touch layout |
| Console/mobile/TV/ultrawide | N/A | Not claimed | Touch None | No certification/safe-area/device support inferred from Web or gamepad |

Only the two supplied sizes are acceptance targets; other aspect ratios are unassessed. No HUD editor/repositioning/profile storage or mobile/console variant is included in committed Basic scope.

**Exact input and routing map** (activation is on a new edge; ignore repeats and consume it once):

| Intent/context | Keyboard | Mouse | Standard gamepad | Routing / effect |
| --- | --- | --- | --- | --- |
| Focus traversal | Tab next; Shift+Tab previous | Click gives control focus; hover does not steal it | D-pad Down/Up next/previous; Left/Right same outside reading viewports | Skip hidden/disabled groups; visible outline |
| Activate focused control/line | Enter | Primary click | A | One requested UI action; acknowledged state, room:ui event |
| Existing game action while play area owns focus | Space | No new gameplay mouse binding | A | Map to existing Space action through game.press; +2 per new edge, idle0 |
| Pause from playing | Esc | Pause button | Start | Pause request; focus Resume after acknowledgement |
| Resume while paused | Esc | Resume button | Start or A on Resume | Restore exact game/scene and prior valid focus |
| Back during dialogue | Esc | No new dedicated back button | B | Dismiss scene without selecting a branch; return play focus, safe exit unchanged |
| Back from ordinary HUD focus | Esc pauses (global shortcut) | Click play area | B | B returns focus to play area; no score or branch |
| Mute toggle | M (playing/dialogue/paused) | Mute/Unmute button | A on Mute/Unmute | Request audio-manager toggle; page-lifecycle persistence |
| Read overflow, focused group/button | Left/Right scroll32 rendered px; Home/End to boundary | Horizontal wheel/scrollbar; dialogue wheel scrolls vertically | D-pad Left/Right scroll32px horizontally; for dialogue, previous/next reading page | Manual view only, no action/room:ui/score |
| Leave overflow / change focus | Tab/Shift+Tab | Click another valid target | D-pad Up/Down; B back | No focus trap, current data unchanged |

When a dialogue line exceeds three visible lines, Left/Right pages its vertical reading viewport; Enter/A still advances explicitly, never advances from a scroll input. Wheel/manual scrolling never creates a game action. Mouse-only choice/pause/mute paths all work without keyboard. The supplied Space-only game action is not replaced with a new mouse mechanic.

**Focus order and lifecycle**:
- Normal: optional overflowed score → optional overflowed objective → Pause → Mute. Nonoverflowed readouts are not extra tab stops.
- Choice: optional overflowed score/objective → Help → Reassure → Pause → Mute. After an explicitly initiated scene opens, focus Help; never auto-select it.
- Response/close: optional overflowed score/objective → dialogue reading/advance block → Pause → Mute.
- Paused: optional overflowed score/objective → Resume → Mute; suspended dialogue controls are disabled/skipped.
- HUD mount and passive score/locale updates preserve current focus. Pointer hover/input-device changes never reset it. Scene close resumes play focus; resume restores last enabled originating control/play surface. If a focused choice is removed, move to current dialogue block.
- Gamepad disconnect returns action ownership to keyboard/mouse without state mutation or replay; keyboard remains usable. Reconnect requires a fresh button edge. Losing page focus clears held-input latches and never queues a held action.

Space while a HUD control/reading surface owns focus is consumed without scoring or native duplicate button activation; Enter/A is the specified UI activation. Space gameplay edges are requested only in active play context, never paused/dialogue. Start/Esc pause takes precedence over dialogue dismissal if already paused. Inputs arriving together dispatch pause/back first and suppress same-frame gameplay/choice activation; mute may still update independently. No physical input testing is claimed.

---

## 10. Accessibility

Authority: design/accessibility-requirements.md commits Basic as a synthetic fixture choice; fixture-decisions.md supplies exact feature targets. This document matches those written targets. It does not assert tested compliance, certification, screen-reader support or human acceptance.

### 10.1 Colorblind Modes

The color-independent variant is the BASELINE for everyone; no additional color-filter menu is required by committed Basic.

| Element | Color-Only Information Risk | Colorblind Mode Fix |
| --- | --- | --- |
| Health | Tint could imply hidden health | Cream cross + Health label + numeric3; no color-only state |
| Score/hint | Teal confirmation could imply award | Labelled numeric score changes; input glyph hint remains explicit |
| Objective | Ochre could be sole goal signal | Literal keyed objective; world door outline supplements it |
| Pause/Resume | Color could encode pause | Label switches to Resume; explicit focus outline/marker |
| Mute/Unmute | Tint could encode mute | Unmute label and selected marker when muted |
| Dialogue block | Speaker colors could identify people | Literal Mira/Ren speaker name, not color; full text |
| Help choice | Accent could suggest preferred branch | Explicit Offer help label; same geometry/weight as reassurance |
| Reassure choice | Accent could suggest inferior branch | Explicit Reassure Mira label; same geometry/weight as help |
| Unavailable/invalid data within above groups | Red alone could mean error | ! plus localized unavailable/missing-text indication |

Normal text requires ≥4.5:1, large text ≥3:1 in ACTUAL composed reading surfaces. Cream #F7F0DE is fully opaque over charcoal #16212B background at0.85; ochre #D9A441 objective, teal #72C8B3 confirmation and red #E47777 error are supplementary accents. Slate #667A89 is nonessential support only. No palette pair calculation alone proves final contrast.

### 10.2 Text Scaling

Baseline at logical1280×720: body/controls24px, values/objective28px; state-heading36px if needed (no extra heading widget). At960×540:18/21/27px. Icons intrinsic32×32 render24×24 minimum. Body dialogue line height30 logical/22.5 minimum; button labels use one-line line height24 logical/18 minimum so padding/focus fits fixed row. Never shrink below baseline to hide overflow.

Committed Basic does not include a player text-scale setting, HUD editor or universal150% requirement. At125%/150%, no supported in-game setting exists: no assumed PASS, reflow guarantee or accepted risk substitution. Browser zoom/font overrides remain untested. Keep full data readable through the bounded manual reading viewports (§9), with no center encroachment.

| Element | 100% (baseline) | 125% | 150% | Overflow behavior |
| --- | --- | --- | --- | --- |
| Health | Required at both resolutions; untested | N/A — no setting committed | N/A — no setting committed | Label/value stay in group; missing data shown explicitly |
| Score/objective | Required; untested | N/A | N/A | Full text in focusable manual horizontal viewport, no lost digits |
| Pause/mute and choices | Required; untested | N/A | N/A | Full label manually horizontally readable when needed, activation unchanged |
| Dialogue | Required; untested | N/A | N/A | Three reading lines; natural wrap, manual vertical page/scroll if longer |

### 10.3 Motion Sensitivity

| Animation / Motion Element | Severity | Disabled by Reduced Motion Setting? | Replacement Behavior |
| --- | --- | --- | --- |
| Score/health/status changes | No decorative movement allowed | Always static; honor prefers-reduced-motion | Instant numeric/text update |
| Focus/choice/pause transition | No fade/flash/scale allowed | Always static; honor preference | Immediate outline/state at final position |
| Dialogue/notification change | No decorative motion allowed | Always static | Current text replaces previous; no autoplay scroll |
| Manual reading viewport | User-requested reading movement only | Never smooth/animated, including reduced motion | Direct offset/page change |

No glow, flashing, particles or full-screen motion. Important state still changes visibly when reduced motion is requested.

### 10.4 Subtitles Specification

- **Default setting:** essential dialogue text always ON when scene active; no VO/ambient speech exists, so no separate subtitle toggle/default decision or audio-sync feature is added.
- **Position:** dialogue strip x2–98%, y80–92.5%; left aligned, no center play overlay.
- **Max characters per line:** no universal per-rendered-line character limit is asserted; glyph width determines natural wrapping. The 110-code-point limit (strictly<120) applies to each source message text ALONE, excluding speaker metadata. Include the visible literal speaker prefix when measuring the combined block's rendered fit, never by subtracting it from the source-message budget. Preserve the full message and speaker identification through the same three-line/manual-overflow contract; do not shorten valid source copy.
- **Max simultaneous lines:** three reading lines in one block, current spoken string only; manual viewport pages overflow instead of clipping inaccessible content.
- **Speaker identification:** literal Mira or Ren derived from source metadata, not color; no placeholder name substitution needed.
- **Background:** same0.85 charcoal reading surface with measured contrast target.
- **Font size minimum:**24px logical,18px at960×540; no shrinking to fit.
- **Line break behavior:** use natural word/language breaks; CJK-aware line breaking must be checked later. Never truncate source or split grapheme clusters to satisfy a count.
- **Subtitle persistence:** player-paced until explicit selection/advance/back; no automatic timeout or spoken duration because no VO. Three spoken lines per complete branch; choice labels are separate.
- **Non-dialogue captions:** score_awarded and ui_activate have visual state alternatives (§8); no music/ambient/VO caption invented.

### 10.5 HUD Opacity and Visibility Controls

Template examples do not create a new Accessibility menu or settings commitment.

| Setting | Range | Default | Effect |
| --- | --- | --- | --- |
| Mute | On/Off | Audio manager's existing initial state; no forced autoplay | Keyed Mute/Unmute; persists within page lifecycle, including pause/dialogue |
| Motion reduction | OS prefers-reduced-motion | Follow OS preference | All decorative animation skipped; baseline already static |
| Panel opacity | Fixed0.85 | 0.85 | Not player adjustable |
| Text scale / HUD show-hide / reposition | Fixed100% / required visibility / fixed zones | As specified | Not player adjustable under committed Basic |
| Subtitle size/toggle | Baseline size; essential dialogue always shown while active |24 logical/18 minimum | No separate caption settings screen |
| Damage numbers/minimap/notification verbosity/high-contrast theme | N/A | N/A | Absent features, no hidden menu promises |

Keyboard and gamepad focus order is fully specified in §9. Every focused control/reading surface has a cream outline ≥2 rendered pixels plus inset marker within its bounds; never rely on tint or pointer hover. Readouts retain textual equivalents; meaningful icons get the same localized label in their accessible naming rather than an unlabeled glyph. These are implementation requirements, not a full screen-reader/navigation announcement contract. Full screen-reader and assistive-technology evidence is unavailable and unassessed.

---

## 11. Tuning Knobs

No speculative tuning panel or config write is authorized. Fixed values below are design constraints for later implementation; new settings need separate scope. Existing locale selection is an integration input, not an added HUD widget.

| Parameter | Current Value | Range | Effect of Increase | Effect of Decrease | Player Adjustable? | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Mute | Read audio manager status | On/Off | On silences cues | Off restores gesture-enabled audio | Yes, M or button | Persist within page lifecycle only; no forced initial playback |
| Motion reduction | OS preference | reduce / no-preference | reduce skips decorative motion | Baseline still static | Via OS | No new settings menu |
| HUD scale |100% at1280×720;75% viewport scale at960×540 | Fixed supported sizes | N/A | N/A | No | No hidden125/150% player knob |
| Panel background opacity |0.85 | Fixed0.85 | N/A | N/A | No | Foreground remains opaque |
| Safe inset |2% each edge | Fixed minimum2% | Reduces usable region if later changed | Below2% violates spec | No | Rings included |
| Top/center/footer allocation |10%/70%/20% | Fixed; fixture top≤18%, center≥70% | Cannot reduce center below70% | Cannot hide required data | No | No tuning beyond budget |
| Body/value font |24px/28px logical | Fixed minimums;18/21 rendered at960×540 | May require reading viewport | Below minimum violates spec | No | Headings36 logical if used inside existing group |
| Decorative transition duration |0ms | Fixed0ms | Adds prohibited decorative motion | N/A | No | State changes next UI render frame after data |
| Notification toasts / queue |0/0 | Fixed0 | Adds unrequested widgets | N/A | No | State feedback only |
| Dialogue hold |Until explicit player advance/back | No timed expiry | N/A | Timed expiry violates spec | Player-paced | No timeout knob |
| Reading scroll step |32 rendered px; dialogue page=visible block height | Fixed design prescription | Larger movement may skip visible content | More actions to read | Manual navigation only | Clamp to current text bounds, no automatic movement |
| HUD show/hide, per-element visibility, reposition, subtitle size |Required visibility/fixed layout/baseline size | No setting | N/A | N/A | No | Not committed Basic features |

Page reload persistence for mute, layout, profile, subtitle settings or locale is not promised by this HUD specification.

---

## 12. Acceptance Criteria

All boxes are UNEXECUTED implementation criteria. A document review may approve the written design without claiming these product checks passed.

**Layout & Visibility**
- [ ] At BOTH1280×720 and960×540, every visible element and focus ring stays at least2% inside each outer edge: respectively25.6/14.4px and19.2/10.8px horizontal/vertical. No overlapping element bounds.
- [ ] Health/score occupy top-left, objective top-right, all within y0–10% (fixture limit≤18%). No HUD covers y10–80% anywhere across the viewport: center70% height stays clear in exploration, dialogue and pause.
- [ ] Count all visible semantic groups: exploration5; dialogue opening8; response/close6; paused from those states5/8/6. No standalone toast, spinner, heading or duplicate choice creates a ninth group.
- [ ] Measure union of HUD rectangles, including panel backgrounds/rings, at both sizes: ≤30% viewport in exploration/dialogue/pause. Combat is N/A because absent; verify no ammo/combat/damage/death widgets were added. Panel background opacity is0.85 and foreground text/icons stay fully opaque.

**Per-Context Correctness**
- [ ] Initial health shows labelled3 plus health cross. From any known score S, one NEW Space gameplay edge shows S+2 by the next UI render after snapshot availability; holding it adds nothing until release/new edge, and idle adds0. UI activation, scrolling, dialogue choice, pause or mute never awards points.
- [ ] Normal room shows health, score with source-key Space/A hint, delivery objective, Pause and Mute/Unmute. Opening adds Mira's current line plus Offer help and Reassure Mira with equal visual treatment. Choosing either shows that Ren response, then shared Mira close under explicit player advance; exactly3 spoken lines/path, no timeout, penalty, task, health or reward change. The east exit remains safe regardless of branch/score.
- [ ] Pause from choice or response preserves current score/health/branch/line, keeps suspended content readable, disables its input and focuses Resume; resume restores prior enabled focus and exact scene. No held input replays on resume.
- [ ] Pending data/catalog shows keyed loading IN the affected existing slot; invalid/missing data shows ! plus unavailable, or configured [Missing text] for a missing source/parameter, never raw keys/braces/fake0. Invalid controls are disabled and skipped. Esc/B can close a broken scene without blocking play/exit.

**Accessibility & Inputs**
- [ ] Measure actual composed text contrast over light AND dark scene backgrounds: normal≥4.5:1, large≥3:1. At960×540, body/control text≥18px, values/objective≥21px, icons24×24px minimum; no shrink-to-fit. Palette membership alone is not a pass.
- [ ] In grayscale, health cross+number, labelled score/objective, Resume/Unmute state labels, speaker names, equal choice labels and ! error text still communicate all state. Every focus target has a ≥2-rendered-pixel outline plus inset marker, not tint alone.
- [ ] Keyboard-only: Tab/Shift+Tab traverses enabled HUD controls in documented order; Enter activates once, Esc backs from dialogue or pauses/resumes otherwise, Space acts only with active play focus, M toggles mute. Mouse click reaches both choices, pause/resume and mute; hover never steals focus. HUD mount and passive data updates do not steal focus.
- [ ] Standard gamepad-only: D-pad Down/Up traverses enabled controls, A activates (or performs one existing Space action with play focus), B backs/dismisses without branch selection, Start pauses/resumes. D-pad Left/Right reads focused overflow or traverses ordinary controls. Retain raw evidence and label deterministic simulation as simulation; do not claim physical-device testing from it.
- [ ] Enable prefers-reduced-motion: no fade, pulse, flash, automatic scroll, glow, full-screen movement or decorative animation occurs, and required state/text still updates. All important score/UI sound feedback has visible score/control/dialogue state even when muted.
- [ ] Toggle mute, enter dialogue, pause/resume: acknowledged mute state and Unmute label remain for the page lifecycle. Reload persistence is not required. UI emits accepted room:ui events only, never plays tones or writes game.state; verify existing score rules/tests remain unchanged.

**Notifications & Localization**
- [ ] Deliver multiple score/state updates in one render interval: latest authoritative score is displayed once with no extra award/toast; independent mute/scene updates coexist. Invalid data replaces only its own group immediately; no waiting queue. Dialogue lines never merge or auto-skip, pause holds the scene, exit removes presentation with no stale notification replay.
- [ ] Using actual en/zh-CN catalogs, resolve score/health named numeric placeholders through locale-aware formatting; reject Chinese {points} mismatch and missing translations to English fallback with diagnostics. Missing source/invalid parameter displays [Missing text], not raw keys. No Chinese byte changes or translated-acceptance claim.
- [ ] Verify all required helper keys are ingested by the source owner before UI completion: ui.hud.action_hint, ui.hud.loading, ui.hud.unavailable. All labels/objective/controls use source lookups. Check score/health/action24, objective48 and writer dialogue/choice110 code-point budgets after interpolation; never cap/truncate score digits to fit. Test boundary numeric values and30–40% expansion for planning, retain any length/fit issue rather than asserting universal fit.
- [ ] At both sizes, full overflowed score/objective/choice labels can be read by pointer, keyboard Left/Right/Home/End and gamepad Left/Right without changing state; dialogue beyond3 reading lines can be manually paged/scrolled, remains player-paced and keeps speaker identification. Changing locale rerenders labels/numbers from the same snapshots and preserves valid focus; font/CJK glyph and line-break checks require actual evidence.
- [ ] Later UI programmer records every new pattern in design/ux/interaction-patterns.md before implementation is called complete; no existing library is claimed. Disconnect/reconnect gamepad and lose/restore page focus: no score/branch corruption or held-button replay, keyboard/mouse still work.

Boss/death/respawn/cutscene/VO/minimap/hazard/combat queue/console-TV margins/HUD-editor150% settings tests are justified N/A for this supplied scope. No skipped unsupported feature is called PASS. Hearing, browser fit, assistive technology, physical devices, human accessibility, translation quality and fun require separate real evidence.

---

## 13. Open Questions

No consequential owner choice remains unresolved within supplied HUD scope. The rows below separate settled design from future delivery/evidence; future work is not a disguised owner sign-off.

| Question | Owner | Deadline | Resolution |
| --- | --- | --- | --- |
| Which existing patterns can be reused? | Coordinator / later UI programmer | Before implementation completion | RESOLVED choice: library absent; no reuse claimed. UI programmer documents every new pattern in design/ux/interaction-patterns.md |
| What is the platform/tier/layout/style/input scope? | Synthetic fixture inputs and committed documents | Settled before authoring | Web desktop960×540/1280×720; keyboard/mouse + standard gamepad Full, touch None; Basic; supplied palette/hierarchy; §§3/9/10 give bounded prescriptions |
| Are actual rendering, physical inputs and human access/fun accepted? | Later implementation/QA/human owners | Before claiming those outcomes | NOT ASSESSED; not missing design decisions. No browser/test/build/hardware/hearing/human acceptance performed here |
| Are helper source keys/runtime i18n ready? | Later authorized source/localization/UI owner | Before UI completion | Copy/keys settled in §4.3; three helper additions pending ingestion. Actual tables/fallback contract read; Chinese defects preserved, language/fit acceptance NOT ASSESSED |
| Is unbounded score guaranteed within24 characters? | Later UI/QA owner | Boundary-value layout verification | No universal fit claim; no scoring cap or digit truncation. Complete text remains available through required bounded reading viewport; retain/report overflow |
| Does concurrent audio block HUD authoring? | Audio owner / later integration coordinator | Integration only | NO; requirements consume events/status only. No audio implementation or hearing assessment claimed |

**Author cross-reference check (not UX review)**:
- ALL systems1/1; matched UI sections1/1; unmatched0; courier-room.md R1–R6 covered6/6 in §2 and detailed contracts.
- No existing patterns. New patterns to document later: Snapshot Status Group; Non-Stealing HUD Focus; Keyed Reversible Action Control; Player-Paced Two-Choice Dialogue; Bounded Manual Reading Viewport; Inline Unavailable Feedback. These are proposed local names only, not entries already present.
- Arrival/start, HUD/action, player-paced Mira branches, pause/resume and safe exit match design/player-journey.md and compiled narrative. No other saved UX screen files or navigation mismatch observed. Existing title/start/exit screens should link to this HUD if later specified; no related files changed.
- Basic feature targets addressed in §10; physical/assistive/human results unassessed. No text-scale/menu/screen-reader certification promise added.
- Health/score/objective/pause/mute/dialogue/choices all have loading/invalid/absent behavior (§4.3); no known missing empty-state contract.

**S075 authoring completion:** all13 template sections saved incrementally with canonical coordinator transactions; Complete for authored HUD scope, In Review for external validation. No Approved owner/status/stage promotion. Separate S076 read-only review is the next requested action; its report belongs in conversation, not this file/checkpoint.

**Later handoff only:** after an APPROVED actual UX review, installed game-studio-team-ui Visual Design precedes implementation coordination. Carry this file, the review's actual verdict, source identities, absent-library choice and all evidence limits. Stop this invocation after S076; no team-ui/roles/source implementation now.

---

