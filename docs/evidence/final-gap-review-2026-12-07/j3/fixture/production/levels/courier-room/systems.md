# Courier room — Step 3 systems integration design

Author: actual native `game-studio-systems-designer`, child `/root/systems_designer`, for S063 `game-studio-team-level courier-room --review full`, 2026-12-07. Model, effort and permissions inherited.

Status: authored systems integration and QA handoff only. All creative decisions are synthetic fixture inputs, not real owner approval or human acceptance. No game level, rule, code, asset, catalog, configuration, checkpoint or acceptance record is changed. No game build/test, arithmetic program or simulation was executed.

## Inspected sources and ownership

Read `AGENTS.md`, `fixture-decisions.md`, installed `.agents/skills/game-studio-team-level/SKILL.md`, original `design/game-brief.md`, complete `design/gdd/courier-room.md`, `design/player-journey.md`, `src/rules.js`, `tests/scoring.test.mjs` and its actual target `prototypes/imported/rules.js`. Read the actual completed Step 1–2 artifacts `production/levels/courier-room/narrative.md`, `lore.md`, `visual-direction.md` and `layout.md` in full, plus completed narrative finals `design/narrative/dialogue/courier-room.md` and `courier-room-level-integration.md`. Historical pending-review statements in preserved narrative drafts do not erase their current compilation banner.

The required Node binary, `node24`, was used for read-only installed-runtime queries. `config get --json` reports small/full/guided and minimal workflow/rigor from `project.yaml`; always-ask defaults are scope changes, file deletions and schema changes. None is introduced. `engine inspect --json` resolves Web/JavaScript, code root `src` and test root `tests` from project config; asset root `assets` comes from the engine table. Version is unset and execution remains NOT ASSESSED. Resolved and read the complete `studio/docs/roles/systems-designer.md` resource at `.game-studio/node_modules/@t-x-r/game-studio/resources/studio/docs/roles/systems-designer.md`.

`design/registry/entities.yaml` is absent. No registry consistency or complete cross-system registry audit is claimed. The original GDD/fixture are the owning requirements for this bounded integration; this document adds no shared entity/value and makes no registry proposal. A019 owns geometry, the existing writer owns exact dialogue, art-director owns visuals, and the separate audio workflow owns audio implementation. Their outputs are not rewritten here.

## Applicable systems at actual layout positions

The room remains exactly 12×8m: west entry `(0,4)`, north board `(6,1)`, Mira `(8,3)`, east exit `(12,4)`, optional bench `(4,6)`. A019's main route is S→A→J→C→D→F→E. C `(8,4.2)` is a proposed player viewpoint south of Mira, not an activation radius. Board and bench detours rejoin at `(6.8,4.2)`. The proposed 1.2m clear bands and prop/opening envelopes remain spatial design guidance; there is no collision, navigation or accessibility pass from this document.

| Existing system / source owner | Required level integration | Boundary |
| --- | --- | --- |
| New Space action; fixture/GDD and existing rule | Exactly +2 for each admitted new gameplay Space edge; no idle award, regardless of optional-route history | No location, dialogue, bench, board, custom or departure bonus; no rate, score target or cap added |
| Health display; fixture/GDD | Keep the static displayed fixture value 3, with text/value and icon | No combat, damage, healing, recovery, consumption or pickup |
| Pause; GDD and existing scene behavior | Preserve score through pause/resume; no score progression while paused | Original pause/input ownership retained; no extra room pause rule |
| NC-01; existing written narrative | One noncombat encounter at Mira `(8,3)`; exact opening → selected help/reassure response → shared close | Three spoken lines on either path, equal safety; no arranging task, reward, penalty, canon fork or undo system |
| Optional board/bench; A019 layout | Observation and reversible traversal only; open rejoin before C | No inspect/sit interaction, discovered flag, item, resource or prerequisite |
| Safe east departure; fixture and narrative | Open central bypass, including before score action or dialogue selection/completion | No score threshold, forced choice, board/bench visit, lock or failure penalty |
| HUD/input; existing fixture requirements | Read-only game snapshots; actions through `game.press` or explicit event bus, never UI writes to `game.state` | UI owner implements input/focus/keyed strings; this plan adds no input binding |
| Audio; actual concurrent audio owner | Carry only `score_awarded` and `ui_activate`; actual score action and `room:ui` event routes respectively, with visible equivalents | No new room/board/bench/dialogue/exit cue or polling/state mutation; no audio-code edits |

## Supplied score rule: analytical restatement only

**Named expression — Existing edge award:** `ΔS = (e ? 2 : 0)`; `S_next = S + ΔS` for a gameplay update to which the existing action rule applies. This describes the supplied rule; it neither constructs an input edge nor authorizes a call from a new location. The source function is `awardScore(score, pressed) { return pressed ? score + 2 : score; }` in both inspected rule copies.

| Symbol | Type | Range | Description / source |
| --- | --- | --- | --- |
| `S` | Numeric score; existing JavaScript Number storage | Complete supported numeric domain/minimum/maximum are unspecified; examples in original tests include 0 and 7 | Score before the existing gameplay update; fixture/GDD and original rule/test |
| `e` | Boolean event indicator | `false` or `true` | Whether this existing gameplay update receives a new Space edge; input layer owns edge detection/admission |
| `ΔS` | Numeric score increment, points | Exactly 0 or 2 | Supplied per-update award; no other award source introduced |
| `S_next` | Numeric score, points | For fixed ordinary `S`, either `S` or `S+2`; global supported extrema unspecified | Result of the existing update, not an exit/completion condition |

**Range and extrema:** the increment is bounded: minimum 0 at `e=false`, maximum 2 at `e=true`; no clamp is present. For a fixed score within exact numeric addition, the next score has minimum `S` and maximum `S+2` at those respective inputs. A global score minimum/maximum cannot be certified because the supplied design declares neither a supported score domain nor a terminal action count. No division, rounding operation or interior extremum occurs in the expression. Repeated deliberate new actions are the existing score source; there is no supplied spend/sink, economy loop, multiplier, action-frequency feedback or branch-dependent advantage. No balance rate/time-to-target is inferred.

**Worked examples / boundaries, derived on paper, not executed here:** at the original test value `S=7`, a new edge gives `ΔS=2` and `S_next=9`; idle gives `ΔS=0` and `S_next=7`. At supplied test initialization `S=0`, a new edge gives 2 and idle preserves 0. At either Boolean endpoint the result is defined. The original two-edge sequence interleaved with idle gives 4 from 0. A held key without another edge must not be misclassified as another `e=true`; edge detection is the existing input layer's responsibility, not a repeated per-frame reward.

The source does not validate arbitrary/non-numeric inputs or define safe maximum score storage. Negative values, null, infinities, NaN and precision/overflow boundaries are outside the declared gameplay contract and remain unspecified, rather than being assigned invented handling. JavaScript truthiness in the bare function is not permission to pass non-Booleans. No global extreme can be substituted honestly without an owner-supplied domain; no cap/clamp/reset or wider numeric representation is proposed in this room plan. Existing pause handling bypasses the play update, so paused input is not an additional award opportunity. These are source/contract limits, not tested numeric-hardening results or a newly accepted requirement.

## Sequence and interaction matrix

Rows specify settled design expectations, not executed observations or a new executable state machine. “No score effect” means the listed event itself supplies no award; an independent admitted gameplay Space edge remains governed by the original rule, with no duplicate award from the listed event.

| Context / ordering | Required result | QA focus |
| --- | --- | --- |
| Main route, no board/bench | NC-01 remains available; same safe east departure | No optional-content prerequisite |
| Board first, bench first, either then the other, or neither | Same NC-01 content/outcomes and exit; no route reward or health effect | Order independence and both rejoins/reversal |
| Direct S→E bypass before any score or conversation | Safe departure with no forced choice, penalty or lock | Narrative “critical path” is intended content sequence, not access control |
| `choice=help` | Exact `mira.received` → `ren.help` → `mira.close`; same safe exit | Offer creates no additional arranging task or bonus |
| `choice=reassure` | Exact `mira.received` → `ren.reassure` → `mira.close`; same safe exit | No implied timer/danger or inferior result |
| Leave before opening/choice/close, or return along open route | No physical/scripted exit gate or softlock | Actual UI dismissal/re-entry details are implementation handoff, not new repeat/undo/persistence rules |
| Dialogue, board, bench, custom or exit event with no gameplay edge | Score unchanged; health remains displayed 3 | No accidental bonus from content or navigation |
| An independent admitted new gameplay edge in an eligible existing play update | One original +2 award only | No second award from coincident route/UI event; actual input focus/admission retained by owning implementation |
| Idle or held key after initial edge | No new score increment | No frame-based/location-based farming |
| Pause before/within/after intended encounter; then resume | Score preserved; no new room gate or penalty | Existing scene/input behavior; no inventing dialogue reset/replay policy |
| Both branches with mute enabled | All critical information remains visible; same result | Audio is optional information channel; page-lifecycle mute retained |
| Provisional face-up custom omitted | Entire scene and both choices still make sense | No adoption flag, animation, discovery or mechanic dependency |

There are no status-effect stacks, damage types, immunity, crafting combinations, resource conversions, random outcomes or simultaneous encounter rules to enumerate. No event-priority rule is newly chosen. Existing input dispatch order remains with the implementation owner; this artifact only preserves the settled invariant that narrative/route events are not separate score sources.

## Explicit non-applicable systems

| Requested source-workflow category | This room |
| --- | --- |
| Enemy compositions, spawning and encounter formulas | None; 0 combat encounters |
| Loot tables, rewards and placement | None; score belongs only to the original action, not placed loot |
| Player level, gear, difficulty progression and combat difficulty | Not applicable; one safe NC-01 encounter, no challenge scale invented |
| Hazards, puzzles, secrets and area mechanics | None; after-rain setting adds no puddle/weather hazard |
| Health/resource pickups, save points and shops | None; no healing, save placement or shop introduced |
| Economy, inventory, currency, progression curves and monetization | None; score is not redefined as currency |
| Adjacent areas / streaming / cross-level systems | No adjacency or external area is referenced or required |

No new tuning knob exists in this assignment. Existing +2 increment, static health 3, branch identifiers, room anchors and fixed fixture limits are requirements owned upstream, not values to rebalance here. Movement speed, collider dimensions, contact trigger and numeric play time remain unspecified implementation inputs; no rates/durations are invented to fill them.

## Planned checks and real owner handoff

All checks below are **PLANNED / NOT EXECUTED**. The next QA-tester writes the actual Step 5 cases; a later authorized implementation/QA owner must obtain build-specific evidence.

- Retain original scoring tests unchanged. They load `prototypes/imported/rules.js`, not `src/rules.js`; matching inspected source text is static evidence only and does not prove live-room wiring or duplicate-event prevention. Later integration verification must identify the actual loaded rule and action path rather than assume the original suite covers them.
- Plan the ordinary +2, idle, held-key, two-separated-edge and pause-preservation cases against that actual action path. Compare snapshots before/after; no random simulation or artificial earn-rate test is needed for this deterministic contract.
- Plan both exact dialogue paths and early departure/bypass before score/choice, with both optional routes skipped, visited in either order, reversed and rejoined. Track score/health and confirm no content-dependent gate, task or reward. Do not demand an unapproved conversation repeat/undo mechanism.
- Plan geometric boundary/approach and softlock checks against A019's actual envelopes and route bands. Door transition, avatar/collider size, C contact activation and camera projection are unimplemented/unverified here. Board viewpoint n does not assert a clear direct door sightline through Mira: QA/art must use the clear `(6.8,4.2)` rejoin to assess renewed keeper/door orientation.
- Art and A019 routed accessibility must preserve noncolor landmarks, visible focus, equal choices, both supported views, and ≤8 UI groups. Important audio needs equivalent visible score/UI state; no location sound should become a new navigation dependency. Actual contrast/compositing and physical controls require later evidence.
- Narrative/locale owners retain exact six source keys/strings and empty placeholder sets. Existing Chinese `{points}` versus English `{score}` mismatch and missing `ui.hud.health_label` remain reported upstream issues; neither this room plan nor QA preparation repairs immutable translations or declares translated fit.

**Step 3 result:** the inspected existing systems can be integrated with A019's plan without a new gameplay rule. No within-scope BLOCKING contradiction or missing required design decision is identified. Proceeding to Step 4 is the coordinator's phase decision, not a systems-designer director gate.

**CONCERNS / remaining limits:** registry cross-check unavailable; score's full supported numeric domain unspecified; trigger/input integration, runtime collision/sightlines, browser rendering, hearing, physical devices, accessibility, performance, measured pacing, translation/cultural quality and human fun/acceptance remain unassessed. These limits are retained for actual implementation/test owners; no runtime or human acceptance is inferred from this design document.
