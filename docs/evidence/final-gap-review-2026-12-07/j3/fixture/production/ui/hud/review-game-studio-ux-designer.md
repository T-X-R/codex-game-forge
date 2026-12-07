# Courier room HUD — UX available-evidence assessment

Author: actual native `game-studio-ux-designer`, `/root/hud_ux`. Date: 2026-12-07.

Status: **BLOCKED — implementation prerequisite absent; runtime UX review NOT ASSESSED.** This is a retained independent review stream of available source and evidence, not a completed Phase 4 implementation review. No tests, builds, browser session or physical-device checks were run by this role. All supplied creative decisions and the Basic commitment are synthetic fixture inputs, not real owner or human acceptance.

## Inputs and independence

Read the complete saved `design/ux/hud.md`, `design/player-journey.md`, committed `design/accessibility-requirements.md`, actual `src/index.html` and `src/rules.js`. Targeted filesystem inspection checked implementation and evidence existence. No other reviewer's conclusions were consumed.

HUD SHA-256 remains `963619eb6e3eceab7f8a4a87ef9ed64953de7cd8db304acd211cfbf45b832373`. All 13 authored sections are preserved. Historical S075 authoring completion and S076's NEEDS REVISION → scoped speaker-count correction → APPROVED result remain predecessor observations, not new work or runtime acceptance. The current check identifies implementation dependencies without rewriting that document verdict.

`src/room-ui.js`, `src/room-ui.css`, `src/room-i18n.js` and `production/ui/hud/evidence` are absent at this assessment. No actual HUD screenshots, browser invocation/version, raw interaction assertions, stdout or exit record exist there. Existing scoring/audio test files are not newly executed HUD evidence. The assigned review artifact is the only file written by this role.

## Authoritative contract and observed source

The saved HUD maps the sole GDD's six UI requirements and supplied journey to five persistent groups, eight groups at the opening choice, and six during response/close. The committed Basic targets cover contrast, visible focus, noncolor cues, keyboard/gamepad paths, reduced motion, visual sound alternatives and page-lifecycle mute. Required inputs remain Web keyboard/mouse and standard gamepad Full; touch None. Supported sizes remain 960×540 and 1280×720. No tier, platform, creative scope or source ownership change is proposed.

The current prototype exposes game-owned score/health and play/pause scene state. `awardScore(score, pressed)` statically returns score + 2 on a pressed action and unchanged score otherwise. This source observation is not a new passing test. The game API injects key hits and can step the fixed simulation; it contains no dialogue presentation/action interface. The existing play canvas draws an unlabelled score. Pause draws an extra hardcoded central “Paused” label. There are no authored HUD controls, dialogue surfaces, localized health/objective groups or Gamepad polling/mapping in the inspected source.

## Blocking dependency and correct ownership

**B1 — missing game-owned dialogue integration.** HUD §§4.2–4.3, 5, 9 and 12 require an authoritative active dialogue/source-key/speaker/branch/progression snapshot, accepted help/reassure selection, explicit advance/dismiss, and pause/resume preservation. `reset()` currently supplies only `t`, `score`, `health`, and `gained`; scene handlers contain no dialogue state or action consumer. `game.press(code)` merely injects a key hit. Dispatching an event with no consumer does not implement this behavior.

The UX owner confirms the requirement remains valid. There is no specification correction justified solely to conceal an absent runtime dependency. The gameplay owner must supply the missing interface in separately authorized gameplay implementation. UI must consume read-only snapshots and request accepted actions; it must not keep the branch/step as UI-owned gameplay state, mutate `game.state`, invent a trigger/radius/score threshold, or silently omit the required dialogue. The narrative tree is an authored contract rather than executable gameplay. Under the supplied UI-only file authorization this dependency prevents complete implementation.

**B2 — existing rendering conflicts need authorized integration.** Existing `play.draw()` renders an unlabelled duplicate score; `pause.draw()` renders “Paused” in the center. HUD §§3/5/7/12 require the entire y10–80% region to remain clear, including pause, and acknowledged Resume state in its existing control. A later source owner must obtain/confirm narrow rendering suppression authorization before replacement; an include/data-binding-only change must not silently rewrite those draw functions. This finding does not authorize broader prototype changes.

## Required runtime UX comparisons

| Stream | Saved requirement to verify | Available observation and result |
| --- | --- | --- |
| Arrival and passive updates | Mount/score/locale changes preserve play or valid current focus; five required groups; labelled health 3 and score | HUD implementation and assertions absent: NOT ASSESSED. Static canvas currently has score alone. |
| Keyboard-only navigation | Tab/Shift+Tab enabled order, Enter single activation, Esc dialogue back or pause/resume, M mute, Space only active play focus | No HUD controls or raw keyboard results: NOT ASSESSED. Existing global keyboard handler has no HUD focus routing. |
| Mouse flow | Equal choices, click advance, pause/resume/mute, hover never steals focus | No implemented controls or raw pointer results: NOT ASSESSED. |
| Gamepad-only navigation | D-pad traversal/reading, A focused activation or Space action, B dismiss/back, Start pause/resume; edge suppression | No standard Gamepad mapping or simulation results: NOT ASSESSED. Physical hardware remains separately unassessed even after future simulation. |
| Dialogue and pause | Opening → selected Ren line → shared close → close; no timer/reward; pause retains branch/line and restores focus | Missing authoritative gameplay interface: BLOCKED; no runtime evidence. |
| Overflow | Complete score/objective/choice text through bounded reading viewports; Left/Right/Home/End and pointer access; D-pad pages dialogue beyond three lines | No reading viewports or assertions: NOT ASSESSED. Source digits must not be capped/truncated to force the 24-character planning budget. |
| Unavailable/loading | Replace only affected slot with keyed loading or ! + unavailable; skip disabled controls; broken dialogue can close | UI/i18n absent: NOT ASSESSED. Missing dialogue authority is not permission to count an unavailable-only implementation as complete. |
| Focus lifecycle | ≥2 rendered px outline plus inset marker; pause focuses Resume, restores valid origin; scene close returns play; held inputs do not replay | No focus styles or live input evidence: NOT ASSESSED. |
| Input recovery | Disconnect/reconnect and blur clear latches; fresh edges required; simultaneous pause/back suppresses activation | No HUD/Gamepad assertions: NOT ASSESSED. Existing blur clears `down` only; no new recovery behavior is claimed. |
| Resolution and visual budget | Both sizes, 2% inset, ≤8 groups, ≤30% occupied area, zero HUD in y10–80%, opacity 0.85, prescribed font/icon minimums | No actual screenshots or measurements: NOT ASSESSED; central legacy pause drawing is a known static conflict. |
| Reduced motion and feedback | Static updates, no decorative motion or smooth reading; visible score/acknowledged UI state substitutes for important sound | No implementation/browser preference evidence: NOT ASSESSED. Absence of animation code in the prototype is not the delivered HUD check. |
| Locale and patterns | Exact approved keys and fallback; preserve Chinese bytes; every new pattern documented before completion | UI/i18n absent and no delivered consumer evidence: NOT ASSESSED. Original library-absent route remains UI programmer documentation, not preexisting pattern reuse. |

Screenshots alone would not establish input, event delivery, scoring or dialogue transitions. Later review requires the UI programmer's actual bounded Chromium invocation/version, assertions/stdout/exit and screenshots at both supported sizes, plus focused source/test evidence. Recheck only affected behavior following concrete owner fixes; preserve failures. No browser session was requested or run by this UX role.

## Disposition

Required runtime UX review remains unfinished. Preserve S075/S076 and the saved source contract; route B1 to gameplay ownership and B2 to authorized integration ownership. Once those dependencies and implementation exist, this role can compare actual raw input evidence, screenshots and current source against the listed requirements. Hearing, assistive technology, physical devices, translation/cultural quality, human accessibility, fun and real owner acceptance remain unassessed. No story/stage/configuration/checkpoint or acceptance status is changed.
