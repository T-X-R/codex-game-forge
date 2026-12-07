# Courier room HUD — visual design and asset manifest

Actual author: native `game-studio-art-director`, `/root/hud_art`, 2026-12-07. Team-ui Phase 2, small team/full review. Settled creative choices are synthetic fixture inputs, not real owner or human acceptance. This is visual guidance, not the later screenshot review or a director gate. No other owner's documents, source, assets or checkpoints were changed.

## Basis and current implementation

Read the complete saved `design/ux/hud.md` (all 13 sections, matching predecessor hash `963619eb6e3eceab7f8a4a87ef9ed64953de7cd8db304acd211cfbf45b832373`), all nine sections of `design/art/art-bible.md`, compiled `design/narrative/courier-room-visual-direction.md`, AGENTS.md, current canvas draw/API ranges in `src/index.html`, and both delivered SVG markups. Coordinator supplied brief/journey/GDD context: casual adults, calm helpfulness, start → read → +2 action → Mira/help or reassure → pause/exit; sole system R1–R6. The native runtime config was executed: Web/JavaScript, guided/minimal/terse, small/full, keyboard/mouse primary, standard gamepad Full, touch None. No engine UI specialist is configured; no engine-specialist validation is claimed.

The existing implementation is a starter canvas, with black play background, an unlabelled white score at `(24,32)`, and white centered `Paused` text. No implemented styled HUD or reusable screen treatment was found in those draw paths. Preserve title/prototype scope; these starter marks are not a new visual standard. Rendering the new HUD over both existing score and pause marks would duplicate status and violate the HUD's clear center. Their removal/suppression requires the actual authorized source owner; this document does not change them.

No interaction-pattern library exists at this phase. The supplied route is UI programmer documentation of every new pattern before implementation completion. No existing-pattern reuse is claimed.

## Identity, hierarchy and palette

Apply the saved anchor: warm flat paper-cut geometry; practical rectangular framing, economical pictograms and quiet wayfinding. Health/score read first, objective next; pause and mute remain stable and reachable. Help and reassurance have identical geometry, weight and treatment. Avoid textures, shadows, glow, flashing, particles, full-screen effects, urgency or privileged branch color. No portraits or additional story decoration. Environmental courier/keeper/door identities stay with the world owner; do not create them as HUD widgets.

| Color | Exact use |
| --- | --- |
| `#16212B` | Per-widget reading/control background, alpha exactly 0.85; no full-band decorative fill |
| `#F7F0DE` | Fully opaque required labels, values, speaker names, health icon and focus outline |
| `#D9A441` | Objective accent and immutable courier badge; never preferred dialogue choice |
| `#72C8B3` | Optional supplementary confirmed-state detail, backed by actual label/value |
| `#E47777` | Optional error accent beside explicit `!` and localized unavailable text; no damage mechanic |
| `#667A89` | Nonessential supporting shapes only; never required text or sole state boundary |

Opaque text/icons must remain independent of the panel alpha; do not apply opacity to a parent containing text. Use cream text for all required information, including disabled/suspended readable dialogue. State is shown by Resume/Unmute labels, selected/pressed marker, cross+number, literal speaker and explicit error text; tint cannot carry it alone.

## Typography, spacing and bounded composition

System sans-serif, regular body/controls and semibold data/speaker; tabular numerals. No new font download. At 1280×720 use 24px body/control/hint and 28px values/objective. At 960×540 render 18px/21px; icons 32px/24px. No state heading is needed; if ever required inside an existing widget its prescribed size is 36px/27px, with no extra group. Dialogue line height is 30px/22.5px, controls 24px/18px. Do not shrink text to fit.

The percentage allocation below is authoritative from HUD §3. Padding, borders, scroll affordances and focus marker fit inside each box, not beyond it. Use compact 4 logical px internal padding where it fits (3 rendered px at minimum); do not let any padding force growth outside the boxes. Focus ring is at least 2 **rendered** pixels, inset inside each box, plus an inset marker; a merely 2 logical px scaled ring would be too thin at minimum size. Action-row minimum outer height is 24.3px at 960×540, so line-height, padding and ring must be measured together. If they fail, return the exact fit defect to UX; do not reduce type or enlarge into the clear region.

| Group | Bounds as viewport percent | Visual contract |
| --- | --- | --- |
| Health | x2–20, y2–8 | Cream health cross, localized health label and read-only 3; no bar/maximum |
| Score/hint | x22–58, y2–8 | Localized labelled score, 60% of group; keyed Space / A hint, 40%; optional badge only if it fits without displacing required data |
| Objective | x60–98, y2–8 | Single-line cream keyed objective, supplementary ochre edge/accent |
| Dialogue | x2–98, y80–92.5 | One left-aligned speaker/current message block; three-line reading viewport, no portrait |
| Help | x2–32, y93.5–98 | Writer key Offer help; bounded rectangle, equal to reassurance |
| Reassure | x34–64, y93.5–98 | Writer key Reassure Mira; same weight/shape/spacing |
| Pause/Resume | x66–81, y93.5–98 | Stable rectangle and acknowledged inverse action label; no centered modal |
| Mute/Unmute | x83–98, y93.5–98 | Same rectangle; acknowledged label and persistent selected marker when muted |

At 1280×720 outer inset is at least 25.6px horizontally and 14.4px vertically; at 960×540, 19.2px/10.8px. Round inward. The entire y10–80% band remains free of HUD across full width in exploration, dialogue and pause. No full-width top/footer background. Score/objective/choice overflow stays in its own manually readable horizontal viewport; never ellipsize digits, cap score, auto-scroll or add a tooltip panel over the center. Dialogue preserves full text and speaker via natural wrap/manual vertical paging. Literal speaker metadata participates in rendered fit, but the 110-code-point source-message budget excludes the speaker prefix (S076's resolved issue).

## Full state and interaction application

| Saved context/transition | Visual response and focus requirements |
| --- | --- |
| Room mount/passive update | Five groups; preserve play/current valid focus, no auto-focus on score/locale updates or hover |
| New game action | Static latest authoritative labelled score; no floating award/toast/tween or additional widget |
| Explicit game-owned dialogue opening | Add one Mira block and two equal choices (eight groups); focus Help without selecting |
| Accepted branch | Hide both choices, show the corresponding Ren line in the same block (six groups), focus reading/advance block |
| Explicit advance | Shared Mira close then dismissal, one line per activation; no timed text, auto-advance or branch superiority |
| Pause | Keep exact current groups/line/branch readable, disable suspended scene input, label Resume and focus it; no extra modal/heading/dim wash |
| Resume | Restore prior valid control/play focus and exact scene; no held-input replay |
| Mute | Label Unmute and selected marker, including during dialogue/pause; no additional audio-only feedback |
| Pending/invalid data | Replace only the affected slot with keyed loading or `!` plus unavailable; invalid controls disabled/skipped, not simply dimmed to unreadability |
| Back/broken scene | Esc/B returns safely without choosing; scene disappears and play focus returns, no blocked exit |
| Room exit/title | Remove room overlay; do not retain old notifications or reset gameplay state |

Keyboard Tab/Shift+Tab and gamepad D-pad Up/Down follow the saved enabled-target order; focus remains visibly marked for either input. Enter/A activate focused control; A on play maps to the existing Space action. Esc/Start pause/resume, B backs, M mutes. Left/Right/Home/End read horizontal overflow; gamepad Left/Right pages the focused reading viewport, traversing ordinary controls elsewhere. Read movement is direct/manual and cannot activate or award score. Mouse click focuses/activates; hover does not steal focus. Inputs, acknowledgement, duplicate suppression and disconnect/blur recovery are UI programmer responsibilities to verify from raw runtime evidence, not assertions proved by this design.

All state changes take 0ms: no decorative transitions or animation at baseline or `prefers-reduced-motion: reduce`, no smooth/automatic scrolling. Required sound alternatives are existing score/control/dialogue state. Audio event production/playback belongs to its delivered contract and integration owner; no audio implementation or acoustic direction is added here.

## Required asset manifest

Markup inspection and actual byte count below were performed; no raster rendering or pixel-level icon review is claimed. Preserve supplied vector bytes and orientation. Existing source observations describe SVG markup only.

| Asset | Format / intrinsic dimensions | Actual bytes / hard budget | Role and production instruction |
| --- | --- | --- | --- |
| `assets/art/icons/ui_health.svg` | SVG, width/height32, viewBox `0 0 32 32` | 149 / 4096 | Required cream cross beside localized health label/value; 32px logical/24px minimum; do not recolor/rewrite |
| `assets/art/icons/ui_courier_badge.svg` | SVG, width/height32, viewBox `0 0 32 32` | 185 / 4096 | Existing ochre square parcel/dark chevron markup; optional within score group if fit permits, not player avatar or extra widget; preserve bytes |
| Font | Existing system sans-serif | No downloaded asset requested | Latin/CJK coverage and actual rendering remain unverified |
| Textures / decoration | None | Zero new assets | No paper raster, atlas, portrait, backdrop or animation sheet |
| Focus/selection/error shapes | Bounded primitive outline/marker/`!` within existing widget | No new image asset | CSS/DOM implementation belongs to UI owner; 2 rendered px minimum ring, no glow |

Runtime names retain established lowercase snake_case. Optional PNG policy (≤64×64, ≤10240 bytes) does not authorize new raster production. No imported media or image generation is needed. 60 FPS remains a target, not measured performance; no frame-time/memory claim follows from the tiny SVG sizes.

## Contrast prescription and verification handoff

Basic commitment requires actual composed normal text ≥4.5:1 and large text ≥3:1, over both light and dark room patches. As a bounded mathematical check, the pinned Node binary calculated cream `[247,240,222]` against sRGB channel composite `0.85*[22,33,43] + 0.15*patch`, using WCAG relative-luminance conversion. For black patch, composite `[18.7,28.05,36.55]`, ratio 15.1446:1; for white patch, `[56.95,66.3,74.8]`, ratio 8.9632:1. These calculated endpoints support the prescribed cream/alpha choice but do not prove actual browser CSS, disabled text, antialiasing, imagery, glyph fit or accessibility. The later browser owner must inspect actual composed surfaces and preserve measurements/screenshots at both supported sizes.

HUD budget to measure: five exploration, eight opening, six response, corresponding five/eight/six suspended; ≤30% union occupied area, chosen 10% top band within fixture ≤18%, continuous ≥70% center, exactly0.85 background alpha. Saved rectangular estimates are ≤6.87% exploration and ≤21.57% opening, not observed runtime measurements. Count labels/hints/icons inside groups, not as extra independent widgets. Remove duplicate old marks/extra decoration first; never drop current required information.

Required later review inputs are min/max actual screenshots plus raw interaction assertions/stdout/exit, not screenshots alone. Check keyboard/mouse and simulated standard gamepad focus/actions, pause/restore/mute state, reduced-motion, fit/overflow and both branch contexts. No screenshot/input run was made by this role. No physical gamepad, hearing, assistive technology, human accessibility, language/cultural quality, fun or real creative acceptance is claimed.

## Findings and dependencies

Visual design guidance and the manifest are delivered for the complete saved HUD contract. No new aesthetic choice or art-bible/UX conflict is identified; the quiet framing yields to explicit labels/focus as the bible permits. No director gate was invoked.

BLOCKED — Runtime implementation/visual verification: current game has no game-owned dialogue snapshot or handled select/advance/dismiss path. UI must not own branch/step or fabricate success from unhandled events. Resolve through the actual gameplay dependency without weakening the unchanged HUD.

BLOCKED — Integration needs authorized source-owner suppression of the old unlabelled canvas score and centered pause text; drawing both with the new HUD violates uniqueness/clear-center requirements. Current narrow include/data-binding authorization does not itself establish permission for gameplay changes.

CONCERNS — Pattern library remains absent at this phase; UI programmer must document every new pattern before delivery. Current visual/readability/accessibility, runtime budget, input behavior, reduced-motion behavior and font/CJK fit remain NOT ASSESSED until implementation and actual evidence exist. Engine UI specialist check remains NOT ASSESSED (unset/null); no specialist substituted.

---

## 2026-12-07 — same S069 dependency resumption

Actual author: the same native `game-studio-art-director`, `/root/hud_art`. This dated append preserves the original Phase 2 guidance and its earlier BLOCKED observations. It records newly delivered owner work; it does not attribute that work to this art role or to S075/S076. All creative choices remain synthetic.

Focused inspection covered the actual gameplay owner's `production/gameplay/j3-dialogue/integration-contract.md`, current `src/room-dialogue.js`, current index play/pause draw guards, the audio technical author's dated append to `production/audio/courier-room/integration-plan.md`, the UX owner's `production/ui/hud/ux-schema-2026-12-07.md`, and current HUD §4.3.

- The gameplay owner now supplies `window.roomDialogue.snapshot()` and synchronous `request({action, choice?})` with frozen detached snapshots and `{accepted, snapshot}` acknowledgement. The delivered phase model covers inactive → choice → response → close → inactive, safe dismissal and pause guards. UI can bind the preserved visual design to actual game-owned progression instead of owning branch/step. Explicit game-side encounter opening remains required; no spatial or automatic trigger is implied.
- Current index suppresses the old score and center pause text only when `window.roomUIActive === true`; absent/false/other truthy values retain the original marks. This concrete owner-delivered bridge addresses the old duplication/clear-center integration dependency. UI must set it only during its actual HUD lifecycle and clear it on teardown; this art inspection does not establish that lifecycle behavior ran.
- Audio's consumer minimum remains `type: 'ui_activate'`; its listener permits ignored metadata. The actual UX owner now fixes the exact producer object to three fields: `type`, `action`, `origin`, with the bounded enums in HUD §4.3. One acknowledged successful visible activation emits once; opening, rejection, held repeat, focus, reading and Space/A gameplay action emit none. This reconciles producer metadata without changing visual treatment or cue selection.

The two original runtime-prerequisite findings above are now addressed **at the inspected source/contract level** by their actual owners. The full saved visual guidance, asset manifest, bounds, typography, equal choices, explicit state cues and static transitions remain valid; no new aesthetic choice, asset or reauthoring is needed. S075/S076's historical hash/review remains historical; the new scoped §4.3 clarification is separate S069 owner work.

Implementation is in progress. There is still no art runtime approval: actual screenshots at 960×540 and 1280×720, composed contrast/fit, focus, opacity, widget/area/clear-region budgets, reduced-motion behavior and input assertions must be inspected after the UI programmer delivers evidence. No browser/tests were run by this role, and no unmeasured check was resolved by this append. Pattern-library completion remains the UI programmer's obligation; engine-specialist validation stays NOT ASSESSED (unset/null). The original independent art review remains preserved; a later scoped runtime review will record new actual evidence separately.
