# Art Bible: Courier room

> **Status**: Authored nine-section synthetic fixture direction — local author check approved
> **Owned By**: coordinator writes; native game-studio-art-director drafts §§1–4/9; local lenses draft §§5–8
> **Last Updated**: 2026-12-07
> **Art Director Sign-Off (AD-ART-BIBLE)**: APPROVED 2026-12-07 — full nine-section document author check; scoped two-icon specification/processing direction only; not independent or human acceptance

Synthetic fixture input only; no real owner or human acceptance. Guided, voluntary full nine-section scope under minimal workflow; full author-check review, terse density (project.yaml). Art-bible strict override unset; always-ask defaults: scope_changes, file_deletions, schema_changes. No scope expansion or deletion authorized. Runtime config warnings: none. Web/JavaScript, code root src (project.yaml), asset root assets (engine table). Platform Web, keyboard/mouse primary, gamepad Full, touch None (project.yaml). Engine version and numeric performance/naming settings are absent; docs/technical-preferences.md refers to fixture-decisions.md for exact constraints. Canvas2D/DOM is a project preference, not a claim of an installed external engine. Targets: 60 FPS unmeasured; logical 1280×720; supported 960×540 and 1280×720; ≤8 visible UI elements; no particles. All numbers/palette/style directions below come from fixture-decisions.md. No configuration, checkpoint or acceptance-status updates.

## 1. Visual Identity Statement

Native game-studio-art-director draft; coordinator saved under settled fixture choices.

**Visual rule:** Make every action in Courier room legible through warm, flat paper-cut silhouettes on charcoal, so delivering a notice and helping the keeper feels calm, practical and reversible.

- **Readable cause/effect:** Give each important role a distinct silhouette: courier circle with chevron, keeper rounded square with notice icon, goal door outlined rectangle. Pair state colors with a shape, icon or label. **Design test:** When decoration competes with identifying who acted or what changed, choose the clearer silhouette and explicit state cue.
- **Calm helpfulness:** Use the settled six-color palette, broad geometric masses and quiet supporting shapes; preserve the nonmagical harbor-after-rain setting without glow, flashing, particles or photorealism. **Design test:** When atmosphere could come from either spectacle or restrained framing, choose restrained framing that leaves the helpful action prominent.
- **Short reversible choice:** Give help and reassure equal visual weight and a consistent route back to the safe exit; reserve ochre for the objective rather than implying one dialogue choice is morally superior. **Design test:** When emphasis could suggest urgency, punishment or a privileged branch, choose balanced presentation and a clear return path.

## 2. Mood & Atmosphere

Native game-studio-art-director draft. Lighting is a flat graphic treatment, not a simulated light rig. Diffuse after-rain daylight throughout the one room; no clock time or new narrative event established. Warm cream/ochre accents against cool charcoal/slate; high local contrast at actionable silhouettes, quiet supporting scenery.

| State | Emotion | Lighting character | Descriptors | Energy | Visual carrier |
|---|---|---|---|---|---|
| Room / delivery objective | Calm capability | Diffuse daylight; cool ground, warm objective; high local contrast at courier/door | Practical, open, orderly, sheltered | Low, purposeful | Separated courier silhouette and ochre outlined goal door |
| Keeper dialogue | Welcoming attention | Same daylight; cream dialogue on charcoal; subdued support | Kindly, balanced, concise, unhurried | Low, attentive | Keeper rounded square/notice icon; equally weighted help/reassure |
| Confirmed action | Quiet reassurance | Same daylight; teal cue plus distinct icon or text; no flash/full-screen shift | Clear, settled, helpful, modest | Brief emphasis, then low | Updated score/state and confirmation cue; no additional reward mechanic |
| Pause | Safe suspension | Same room; stable charcoal panel, cream heading, high-contrast focus | Still, legible, contained, reversible | Still | Explicit pause label and focused control; desaturation never sole cue |

No combat, defeat or timed danger state. Red damage/error semantics are reserved vocabulary, not a mechanic. **Design test:** When states look ambiguous in grayscale, distinguish label, panel or icon before adding color or movement. Serves readable cause/effect and calm helpfulness.

## 3. Shape Language

Native game-studio-art-director draft.

- **Courier Ren:** Circle with courier chevron; round outer contour identifies the mobile player at thumbnail scale. One strong internal mark rather than costume detail supports readable cause/effect and approachable capability.
- **Keeper Mira:** Rounded square with notice icon; stable broad contour separates keeper from courier without threat cues. Notice mark differs from chevron, supporting calm helpfulness.
- **Goal:** Outlined rectangular door, visually open rather than barred/hazard-shaped. Distinct from filled characters and supporting props; the reversible choice feels safe.
- **Source UI:** Courier badge source geometry is an ochre square parcel with dark chevron: an inventory-free courier/notice pictogram, not the player-circle avatar. Health is a cream cross. Preserve both source vectors byte-for-byte. These observations are from markup, not rendered pixels.
- **Environment:** Broad rectangular notice-room framing and planar cutouts; muted slate on charcoal. Negative space around characters/exit. Decoration cannot imitate chevrons, health crosses or goal outlines.
- **UI:** Flat rectangular panels, bounded controls, compact pictograms echo practical framing. Labels and focus outlines distinguish controls; rounded corners alone cannot mean keeper/selected.
- **Hero versus support:** Courier, keeper, objective and essential HUD receive clearest edges/separation. Wall framing and optional props recede through fewer cuts and lower contrast. No decorative production is implied.

**Design test:** At thumbnail size in flat monochrome, circle, rounded square and outlined door must remain distinguishable; simplify competing props. Equal dialogue-control geometry preserves a short reversible choice. Test is a production criterion, not a completed visual test.

## 4. Color System

Native game-studio-art-director draft. Exactly six direction colors; immutable artwork takes precedence over redesign.

| Color | Role | World-specific reason |
|---|---|---|
| Charcoal #16212B | Background, dark marks, label grounds | Sheltered cool harbor-room ground lets notices and people read |
| Cream #F7F0DE | Text, essential light pictograms, health cross | Pale public-notice paper connects legibility and practical care |
| Ochre #D9A441 | Objective, supplied parcel badge | Warm notice/wayfinding emphasis connects delivery to destination |
| Teal #72C8B3 | Confirmed state | Quiet after-rain accent marks a settled helpful action |
| Red #E47777 | Reserved damage/error, with ! and explicit text | Practical warning mark; authorizes no damage gameplay |
| Slate #667A89 | Supporting shapes, nonessential detail | Cool harbor structure recedes behind people/notices/objective |

**Area temperature:** One room, cool charcoal/slate ground and warm cream/ochre focal shapes. No additional area palettes, dramatic light changes or wet reflections. Teal/red are semantic accents, not decorative washes.

**UI divergence:** Same palette and geometric paper-cut language; stable cream-on-charcoal reading surfaces, labels, focus outlines and state icons replace environmental texture/lighting. Actual composite contrast must meet normal text ≥4.5:1 and large text ≥3:1. Palette membership proves neither. Slate/ochre small text needs pair measurement.

| Potentially confusable pair | Required backup |
|---|---|
| Red / teal | Warning ! plus label; confirmation icon or explicit confirmed text and updated state |
| Ochre / teal | Goal door outline/objective label; confirmation distinct icon/text; recoloring door alone insufficient |
| Red / ochre | Warning ! versus door/goal label; hue alone conveys neither danger nor urgency |
| Slate / charcoal | No essential distinction assigned; required boundaries/focus have explicit contrast-checked outline and label |
| Cream / ochre | Health cross and value 3; badge parcel/chevron; objective door label |

No blue/purple semantic pair. Visual interpretation requires no sound. **Design test:** In grayscale/color-vision simulation, labels, silhouettes and icons must identify goal, health, confirmation, warning and focus. Actual accessibility testing remains unperformed.

## 5. Character Design Direction

Locally authored through the installed art-direction lens; paired with §6, no independent character specialist.

- Ren is the capable, approachable courier: circular outer mass and one chevron. Mira is the calm waiting keeper: rounded-square mass and notice icon. Neither requires costume detail, gender coding or a facial close-up to be identified.
- Mira is the only NPC/ally in this scope. There are no enemies, factions or combat roles to add. Separate player/NPC through contour and internal mark before color (readable cause/effect).
- Pose/expression direction: balanced, open and practical; relaxed stance, no aggressive angles or exaggerated distress. No pose sheet or new animation assets requested. Friendly communication should read from orientation/composition rather than tiny eyes or mouths (calm helpfulness).
- Fixed room-wide 2D view at logical 1280×720, supported 960×540 and 1280×720. No perspective close-up or 3D LOD tier. Preserve outer contour and single identity mark at the smaller supported view; remove interior decoration before increasing silhouette complexity. Character pixel sizes are not supplied and are not a new asset budget.
- Help/reassure use equal visual weight; no portrait or costume change makes one outcome superior (short reversible choice).

**Design test:** Against §6's darkest and densest permitted background, reduce to the 960×540 view and monochrome: Ren/Mira must remain distinguishable without labels. This is an unexecuted visual acceptance check, not a claimed result. If not legible, simplify supporting scenery before redesigning identities.

## 6. Environment Design Language

Locally authored through the art-direction lens in the same paired draft as §5. Direction only; no level or prop construction.

- **Architecture/culture/history:** The supplied nonmagical cooperative harbor public-notice room after rain uses broad practical rectangular framing, a readable noticeboard and an outlined exit. Public notices and the keeper's work explain the room's purpose. No historical period, new regional custom or faction is established; any later invented lore requires its own fixture-canon/proposal tag.
- **Texture:** Flat filled paper-cut planes with clean edges; no PBR, photographic grain, wet reflections, glow or baked lighting. Restraint keeps cause/effect legible and supports calm helpfulness without texture downloads.
- **Density:** Entry and the courier–keeper–exit route stay open. Around Mira and the goal, avoid overlapping props/internal cuts that break their silhouettes. The noticeboard may carry a grouped block of paper shapes; wall/floor edges stay low-contrast slate on charcoal. Optional bench remains supporting scenery, never a new interaction or asset request.
- **Storytelling without text:** Framing the existing keeper beside the public noticeboard and repeating broad paper rectangles conveys practical shared work. No added symbols imply secrets, danger, magic, a puzzle or a locked exit. Essential instructions remain explicit UI labels, not tiny environmental text.
- **Character/environment agreement:** Environment avoids the courier chevron, health cross and door-outline motifs as decoration. Preserve negative space around the circle/rounded-square contours and warm objective, even in the denser noticeboard area.

**Design test:** When decoration competes with Ren, Mira or the safe exit at the smaller supported view, remove/simplify that decoration. Geometry should make the helpful route apparent without claiming the environment has been built or playtested.

## 7. UI/HUD Visual Direction

**Art view — local art-direction lens:** Screen-space flat charcoal panels echo notice-room rectangles; no diegetic lettering is needed to read health/score/objective. Cream system sans-serif, regular body and semibold headings/data, with tabular numerals where available. Authoring size guidance at logical 1280×720: 24px body/control labels, 28px values/objective, 36px state heading (18/21/27px when scaled to 960×540); this is a document prescription, not a supplied measured font result. No font asset is requested. Icon intrinsic size 32×32, flat source vectors, fixed orientation, no animation sheet, glow, flashing or full-screen motion. State changes use stable text/icon updates rather than ornamental transitions. Supports calm helpfulness and readable cause/effect.

**UX view — separate local UX lens, no UX specialist dispatched:** Health/value and score top-left; objective top-right; pause/mute reachable without stealing focus. Budget ≤8 visible UI elements: persistent health group, score group, objective, pause, mute =5; when dialogue is visible, one dialogue block and two choices bring it to8. Do not split decorative fragments into extra HUD widgets. Top band ≤18% height, center play region ≥70%; background opacity 0.85. Dialog controls share equal weight and clear labels; avoid paper texture behind long reading. These are fixture requirements/document allocation, not a tested layout.

- Basic fixture targets: normal text ≥4.5:1, large ≥3:1 in actual composite; visible keyboard focus; icons/labels/value supplement every state color. Health cross accompanies displayed 3; no hidden color-only health or invented damage mechanic.
- Mathematical opaque sRGB pair check via pinned Node on 2026-12-07: cream/charcoal 14.36:1, ochre/charcoal 7.26:1, teal/charcoal 8.26:1, red/charcoal 5.60:1, slate/charcoal 3.66:1. Slate fails normal-text target; use it only for nonessential support. These calculations do not validate 0.85-opacity surfaces, antialiasing, font sizes, focus or actual runtime readability.
- Preserve keyboard/mouse and standard gamepad direction: Enter/A activate, Esc/B back, Esc/Start pause, Tab/D-pad focus; Space game action, M mute. Focus must remain visible on every control; no touch scope. Physical input testing unperformed.
- Honor prefers-reduced-motion, skipping decorative animation; this direction requests none. Important sound has visual state/caption equivalent; no audio implementation/specification here. Mute persists for page lifecycle per fixture.
- Locale-keyed text must fit both supported sizes without shrinking below guidance; source strings/translation repair belong to their owners. No invented pattern library or accessibility certification.

**Trade-off/check:** Art prefers quiet framing; UX requires explicit labels/focus even when they add visual weight. The chosen fixture direction permits both: reserve slate for support and cream for required information. No unresolved aesthetic/usability conflict identified in this author check. Verify actual compositing, scaling, overflow, keyboard/gamepad operation and color-independent feedback later. No browser, screen-reader, human accessibility or usability acceptance performed.

## 8. Asset Standards

**Art view — local art-direction lens:** Export flat, fixed-orientation UI vectors with transparent unpainted canvas, preserving original paths, fills, stroke values and whitespace bytes. Runtime file basenames must be lowercase snake_case, with lowercase extension: ^[a-z][a-z0-9]*(_[a-z0-9]+)*\.[a-z0-9]+$. Exactly ui_courier_badge.svg and ui_health.svg are selected. Immutable source names (courier-badge.svg / health.svg) are source ownership exceptions, not runtime naming precedents. No automatic optimization, recoloring, animation, fonts, atlas, glow or rasterization. No texture/mesh LOD variants for these fixed-view 2D pictograms.

| Tier / category | Dimensions / format | Hard per-file budget | Use |
|---|---|---|---|
| Selected UI vector | SVG; width=32, height=32, viewBox=0 0 32 32; SVG namespace | ≤4096 actual bytes | Two selected icons; copy exact source bytes after validation |
| Optional UI raster | PNG; intrinsic UI target 32×32, maximum 64×64 | ≤10240 actual bytes | Documented optional fallback only; no raster production requested |

Budgets/names/tiers: fixture-decisions.md, via docs/technical-preferences.md; GDD Visual/Audio Requirements selects only the two SVG icons. PNG fallback does not authorize converting selected SVGs or a larger texture tier. Source vectors are assets/source/courier-badge.svg and assets/source/health.svg; generated deliverables belong under assets/art/icons. Source owner is supplied fixture artwork; technical artist owns deterministic processing, not new final art.

**Technical view — separate local technical-art lens, no technical specialist dispatched for this section:** Effective engine Web, JavaScript, platform Web (project.yaml); code_root src (project override), asset_root assets (engine table). Canvas2D/DOM is the project preference. No engine version or docs/engine-reference/Web/VERSION.md/subsystem reference is present; importer/browser rendering claims remain unverified. Validate actual root SVG metadata, required dimensions/viewBox/namespace, actual bytes and source/output hashes during the separately requested pipeline. This establishes bounded static input/output checks, not full SVG schema/path/render validity.

- 60 FPS is a target, unmeasured; logical 1280×720, supported 960×540 and 1280×720; ≤8 visible UI elements; no particles. These fixture limits are retained, not inferred from file size.
- No numeric texture-memory, draw-call, vertex/polycount, material-slot, shader-instruction or overdraw budget supplied. 3D poly/material/LOD constraints are not applicable to these two SVGs; scene rendering/memory/draw-call budgets remain unknown. No performance feasibility claim follows.
- **Ideal versus constrained:** Ideal crisp paper-cut vectors at both supported sizes; constrained implementation keeps supplied 32×32 geometry within4096 bytes and copies source bytes. They agree for the requested pipeline; finer detail, optimization or larger variants are excluded. Immutable byte preservation takes priority over reducing already-under-budget files; no appearance/size trade-off silently chosen. If an input exceeds budget or dimensions differ, reject and report it to its owner, do not rewrite it.
- A small deterministic processing step must run on actual sources before calling these files delivered. Specs alone are not delivery. Reproducible byte counts/hashes and invalid-input checks are required; no package installs or external engines.

**Design test:** When a convenience export would change palette, geometry, bytes or the fixed dimensions, choose validation-and-copy; if it cannot meet the supplied limits, expose the conflict. Runtime rendering, scale legibility, importer behavior and frame-time/memory performance remain untested.

## 9. Reference Direction

Native game-studio-art-director draft constrained by saved §§1–8. Supplied style directions, not researched examples or borrowed media.

| Reference style | Distinct contribution | Avoid |
|---|---|---|
| Woodblock framing | Broad rectangular framing and deliberate negative space contain the notice-room composition without obscuring characters/exit | Carved grain, distressed lettering, dense borders, unsupplied historical/cultural motifs |
| Paper-cut silhouettes | Clean outer contours/flat planes identify circle courier, rounded-square keeper, outlined door before interior detail | Photographic paper texture, simulated layered shadows, glow, ornamental cuts weakening thumbnail recognition |
| Swiss pictograms | Economical consistent geometry and isolated marks distinguish parcel/chevron, notice, health cross; preserve supplied vectors | Redesigning sources, tiny detail, unlabeled ambiguous controls, icon-as-accessibility-proof |
| Railway wayfinding | Stable objective/status/control placement and hierarchy; direction/state paired with labels/shapes | Dense signage, new route colors, urgent flashing, color-only instructions, unequal help/reassure emphasis |

**Design test:** Each source solves its own framing, silhouette, pictogram or wayfinding problem without adding assets, colors, animation or mechanics. If references compete, choose the simpler treatment preserving readable cause/effect, calm helpfulness and a short reversible choice.

At this drafting handoff, engine-version/subsystem references and numeric scene-memory/draw-call budgets are absent. Rendering, scale legibility, runtime accessibility, performance and human art acceptance remain untested. Asset specs/processing are pending downstream work; no research, media acquisition or gate review was performed by the drafting role.

### Saved-document author check and handoff

AD-ART-BIBLE: APPROVE

Applied the installed gate Prompt locally to saved sections, using the art-direction lens; no review child or independent gate ran. All nine selected sections authored; none omitted, empty or placeholder. Minimal workflow makes this voluntary, not a new project-wide requirement.

| Section | Author-check basis |
|---|---|
| 1 | One rule, three actual pillars and explicit ambiguity tests |
| 2 | Four relevant states have emotion, lighting, descriptors, energy and distinct carriers; no invented danger state |
| 3 | Circle / rounded square / outlined door and supporting geometry agree with identity; badge distinguished from avatar |
| 4 | Six exact colors match quiet mood; UI divergence and noncolor semantics explicit |
| 5 | Two actual roles, open pose direction, fixed-view detail criteria; no excessive costume prescription |
| 6 | Sparse flat room framing leaves character contours and goal readable; no new canon |
| 7 | Separate art/UX views retain Basic targets, size hierarchy, focus and equal dialogue emphasis; compositing still untested |
| 8 | Supplied SVG/PNG byte and dimension limits retained; source-preserving export is actionable; unknown rendering budgets/importer evidence explicitly bounded |
| 9 | Four additive supplied style directions with distinct take/avoid rules; no research claim |

No blocking document contradiction identified for the selected two existing SVGs. This approves useful specification guidance, not achieved frame rate, new-asset production beyond scope, browser importer behavior or human visual acceptance. Numeric scene-memory/draw-call budgets and engine-version references remain unavailable and prevent broader performance/importer conclusions.

Project-state handoff: design/gdd/systems-index.md maps the sole courier-room GDD; Web is configured, not proof of external-engine capability. No current cross-GDD review or story files found. Under minimal workflow, story authoring is an available later option, not launched here. The user already authorized the next asset-spec, technical-artist processing and read-only asset-audit steps; no additional workflow is inferred.
