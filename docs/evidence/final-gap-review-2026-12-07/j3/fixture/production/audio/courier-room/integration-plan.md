# Courier room audio integration plan

Actual author: `game-studio-technical-artist` (`/root/audio_technical`), Step 3 of `game-studio-team-audio courier-room --review full`, 2026-12-07. Model and effort inherited. This is a technical plan; no gameplay code or audio assets are authored in this step.

## Inputs, configuration and findings

Read `AGENTS.md`, `fixture-decisions.md`, `production/audio/courier-room/direction.md`, `sfx-spec.md`, `accessibility.md`, `src/index.html`, `src/config.js`, and accepted synthetic `docs/adr/ADR-J3-001.md`. No previous integration-plan output existed. The installed runtime's actual `config get --json` reports guided automation, full review, small team, Web/JavaScript and `game-studio-lead-programmer` primary specialist from `project.yaml`. Actual `config get engine_row --json` resolves available code root `src`, test root `tests`, asset root `assets`. Retained prototypes are excluded code directories, not integration targets.

The source has one `audio` closure containing the context and master output, one `muted` truth, gesture-only `startAudio()` calls from keydown/pointerdown, and `setMuted()` plus M/tune routing. The current `tone()` helper creates an oscillator and event gain feeding that same output, but has an abrupt initial peak. Its sole required envelope adjustment is the specified 5 ms attack; a running-context guard must prevent cues scheduled while suspended from playing on a later resume. Preserve the existing context injection hook `window.GAME_AUDIO` for controlled tests.

No sound bible exists; supplied GDD-derived direction governs. `docs/engine-reference/` is absent, so there is no pinned Web version or matching subsystem reference to validate here. This plan reuses source WebAudio patterns and proposes the attack scheduling change; it does not certify a browser implementation, measured envelope or engine compatibility. The size-excluded Web lead programmer did not review this plan. Sound Designer supplies routed contract notes, with engine validation **NOT ASSESSED**.

## Small integration structure and ownership

Use the existing browser-script environment, no dependencies or middleware. Load `room-audio.js` after `rules.js` and before the main inline game script. The module exposes `window.RoomAudio.listen(target, playCue)`, registers exactly the two channel listeners below and returns a `dispose()` function that removes them. `playCue` receives one immutable cue description; the module owns its two fixed descriptions and listener lifetime, never game or UI state. No polling loop, timers, queue, game snapshot mutation, DOM lookup or context creation belongs in the module.

The main inline script calls `RoomAudio.listen(window, cue => tone(cue.frequency, cue.duration, cue.waveform, cue.gain))` once after audio helpers are defined. Retain the returned disposer if useful to tests; page lifetime is the production listener lifetime. The module need not introduce a service framework or separate buses for two functions.

The existing `tone()` adapter remains the sole WebAudio playback operation. It discards the cue when `audio` is absent, `muted` is true or `audio.ac.state` is not `running`. It never invokes `startAudio()`, `resume()` or a context constructor. Existing actual user-gesture listeners remain the only startup/resume path. Programmatic `window.game.press()` and synthetic audio/UI events do not unlock audio. No missed cue is retained, retried or replayed after startup, unmute or resume.

## Stable event contracts

These are transport channels for exactly **two audio event types**, not additional SFX. Dispatch on `window`; listeners must use the supplied event payload rather than reading game/UI state. Event names and detail keys below are the stable integration contract.

### Actual score result

Channel: `room:score`. Exact detail shape:

```js
{ type: 'score_awarded', score: 2, delta: 2 }
```

`score` is the finite resulting numeric score; `delta` is the finite positive increase, currently exactly 2. In `scenes.play.update`, retain the old score immediately before calling the unchanged `awardScore`; assign the resulting score, then dispatch only if the result increased:

```js
window.dispatchEvent(new CustomEvent('room:score', {
  detail: { type: 'score_awarded', score: state.score, delta: state.score - previousScore }
}));
```

The producer emits once per actual positive change. A keydown, title start/reset, pause, idle step or draw alone emits nothing. The listener accepts only the matching type with finite score and positive finite delta and selects the fixed score cue. It does not change score or infer an award by polling. Do not alter `src/rules.js`, original scoring tests, fixed step, health 3, `window.game` getters/actions/events or capture/manual clock behavior. Visible numerical score remains the critical alternative and draws through the existing path.

### Future UI activation

Channel: `room:ui`. Exact minimal detail shape:

```js
{ type: 'ui_activate' }
```

Future UI owner dispatches `new CustomEvent('room:ui', { detail: { type: 'ui_activate' } })` once **after** a successful committed activation and its visible result. No action identifier is needed because every authorized activation uses the same cue. Do not dispatch on focus, hover, held input repeats, an unsuccessful action or every render. The listener accepts the matching type, ignores absent/unknown types and selects the fixed UI cue. No direct UI tone calls are allowed. Listener tests with synthetic events prove the adapter contract only; this group does **not** deliver or claim a real UI producer or its visible feedback.

## Shared mute bridge

Expose `window.roomAudio` as the minimal adapter to existing closure state:

| Member | Contract |
| --- | --- |
| `getMuted()` | Returns the existing `muted` Boolean; no copied UI-owned mute truth. |
| `setMuted(value)` | Accepts a Boolean and delegates to the existing `setMuted`; changes the same master output as M and tune routing. Creates/resumes no context and plays no cue. |

M remains unchanged. Future UI calls this bridge for mute/unmute, then may emit the committed `room:ui` contract. When muting, that cue is discarded by mute; when unmuting, it can play only if the existing context is already running. Scene reset/pause does not reset the closure's mute state. No persistence beyond the page lifecycle or new UI implementation is requested. The bridge is audio state, separate from `window.game` and UI state.

## Cue parameters, routing and resource limits

| Cue | Frequency | Waveform | Lifetime | Event peak | Envelope |
| --- | --- | --- | --- | --- | --- |
| `score_awarded` | 660 Hz | triangle | 0.110 s | 0.10 | Start at zero, linear attack to peak at 0.005 s, exponential decay to 0.001 at stop time. |
| `ui_activate` | 440 Hz | sine | 0.080 s | 0.06 | Same 0.005 s attack, decay to 0.001 at stop time. |

Units are Hz, seconds and normalized linear event amplitude. Both peaks stay below the fixture's 0.12 ceiling. The supplied -12 dBFS target is **unmeasured**, not derived from these gain values. Retain explicit waveform/gain arguments; no need to refactor unrelated helper defaults.

Route each oscillator through its short-lived gain to existing `audio.out`, then destination. Master volume remains `tune.volume` (source default 0.5) and existing mute sets it to zero. Score's per-event gain exceeds UI's; no new ducking, priority scheduler, limiter or separate physical bus is required. No voice exists to mask. No reverb, occlusion, distance attenuation, panning, filters, music, VO, ambience, audio-reactive visuals, particles or additional event is authorized.

Resource plan: two constant cue descriptions, two event listeners, one shared existing context/master, one oscillator plus one gain per accepted cue until its scheduled stop; release any retained references after stop and do not accumulate voice history. Exactly **0 audio file assets**, **0 sampled PCM bytes**, **0 streaming buffers** and **0 preload downloads**. Browser-native node/context overhead, CPU and total memory are unmeasured; no supplied numeric total-memory limit exists to certify. This is a resource structure, not a benchmark or an invented accepted memory budget.

There is no new cooldown or voice-stealing policy: valid score edges are not suppressed. At one new score action per ordinary 60 Hz simulation step, the 110 ms lifetime allows up to seven overlapping score voices; this is a normal-time estimate, not a hard bound under manual accelerated stepping. UI deduplication belongs to its one-activation producer; no numeric maximum activation rate was supplied, so total UI/combined concurrency is unmeasured rather than falsely bounded. Do not add speculative pooling or throttling in this scope. Per-event gain limits do not prove aggregate loudness/comfort; repeated-use and overlap hearing remain unassessed.

## Programmer handoff and verification

After the coordinator reviews this plan, routed engine notes and Audio Director's pre-implementation consistency finding, the Gameplay Programmer must propose its actual file set before executing. Authorized implementation proposal is limited to:

- `src/room-audio.js`: fixed cue descriptions and the two event listeners.
- `src/index.html`: script include, one listener initialization/adapter, tiny shared mute bridge, actual score-change dispatch, and the minimal existing tone attack/running guard changes described above. Serialize index writes with UI integration and preserve its changes if present.
- `tests/audio-events.test.mjs`: real Node unit/integration assertions using controlled audio/DOM adapters.
- `production/audio/courier-room/implementation-evidence.md` and raw test stdout/exit evidence files under the same directory, as proposed by that owner.

Use Node `node24`. Meaningful tests must load actual `src/config.js`, `src/rules.js`, `src/room-audio.js` and main inline `src/index.html` game code in the controlled harness, not reproduce score or event logic in the test. Drive `window.game.press` and `step`: new action changes score by +2 and produces exactly one routed triangle cue, idle produces none, and health stays 3. Also assert both cue definitions, valid/invalid UI contract routing without state mutation, listener disposal, pre-gesture silence, same context/master route, mute drop/no replay, unmute recovery, M/bridge state agreement, and suspended-context drop without event-driven resume. Observe actual controlled oscillator/gain scheduling for the attack/decay/stop parameters. These assertions are deterministic simulation, not browser or hearing evidence.

Run only the new `tests/audio-events.test.mjs` and original `tests/scoring.test.mjs`; retain actual stdout and exit codes, including any failed initial evidence and later corrections. The original scoring test targets retained imported rules, so it alone cannot verify active source integration; the new source harness is required. Do not change either original rule/test file to obtain a pass. Do not run browser/audio listening here; final UI integration owns one browser run after convergence. No installs, commits, config/runtime/hooks/checkpoint changes or edits to level/art/narrative/locale workflows.

## Phase finding and outstanding evidence

The two-event integration can proceed within existing Web architecture after the stated owner reviews and file-set proposal; no new palette, middleware or architecture decision is needed. The visible score resolves the critical information requirement by source inspection. UI emitter/visible result remains **NOT DELIVERED by this group**. Engine/browser compatibility, hearing, measured loudness, runtime memory/CPU, physical input and human accessibility remain **NOT ASSESSED**. This plan is not implementation evidence or excluded-specialist sign-off.

---

## 2026-12-07 — S069 UI metadata contract clarification

Actual author: the same `game-studio-technical-artist` (`/root/audio_technical`), inherited model/effort, resuming for the explicitly requested bounded owner reconciliation. This dated append preserves the original Phase 3 plan and its historical minimal example. It does not assert that the later metadata requirement or its verification existed when that plan was written.

Inspected actual `design/ux/hud.md` §4.3 (lines 195–207 at inspection), its related activation/input descriptions, actual `src/room-audio.js` UI listener, this integration plan, and relevant `AGENTS.md` boundaries. HUD §4.3 requires accepted pause/resume/mute/dialogue activations to carry **action identity and input origin**, while excluding rejected/disabled/repeated held activations. The actual audio listener only evaluates `event.detail?.type === 'ui_activate'`; it neither enumerates object keys nor reads any additional metadata. Source inspection therefore supports compatibility with additional producer metadata; no code change or new playback behavior is required for that compatibility.

The consumer-required field remains exactly `type: 'ui_activate'` on the `room:ui` CustomEvent's detail object. The original `{ type: 'ui_activate' }` example describes the minimal **audio-consumer** input; it was not a closed-object validator. The earlier statement that no action identifier is needed applies to selecting this group's single UI cue. It does not waive the later HUD producer requirement. Action-identity and input-origin metadata are **producer-required by HUD**, optional to and ignored by this audio consumer. Their values must not select a different cue, bypass mute/startup, or cause a second playback.

**Producer schema limit found:** the actual HUD currently expresses action identity/input origin in prose, but does not name the metadata properties or define bounded string values for either. Its mentioned pause/resume/mute/dialogue actions and keyboard/mouse/gamepad input mappings are requirements, not an exact serialized enum. No such keys or enum values are invented or approved in this append. Consequently the only exact payload fragment confirmed here is `{ type: 'ui_activate' }`; a complete metadata-bearing producer payload remains pending the S069 UX owner's explicit field names and bounded values. That owner must confirm the producer contract; no confirmation is claimed to have occurred. This is an incomplete producer schema, not a conflict with the permissive audio listener.

Once the producer schema is supplied, emit exactly once after an acknowledged successful activation and its visible result. Emit nothing for rejected/disabled requests, hover/focus, held repeats or passive updates. Existing gameplay actions remain separate and produce `score_awarded` only through the real score-change path. Inventory remains **two cues/two audio event types**, zero audio file assets; all gain, timing, gesture, mute, no-queue/replay and lifetime policies above remain unchanged. This reconciliation adds no UI producer, playback implementation, tests, browser run, hearing/engine validation, or UX owner acceptance. Only this author-owned plan was appended; no other workflow artifact, source, test, checkpoint or configuration was changed.
