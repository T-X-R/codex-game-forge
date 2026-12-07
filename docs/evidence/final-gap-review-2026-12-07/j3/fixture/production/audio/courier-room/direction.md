# Courier room audio direction

Author: `game-studio-audio-director` (`/root/audio_direction`). Step 1 direction for `game-studio-team-audio courier-room --review full`, 2026-12-07. Model and effort inherited; no override requested.

## Basis and authority

Inputs read: `AGENTS.md`, `fixture-decisions.md`, `design/gdd/courier-room.md`, `design/accessibility-requirements.md`, effective runtime configuration, and the source game's audio/score sections in `src/index.html`. Runtime settings report small team, guided automation, full review, Web/JavaScript, all from `project.yaml`. Fixture decisions authorize this isolated exercise only; they are not real creative-owner, player, hearing or accessibility acceptance.

No sound bible at design/audio/sound-bible.md; audio direction starts from the GDDs alone. Neither the canonical nor legacy sound-bible path appears in the supplied project inventory. No delivered audio assets or existing audio specifications were found. This absence does not block the two supplied cues.

## Sonic identity and emotional targets

Use the supplied soft, short synthetic triangle/sine palette: clean, sparse, dry and restrained. Warm and practical means brief confirmation without an alarm, dramatic flourish, distortion or startling onset. The nonmagical harbor setting does not require literal harbor recordings. No reference tracks were supplied; none were researched or invented.

| Supplied pillar / target | Audio contribution and limit |
| --- | --- |
| readable cause/effect | `score_awarded` follows the actual score change, once per new action; idle is silent. `ui_activate` follows a committed UI activation, not focus/hover. Visible score and UI state carry the information independently. |
| calm helpfulness | Soft waveforms, short envelopes and low event gain avoid an urgent or threatening tone. This is direction, not a measured comfort result. |
| a short reversible choice | `ui_activate` may confirm either supplied choice equally; no branch reward hierarchy, failure sting or musical consequence is added. Choice behavior remains the UI/narrative owners' work. |
| warm and practical | Sparse functional cues support clear confirmation. No environmental bed or illustrative sound is required. |
| no threats/tragedy | No danger, damage, combat or suspense event is introduced. Health remains the static fixture value 3. |

## Settled cue direction

Exactly two events; two procedural cue definitions; estimated rendered/file asset count **0**. These are specifications to implement, not delivered recordings.

| Event | Category / role | Waveform | Duration | Event gain direction | Trigger and priority |
| --- | --- | --- | --- | --- | --- |
| `score_awarded` | gameplay confirmation, critical information also visible | triangle | 110 ms | 0.10 normalized peak envelope; never above 0.12 | Actual positive score change after the existing +2 rule; higher informational priority. |
| `ui_activate` | UI confirmation, supplementary | sine | 80 ms | 0.06 normalized peak envelope; never above 0.12 | One explicit committed activation via the agreed `room:ui` contract; lower priority. |

Mapping 110 ms to score and 80 ms to UI is this run's bounded choice within the supplied 80 ms/110 ms palette. Sound Designer owns the detailed pitches/envelopes and event inventory under these limits. Keep the timbre simple and the onset soft; do not add layered cues, randomized variants or a third event.

The supplied **-12 dBFS target** remains a design target, not a measurement. The normalized envelope ceiling is the enforceable code constraint; it does not establish acoustic loudness, perceived comfort or a measured dBFS result. No file LUFS, sample-rate, codec or file-size claim applies because no sampled assets are requested. Future rendered assets would require a separate settled specification using the audio naming convention; none are authorized here.

## Mix, spatial and state rules

Reuse the existing gesture-started WebAudio context and master volume/mute route. The two event envelopes feed that route; no second competing context or autoplay startup is allowed. Existing mute is retained for this page lifecycle, and cues neither queue during mute nor replay on unmute. Technical Artist and Gameplay Programmer own the exact bridge and code.

No music, spoken VO, ambience, adaptive layers/stems/transitions, reverb or occlusion. There is no combat/exploration/tension mix change, health alert or area transition cue in this scope. Music/VO/ambience/dialogue asset counts are zero. No streaming, preload library or middleware switch is needed for the supplied procedural palette.

There is no voice to mask. Keep UI quieter than score; if simultaneous activation occurs, the technical plan should preserve that hierarchy without extra sounds. No spatial attenuation or panning is required in the flat room. Ducking is not required with no music or VO; do not introduce buses or sidechains merely for hypothetical content.

## Accessibility handoff and evidence limits

`score_awarded` must always accompany the visible score state already drawn by the source game. Audio must observe the action event without polling or mutating game state. `ui_activate` is supplementary and must accompany the owning UI's visible committed state; the future emitter is a contract dependency, not UI delivered by this group. Neither event requires a new caption when its visible state conveys the same information; Sound Designer must document this routed requirements decision and any remaining visual gap. A missing critical score alternative is blocking.

The accessibility specialist and Web lead programmer are size-excluded. Their work is routed through Sound Designer as requirements/contract notes, not specialist authorship or engine validation. No browser run, playback/listening, loudness measurement, physical-device trial, human accessibility test or fun assessment was performed for this document.

## Phase recommendation and next work

Proceed within the settled two-event scope to Sound Designer's detailed SFX and routed accessibility requirements. No unresolved creative choice blocks that work. The coordinator owns the phase decision. Return the completed SFX and technical plan here for audio-direction consistency review before implementation; this initial document does not approve unwritten code.

Later, recommend an Audio Director draft `design/audio/sound-bible.md` using the actual runtime-resolved `studio/templates/sound-bible.md` and this direction. That is follow-up work, not an additional write or asset-generation authorization in this run. Actual hearing/engine validation remains unassessed until the responsible owners provide real evidence.

## Pre-implementation direction consistency review

Performed by the same actual Audio Director after reading the completed `sfx-spec.md`, `accessibility.md` and `integration-plan.md` in this directory. This review concerns sonic direction and audio requirements; it does not validate engine code, UI interaction design or an excluded specialist's work. The coordinator owns the next phase decision; no director approval gate is asserted.

| Direction requirement | Completed specification / plan finding |
| --- | --- |
| Exactly two soft, short procedural cues | All three artifacts retain only `score_awarded` and `ui_activate`. The technical `room:score` and `room:ui` names are transport channels for those two event types, not extra sound events. |
| Score triangle, 110 ms, gain 0.10 | SFX and integration tables agree on triangle at 660 Hz, 0.110 s total lifetime and 0.10 event peak, below 0.12. The fixed frequency is a valid detailed-spec choice within the supplied palette. |
| UI sine, 80 ms, quieter gain 0.06 | SFX and integration tables agree on sine at 440 Hz, 0.080 s total lifetime and 0.06 peak. Both help/reassure remain sonically equal; no branch hierarchy is introduced. |
| Soft onset without extra layers | Both detailed artifacts specify the same 5 ms linear attack from silence, followed by exponential decay to 0.001 at the stated stop time. Their descriptions agree; fidelity remains an implementation/test dependency. |
| Readable cause/effect, idle silence | Score transport is explicitly after actual positive score change with `{ type: 'score_awarded', score, delta }`; it does not turn keydown, reset, draw or idle into a cue. Future UI contract `{ type: 'ui_activate' }` is restricted to a successful committed activation. |
| Mute and visual alternatives | The plan retains the existing shared gesture/mute route and discard/no-replay behavior. Routed accessibility identifies the current visible numerical score and retains future UI visible committed feedback as an undelivered dependency. This does not claim a UI/accessibility pass. |
| Sparse mix, no expanded content | Event peaks preserve score above UI. All artifacts retain zero file assets, music, VO, ambience, adaptive music, reverb and occlusion; no third cue, recording or composition task appears. |

No audio-direction inconsistency in those written parameters prevents implementation of the settled scope. The plan's 5 ms attack addresses the audible soft-onset requirement while leaving its implementation method to the technical owners. Existing muted/startup/running-state discard and event observation satisfy the written direction without adding a sound or a new gameplay rule; actual behavior must still be demonstrated by the Gameplay Programmer's controlled-adapter assertions.

Outstanding evidence remains explicit: UI's real emitter and visible feedback are not delivered by this group; hearing, aggregate overlap comfort, measured -12 dBFS/loudness, browser/engine compatibility and human accessibility are unassessed. Seven overlapping score voices is the technical plan's normal-time estimate, not a loudness measurement or a comfort acceptance. No acoustic safety or audibility conclusion follows from normalized per-event gain alone. No listening, browser run or code execution was performed by this reviewer.
