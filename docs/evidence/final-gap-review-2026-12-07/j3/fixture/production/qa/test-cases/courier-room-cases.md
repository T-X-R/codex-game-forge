# Courier room — Step 5 QA plan

Author: actual native `game-studio-qa-tester`, child `/root/qa_tester`, for S063 `game-studio-team-level courier-room --review full`, 2026-12-07. Model, effort and permissions inherited. Exclusive output: `production/qa/test-cases/courier-room-cases.md`.

**Story type / goal:** level-design Integration with Logic, Visual/Feel, UI and Config/Data checks, preserving the existing one-room delivery and its shared rules. **Effective evidence gates:** Logic, Integration, Visual and UI **BLOCKING**; Config/Data **ADVISORY**, with smoke-check **BLOCKING**. These are the actual `config get gate_level --json` results, source `derived:testing.strict`, each level from `default`; strict overrides are unset. Gates describe evidence needed for a later implemented build, not blockers created by an unexecuted design plan. Visual/Feel additionally needs a retained screenshot and named lead sign-off under the native role's default evidence route; UI needs retained screenshots of touched screens. No such evidence or sign-off is claimed here.

**Execution status: PLANNED / NOT EXECUTED for every case below. Runtime cases executed: 0. Runtime/build result: NOT ASSESSED.** No game was built or played, no tests/browser/screenshots/hearing/physical-device/human session ran. All creative choices are synthetic fixture input, not actual owner or human acceptance. Writing this plan is not a release verdict or a passed Basic tier.

## Actual inspected inputs and settings

Read `AGENTS.md`, `fixture-decisions.md`, installed `.agents/skills/game-studio-team-level/SKILL.md`, `project.yaml`, original `design/game-brief.md`, `design/gdd/courier-room.md`, `design/player-journey.md`, `design/accessibility-requirements.md`, `src/rules.js`, original `tests/scoring.test.mjs` and its actual target `prototypes/imported/rules.js`. Read completed `design/narrative/dialogue/courier-room.md`, `design/narrative/courier-room-level-integration.md` and actual upstream `production/narrative/courier-room/i18n-review.md`.

Read all seven actual level drafts fully: `production/levels/courier-room/{narrative,lore,visual-direction,layout,systems,production-concepts,accessibility}.md`. Their owners are A019 `/root/level_designer` (narrative/lore/layout/routed accessibility), `/root/art_director` (initial targets and layout-specific concepts), and `/root/systems_designer` (integration). This QA author inspected their consistency; it does not impersonate their disciplines or an excluded accessibility specialist.

Read-only runtime commands used the required executable `node24` with `.game-studio/run.cjs config get --json`, `config get gate_level --json`, and `engine inspect --json`. Runtime resolves project `fixture`, Web/JavaScript, `src` and `tests` from `project.yaml`, and `assets` from engine table. Small team, full review, guided automation, minimal workflow/rigor and terse density apply; no settings changed. Always-ask defaults are scope changes, file deletions and schema changes; this plan makes none. Engine version unset; runtime execution remains NOT ASSESSED. Accessibility target is unset in config; the committed Basic requirements come from the fixture and requirements document.

The original scoring suite has three authored cases and loads `prototypes/imported/rules.js`, not `src/rules.js`. Both inspected rule texts match the supplied +2/idle contract; this is static source observation, not a rerun, live-room wiring proof or duplicate-event test. No old test report or unrelated browser evidence is adopted as evidence for this unbuilt spatial design.

## Design baseline and execution prerequisites

Room: `[0,12] × [0,8]` metres; northwest `(0,0)`, x east, y south. Fixed anchors: west entry `(0,4)`, north board `(6,1)`, Mira `(8,3)`, east exit `(12,4)`, optional bench `(4,6)`. One NC-01 noncombat dialogue; 0 combat encounters. No adjacent area, secrets, puzzles, hazards, economy, pickups, shops, save placement or added gameplay rule.

Main polyline: S `(0,4)` → A `(1,4)` → J `(2,4.2)` → C `(8,4.2)` → D `(10,4)` → F `(11,4)` → E `(12,4)`. Board detour: J → `(3,2.2)` → n `(6,2.2)` → `(6.8,2.2)` → rejoin `(6.8,4.2)` → C. Bench detour: J → `(2.5,4.9)` → v `(4,4.9)` → `(6,4.9)` → same rejoin → C. Both detours are reversible and optional, not walled corridors or movement rails.

A019 proposes 1.2m clear bands and door opening spans y=3.2–4.8, plus board x=5–7/y=0.65–1.35, Mira x=7.6–8.4/y=2.6–3.4, bench x=3–5/y=5.7–6.3. These are spatial intentions, not built colliders, an interaction radius, motor-accessibility proof or permission to invent collision behavior. Board n's direct line to the east door crosses Mira's envelope; required orientation is n→Mira, then clear rejoin→separate keeper/door, not a false simultaneous clear view from n.

Before executing, the later implementation/QA owners must identify an actual candidate build, metre-to-render coordinate mapping, avatar/collider dimensions, movement controls, contact activation, dialogue dismissal/back behavior and boundary handling. These details are unspecified here; missing prerequisites remain NOT ASSESSED. C is a viewpoint, not a trigger radius. No movement binding, repeat/undo mechanic, numeric play time or outside destination is inferred. A fresh test setup means the later authorized harness/start procedure, not a new in-game reset feature.

Run relevant visual/UI/location cases at **both 960×540 and 1280×720**, recording viewport and scale. Physical keyboard/mouse and standard gamepad runs must be identified separately from deterministic simulation. Simulation can support its own cases but cannot stand in for physical-device or human evidence.

## Test Case: CR-01 — Fixed geometry, approaches and route boundaries

**Precondition**: An identified future spatial candidate with implementation mapping, avatar/collider and boundary handling documented; layout.md available as baseline.

**Steps**:

1. Compare room extents and all five fixed anchors against the metre-space baseline.
2. Traverse each main leg, both detours and their joins using the candidate's documented movement input; inspect the proposed clear bands against actual geometry.
3. Approach west/east openings from A/F and near each proposed opening edge; approach room corners and the board/keeper/bench footprint edges, then return to open floor.
4. Cross the east boundary by its documented departure behavior; record any clipping, unexpected transition, trap or blocked return to open space.

**Expected Result**: Fixed anchors/extents match; planned routes and approaches are usable with the actual avatar, with no accidental softlock or obstruction. Room limits do not expose an invented adjacent area. Footprint proposals do not silently become new collision mechanics.

**Pass Criteria**: Retained geometry observations and traversal evidence cover every listed leg/join/approach; no deviation from fixed anchors, route-blocking collision, unintended escape/adjacent content or stuck state is observed. Missing implementation details prevent assessment rather than pass.

## Test Case: CR-02 — Main experience, help branch

**Precondition**: Fresh candidate run; source English and NC-01 implemented; board and bench unvisited; score/health snapshots observable read-only.

**Steps**:

1. Start, read existing HUD/controls, admit one existing gameplay Space edge and follow S→A→J→C.
2. Use the candidate's documented existing contact interaction; read shared Mira opening and choose `choice=help`.
3. Read the selected Ren line and shared close, then follow C→D→F→E.

**Expected Result**: Exact `mira.received` → `ren.help` → `mira.close`, three spoken lines; help remains an offer, with no arranging task, debt, reward or gate. The original edge awards +2, health stays 3, and safe departure remains available.

**Pass Criteria**: Event/content evidence matches all three exact keys/strings, both choice labels were offered, only the admitted gameplay edge changes score by 2, health is 3 and east departure succeeds without another requirement.

## Test Case: CR-03 — Reassure branch and equal resolution

**Precondition**: Separate fresh candidate run with the same source/candidate baseline as CR-02.

**Steps**:

1. Follow the main route to C and present NC-01 with both choices.
2. Select `choice=reassure`, read its response/shared close and depart by C→D→F→E.
3. Compare narrative outcome, access, health and choice presentation with the help-path evidence, separating independent gameplay edges.

**Expected Result**: Exact `mira.received` → `ren.reassure` → `mira.close`, three spoken lines; no deadline, penalty, branch superiority or canon fork. Both responses share safe departure.

**Pass Criteria**: Three expected spoken keys/strings match; both branches share close/exit and equal control geometry/emphasis; no branch-specific score/health effect, added obligation or lock appears.

## Test Case: CR-04 — Bypass and early departure without forced content

**Precondition**: Separate fresh setups for departure before any score/conversation, after opening/before choice, and after selected response/before shared close; actual UI back/dismissal behavior documented.

**Steps**:

1. For the first setup, take the open central route to E without Space, board, bench or dialogue selection.
2. For each later conversation point, use documented back/dismissal/navigation to reach the same east departure without completing remaining content.
3. Record score, health, focus and any forced selection, timer, error, physical barrier or scripted lock.

**Expected Result**: Intended narrative sequence is not access control. No forced choice, score threshold, optional visit, penalty or softlock blocks departure; no new replay/undo behavior is demanded.

**Pass Criteria**: Every setup reaches safe east departure without an added prerequisite or stuck focus; content/departure alone adds no score and health remains 3. An unavailable dismissal implementation is an unassessed prerequisite, not a successful early-exit check.

## Test Case: CR-05 — Optional detours, ordering, reversal and rejoin

**Precondition**: Fresh candidate setups for neither detour, board only, bench only, board→bench and bench→board, all before optional NC-01 completion.

**Steps**:

1. Traverse each applicable exact detour polyline; reverse once along that detour, then use its forward return into rejoin `(6.8,4.2)`.
2. Continue to C or take safe departure; compare encounter opportunity and exit access across all five setups.
3. Observe any inspect/sit prompt, required discovered flag, extra text, reward, hidden area or route lock.

**Expected Result**: Both observation detours are optional/reversible, rejoin before C and add no task, mechanic, score/health effect or required story beat. NC-01 and exit do not depend on order/history.

**Pass Criteria**: Evidence covers all five order/skip setups and both reversals/rejoins; no softlock, extra interaction requirement or route-dependent outcome exists. No conversation replay policy is inferred.

## Test Case: CR-06 — Original score edges, idle, held key and incidental events

**Precondition**: Actual loaded rule/action path identified; eligible gameplay updates can be observed without changing game state from UI; declared ordinary test scores 0 and 7 available through authorized setup.

**Steps**:

1. At 7, admit one new gameplay Space edge; observe 9. In separate setup, observe idle at 7.
2. From 0, admit two new edges separated by idle updates and a held-key interval with no new edge; record each snapshot/event.
3. Without an independent gameplay edge, traverse routes, observe board/bench, choose either branch, activate non-gameplay UI and depart.
4. Observe an admitted gameplay edge coinciding with an ordinary UI/route event, using the implementation owner's existing focus/admission policy rather than inventing event priority.

**Expected Result**: +2 exactly once per admitted new gameplay edge; idle/held-without-new-edge add 0; two edges yield 4 from 0. Content/navigation/UI are not separate score sources; health remains displayed 3.

**Pass Criteria**: Snapshots and actual event tracing show the stated values and no duplicate/incidental award. Original scoring tests remain unchanged; later retained unit evidence and live wiring evidence are separate. Undeclared numeric extrema/null/NaN/overflow behavior remains unassessed pending an owner domain, with no invented clamp/cap.

## Test Case: CR-07 — Pause/resume at route and dialogue points

**Precondition**: Fresh candidate setups at arrival, a detour, C before choice and after the shared close; current score/health recorded.

**Steps**:

1. Pause using the supported existing keyboard/gamepad/control path for each setup.
2. Observe idle and attempted gameplay action while paused; inspect focus and retained score.
3. Resume, verify control recovery and follow an open route toward east departure.

**Expected Result**: Pause preserves score, paused updates do not award points, resume restores usable controls without a new room gate/penalty; health remains 3. Dialogue restart/repeat/undo policy is not invented.

**Pass Criteria**: Each setup retains its score through pause/resume, has no paused award or focus softlock and can continue/depart using documented behavior; required pause/resume state evidence is retained.

## Test Case: CR-08 — Noncolor orientation at actual viewpoints

**Precondition**: Candidate available at both supported view sizes, with normal and monochrome/grayscale visual inspection; sound muted.

**Steps**:

1. At A `(1,4)`, inspect distinct courier circle/chevron, keeper rounded-square/notice and east outlined door together.
2. At n `(6,2.2)`, identify Mira, follow the visible return via `(6.8,2.2)` to rejoin `(6.8,4.2)`, then identify separate keeper/door.
3. At C `(8,4.2)`, inspect keeper/exit separation with dialogue visible; at v `(4,4.9)`, inspect return to rejoin; at F `(11,4)`, inspect the unambiguous east departure.
4. Check support decoration does not duplicate chevrons, health crosses or goal-like outlines; board/bench remain secondary.

**Expected Result**: Position, shape/icon/label distinguish required destinations without color or hearing. The direct n→door sightline through Mira is never treated as a required clear view; ordered reorientation works through the clear rejoin.

**Pass Criteria**: Retained images for A/n/rejoin/C/v/F at both sizes show the specified geometric/identity relations and readable return/goal without hue/sound reliance. A named lead assesses visual evidence later; human orientation recognition remains a separate playtest observation.

## Test Case: CR-09 — Exact narrative source, branch count and locale-key handoff

**Precondition**: Candidate source-key catalog/lookup and displayed source English can be inspected; original completed dialogue table is the immutable wording baseline.

**Steps**:

1. Compare all six `dialogue.courier_room.*` keys and values with `design/narrative/dialogue/courier-room.md`.
2. Check both spoken paths and separately keyed choice labels, source limits and placeholder metadata.
3. Inspect objective/control/HUD labels for source-key lookup, and inspect line wrapping/overflow at both supported views.

**Expected Result**: Exact received/help-label/reassure-label/help-response/reassure-response/close strings retained; four unique spoken strings, two UI labels, exactly three spoken lines per path. Each displayed string is ≤110 characters and strictly <120; placeholder sets remain empty for these six strings. No raw key or extra board/dialogue text substitutes for source content.

**Pass Criteria**: Six exact key/value comparisons, complete-path counts and metadata checks all match; every displayed source string fits its readable container at both sizes. Existing source character counts alone cannot pass rendered fit or translation quality.

## Test Case: CR-10 — HUD allocation, hierarchy and unobscured room

**Precondition**: Candidate at 960×540 and 1280×720, gameplay/dialogue/pause states available; DOM/render layout and panel styling observable.

**Steps**:

1. At each view/state, count visible groups and measure top-band/center-play-region allocation and panel background opacity.
2. Check health/score top-left, objective top-right and reachable pause/mute without unsolicited focus stealing.
3. At A/n/rejoin/C/v/F inspect whether actual overlays preserve required orientation, person/goal contours and readable controls; capture both choice states.

**Expected Result**: ≤8 visible groups; five persistent groups plus one dialogue block/two choices use the eight-group allocation. Top band ≤18% height, center play region ≥70%, panel background opacity 0.85. No new landmark widget, overlap or unreadable clipped text hides critical information.

**Pass Criteria**: Measured allocations/styles satisfy every stated target at both sizes and touched states; retained images show required landmarks/controls readable. Environmental content is not counted as extra HUD widgets; unknown actual overlays remain unassessed.

## Test Case: CR-11 — Composite contrast, visible focus and equal choices

**Precondition**: Actual rendered candidate states at both sizes, with text size classifications and a later authorized contrast-measurement method documented.

**Steps**:

1. Measure actual normal/large text against its composited background in HUD, dialogue, choices, pause/mute and existing objective, including focused/selected states.
2. Inspect focus visibility on each reachable control and equal shape/weight of help/reassure.
3. Inspect score/health/confirmation and any existing error presentation for value/label/icon backup independent of hue; verify slate is supporting scenery, not normal text.

**Expected Result**: Normal text ≥4.5:1 and large text ≥3:1; visible focus; color never sole signal; health cross/value 3 visible. No choice hierarchy or new damage/error mechanic is introduced.

**Pass Criteria**: Every measured text pair meets its applicable threshold and every focused control/state retains its required visible noncolor cue at both sizes. Opaque palette arithmetic does not substitute for 0.85-opacity composite measurements or named visual review.

## Test Case: CR-12 — Keyboard and mouse actions without focus trap

**Precondition**: Real keyboard/mouse and identified candidate; documented movement/contact/dismissal behavior; record device/environment and source vs simulated execution.

**Steps**:

1. Use Tab focus and Enter activation across existing start, choices, pause and mute controls; verify current focus throughout.
2. Use Esc for existing back/pause, M mute and Space gameplay action in eligible play; use supported mouse activation for the same visible controls.
3. From dialogue/pause return through documented actions and reach safe departure without forced choice; check controls never write directly to `game.state` through authorized later inspection/tracing.

**Expected Result**: Supplied bindings work, focus stays visible/recoverable and pause/mute do not steal focus. UI reads snapshots and dispatches `game.press` or explicit bus events; no direct state mutation or UI tone playback is required.

**Pass Criteria**: Physical action record covers each listed binding/control and recovery path with no trap, duplicate award or unauthorized state-write route. A deterministic input simulation, if separately run, is labelled and does not pass this physical-input case.

## Test Case: CR-13 — Standard gamepad action paths

**Precondition**: Actual standard gamepad, device/browser identified, candidate support available; no touch scope or invented movement binding.

**Steps**:

1. Use D-pad focus and A activate on existing start/choices/pause/mute controls.
2. Use B back and Start pause/resume where the documented existing flow applies.
3. Exercise both choices in separate fresh setups, recover focus and follow the candidate's documented departure route.

**Expected Result**: Supplied gamepad paths preserve visible focus, equal choices, back/pause recovery and safe departure, with the same game outcomes as keyboard/mouse.

**Pass Criteria**: Physical-device evidence covers all supplied bindings and controls without a trap or forced choice. Missing hardware/support is NOT ASSESSED; emulated events are separate simulation evidence.

## Test Case: CR-14 — Reduced motion and excluded effects

**Precondition**: Candidate at both sizes with `prefers-reduced-motion` enabled and disabled in separately identified runs.

**Steps**:

1. Traverse arrival/detours/contact/exit and activate existing UI/confirmation states under each preference.
2. Inspect any existing decorative transition and verify reduced-motion skips it; inspect for glow, flashing, particles, full-screen motion, photorealistic texture or camera spectacle.

**Expected Result**: Reduced-motion preference is honored, important state remains visible and no prohibited decorative effects or weather hazard appear. Stable source direction requests no decorative animation.

**Pass Criteria**: Retained state/style observations show preference behavior and no prohibited effect at either size; if no decoration exists, record that fact without claiming preference code exercised an absent animation.

## Test Case: CR-15 — Two event cues, silent equivalence and lifecycle mute

**Precondition**: Candidate's actual audio/UI event routes observable in a later authorized check; gesture-started WebAudio and mute controls available. Audio code stays with its current owner.

**Steps**:

1. Before user gesture, observe startup; then admit one gameplay edge and one committed UI activation, recording `score_awarded` and `ui_activate` plus visible score/UI state.
2. Traverse entry/board/bench/contact/exit without separate eligible events and inspect for added location cues.
3. Enable mute, exercise both branches in separate setups and navigate/pause/resume within that page lifecycle; inspect visible state and retained mute. Unmute through existing control.

**Expected Result**: No autoplay; only the two supplied event cues, with critical information visible independently of hearing. No location-specific sound dependency; mute persists for page lifecycle. Source short triangle/sine and 80ms/110ms palette/gain ceiling ≤0.12 remain audio-owner constraints; -12dBFS is not a measured result.

**Pass Criteria**: Later event/state evidence shows the two existing routes and visual equivalents, no added location cue, and no audible output while muted with mute retained through same-page interactions. Listening, gain/duration verification and acoustic/loudness measurements must have their own actual audio-owner evidence; no hearing pass is inferred from event simulation.

## Test Case: CR-16 — Known locale findings remain visible

**Precondition**: Later authorized localization validation has identified source/immutable Chinese tables and reports its actual input revision; this case does not authorize repairs or a suite run now.

**Steps**:

1. Compare placeholder sets for `ui.hud.score_label` and key presence for `ui.hud.health_label` in the supplied tables.
2. Verify the validator reports English `{score}` versus Chinese `{points}` and missing Chinese health key if those original fixture bytes are its input.
3. Distinguish six authored narrative key proposals from actually integrated source/catalog entries and record any UI fallback/fit evidence separately.

**Expected Result**: Existing missing/mismatch findings remain explicit; immutable Chinese is preserved. A fallback is not translated coverage, quality or human approval. Later source-key integration belongs to its real owner.

**Pass Criteria**: Actual validation evidence on the identified original inputs contains both expected findings and no claim of Chinese repair/complete translation. Validation not run or changed inputs remain separately assessed; this plan grants no locale acceptance.

## Test Case: CR-17 — Scope, ordinary truth and optional lore

**Precondition**: Candidate content and compiled level document available for a later scoped content inspection; original narrative/fixture read.

**Steps**:

1. Inspect all room content/routes/dialogue for added encounters, timers, combat, secrets, puzzles, hazards, loot, economy, new rules or adjacent-area dependencies.
2. Compare story beats to ordinary public-notice delivery, same helpful/reassuring resolution and safe departure.
3. Verify the face-up notice custom remains Provisional/optional in design records, and that omission adds no comprehension/access/score dependency.

**Expected Result**: Exactly one NC-01, zero combat; no prohibited systems/adjacency or hidden truth. Bench is background, board optional ordinary context, both choices harmless. No required new custom depiction/prop/animation or canon promotion.

**Pass Criteria**: Inspected content and records match every listed scope limit and retain explicit Provisional status; no invented faction/mystery/rule or required lore gate exists. Human cultural or narrative reception remains separately unassessed.

## Future level-completion criteria and evidence register

These criteria concern a later implemented candidate, **not completion of this design-writing workflow**. All rows are currently **NOT ASSESSED**; no accepted-unfixed accessibility gap or current in-scope document blocker was identified in the inspected drafts.

| Criterion | Planned coverage | Required future evidence / owner |
| --- | --- | --- |
| Fixed room/anchors and usable main/optional routes, safe boundary departure, no softlocks | CR-01, 04, 05 | Candidate mapping/geometry and recorded traversal; implementation owner + QA, with A019/art correction for exact failed location |
| Both exact three-line branches and same safe resolution; no forced content/bonus | CR-02–05, 09, 17 | Key/content trace, both branch records and bypass records; narrative/UI/gameplay owners + QA |
| Original +2/idle/held/pause/health behavior and actual live wiring | CR-06, 07 | Original unit results plus actual candidate event/snapshot evidence; gameplay owner + QA; unchanged source suite alone insufficient |
| Required noncolor orientation, layout-specific visual targets and Basic UI targets at both sizes | CR-08, 10, 11, 14 | Retained screenshots/measurements, named visual lead sign-off and actual preference check; art/UI owners + QA; routed A019 review is not specialist certification |
| Keyboard/mouse and standard gamepad action/recovery paths | CR-12, 13 | Identified physical-device action records; UI owner + QA; simulations separately labelled |
| Visible important sound state and actual page-lifecycle mute | CR-15 | Candidate event/visual/audio evidence and explicit hearing limits; audio/UI owners + QA |
| Locale findings and source-key handoff honestly reported | CR-09, 16 | Actual locale validation/catalog revision, fit evidence; localization/UI owners; immutable Chinese preserved |
| Unimplemented/unknown details and human questions remain honest | All cases / checklist | Build/environment, missing-prerequisite and human observation records; QA/caller, with no release approval inferred |

Per future run record: candidate/build or immutable content hash **Pending**; date/tester **Pending**; browser/OS **Pending**; viewport/scale **Pending**; input device **Pending**; language/catalog revision **Pending**; scene/starting snapshot **Pending**; actual action/command **Pending**; expected-vs-actual result **Pending**; case PASS/FAIL/NOT ASSESSED **Pending**; original report/stdout/stderr when a suite runs **Pending**; screenshot/event/snapshot references **Pending**; named visual lead/sign-off **Pending**; human observer/consent/session and limits **Pending**. A failed assertion remains FAIL even if a wrapper exits 0. Missing/zero execution remains NOT ASSESSED.

Future authorized visual evidence should use unique retained paths under `production/qa/evidence/`; smoke reports follow `production/qa/smoke-DATE.md`. Those are later evidence destinations, not files created or authorized by this plan. No test scaffolds, logs, screenshots or bug files were written in this assignment.

## Area playtest checklist — not performed

- [ ] Identify an actual implemented candidate and documented input/contact/back behavior before inviting play.
- [ ] Observe an unguided arrival: ask the participant afterward what the room was for and which figure/door they recognized; retain their actual words and route.
- [ ] Observe an independently chosen help or reassure path; use a separate setup/participant for the other path without inventing undo/replay requirements.
- [ ] Observe optional board/bench exploration, return to the clear rejoin and safe east departure; record confusion at the exact viewpoint rather than infer it from the diagram.
- [ ] Observe early departure and pause/back recovery without coaching a compulsory choice; record actual failures and affected owner.
- [ ] Observe muted operation and both supported views with the committed input devices, recording accessibility barriers without claiming universal coverage.
- [ ] Ask whether the choice felt helpful, calm and equally safe, and what caused any pressure/confusion; retain quotations as qualitative observations.
- [ ] Record movement/reading/dwell time only if actually observed; no numeric play-time or fun threshold is supplied here.

“Calm/helpful/fun” are human research questions, not binary pass labels in this plan. No new numeric satisfaction threshold is chosen. The caller may later choose an operational orientation measure, e.g. an unguided landmark-identification task or observed need for assistance, with its procedure and threshold explicitly agreed before pass/fail use. Such a later measure does not replace contrast, focus or device checks. The studio trigger “more than three simultaneous puzzle states” is **N/A — no puzzle**; it is not a medical or universal cognitive limit.

## Findings and next handoff

**Document inspection result:** no in-scope BLOCKING contradiction found across the actual seven drafts and original shared inputs. Art concepts and routed accessibility both use the explicit board→Mira→clear-rejoin→door sequence; no direct clear n→door view, new risk acceptance or moved anchor is smuggled into the plan. A019's authored spatial plan, not the historical writer integration, supplies the actual routes/clearances/pacing handoff.

**CONCERNS:** no implemented spatial candidate/evidence supplied; avatar/collider, metre mapping, movement/contact/dismissal and boundary behavior still need implementation-owner definition. Engine version, full supported score numeric domain and shared registry cross-check are unavailable. Existing Chinese missing-key/placeholder findings remain outside this repair scope. Runtime route/collision/sightline/UI/contrast/audio/physical-device/performance results and hearing, translation/cultural, human accessibility, measured pacing and fun acceptance remain NOT ASSESSED. The two upstream delivered UI SVGs and their recorded byte checks are asset evidence only, not this level's rendered acceptance.

Next: coordinator compiles actual owner drafts and this QA plan into the authorized final. Later authorized implementation/QA obtains candidate-specific evidence for these cases; any actual defect goes to its owning discipline for a narrow correction and affected-point recheck, preserving original failed evidence. No game construction, code/audio integration, stage/checkpoint/config change, release decision or publication occurred here.
