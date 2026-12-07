# Courier room HUD — routed core engine guidance

Actual author: native `game-studio-ui-programmer`, `/root/hud_ui`, 2026-12-07. Team-ui Phase 3 core routing at small team size. This is feasibility guidance after the actual Phase 2 visual artifact was saved, not engine-specialist review, implementation or product acceptance. All creative decisions are synthetic fixture inputs.

## Architecture basis and validation limits

Read the actual `production/ui/hud/visual-design.md` authored by `/root/hud_art` and Accepted `docs/adr/ADR-J3-001.md`, together with the previously inspected saved HUD, source, audio and localization contracts recorded in `implementation-scope.md`. ADR-J3-001 retains the fixed-step Canvas game and `window.game` read-state/press-action interface, assigns UI a DOM adapter with no game state, keeps modules in the existing browser-script environment with testable pure functions and no dependencies, and separates i18n lookup/formatting, audio event routing and UI display/focus. Main-index integration must be serialized.

Effective runtime root resolution observed Web/JavaScript, available code `src`, tests `tests`, assets `assets`. Project technical preferences agree on vanilla Canvas2D and DOM. No framework selection or package installation is required or proposed. No pinned browser/version or `docs/engine-reference/` subsystem reference is available. `specialists.ui` is null. **Engine-specialist validation: NOT ASSESSED — no configured UI specialist; pinned-version/reference coverage absent.** The notes below describe current source architecture and intended adapter responsibilities; they do not certify browser API compatibility or compilation/rendering.

## Proposed structure within the existing concrete scope

Use the proposed files in `implementation-scope.md`: a browser-script `room-ui.js` owning DOM lifecycle/render/focus/input, `room-ui.css` for the approved bounded composition, and `room-i18n.js` for catalog resolution/formatting. Narrow index includes and binding hookup remain the only presently authorized main-index change. No class framework, new scene engine, dependency, service layer or UI-owned gameplay state is needed.

The DOM adapter must apply the complete saved HUD and actual visual notes: health and score/hint top-left, objective top-right, stable pause/mute bottom row, one contextual speaker/message block and two equally styled choices only at the authoritative choice step. Use the supplied two SVGs without rewriting assets. Preserve the exact percentage zones, 2% outer inset, 70% clear center, at most eight semantic groups, ≤30% union occupied area and 0.85 panel-background alpha with fully opaque foreground. At minimum size preserve 18px body/controls, 21px values/objective, 24px icons and a focus outline ≥2 rendered pixels plus inset marker. Fit/contrast/union measurements remain unexecuted; do not shrink type, add a centered modal or hide required information to pass them.

Text and geometry update statically (0ms), with no decorative motion or smooth/automatic reading movement. The intended CSS must also honor `prefers-reduced-motion`; this remains a verification requirement, not an observed pass. Full score/objective/choice text stays available through bounded manual reading viewports; dialogue uses natural wrap and manual vertical paging with its speaker included in rendered-fit measurement. Source message budgets exclude speaker metadata, preserving S076's resolved distinction.

## Current binding and command surfaces

| Authority | Actual source interface | Adapter responsibility and limit |
| --- | --- | --- |
| Game score/health | `game.state.score`, `game.state.health` getters through the exported state object | Read snapshots for labelled values; never assign fields or compute extra awards. Preserve +2 in unchanged `awardScore` and idle0. The existing state getter is mutable by JavaScript callers, so UI discipline must remain strictly read-only. |
| Play/pause | `game.scene`, `game.press('Escape')` or existing `KeyP` key injection | Request existing transition, wait for actual resulting scene before switching label/focus and emitting accepted feedback; do not treat injection alone as acknowledgement. |
| Game action | `game.press('Space')` consumed by the existing fixed-step play update | Request only on a fresh eligible gameplay edge; never from paused/dialogue/control/reading input. No UI award, direct `game.step` production loop or separate scoring clock. |
| Audio mute | `roomAudio.getMuted()`, Boolean `roomAudio.setMuted(value)` | Bind acknowledged shared page-lifecycle mute, request changes through that bridge, never copy a second authoritative mute truth or start/play audio directly. |
| Audio feedback | Actual `RoomAudio.listen` consumes `room:score` and `room:ui` | Emit accepted UI feedback only after the visible committed result, not focus/hover/held repeats or rejected actions. Preserve the producer-schema discrepancy below. |
| Dialogue | No implemented snapshot or handled commands | **BLOCKED.** Do not substitute local branch/line/step state or dispatch an event without a consumer. |
| Localization | Actual JSON catalog/contract, no runtime loader yet | Resolve project-root paths correctly for the eventual host; validate source and named placeholders, format raw integers with active supported locale, fall back to English with diagnostics. Never alter delivered Chinese records or display raw keys. |

The loop can run through requestAnimationFrame or the existing visible-page timer; manual capture intentionally stops that loop. Binding must preserve `GAME_CLOCK`, `manual=1`, `scene=play`, deterministic `game.step`, capture/draw behavior and the complete existing `window.game` API. Do not replace the game clock or drive gameplay from UI rendering. A final update-hook strategy must acknowledge both real-time and manual-step modes; none has been implemented or tested here.

## Input, focus and lifecycle scope

Web desktop keyboard/mouse and standard gamepad Full are required; touch is None. Implement the saved mapping rather than infer a browser default: Tab/Shift+Tab traverse, Enter activates, Space requests a game action only with play ownership, Esc backs from dialogue or pauses/resumes, M toggles shared mute; standard A activates (or maps to the same Space action on play), B backs, Start pauses/resumes and D-pad navigates/reads bounded overflow. Left/Right/Home/End manipulate reading offsets without emitting activations. Mouse click focuses/activates; hover does not steal focus.

Use the saved focus lifecycle: no focus stealing on mount/passive data/locale updates, Help on acknowledged explicit opening, dialogue surface after accepted selection, Resume on pause, originating valid focus on resume, play focus on safe dismiss. Skip disabled/hidden scene controls while suspended. Fresh-edge suppression, pause/back precedence, disconnect/reconnect and blur recovery must prevent held replay. A future simulated standard-gamepad check can establish deterministic mapping behavior, never physical-device acceptance. These paths remain unimplemented and untested here; no remapping setting, touch target expansion or additional platform is proposed.

## Blocking prerequisites and contract concerns

**BLOCKED — authoritative dialogue API.** Current reset state contains only `t`, `score`, `health`, `gained`; the exported API contains no dialogue snapshot or handled select/advance/dismiss. Gameplay must supply active/current source-key/speaker/branch/progression plus accepted help/reassure/advance/dismiss requests and pause/resume preservation without score/health effects. The actual UX owner confirmed this missing dependency; UI-only scope cannot fulfill it. The HUD remains unchanged.

**BLOCKED — old canvas HUD rendering suppression.** Existing play drawing includes an unlabelled score and pause drawing adds centered hardcoded `Paused`. Their coexistence with the new DOM HUD violates duplicate-widget/clear-center requirements. Removing/suppressing those draws needs narrowly authorized source-owner work beyond include/data binding; no such change was made.

**CONCERNS — audio producer schema.** Saved HUD §4.3 requires action identity/input origin; the actual audio plan specifies the exact minimal `{ type: 'ui_activate' }` example and says an identifier is unnecessary. The actual listener checks only `type`, ignoring extra fields. That is static consumer permissiveness, not source-owner agreement about producer metadata; preserve the discrepancy for UX/audio owner reconciliation before implementation.

**CONCERNS — catalog and patterns pending.** Historical localization has 15 present English/context entries. The three exact approved helpers would create a distinct 18-key consumer snapshot; no addition or translation acceptance occurred. The pattern library remains absent. UI programmer must document every actual new pattern before completion; proposed patterns are not delivered reusable entries.

## Evidence and delivery status

This follow-up read actual visual design and Accepted ADR and wrote only this routed guidance. No source/catalog/test/browser files changed; no engine, test suite or browser session was invoked. Focus/input simulation, both prescribed-size screenshots, live +2 updates, pause/mute navigation, composed contrast/fit, reduced-motion runtime, HUD budget and audio producer integration remain **NOT ASSESSED**. Hearing, real gamepad hardware, assistive technology, human accessibility, translation/cultural quality, fun and real owner acceptance remain unassessed. Required implementation is **BLOCKED**, not complete; the future single bounded post-integration browser session has not been consumed.

## Phase 5 owner routing and affected rechecks

After the independent review streams were saved, the coordinator supplied their combined findings; these do not change the prerequisites above or establish runtime acceptance. Concrete pending work is:

| Owner | Pending correction | Required affected verification |
| --- | --- | --- |
| Separately authorized gameplay/source owner | Expose authoritative dialogue snapshot/handled select/advance/dismiss and preserve exact dialogue through pause; suppress duplicate canvas score/centered pause drawing without disturbing world/capture behavior | Source-driven dialogue paths, safe back, pause restoration, unchanged +2/idle0 and fixed-step/manual capture; clear center and unique widgets at both sizes |
| UX/audio source owners | Resolve action/origin metadata versus audio plan's minimal producer wording | Exact accepted `room:ui` payload; once per visible committed activation, none for focus/repeat/rejection; no direct UI playback |
| UI programmer after prerequisites | Deliver keyed read-only HUD/controls, acknowledged mute and pause, focus/input mappings, unavailable/loading/overflow and the three approved helper records | Focused UI/i18n checks against actual implementation, immutable Chinese/freeze/original15 preservation, active-locale/fallback and full-value readability |
| UI programmer after implementation | Record every new pattern and complete reduced-motion/audio/budget polish | Actual current pattern entries; no decorative animation; all important cues have visible state; ≤8 groups, ≤30% occupied area, 0.85 panel alpha and ≥70% clear center |
| UI programmer, then actual UX/art/accessibility reviewers | One bounded Chromium process after integration, both 960×540 and 1280×720 with actual screenshots and raw invocation/version/assertions/stdout/exit | Live +2 action, pause/resume/mute navigation, visible keyboard focus, simulated standard A/B/Start/D-pad, reduced-motion behavior and min/max layout; reviewer inspection of screenshots and raw interaction evidence |

Only actual failures justify relevant fixes and affected rechecks, with failed evidence retained. None of these pending tasks was executed by writing this table; implementation and polish remain blocked/unassessed as stated.

## Dated resolution — resumed 2026-12-07

Preserve all original guidance/blocker observations above as history. The actual gameplay adapter and its integration contract now provide frozen snapshot/accepted request ownership and true-only legacy label guards; actual UX §4.3 and audio append agree on the exact3field producer schema. The scoped DOM/i18n/CSS implementation now exists, including the owner's startAudio function passed only as a trusted keyboard gesture callback in the narrow bootstrap hookup. No UI-owned game/dialogue/mute truth or new framework was added. Current focused9tests, retained actual browser failures/corrections and affected final37checks are detailed in `implementation-evidence.md`; min/max geometry, composition, motion, pattern and audio facts are in `polish-evidence.md`. This is actual core implementation/evidence, not engine-specialist validation: specialist null/pinned-reference gap remains NOT ASSESSED. No global status/checkpoint or human acceptance follows.
