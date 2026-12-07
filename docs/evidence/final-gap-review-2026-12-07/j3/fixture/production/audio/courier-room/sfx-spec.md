# Courier room SFX specification

Author: `game-studio-sound-designer` (`/root/sound_spec`). Step 2, full review, 2026-12-07. Model/effort inherited. This is implementation-ready documentation, not audio production or engine execution.

## Inputs and governing direction

Read `AGENTS.md`, `fixture-decisions.md`, `design/gdd/courier-room.md`, `design/accessibility-requirements.md`, `production/audio/courier-room/direction.md`, and the existing audio, score-update and score-draw sections of `src/index.html`. No existing assigned SFX/accessibility output, sound bible, sampled-audio inventory or middleware schema exists. No sound bible at design/audio/sound-bible.md; audio direction starts from the GDDs alone.

The Audio Director's “Settled cue direction” fixes the two event names, waveform/duration/gain mapping and zero rendered assets. Its “Mix, spatial and state rules” fixes the single existing WebAudio route, gesture startup, mute, no queued replay, no music/VO/ambience/reverb/occlusion and no ducking. These supplied names are the current event naming contract; no alternative naming guide conflicts with them. Fixture choices are synthetic authorization, not real creative-owner or hearing acceptance.

## Complete event inventory

Exactly **2 audio events**, **2 procedural cue definitions**, **0 rendered/file assets**. Frequencies below are bounded detailed-spec choices within the director's supplied triangle/sine palette. They are not measured playback findings. No borrowed reference audio is used: the reference is the director's soft, short synthetic cue description.

| Parameter | `score_awarded` | `ui_activate` |
| --- | --- | --- |
| Category / description | Gameplay: restrained confirmation of newly awarded score | UI: quieter confirmation of a committed action |
| Waveform / frequency | Triangle, fixed 660 Hz fundamental; simple harmonic character, no added noise or layers | Sine, fixed 440 Hz; pure midrange tone, no added harmonics/layers |
| Total duration | 0.110 s (110 ms), including envelope | 0.080 s (80 ms), including envelope |
| Peak event gain | Fixed 0.10, normalized linear amplitude; maximum allowed 0.12 | Fixed 0.06, normalized linear amplitude; maximum allowed 0.12 |
| Envelope | Brief soft onset; 5 ms linear attack from silence to the fixed peak, then exponential decay to 0.001 by 110 ms and stop | Brief soft onset; 5 ms linear attack from silence to the fixed peak, then exponential decay to 0.001 by 80 ms and stop |
| Trigger | After the source game's actual score change from its existing +2 Space-edge rule; never merely a keydown, scene start, reset, idle step or score read | One `room:ui` notification for a successfully committed activation; never hover, focus movement, held/repeated input or failed action |
| Priority | Higher informational priority (2) | Lower supplementary priority (1); lower gain preserves hierarchy |
| Concurrency / cooldown | One new oscillator per valid award; no extra voice-stealing rule. Natural lifetime 110 ms; seven overlapping score voices is an ordinary 60 Hz real-time estimate, not a hard limit under manual accelerated stepping. Cooldown 0 ms: do not suppress legitimate score edges. | One oscillator per committed activation; no queue/replay or additional voice-stealing rule. Natural lifetime 80 ms. Cooldown 0 ms: caller deduplicates physical activation/repeat. The completed technical plan adds no numeric UI voice cap; total overlap/comfort remains unmeasured. |
| Variants / random pitch | Exactly 1; pitch randomization 0 semitones; no round-robin | Exactly 1; pitch randomization 0 semitones; no round-robin |
| Visual alternative | Actual score value changes in the existing visible score draw | Owning UI displays the committed result/state independently; future UI integration is not delivered by this spec |

The supplied -12 dBFS target is a design target only. Normalized envelope values do not establish dBFS, loudness, comfort, hardware output level or compliance. Master volume scales both cues through the existing `tune.volume` gain; no separate new volume control is requested.

## Spatial, mixing and environment rules

Both effects are nonpositional, centered confirmations for the flat room. No listener-distance parameter is consumed. Attenuation curve type: none; minimum/maximum distance: N/A metres; volume distance rolloff: 0 dB; high-frequency distance rolloff: 0 dB. No occlusion, panner, room filter, reverb send or tail is present. Their sole lifetime is the 110/80 ms envelope.

Routing is logical gameplay/UI categorization into the **same existing master output**, then destination. Categories do not require new WebAudio buses or a middleware switch. Score's 0.10 event peak is above UI's 0.06. No music or dialogue competes for frequency space and no voice is present to mask. No sidechain/ducking, adaptive gain state, combat/exploration/tension transition or branch-specific mix is authorized. Coincident cues retain these relative gains; no third combined cue is introduced.

Environment inventory: base ambience **0**, detail loops **0**, environmental one-shots **0**, environment transitions **0**. Music layers/stems/transitions **0**; spoken VO/dialogue assets **0**. No recording, streaming, preload library, asset-generation task or file-format budget applies to this procedural-only scope. Rendering assets later would be separate scope and require asset specifications/audit.

## Reconciled accessibility and integration handoff

`accessibility.md` is written by this same Sound Designer as explicitly routed requirements work. No excluded Accessibility Specialist has reviewed it. Both events are reconciled against it: score is critical and has its source-visible numerical state; UI is supplementary and requires visible committed feedback from the future UI owner. No event carries exclusive meaning by sound. Captions are not required for these redundant states; caption format/duration is N/A, not a new caption delivery claim.

Reuse gesture-created audio and existing mute; an event must not create/resume a context, queue before startup, play while muted or replay after unmute. UI must emit the agreed event, never play tones directly. Audio manager observes events; it must not poll UI/game state or mutate score/health. Technical Artist owns the exact event payload, bridge, lifetime/voice budget and implementation plan. Gameplay Programmer owns real code and controlled-adapter tests for actual award trigger, idle silence and mute. No code is written here.

Phase recommendation: proceed to technical planning within this exact inventory. A missing critical score visual alternative would block; source inspection finds that alternative in `scenes.play.draw()`. Future UI feedback/emitter, runtime envelope fidelity, repeated-activation comfort and physical hearing/accessibility remain unassessed until their owners provide actual evidence. Return completed technical plan plus these two documents to Audio Director for pre-implementation consistency review.
