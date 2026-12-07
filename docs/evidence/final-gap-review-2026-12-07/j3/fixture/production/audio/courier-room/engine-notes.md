# Courier room routed engine and contract notes

Actual author: `game-studio-sound-designer` (`/root/sound_spec`), Step 3 routed small-team requirements/contract work, 2026-12-07. Model/effort inherited. This is not a Web engine-specialist review or code/API validation.

**Engine validation: NOT ASSESSED — configured Web `game-studio-lead-programmer` excluded by the small roster.** Its requirements/contract notes are routed through Sound Designer, who does not implement or execute engine code. Accessibility Specialist is also excluded; its requirements routing does not establish specialist or human accessibility acceptance.

## Actual review basis and order

Read the now-completed `production/audio/courier-room/integration-plan.md` authored by Technical Artist, and reconciled it with this author's `sfx-spec.md` and `accessibility.md`, the Audio Director's `direction.md`, supplied fixture/GDD direction and previously inspected `src/index.html` audio/score paths. This reconciliation occurred **after the plan existed**; no earlier review of an unseen plan is claimed. The coordinator supplied the actual runtime result resolving Web/JavaScript code root `src` and test root `tests` as available. No retained prototype is an implementation target.

`docs/engine-reference/` is absent as reported by the plan; there is no supplied pinned Web subsystem reference for this author to validate. No version upgrade, middleware switch, install or configuration change is proposed. Static consistency notes below do not assert that a WebAudio API is supported, idiomatic on a pinned browser or working in a real engine/browser.

## Reconciled transport and playback requirements

| Contract | Completed technical plan | Routed requirement finding |
| --- | --- | --- |
| Score channel | `room:score`, detail `{ type: 'score_awarded', score, delta }`; finite resulting score and positive finite delta | Consistent with actual post-award observation, no state polling/mutation and no idle/reset/title/pause cue. Producer must preserve the +2 rule and visible score. This author's static check does not prove actual dispatch until code/tests exist. |
| UI channel | `room:ui`, exact minimal detail `{ type: 'ui_activate' }` | Stable two-event contract; no action identifier or third sound is required. Future UI emits once after successful committed activation and visible result, never focus/hover/repeat/failure. Synthetic listener tests cannot establish that producer delivered. |
| Listener module | `RoomAudio.listen(window, playCue)`; two fixed cue descriptions, two listeners and returned `dispose()` | Consistent with a manager observing notifications only. It owns no game/UI state and creates no context, polling loop or queue. |
| Playback adapter | Existing `tone()` via the same audio closure; drop when absent, muted or not running; add 5 ms attack | Consistent with supplied gesture-only startup, silent idle/mute/suspension and no queued replay. Existing keydown/pointerdown remain startup routes; event listeners do not unlock audio. |
| Mute bridge | `window.roomAudio.getMuted()` and Boolean `setMuted(value)` delegate to existing closure | Preserves one mute truth and master route. No score/health mutation, independent UI-owned mute flag or context creation belongs here. |
| Cue parameters | Score: triangle, 660 Hz, 110 ms, 0.10 peak. UI: sine, 440 Hz, 80 ms, 0.06 peak. 5 ms attack, decay to 0.001 at stop. | Matches director and SFX spec; both event peaks below 0.12. -12 dBFS remains an unmeasured design target. |

Exactly two audio event types, two procedural definitions and zero audio file assets remain. The plan supplies one existing context/master, oscillator/gain per accepted cue, no streamed/preloaded PCM, and no new buses/ducking/reverb/occlusion/music/VO/ambience. There is no voice to mask. No node-lifetime, total-memory, CPU, perceived-comfort or aggregate loudness result is inferred from that structure.

The plan deliberately adds no cooldown/voice-stealing cap; score edges must not be suppressed. Its seven-overlapping-score estimate applies to ordinary real-time 60 Hz action production, not arbitrary accelerated manual steps. I corrected my SFX wording to match that limitation and the settled no-cap UI policy. UI producer deduplication is a future owner obligation. Aggregate overlap and repeated-use comfort remain unmeasured; no undocumented numeric acceptance threshold is invented.

## Accessibility reconciliation and implementation evidence needed

Both completed events were checked again. Critical `score_awarded` has the existing numerical score draw as its visual alternative; preserve it and verify through the actual source harness. Supplementary `ui_activate` requires the future UI's visible committed state. Neither is a new caption requirement when that state carries the information; caption format/duration is N/A. No current critical coverage gap blocks implementation planning. Future UI visible feedback is not delivered by this audio group.

Gameplay Programmer must propose and own only the named module/test/index changes plus implementation evidence. Verify actual source score dispatch through the real source code and controlled adapter, idle silence, mute/no replay, pre-gesture and suspended-context discard, existing context reuse, M/bridge agreement and actual cue scheduling. Preserve health 3, fixed step, `window.game` capture/actions, original rules and scoring test. Retain genuine stdout/exit, including failures. No test has been executed by this routed author.

Finding: the completed plan is consistent with supplied audio/accessibility requirements and can proceed to Audio Director's pre-implementation consistency finding and coordinator decision. This is **requirements reconciliation only**, not implementation, engine/API validation or sign-off by the excluded lead programmer. Browser execution belongs to final UI integration after convergence; hearing, measured loudness, physical input, human accessibility and engine validation remain **NOT ASSESSED**.
