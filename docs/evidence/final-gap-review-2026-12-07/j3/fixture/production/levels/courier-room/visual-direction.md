# Courier room — Step 1 visual targets

Author: actual native `game-studio-art-director`, child `/root/art_director`, for S063 `game-studio-team-level courier-room --review full`, 2026-12-07. Model, effort and permissions inherited. This is initial visual direction supplied **before** A019 spatial layout, not the later layout-specific production-concept pass or a director gate.

## Authority and observed inputs

All creative direction is synthetic fixture test input. No real owner approval, human acceptance, generated artwork or engine construction is claimed. Read `AGENTS.md`, `fixture-decisions.md`, installed team-level Skill, `design/game-brief.md`, `design/gdd/courier-room.md`, completed `design/art/art-bible.md`, `design/assets/specs/courier-room-assets.md`, and `production/art/pipeline-report.md`. Read completed narrative finals: `design/narrative/courier-room-brief.md`, `courier-room-level-integration.md`, `courier-room-visual-direction.md`, `dialogue/courier-room.md`, and `lore/harbor-notice-custom.md`.

Effective runtime config: `team.size=small`, review `full`, automation `guided`, all from `project.yaml`; explicit invocation also requests full. Always-ask defaults are scope changes, file deletions and schema changes; none is needed. Runtime `engine inspect` resolves Web/JavaScript, `src` and `tests` from project config, `assets` from engine table. Engine version is unset. This is directory/config evidence only.

The narrative finals record completed S065 document consistency/polish, retaining historical draft notes beneath their current compilation banner. Their visual/layout text was writer-routed; this actual art-direction pass neither impersonates that writer nor retroactively adds art review to S065. The face-up handover custom remains **Provisional — proposed fixture detail**, optional and not a new required depiction.

The asset specification's zero-delivered count is a drafting-time snapshot. The later actual pipeline report records two delivered source-preserving SVG copies and six passing focused pipeline tests: `assets/art/icons/ui_courier_badge.svg` (185 bytes), `ui_health.svg` (149 bytes), both 32×32. These are report observations, not tests rerun here or rendered visual inspection. No additional icon, room art, image-generation call or asset repair is authorized.

## Visual intent and fixed spatial anchors

Make ordinary public-notice delivery readable in a calm, warm, practical room. Use flat warm paper-cut geometric silhouettes, with no threat, mystery or hidden payload. Readable cause/effect comes from distinct people/goal contours and explicit state. Calm helpfulness comes from sparse framing and stable light. Equal help/reassure presentation preserves the short harmless choice and the same safe departure.

| Fixed anchor | Coordinate, metres | Required visual identity / attention role |
| --- | --- | --- |
| West entry | `(0,4)` | Quiet open arrival frame; must reveal the room's people and departure direction without a visual barrier. |
| North noticeboard | `(6,1)` | Broad rectangular board with grouped ordinary paper shapes; secondary contextual landmark, never a clue, mandatory interaction or competing goal door. |
| Keeper Mira | `(8,3)` | Rounded square with notice icon; stable social destination, clearly distinct from Ren. |
| East exit | `(12,4)` | Outlined rectangular goal door; primary departure landmark, recognizably safe/open and not barred. |
| Optional bench | `(4,6)` | Quiet supporting flat mass; visibly optional background, never a required stop or new interaction. |

Room is exactly 12×8m. Coordinates are supplied design anchors, not built transforms. North is the noticeboard side; west/east retain entry/exit meanings. A019 owns actual navigable route geometry, clearances, spatial diagram and pacing. No adjacent area exists: adjacent palette/lighting comparison and cross-level transition treatment are **not applicable**, not an unresolved invented connection.

## Palette, temperature and light

| Color | Exact use | Constraint |
| --- | --- | --- |
| Charcoal `#16212B` | Ground, reading surfaces, dark identity marks | Stable background throughout room. |
| Cream `#F7F0DE` | Essential text, light pictograms, public-notice paper | Explicit labels/state supplement all semantic hues. |
| Ochre `#D9A441` | Goal emphasis and immutable parcel badge | Do not rank either dialogue choice by objective color. |
| Teal `#72C8B3` | Confirmed state | Accompany with text/icon and visible changed state; no recolor-only confirmation. |
| Red `#E47777` plus `!` and text | Reserved error/damage vocabulary | No damage, hazard, hostile state or new event is introduced. |
| Slate `#667A89` | Nonessential framing/support shapes | Never the sole critical boundary or normal text color. |

Maintain cool charcoal/slate ground with warm cream/ochre focal elements. Diffuse after-rain daylight is a flat graphic treatment, not a simulated light rig or wet reflection. No clock-time claim, new weather event, glow, flashing, full-screen motion, particles, photorealism, textures or cinematic camera change. The same stable treatment spans entry, conversation and exit; help/reassure share it.

## Shape, hierarchy and orientation targets for A019

1. Keep Ren's **circle with courier chevron**, Mira's **rounded square with notice icon**, and the **outlined rectangular east door** readable as different contours before hue. The immutable square parcel UI badge is a pictogram, not a replacement for Ren's circle silhouette.
2. From the west arrival, preserve an open visual relation to Mira and the east exit. Do not put optional bench/board decoration across the intended route or silhouette edges. A019 must demonstrate these relations in its actual diagram rather than infer tested visibility from this target.
3. At the noticeboard, preserve reorientation toward Mira and then the east door. Public notices communicate ordinary shared work without readable microtext, secret symbols, arrows encoding a puzzle or another required action. The board remains lower priority than the keeper and goal.
4. At keeper contact, keep Mira's contour and the east door separately recognizable. Dialogue framing must not erase orientation or imply a lock after either response. Equal help/reassure control geometry and emphasis; no privileged branch or future obligation.
5. From the optional bench vicinity, retain a clear return orientation toward keeper/exit. Use existing silhouettes and open negative space; add no sign asset, bench reward or route gate.
6. Keep supporting architecture broad and sparse. Avoid chevrons, health crosses and goal-like outlines in decoration because they duplicate critical symbols. No chokepoint, occluder or new prop may be invented merely to create drama.

Sightlines are explicit design targets; object footprints, avatar size, collision envelopes, camera projection and measured visibility remain to be specified/verified by their implementation owners. A019 may propose bounded spatial guidance within supplied anchors, labelled design-only. No target authorizes moving anchors or adding gameplay.

## UI and readability boundaries carried to layout

Preserve art bible §7 and committed Basic fixture requirements: normal text ≥4.5:1, large text ≥3:1 in actual composite; visible focus; color never sole signal; reduced motion; visual equivalent for important sound; page-lifecycle mute. No accessibility-specialist review or achieved compliance is claimed here.

Health/value and score top-left, objective top-right, pause/mute reachable without focus stealing. At most eight visible UI elements; top band ≤18% height, center play region ≥70%, panel background opacity 0.85. Five persistent groups plus one dialogue block and two choices exhaust the eight-item allocation; environmental landmarks are world content, not extra HUD widgets. All player-facing labels remain source-locale keyed; no new string is authored here.

Logical view 1280×720; supported views 960×540 and 1280×720. Use the bible's size guidance and test essential contours at smaller view in later implementation. The bible records opaque pair arithmetic (including slate/charcoal 3.66:1, unsuitable for normal text); this does not prove 0.85-opacity compositing, font rendering or runtime contrast. No extra outline/color asset is requested.

Audio remains with its actual concurrent owners. This direction introduces no sound, cue, trigger or spatial mix. The two supplied events remain external integration context; navigation must work without hearing.

## Source references and production handoff

Apply the four supplied reference directions without external media/research: woodblock framing for broad sparse containment; paper-cut silhouettes for clean distinct contours; Swiss pictograms for economical marks; railway wayfinding for stable hierarchy and explicit direction/state. No borrowed motifs, new canon, extra color or asset follows.

**Step 1 result:** visual targets are sufficiently specified for native A019 layout within the fixed anchors. No within-scope contradiction or missing creative decision identified. The coordinator decides phase transition after collecting actual routed narrative/lore drafts.

**Required handoff:** A019 reads these complete targets before authoring `layout.md`, shows main versus optional paths, orientation/landmarks and calm player-paced sequence, and returns actual layout. Only then does this child author `production-concepts.md` with entrance/contact/board/bench/exit-specific compositions, shared/unique requirements and sightline checks tied to that layout. No art-bible, narrative, asset, code, checkpoint or configuration write occurs in this stream.

**Evidence limits / CONCERNS:** no rendered image inspected, browser run, engine route/collision check, frame-time measurement, hearing test, physical-device trial, human accessibility, cultural/translation or fun acceptance. 60 FPS is an unmeasured target; engine version and scene memory/draw-call budgets are unknown. These limits prevent implementation/performance acceptance, not this bounded design handoff. No BLOCKING design finding is identified.
