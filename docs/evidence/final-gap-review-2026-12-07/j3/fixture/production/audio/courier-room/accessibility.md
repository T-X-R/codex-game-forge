# Courier room audio accessibility requirements

Actual author: `game-studio-sound-designer` (`/root/sound_spec`), explicitly routed small-team work, 2026-12-07. `game-studio-accessibility-specialist` is not spawned and did not review this document. This document applies supplied Basic fixture targets; it is not specialist certification or human acceptance.

## Basis and complete event reconciliation

Read `AGENTS.md`, `fixture-decisions.md`, `design/accessibility-requirements.md`, `design/gdd/courier-room.md`, the Audio Director's `production/audio/courier-room/direction.md`, and actual score/audio code in `src/index.html`. Reconciled the complete two-event list in this author's `sfx-spec.md`; no late third event or danger/combat cue is omitted. No sound bible exists; supplied GDD and direction govern.

| Event | Information and criticality | Visual alternative and finding | Captions |
| --- | --- | --- | --- |
| `score_awarded` | Critical score result; actual score increases by +2 on a new action, never idle | Source `scenes.play.draw()` draws the current numerical `state.score`; pause also calls this draw. It does not depend on color or audio. Keep that state visible after integration. Source inspection supports coverage; actual browser/contrast/readability and future localized HUD are not tested here. | No extra caption required because the visible score carries the result. Format/duration N/A. |
| `ui_activate` | Supplementary confirmation; no exclusive gameplay or branch meaning | UI owner must show committed selection/state/result without sound and emit only after successful activation. Help/reassure receive the same cue. Future UI emitter and visible feedback are dependencies, not delivered or verified here. | No extra caption required when that visible result exists. Format/duration N/A; if a future emitter conveys otherwise invisible meaning, return it for coverage correction before delivery. |

There is no current named critical event lacking a source visual alternative, so no critical-coverage block prevents technical planning. This is a requirements/source-inspection finding, not a browser accessibility pass. UI's future delivery must be checked by its integration owner; an unwritten emitter cannot be marked delivered here.

## Required behavior and sensitivity

- Retain the existing M mute path and the same shared audio output. Mute persists for this page lifecycle, including scene reset/pause and later UI controls. New UI mute action must use the agreed bridge; it must not maintain an independent mute truth.
- Audio only starts through the existing user-gesture route. Audio events do not create or resume a context. Before startup, while muted, or while audio is unavailable, discard cues rather than queue/replay. Unmute never replays missed confirmations.
- Keep event peak gain at score 0.10 / UI 0.06, each below 0.12; 110/80 ms lifetimes and soft simple waveforms. These are code/design targets, not acoustic safety or measured loudness claims. Existing master volume remains available; no new sensitivity menu is added.
- Do not play on idle, focus, hover, held-key repeat or unsuccessful UI activation. Valid score edges are not throttled away from the real score event. Repeated-input comfort and overlap must be considered in the technical budget; no listening evidence exists.
- Audio never changes gameplay state, blocks an action or becomes a prerequisite to understanding it. Muted play preserves visible score and all functional UI outcomes. Health stays the static visible fixture value 3; there is no health/damage audio event.
- Add no flashing, glow, camera/full-screen motion or audio-reactive decoration. Existing reduced-motion, noncolor feedback, contrast and visible-focus targets continue to belong to UI verification; this group does not claim those tests passed.

The assigned scope has no speech, caption stream, music, sudden alarm, spatial threat, haptic requirement or exclusive auditory puzzle. No screen-reader/full certification, physical keyboard/gamepad accessibility or perceived-comfort claim follows from this checklist.

## Evidence and owner handoff

Performed: source inspection of visible score and existing mute/startup, complete inventory reconciliation and supplied-requirements application. Not performed: browser run, hearing, waveform/loudness measurement, device testing or human accessibility evaluation. No tests or engine execution were run by this author.

Gameplay Programmer must retain actual controlled-adapter assertions for real source award dispatch, idle silence, startup/mute discard and no replay; these deterministic tests are not listening. Technical Artist must define stable UI payload and a shared mute/gesture bridge. Final UI integration group owns the single browser run after convergence and the actual visible UI state/emitter check. Engine notes will be authored as routed requirements/contract review after that technical plan exists, with engine validation explicitly unassessed.
