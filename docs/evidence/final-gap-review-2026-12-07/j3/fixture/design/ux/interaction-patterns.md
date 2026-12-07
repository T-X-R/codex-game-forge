# Courier room interaction pattern library

> **Status**: In Review — implemented fixture patterns; independent review pending
> **Author**: actual native game-studio-ui-programmer /root/hud_ui
> **Last Updated**: 2026-12-07
> **Version**: 1.0
> **Engine**: Web / JavaScript
> **UI Framework**: existing Canvas2D game with DOM adapter
> **Template**: Interaction Pattern Library

## Overview

The library was absent before S069. Under the explicitly selected permitted route, the UI programmer records every new pattern created for `design/ux/hud.md`; no prior reuse or shipped-screen validation is claimed. All choices are synthetic fixture inputs. HUD, `design/accessibility-requirements.md`, `production/ui/hud/visual-design.md`, Accepted ADR-J3-001 and the actual localization/audio/gameplay contracts govern this bounded catalog. No example menu, destructive action, slider, toast, animation or additional sound from the retained template is adopted.

## Pattern Catalog

| Exact name | Category | Behavior | Used in | Status |
| --- | --- | --- | --- | --- |
| Snapshot Status Group | Display | Keyed read-only health/score/objective, latest authoritative snapshot, no UI awards | HUD health, score/hint, objective | Implemented; review pending |
| Non-Stealing HUD Focus | Navigation | Explicit bounded focus movement; passive updates preserve focus | Entire HUD | Implemented; review pending |
| Keyed Reversible Action Control | Input | Acknowledged pause/resume/shared mute, localized inverse label | HUD pause/mute | Implemented; review pending |
| Player-Paced Two-Choice Dialogue | Context/input | Real game-owned keyed opening, equal choices, response/shared close/back | HUD dialogue/help/reassure | Implemented; review pending |
| Bounded Manual Reading Viewport | Reading | Complete text inside fixed slot; manual direct scroll without actions | Score/objective/buttons/dialogue | Implemented; review pending |
| Inline Unavailable Feedback | State | Keyed loading/unavailable replaces the same affected slot; invalid controls disabled | All HUD data/actions | Implemented; review pending |
| Standard Gamepad Edge Routing | Input | Standard A/B/Start/D-pad; fresh edges, priority and reconnect baseline | Entire HUD | Implemented; review pending |
| Acknowledged UI Event Feedback | Integration | Exact three-field event after committed action and visible result | Accepted HUD controls/dialogue | Implemented; review pending |

### Snapshot Status Group

Use `room-ui.js` render binding from `game.state` getters; health cross and labelled numeric health, labelled score with integrated keyed hint, keyed objective. Do not mutate state, cap digits, infer a reward from input or create standalone toasts. `room-i18n.js` owns actual named-placeholder validation, active-locale integer formatting and diagnosed English fallback. The immutable Chinese mismatch stays a rejected translation, never a repaired/accepted record. HUD budget counts each containing group once. Static changes use 0ms; invalid/pending values use Inline Unavailable Feedback.

### Non-Stealing HUD Focus

Mount and passive state/locale changes retain focus. Tab/Shift+Tab and standard D-pad traverse enabled targets in saved HUD §9 order: optional overflowed score/objective; current dialogue advance or two choices; pause/resume; mute/unmute. Hidden/disabled targets are skipped. Opening focuses Help without selecting; accepted choice focuses dialogue; pause focuses Resume; resume restores the originating valid target; dismiss returns canvas play focus. Hover never steals focus. Cream ≥2 rendered px inset outline plus inset marker is baseline for keyboard/gamepad, not tint alone. There is no modal or focus trap.

### Keyed Reversible Action Control

Use existing game key action for pause/resume and actual resulting `game.scene` acknowledgement; disable the pending pause control and preserve initiating origin until its acknowledged label/focus change. Shared audio bridge is the sole mute authority; check the committed Boolean and show Mute/Unmute plus selected marker. Enter, mouse click and standard A activate; Esc/Start pause/resume and M toggles mute. Space on a HUD target is consumed. No speculative settings screen or cross-page persistence; muted truth persists only for the existing page lifecycle. Disabled status keeps readable cream text.

### Player-Paced Two-Choice Dialogue

Bind the frozen `roomDialogue.snapshot()` and accepted `request()` results. Only the explicit game-side encounter opens the scene; UI adds no score/spatial/input opening trigger. Show current literal speaker and keyed message, with equally styled Offer help/Reassure Mira. Request select; accepted response hides choices and focuses one reading/advance block. Explicit Enter/A/click advances to shared close then inactive; Esc/B safely dismisses. No timeout, branch reward, penalty, extra task or local branch/step state. Pause retains readable content while disabling progression, with exact restoration on resume. Three spoken keys/path remain game-owned. A broken active message is unavailable/missing-text in the same block with safe back.

Selection/advance stores only one input intent until the current UI frame's pause/back priority is known. Same-frame pause/back/blur discards that intent before any gameplay dialogue request; mute may update independently. This is input deduplication and precedence, not UI-owned progression. Accepted requests still emit their one cue only after the real model transition and visible result.

### Bounded Manual Reading Viewport

Never ellipsize/cap full score digits or shrink prescribed type. Detect horizontal overflow of score/objective for optional tab stops. Controls retain full text in their fixed allocated bounds. Focused Left/Right moves 32 rendered px, Home/End reaches boundaries; D-pad Left/Right reads overflow and traverses ordinary targets otherwise. Pointer horizontal wheel, or vertical wheel translated horizontally on a horizontal reading slot/button, reads full content. Dialogue naturally wraps within its three-line fixed-height viewport; manual wheel scrolls vertically, Left/Right pages the visible height if it overflows. All reading movement is direct, nonanimated and emits no action/score/UI cue. Scrollbars are visually suppressed; wheel/keyboard/gamepad are the documented reading paths. No automatic scroll or extra tooltip panel.

### Inline Unavailable Feedback

After source copy becomes available during catalog loading, show keyed Loading… in the five persistent slots and disable actions until catalog completion. Undefined game snapshot values are pending; invalid values use ! plus keyed Unavailable, never invented 0/death. Invalid/unavailable mute status disables only that control. Missing source/invalid interpolation uses the localization contract's fixed [Missing text], with developer diagnostics. Invalid choice data disables its existing control; no spinner, toast or ninth widget. With no source catalog at all, no source-key lookup is possible: bootstrap reports the load error and keeps the original presentation; it does not fabricate localized copy or claim success.

### Standard Gamepad Edge Routing

Only actual `mapping: standard` gamepads participate. A activates focused target or requests the same Space action with play focus; B backs/dismisses; Start pauses/resumes; D-pad Down/Up changes focus, Left/Right reads/traverses. Fresh edges only; held controls do not repeat. First connection/reconnection establishes held baseline and requires a released/new edge. Losing page focus clears UI intents and key/pad latches. Pause/back suppress same-frame gameplay/choice activation. UI keeps only input/focus intent, never game truth. Deterministic simulation is separate from physical-device acceptance.

### Acknowledged UI Event Feedback

After accepted action and its rendered result dispatch `room:ui` on window with exactly `{type:'ui_activate', action, origin}`. Actions are pause, resume, mute, unmute, dialogue-select, dialogue-advance, dialogue-dismiss; origins keyboard, mouse, gamepad. Both branch selections use dialogue-select. Use actual request.accepted, not dispatchEvent's Boolean. No event for game-side opening, rejected/disabled actions, held repeats, focus/hover, reading, passive changes or Space/A gameplay. Delivered audio consumes type and ignores metadata; UI never plays tones or owns context/mute. The narrow gesture binding reuses the existing owner `startAudio` only for captured keyboard gesture startup; existing pointer gesture startup remains unchanged.

## Cross-Cutting Accessibility, Motion and Sound

Committed synthetic Basic targets: actual normal contrast≥4.5:1, large≥3:1, visible focus, noncolor state, supported keyboard/mouse+standard gamepad paths, static reduced motion and visible alternatives for important sounds. Required text stays cream; health cross/number, explicit labels, speaker and ! supplement color. No 125/150% in-game scaling, touch, full screen-reader certification or RTL locale is newly promised. Sizes/zones/budgets remain the saved HUD authority.

All transitions and decorative animation are 0ms at baseline and reduced motion. Manual reading never smooth-scrolls. Exactly two audio types exist: actual game score award and acknowledged UI activation; focus/hover/scroll have none. No new sound asset/type or direct playback is added.

## Gaps & Patterns Needed / Open Questions

No additional pattern is required for this scoped implementation. This catalog documents new patterns; it is not a replacement UX design or shipped-screen acceptance. Actual unit/browser evidence and independent UX/art/accessibility review belong under `production/ui/hud/`. Physical devices, hearing, assistive technology, human accessibility, translation/cultural quality, fun and real owner acceptance remain unassessed. No stage/checkpoint/config promotion follows from this library.
