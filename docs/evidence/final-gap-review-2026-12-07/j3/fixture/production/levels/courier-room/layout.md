# Courier room — A019 spatial layout

Author: actual native `game-studio-level-designer`, child `/root/level_designer` (A019), Step 2 of S063 `game-studio-team-level courier-room --review full`, 2026-12-07. Model/effort/permissions inherited. Actual spatial authorship follows completed Step 1 inputs; it is not the upstream writer's integration copied as a layout substitute.

Status: **Layout — design document only**. All creative decisions are synthetic test input. The geometric envelopes below are bounded spatial proposals inside the fixed fixture, not constructed geometry, collision certification, engine playability or human acceptance.

## 1. Level name and theme

**Courier room**: one calm public-notice delivery room in a nonmagical cooperative harbor after rain. Ren brings ordinary paper notices to keeper Mira; help and reassurance are equally safe expressions before the same east departure. Readable cause/effect, calm helpfulness and a short reversible choice govern the space. No mystery or different hidden truth.

Read the original shared inputs and completed narrative finals recorded in `narrative.md` / `lore.md`. Before choosing this geometry, read the complete actual art-director `production/levels/courier-room/visual-direction.md`: distinct circle/chevron courier, rounded-square/notice keeper, outlined goal door; open west-to-keeper/exit relation; board secondary; bench quiet; no decorative competing symbols, occluders or dramatic chokepoints. The following plan explicitly serves those targets.

Runtime `engine inspect` resolves Web/JavaScript, code `src`, tests `tests` from `project.yaml`, assets `assets` from engine table; version unset, execution NOT ASSESSED. Small/full/guided settings and scoped document authorization are unchanged. No engine or shared-state write is made.

## 2. Estimated play time

**Unknown / unmeasured.** Movement speed, avatar/collider dimensions, reading time, trigger behavior and implementation are not supplied. No numeric duration or travel-time claim is inferred from the room's dimensions. Intended rhythm is one short, player-paced encounter with optional observation, no timer or forced delay.

## 3. Layout diagram, geometry and orientation

### Coordinate convention and supplied anchors

Metres; origin `(0,0)` northwest, x increases east to 12, y increases south to 8. Room boundary is `[0,12] × [0,8]`. Anchors retain the exact supplied positions; proposed approach points deliberately do not stand inside a person or prop.

| Anchor | Exact supplied coordinate | Proposed plan footprint / approach intent |
| --- | --- | --- |
| West entry S | `(0,4)` | Boundary opening centred on anchor; proposed opening span y=3.2–4.8, interior approach `(1,4)` |
| North noticeboard N | `(6,1)` | Supporting rectangle x=5–7, y=0.65–1.35; observe from `(6,2.2)` south of it |
| Keeper Mira @ | `(8,3)` | Rounded-square envelope x=7.6–8.4, y=2.6–3.4; intended contact/view position C=`(8,4.2)` south of Mira |
| East exit E | `(12,4)` | Boundary opening centred on anchor; proposed opening span y=3.2–4.8, interior approach `(11,4)` |
| Optional bench b | `(4,6)` | Quiet support rectangle x=3–5, y=5.7–6.3; optional observation from `(4,4.9)` north of bench |

Footprints/opening spans are A019 layout proposals, not new asset specifications or gameplay rules. The centre-to-centre difference between C and Mira is not an interaction radius. Door anchors on the boundary are handoff markers; actual portal transitions and avatar-safe crossing need the later implementation owner. No outside area is defined.

### Top-down navigation diagram

Diagram is schematic; the coordinate and polyline tables are authoritative. `=` means open two-way route intention, not a physical rail. `:` is optional detour; `!` is the sole story encounter. There are no combat, puzzle, reward or secret symbols because none applies.

```text
                         NORTH / y=0
        x=0               x=6                          x=12
        +------------------------------------------------+
 y=1    |                    [N (6,1)]                   |
 y=2.2  |          :=========n====:                      |
        |          :              :   [@ Mira (8,3)]     |
        |          :              :                      |
 y=4  S=(0,4)=A===J================:===C!=====D===F=(12,4)=E
        |        (2,4.2)        (6.8,4.2) (8,4.2)        |
 y=4.9  |          :====v==========:                      |
        |             (4,4.9)                            |
 y=6    |              [b (4,6)]                         |
        |                                                |
 y=8    +------------------------------------------------+
                         SOUTH
```

Exact main chain: S `(0,4)` → A `(1,4)` → J `(2,4.2)` → C `(8,4.2)` → D `(10,4)` → F `(11,4)` → E `(12,4)`. Rejoin `(6.8,4.2)` lies on J→C. The map's boundary labels are symbolic; S and E each denote one supplied opening, not duplicated doors.

### Clear route bands and orientation intent

Reserve a **1.2m-wide clear design band**, 0.6m either side of the listed internal route centre lines, with uncluttered joins. It is negative-space guidance, not an avatar-width rule or proven accessible clearance. The main band lies below Mira, south of the board and north of the bench. Board/bench detour bands avoid their proposed prop footprints. No additional partition, clutter, step, bottleneck or one-way segment is introduced. Boundary approach bands terminate at their proposed centred openings; do not interpret a centreline touching x=0/12 as a collision-tested portal crossing.

| Viewpoint | Required orientation / open relation | Plan treatment |
| --- | --- | --- |
| A `(1,4)` / arrival | Mira `(8,3)` and safe east door `(12,4)` recognizable together | Keep central/northeast negative space open; board remains north, bench south, neither in the direct sightline |
| n `(6,2.2)` / board observation | Reorient toward keeper southeast, then toward the east door on rejoining | Keep n→Mira clear; follow the open return at x=6.8 to `(6.8,4.2)`, where both Mira and door separate. Mira's footprint intersects the direct n→door line, so simultaneous unobstructed visibility from n is not asserted. Do not turn board into an exit-like outlined rectangle. |
| C `(8,4.2)` / keeper contact | Mira north of player and exit to east remain separately recognizable | Leave Mira's contour clear; route continues east below it; dialogue framing must preserve orientation |
| v `(4,4.9)` / bench vicinity | Return northeast/east toward Mira and door | Bench lies behind/south of observation point, away from main lane; open return via `(6,4.9)` to `(6.8,4.2)` |
| F `(11,4)` / exit approach | Unambiguous outlined departure at `(12,4)` | Sparse support; no competing goal outlines, locks or opaque foreground |

These are design-space sightline relations, not tested camera visibility or occlusion measurements. Fixed room-wide view, HUD scale/compositing and actual silhouette sizes remain implementation checks. Keep supplied flat diffuse after-rain daylight stable; use six exact palette values from `visual-direction.md`, with shapes/icons/labels conveying meaning independently of color. No sound is required for direction. No decoration duplicates courier chevrons, health crosses or goal-door outlines.

## 4. Critical path — intended content sequence, free exit access

1. Enter at S, move to A, orient to Mira and east door. Preserve the original journey's title/start, read-HUD, existing Space action beat; this plan adds no scoring location trigger or gate.
2. Follow A→J→C through clear central space. At C face/attend to Mira at the exact fixed `(8,3)` anchor; do not require movement through Mira's envelope. The actual contact/activation mechanism is not specified here.
3. The intended encounter presents the exact existing opening, both equal choices, the selected Ren line and shared Mira close from `narrative.md`. Reading and choice set their own pace.
4. Continue C→D→F→E for the same safe departure after either choice.

“Critical” describes the authored delivery-and-conversation experience, **not an enforced completion gate**. A player can use the same open central route to exit without choosing, inspecting the board, visiting the bench or reaching any score. No physical barrier, scripted lock, forced dialogue capture, auto-choice or punishment is permitted by this plan. The central route also supplies a direct bypass. Backtracking remains open; optional routes rejoin before C without adding a task.

## 5. Optional paths and exploration

| Path | Exact proposed polyline / rejoin | Access requirement | Purpose / reward |
| --- | --- | --- | --- |
| North board observation | J `(2,4.2)` → `(3,2.2)` → n `(6,2.2)` → `(6.8,2.2)` → `(6.8,4.2)` → C | None; two-way open floor; no inspect action | Ordinary public-notice context only; no score, item, clue or extra text |
| Bench-side observation/rest | J `(2,4.2)` → `(2.5,4.9)` → v `(4,4.9)` → `(6,4.9)` → `(6.8,4.2)` → C | None; optional position north of support prop, no sitting interaction | Voluntary quiet observation; no mechanic or reward |
| Return after either detour | Reverse the chosen path or use its listed rejoin into J→C | None | Same conversation opportunity and same safe east departure; no sequence dependency |

The board route stays south of its footprint and west of Mira before returning to the main band. The bench route stays north of its footprint and below the main band before rejoining. Both are open deviations within this room, not corridors with barriers. Walking directly across other unobstructed floor is not prohibited. No secret path, collectible, hidden area, puzzle, hazard, loot or additional encounter exists. The Provisional handover custom stays optional context; it creates no discovery route.

## 6. Encounter list

| ID | Type / position | Composition and intended use | Difficulty / progression |
| --- | --- | --- | --- |
| NC-01 | Single noncombat social encounter; Mira `(8,3)`, player-facing position C `(8,4.2)` | Existing ordinary delivery; one opening, help/reassure, selected Ren line, shared close | N/A — no danger, challenge curve, expected level/gear or failure state |

**Count: 1 noncombat encounter; 0 combat encounters.** Board and bench are optional points of interest, not extra conversations or encounters. No enemies, spawning, arena, combat resource, pickup, shop, save point, encounter formula or progression requirement applies. Health remains displayed fixture value 3.

## 7. Pacing chart

```text
Relative attention (qualitative design intent; not stress or measured time)
low       arrival/HUD ===== approach ===== [shared opening / choice / close] ==== exit
                                             gentle attention focus
optional             board observation ----> rejoin before C
optional             bench-side pause ------> rejoin before C
pressure  none throughout; no timer, failure, combat escalation or mandatory delay
```

Arrival establishes purpose; broad open space lets the player see the social destination and departure together. Optional observation adds room context or a voluntary pause. NC-01 is the only focus peak, produced by reading a short exchange rather than increased threat. The shared close releases attention toward the clearly visible east door. Both branches have the same pacing structure. The route remains reversible in traversal and harmless in consequence; no new undo feature. Human perception, dwell times and actual reading/movement pacing remain unmeasured.

## 8. Narrative beats and truth

At arrival, Ren's ordinary notice delivery is the visible purpose. Optional north-board context identifies the public room. At Mira, the shared receipt confirms the public notices; the player expresses help or reassurance; the shared close confirms delivery and clear east exit. Departure completes the same modest errand. Bench adds no narrative event.

Use the **exact six source strings and keys in `narrative.md` / `design/narrative/dialogue/courier-room.md`**. Each complete choice path is exactly three spoken lines; no new lines, board text, branch, obligation or canon fork. No timer, threat, failure penalty, hidden payload, mystery, power, new faction or tragedy. Face-up handover remains the upstream author's single **Provisional — proposed fixture detail**; this layout neither requires nor depicts it.

## 9. Music / audio cues

| Moment / existing event | Music / ambience / VO | Cue boundary and visual equivalent |
| --- | --- | --- |
| Existing new score action — `score_awarded` | None | Existing soft short triangle/sine palette, 80ms/110ms supplied pair, normalized per-event gain ≤0.12; actual score event only, accompanied by visible score state |
| Existing committed UI activation — `ui_activate` | None | Existing soft short triangle/sine palette, same supplied pair/ceiling; existing `room:ui` integration only, accompanied by visible UI state |
| Entry, board, bench, conversation location or exit crossing | None | **No new location, dialogue, ambience or departure cue/trigger** |

Exactly two source event names are carried; detailed audio mapping/envelopes belong to the actual audio workflow. No score event is attached to choosing, observing or leaving. Preserve gesture-started WebAudio, no autoplay, page-lifecycle mute and visual information independent of hearing. -12dBFS and 60FPS remain design targets, not measurements. This layout does not claim listening or audio-code integration.

## Downstream owner handoffs and validation limits

| Owner / stream | Concrete handoff from this layout |
| --- | --- |
| Systems-designer, Step 3 | Preserve original +2 new Space-edge / idle 0 / static health 3 and pause behavior; no location/dialogue/route award, threshold, exit lock, resource, hazard, enemy or economy. Review NC-01 and bypass/optional-route order without inventing rules. |
| Art-director, Step 4 production concepts | Compose arrival A, board n, contact C, bench v and exit F around the actual envelopes and sightline table. Keep separate silhouettes and open centre; define shared versus unique requirements without producing new assets. Check no layout conflict with Step 1 targets. |
| A019 routed accessibility, Step 4 | Review noncolor orientation at A/n/C/v/F, UI obscuration and equal choices; carry Basic targets and flag actual design blockers without pretending specialist or human testing. |
| QA-tester, Step 5 | Plan both branches, central bypass before choice/score, both detour rejoins and reversal, edge/portal approaches, pause/mute and focus/overflow at both supported sizes. Later owner must verify actual avatar/collider size, opening clearance, scene bounds and visibility; planned 1.2m bands are not passed tests. |

UI constraints remain ≤8 groups, top band ≤18% height, center play region ≥70%, background opacity 0.85 at logical 1280×720 and supported 960×540 / 1280×720. No added world marker becomes a ninth HUD widget. Keyed objective/controls and exact narrative keys remain source-catalog handoffs. Existing immutable Chinese missing-key/placeholder findings remain outside this layout's repair scope.

**Cross-level dependencies: none. UNRESOLVED adjacent areas: none.** Entry/exit stop at this room boundary; no adjacent document is referenced or invented. No within-scope BLOCKING layout conflict or consequential new choice was found. Proposed footprint/band geometry is bounded level-authoring detail, with real implementation checks pending rather than new accepted gameplay risk.

No game level, code, collision/navmesh, assets, catalog, configuration, checkpoint or acceptance status was changed. Engine build, runtime route/collision/sightline verification, screenshots/contrast compositing, physical input, hearing, performance, cultural/translation approval, human accessibility, measured pacing and fun remain unassessed. This document cannot be called built, played or accepted.
