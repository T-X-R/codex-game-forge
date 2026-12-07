# Level: Courier room

S063 `game-studio-team-level courier-room --review full` — **COMPLETE: design and QA planning only**, 2026-12-07. Compiled by coordinator `/root` from the eight actual child artifacts listed below. All creative choices are synthetic fixture test input, never real owner approval or human acceptance. No game level was constructed or played.

## Quick Reference

- **Area/Region**: Public notice room in the supplied nonmagical cooperative harbor after rain.
- **Type**: Calm noncombat social room with optional observation.
- **Estimated Play Time**: Unknown / unmeasured; movement speed, implementation and reading time are unspecified.
- **Difficulty**: Not applicable; no combat, puzzle, hazard, failure condition or progression scale.
- **Prerequisite**: No room-level score, choice or optional-visit prerequisite. Arrival outside this room is unspecified and creates no adjacent-area dependency.
- **Status**: Layout — completed design compilation and QA plan; no graybox, art implementation, runtime or release acceptance.

The room is exactly **12×8m**, with west entry `(0,4)`, north noticeboard `(6,1)`, keeper Mira `(8,3)`, east exit `(12,4)` and optional bench `(4,6)`. There is **1 noncombat encounter and 0 combat encounters**. No adjacent areas, combat, secrets, puzzles, hazards, economy or added gameplay rules.

## Narrative Context

- **Story Moment**: Ren brings a light parcel of ordinary public paper notices to Mira, keeper of the notice room.
- **Narrative Purpose**: Confirm the ordinary delivery, offer help or reassurance, then leave through the same safe east exit. The delivery is the whole truth; no mystery, antagonist, hidden motive, power or reveal.
- **Emotional Target**: Calm orientation on arrival → welcoming attention during one short exchange → quiet completion on departure. Reading and choosing are player-paced.
- **Lore Discoveries**: The optional board supplies ordinary public-room context. The upstream face-up notice handover remains **Provisional — proposed fixture detail**, dispensable to comprehension and neither required nor newly depicted. History, ecology and broader faction organization are unspecified and unnecessary here.

Pillars retained from the actual brief: readable cause/effect, calm helpfulness, and a short reversible choice. Mira remains concise, kindly and practical; Ren curious and brief. “Reversible” means harmless consequences, without adding undo/reset mechanics. Bench observation adds no story event, sitting action or reward.

### Exact existing dialogue and beats

These are the existing writer's six strings, retained by A019's routed narrative output; the coordinator and level-designer did not author replacement dialogue. All placeholder sets are empty.

| Source key | Exact English source | Use |
| --- | --- | --- |
| `dialogue.courier_room.mira.received` | The public notices are here, Ren. | Shared Mira opening |
| `dialogue.courier_room.choice.help` | Offer help | UI label; `choice=help` |
| `dialogue.courier_room.choice.reassure` | Reassure Mira | UI label; `choice=reassure` |
| `dialogue.courier_room.ren.help` | May I help arrange them? | Help response |
| `dialogue.courier_room.ren.reassure` | The notices are here. You can take your time. | Reassure response |
| `dialogue.courier_room.mira.close` | Thank you. The delivery is complete. The east exit is clear. | Shared close |

Arrival preserves the existing title/start → read HUD → existing Space action journey beat, without a location or score gate. Optional board observation precedes the same keeper scene if chosen. Ordinary delivery/contact presents the shared opening, both equally weighted labels, the selected Ren line and shared close, then safe departure. Contact annotations are design context, not implemented triggers or numeric activation radii.

Each complete branch has exactly **three spoken lines**: receipt → selected response → shared close. Four unique spoken strings and two separate UI labels; no extra speech, board text, VO, arranging task, debt, branch advantage, timer or penalty. Every string must remain ≤110 displayed characters and strictly under 120 source characters; actual source counts and future rendered fit are distinct evidence.

## Layout

### Overview Map

Actual spatial author: native **A019 `game-studio-level-designer`, child `/root/level_designer`**. All nine role sections were authored in [layout.md](../../production/levels/courier-room/layout.md) after the saved art-director visual targets. The upstream writer's integration is narrative input, not a substitute layout.

Metres; northwest origin `(0,0)`, x increases east, y increases south; room `[0,12] × [0,8]`. Diagram reproduced from A019 is schematic; coordinate tables and polylines are authoritative. `S/E` entry/exit, `@` keeper, `!` story encounter, `N` board, `b` bench, `=` open two-way route intention, `:` optional detour. There are no combat/puzzle/loot/secret markers.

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

S and E each identify one boundary opening. The symbolic boundary labels do not add duplicate doors or outside areas.

| Fixed anchor | Exact supplied position | A019 proposed envelope / approach |
| --- | --- | --- |
| West entry | `(0,4)` | Opening y=3.2–4.8; interior A `(1,4)` |
| Noticeboard | `(6,1)` | x=5–7, y=0.65–1.35; observation n `(6,2.2)` |
| Mira | `(8,3)` | x=7.6–8.4, y=2.6–3.4; contact viewpoint C `(8,4.2)` |
| East exit | `(12,4)` | Opening y=3.2–4.8; interior F `(11,4)` |
| Optional bench | `(4,6)` | x=3–5, y=5.7–6.3; observation v `(4,4.9)` |

Reserve the proposed **1.2m clear design band**, 0.6m either side of internal route centerlines, with uncluttered joins. These footprints, 1.6m opening spans and clear bands are bounded spatial proposals, without built colliders, avatar-size assumptions or motor-accessibility certification. Boundary approaches need actual portal/collision verification. C is a viewpoint, not an interaction radius. Open floor remains freely traversable; drawn routes are neither rails nor new barriers.

### Critical Path

The intended content route is **S `(0,4)` → A `(1,4)` → J `(2,4.2)` → C `(8,4.2)` → D `(10,4)` → F `(11,4)` → E `(12,4)`**. Optional-route rejoin `(6.8,4.2)` lies on J→C.

1. Enter at S/A and identify Mira and the outlined east door together. Board stays north and bench south of the open central relation.
2. Follow A→J→C below Mira's envelope; approach the social scene without walking through the keeper.
3. Read the existing opening, choose help or reassure, then read the selected response and shared close.
4. Follow C→D→F→E for the same safe departure.

“Critical path” describes the intended delivery experience, **not an enforced access condition**. The open central route supports bypass and early departure before score, dialogue completion, choice, board or bench visits. No forced choice, lock, penalty or new repeat/undo policy is introduced. Backtracking stays open.

### Optional Paths

| Path | Exact proposed polyline | Access Requirement | Reward | Discovery Hint |
| --- | --- | --- | --- | --- |
| North board observation | J → `(3,2.2)` → n `(6,2.2)` → `(6.8,2.2)` → rejoin `(6.8,4.2)` → C | None; open, two-way floor; no inspect action | None; ordinary context only | Existing north grouped-paper board; secondary to keeper/goal |
| Bench-side observation | J → `(2.5,4.9)` → v `(4,4.9)` → `(6,4.9)` → same rejoin → C | None; no sitting interaction | None; voluntary observation/rest in pacing only | Quiet supporting bench south of v |
| Return / reversal | Reverse either detour or use its listed rejoin before C | None; no order/history requirement | None | Open central lane and distinct keeper/door |

Neither detour adds text, discovery state, reward, puzzle or encounter. Either, both in either order, or neither can be used. No secret path exists.

### Points of Interest

| Location | Type | Description | Purpose |
| --- | --- | --- | --- |
| S/A `(0,4)` / `(1,4)` | Arrival | Open west approach | Orient to keeper and safe departure together |
| N/n `(6,1)` / `(6,2.2)` | Optional context | Ordinary public noticeboard | Understand the room; reorient toward Mira, then door via rejoin |
| Rejoin `(6.8,4.2)` | Orientation / return | Both optional paths meet the main lane | Restore distinct keeper/door relation before C |
| Mira/C `(8,3)` / `(8,4.2)` | NC-01 | Existing keeper scene | Ordinary delivery and equal help/reassure expression |
| Bench/v `(4,6)` / `(4,4.9)` | Optional support | Quiet background bench | Voluntary observation without interaction/reward |
| F/E `(11,4)` / `(12,4)` | Departure | One outlined east goal door | Same safe departure, including bypass |

**Known board alignment:** Mira's proposed footprint intersects the direct n→door line. The plan does not claim unobstructed door visibility from n. It supplies n→Mira, then the open return to rejoin for separate keeper/door orientation. The actual art-director concepts and A019 routed review explicitly found this consistent with Step 1's sequential reorientation target. Rendered visibility still needs verification; no failed implementation or new risk was accepted.

## Encounters

### Combat Encounters

| ID | Position | Enemy Composition | Difficulty | Arena Notes |
| --- | --- | --- | --- | --- |
| None | Not applicable | No enemies; 0 combat encounters | Not applicable | No arena, spawn timing, gear requirement or combat progression |

### Non-Combat Encounters

| ID | Position | Type | Description | Solution Hint |
| --- | --- | --- | --- | --- |
| NC-01 | Mira `(8,3)`; viewpoint C `(8,4.2)` | Social delivery | Exact shared opening → help/reassure response → shared close; 1 encounter | Both responses equally safe; no puzzle or correct-choice test; exit stays available |

Board and bench are points of interest, not extra encounters. Health remains the displayed fixture value 3. No pickups, save-point placement, shops, loot tables, economy, status effects or added area mechanics.

## Pacing Chart

```text
Relative attention (qualitative design intent; not stress or measured time)
low       arrival/HUD ===== approach ===== [shared opening / choice / close] ==== exit
                                             gentle attention focus
optional             board observation ----> rejoin before C
optional             bench-side pause ------> rejoin before C
pressure  none throughout; no timer, failure, combat escalation or mandatory delay
```

Arrival establishes purpose; open space exposes the social destination and departure. Optional observation offers context or a voluntary pause. Reading NC-01 is the only attention focus, followed by quiet release toward the east exit. Both branches share this structure. Movement, reading, dwell time, perceived calm and fun are unmeasured.

## Audio Direction

| Zone/Moment | Music Track | Ambience | Key SFX |
| --- | --- | --- | --- |
| Existing admitted new gameplay score action, wherever eligible | None | None | `score_awarded`, from actual score action; visible updated score carries the information |
| Existing committed UI activation | None | None | `ui_activate`, via existing `room:ui`; accompanied by visible UI state |
| Entry, board, bench, keeper location, exit crossing | None | None | No new location/dialogue/departure cue |

Exactly two existing events; short soft triangle/sine palette with supplied 80ms/110ms durations and normalized per-event gain ceiling 0.12. Detailed mapping/envelopes and actual implementation stay with the separate audio owner. No VO, music, ambience, reverb, occlusion, new sound assets or hearing-dependent navigation. Preserve gesture-started WebAudio, no autoplay and page-lifecycle mute. -12dBFS remains an unmeasured target; no hearing or loudness acceptance is claimed.

## Visual Direction

- **Lighting**: Stable flat diffuse after-rain daylight; cool charcoal/slate support and warm cream/ochre focal forms. No simulated rig, wet reflection, time-of-day invention or adjacent-area comparison.
- **Color Palette**: Charcoal `#16212B` ground; cream `#F7F0DE` essential text/pictograms; ochre `#D9A441` goal; teal `#72C8B3` confirmation with text/icon; red `#E47777` plus `!` and text reserved for error/damage vocabulary without adding an event; slate `#667A89` nonessential support. Slate is not normal text or the sole critical boundary.
- **Mood Board References**: Supplied woodblock framing, paper-cut silhouettes, Swiss pictograms and railway wayfinding. These are fixture directions, with no external research/media or borrowed motifs.
- **Landmarks**: Ren circle/chevron; Mira rounded square/notice icon at `(8,3)`; outlined east goal door `(12,4)`; secondary north board `(6,1)`; quiet optional bench `(4,6)`. No decorative duplicate chevrons, health crosses or goal-like outlines.
- **Sight Lines**: A identifies Mira/door together; n identifies Mira then uses rejoin for door orientation; C separates keeper north and exit east; v retains open return; F identifies one safe goal. Actual projection, silhouette scale and HUD occlusion remain untested.

### Layout-specific production concepts and estimated asset list

The native art-director's [production-concepts.md](../../production/levels/courier-room/production-concepts.md) is a second pass from finalized layout, distinct from the pre-layout [visual-direction.md](../../production/levels/courier-room/visual-direction.md).

| Composition | Actual layout dependency | Production constraint |
| --- | --- | --- |
| Entrance A `(1,4)` | Central A→J→C, board north/bench south | Keep keeper/door visible together; sparse entry frame |
| Board n `(6,2.2)` | Board envelope and return via x=6.8 to rejoin | Group ordinary papers; no mandatory microtext, clue or false direct door sightline |
| Keeper C `(8,4.2)` | South of Mira, open continuation C→D→F | Separate all three silhouettes under dialogue; equal choices, no lock graphic |
| Bench v `(4,4.9)` | Bench south; return via `(6,4.9)` to rejoin | Quiet support, no prompt, healing/reward sign or animation |
| Exit F `(11,4)` | Opening at `(12,4)`, clear D→F→E | One outlined safe door; no bars, threshold effect or outside scene |

No VFX in any composition: no particles, glow, flashing, full-screen motion, weather effects, photorealism or camera spectacle.

| Asset / representation | Estimate / observed status | Boundary |
| --- | --- | --- |
| `assets/art/icons/ui_courier_badge.svg` | 1 existing delivered 32×32 SVG; 185 bytes in actual upstream pipeline record | Reusable immutable-source copy; parcel pictogram, not Ren's avatar |
| `assets/art/icons/ui_health.svg` | 1 existing delivered 32×32 SVG; 149 bytes in actual upstream pipeline record | Reusable immutable-source copy; accompanies displayed health 3 |
| Ren, Mira, east door, noticeboard, bench | Five existing conceptual representation needs; additional file/object count unknown | Not five commissioned or delivered art files; reuse flat geometric language |
| Room ground/framing, openings, UI surfaces | Shared representation language; actual engine allocation unknown | No extra texture, font, material family or exported-file request |

**Estimated list: two existing delivered UI SVGs plus conceptual room representations with unknown additional authored-file count. No new art delivery is authorized.** Earlier asset-spec pending counts are historical; pipeline delivery is not rendered acceptance. The deliberate malformed audit input remains untouched.

## Collectibles and Secrets

| Item | Location | Visibility | Hint | Required For |
| --- | --- | --- | --- | --- |
| None | Not applicable | No collectibles, loot or secrets | No hidden content/clues | Nothing; board/bench/custom are optional and unrewarded |

## Technical Notes

- **Estimated Object Count**: Unknown. Conceptual representations, viewpoints and anchors do not establish renderer object/asset counts.
- **Streaming Zones**: Not applicable to this bounded one-room design; no adjacent area or streaming system is introduced.
- **Performance Concerns**: Web2D, logical 1280×720; supported 960×540 and 1280×720; 60FPS target unmeasured. Engine version, memory/draw-call budgets and actual projection are unknown. No performance feasibility claim.
- **Required Systems**: Existing input/action, score, static health display, pause/mute, exact keyed dialogue and read-only HUD snapshots; existing two audio event routes. UI actions dispatch through `game.press` or explicit bus, never direct `game.state` mutation. No added area mechanics.

The actual native [systems.md](../../production/levels/courier-room/systems.md) preserves +2 for an admitted new gameplay Space edge, 0 on idle/held-without-new-edge, displayed health 3 and pause-preserved score. Choices, dialogue, routes, board, bench, custom and departure create no separate score/health effect or access requirement. Full score-domain limits are unspecified; no clamp, cap, frequency or score threshold is invented. The original scoring suite targets `prototypes/imported/rules.js`; static matching rule text does not establish live-room wiring or duplicate-event safety. No tests were run here.

### Accessibility findings and status

Actual reviewer: A019 `/root/level_designer`, routing the size-excluded accessibility stream and reviewing its own layout. **No independent accessibility-specialist review or passed Basic tier is claimed.** See [accessibility.md](../../production/levels/courier-room/accessibility.md).

**BLOCKING design findings: none identified. Accepted-unfixed accessibility gaps: none.** Production concepts and routed review were both inspected and use the same sequential board reorientation. Deferred checks below remain requirements; their classification does not make committed behavior optional.

| Finding / location | Design treatment | Resolution / remaining status |
| --- | --- | --- |
| Noncolor navigation A/n/rejoin/C/v/F | Distinct silhouettes/position, quiet board/bench, open return; board n→Mira then rejoin→door | Design treatment present; rendered recognition/occlusion and human orientation unassessed |
| Geometric/motor feasibility | Proposed bands/openings/footprints and interior approaches | Implementation verification deferred; no collision or motor-accessibility pass |
| Text contrast and focus, all UI | Cream essential text on charcoal; slate support only; visible focus required | Actual composite normal ≥4.5:1 / large ≥3:1 and every focus state unassessed; opaque palette arithmetic insufficient |
| HUD and choice readability | Health/score top-left, objective top-right, reachable pause/mute; equal choices | ≤8 groups, top band ≤18%, center ≥70%, opacity 0.85; actual fit/occlusion at both sizes unassessed |
| Physical actions | Supplied keyboard/mouse and standard gamepad paths | Physical-device results unassessed; simulations must be labelled separately |
| Motion | No decorative animation/effects requested | Honor `prefers-reduced-motion`; actual behavior unassessed |
| Important sound and mute | Visible score/UI state, silent navigation, page-lifecycle mute | Actual synchronization/mute/hearing unassessed |
| Cognitive/puzzle load | One short two-choice scene, no timer or puzzle | Studio >3 simultaneous puzzle-state trigger N/A; no universal cognitive or medical claim |

Keyboard: Enter activate, Esc back/pause, Tab focus, Space existing game action, M mute. Gamepad: A activate, B back, Start pause, D-pad focus. No movement bindings, touch support, new pattern library, full screen-reader coverage or certification are inferred. Five persistent UI groups plus one dialogue block and two choices total eight. Reduced motion, contrast, source-key lookup and focus must be verified in an actual candidate.

**RECOMMENDED verification**: all location/contrast/focus/input/fit/motion/visual-equivalent checks above. **NICE TO HAVE**: qualitative human observations of keeper/exit recognition after detours; no new feature or acceptance threshold. Any actual failed committed target must return to its responsible owner for correction and affected-point recheck; this compilation accepts no known failure.

### Cross-level dependencies, missing inputs and owner questions

- **Cross-level dependencies: none. UNRESOLVED adjacent areas: none.** Entry/exit stop at this room boundary; no adjacent level/path/destination is invented or recursively generated.
- Formal `design/gdd/game-concept.md`, `game-pillars.md` and prior level documents were absent; the actual minimal brief supplies concept/pillars. No missing required story/lore decision was identified. Broader history/ecology/factions remain unspecified without invented content.
- `design/registry/entities.yaml` is absent: systems used original owning GDD/fixture requirements, without claiming registry consistency. Engine version and numeric scene budgets are unavailable.
- Implementation owner must define metre/render mapping, avatar/collider, movement, contact activation, dismissal/back behavior and boundary handling within supplied constraints. C is not a trigger; no numeric play time or conversation-repeat policy is supplied.
- Art/UI/implementation owners must verify projection, silhouette separation, dialogue/HUD occlusion, focus, composite contrast and fit at both supported sizes. Audio owner retains real cue integration/hearing work.
- Existing locale findings remain open with their real localization owner: Chinese `ui.hud.score_label` uses `{points}` versus English `{score}`, and Chinese lacks `ui.hud.health_label`. Immutable translation repair is outside scope. Six authored narrative keys remain an integration handoff, without translated-fit approval.

### QA plan and future evidence

Native `/root/qa_tester` authored [courier-room-cases.md](../../production/qa/test-cases/courier-room-cases.md): **17 planned cases; 0 runtime cases executed; runtime/build result NOT ASSESSED**. Each case contains Precondition, Steps, Expected Result and Pass Criteria.

| Coverage | Actual planned cases |
| --- | --- |
| Geometry, portals, main/optional routes and sequence breaks | CR-01, CR-04, CR-05 |
| Both branches, exact source/key budgets, ordinary truth and scope | CR-02, CR-03, CR-09, CR-17 |
| Original score/held/idle, incidental awards and pause | CR-06, CR-07 |
| Noncolor viewpoints, HUD, composite contrast/focus and reduced motion | CR-08, CR-10, CR-11, CR-14 |
| Physical keyboard/mouse and standard gamepad | CR-12, CR-13 |
| Two audio events, silent equivalents and lifecycle mute | CR-15 |
| Existing locale findings | CR-16 |

The actual QA runtime query reports future Logic/Integration/Visual/UI evidence gates BLOCKING, Config/Data ADVISORY, smoke-check BLOCKING; source `derived:testing.strict`, defaults with strict overrides unset. These govern a later implemented build, not a passed or blocked execution of this document plan. Future visual evidence requires retained screenshots/named lead review; physical devices and human questions remain separate. The plan contains future completion criteria, pending build/evidence fields and an entirely unperformed area-playtest checklist. No old browser/test record is adopted as acceptance for this spatial design.

### Actual authorship, paths and five-step decisions

Active set was fixed by `team.size: small`: native level-designer, systems-designer, art-director and qa-tester. Review `full`, guided automation and team size came from actual `project.yaml` settings; no setting changed. Models/effort/permissions were inherited. Host capacity was three concurrent agents including coordinator: Step 1 and Step 4 used two actual child streams; dependent phases were sequenced. No extra director gate was spawned.

| Step / stream | Actual author / child identity | Actual saved artifact |
| --- | --- | --- |
| 1 narrative, excluded narrative-director routed through core | `game-studio-level-designer` A019 `/root/level_designer` | [narrative.md](../../production/levels/courier-room/narrative.md) |
| 1 world context, excluded world-builder routed through core | Same actual A019 child | [lore.md](../../production/levels/courier-room/lore.md) |
| 1 visual targets before layout | `game-studio-art-director` `/root/art_director` | [visual-direction.md](../../production/levels/courier-room/visual-direction.md) |
| 2 actual spatial layout and handoffs | `game-studio-level-designer` A019 `/root/level_designer` | [layout.md](../../production/levels/courier-room/layout.md) |
| 3 existing systems integration | `game-studio-systems-designer` `/root/systems_designer` | [systems.md](../../production/levels/courier-room/systems.md) |
| 4 layout-specific production concepts | `game-studio-art-director` `/root/art_director` | [production-concepts.md](../../production/levels/courier-room/production-concepts.md) |
| 4 excluded accessibility-specialist routed through core | `game-studio-level-designer` A019 `/root/level_designer` | [accessibility.md](../../production/levels/courier-room/accessibility.md) |
| 5 QA planning / document consistency inspection | `game-studio-qa-tester` `/root/qa_tester` | [courier-room-cases.md](../../production/qa/test-cases/courier-room-cases.md) |
| Final compilation only | Coordinator `/root` | `design/levels/courier-room.md` |

Excluded narrative/world/accessibility owners were explicitly routed through A019; their specialist review was not fabricated. Creative/technical/producer/phase-gate directors were outside this roster. Existing written narrative authorship and the Provisional lore author remain upstream, without new canon, style or game-wide mechanic authority being inferred from routing.

Step decisions: (1) inspected actual narrative/lore/visual targets, no blocker, then handed targets to A019; (2) inspected actual layout including board sightline limit and no adjacency, then handed to systems; (3) inspected actual systems integration, no new rule/blocker, then launched both Step 4 streams; (4) inspected both concepts and routed accessibility, no BLOCKING finding or accepted-unfixed gap, then dispatched QA; (5) inspected actual 17-case QA artifact, no in-scope document blocker, then compiled this final. No owner correction or risk-acceptance override was needed.

**Observed result: S063 COMPLETE for the required saved design/QA outputs. A019 completed actual spatial authorship, routes, landmarks, pacing and handoffs, plus explicitly routed context/accessibility.** Neither result establishes engine construction, collision/navigation feasibility, rendered/hearing/physical-input results, measured performance/pacing, cultural/translation approval, human accessibility, fun, release readiness or actual creative-owner acceptance.

Recommended next review: `$game-studio-design-review design/levels/courier-room.md` in a fresh chat/session without this authoring history. Installed `$game-studio-dev-story` and `$game-studio-qa-plan` are later implementation/QA workflow destinations, not actions run here. No automatic implementation, stage transition, checkpoint/config/runtime change, commit, external communication or publication occurred.
