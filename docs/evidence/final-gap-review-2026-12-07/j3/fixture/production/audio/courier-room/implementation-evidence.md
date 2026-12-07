# Courier room audio implementation evidence

Actual author: `game-studio-gameplay-programmer` (`/root/audio_gameplay`), Step 4, 2026-12-07. Native role, model/effort inherited. Parent inspected the proposed file set before authorizing execution under the existing synthetic fixture scope. Others share this project; this author wrote only the assigned files below.

## Inputs, roots and implementation

Read `AGENTS.md`, `fixture-decisions.md`, actual direction/SFX/accessibility/integration/engine-note artifacts, active `src/index.html`, `src/config.js`, `src/rules.js`, original `tests/scoring.test.mjs`, GDD/brief and accepted synthetic `docs/adr/ADR-J3-001.md`. Applied installed git-workflow, test-driven-development and incremental-implementation guidance within the user's explicit no-commit and limited-test boundaries. The parent inspected completed director and routed requirements reviews before this phase. No sound bible was supplied; the GDD-derived two-cue direction governs.

Independently executed the installed runtime command using the specified Node:

```text
node24 .game-studio/run.cjs config get engine_row --json
```

It returned status `ok`: configured Web/JavaScript, `code_root: src` and `test_root: tests`, both `available`, derived from the engine table with project.yaml roots. Retained prototypes are excluded from implementation. There is no supplied pinned Web subsystem reference; browser/engine validation remains unassessed.

| Owned implementation path | Delivered behavior |
| --- | --- |
| `src/room-audio.js` | Two immutable cue definitions, two event listeners, finite-score/positive-delta filtering and listener disposal. No context, polling, queue or game/UI state ownership. |
| `src/index.html` | Script include, single listener initialization, shared existing mute bridge, actual post-score-increase dispatch, and minimal existing tone guard/soft attack. |
| `tests/audio-events.test.mjs` | Eight focused Node tests exercising real active source scripts and the routing module through controlled adapters. |

Actual flow: existing `awardScore` changes score → source dispatches `room:score` with `{ type: 'score_awarded', score, delta }` → manager selects triangle 660 Hz / 110 ms / 0.10 gain → existing tone/master output. Idle, title transitions, pause and repeated key input do not generate a false award cue. The existing numerical score draw remains the critical visual alternative.

The implemented `room:ui` listener accepts `{ type: 'ui_activate' }`, selecting sine 440 Hz / 80 ms / 0.06 gain. The future UI owner must emit once after successful committed activation and visible result, never on focus/hover/repeat/failure or by direct tone playback. **Real UI producer and its visible feedback: NOT DELIVERED by this group.** A synthetic notification in the tests validates only the consumer contract.

Both event envelopes begin at zero, attack linearly over 5 ms, decay exponentially to 0.001 by stop, and use the single existing master volume/mute route. Per-event gains remain below 0.12. Cues are discarded before startup, while muted or while the context is not running; events never create/resume a context or queue/replay. Existing keydown/pointerdown startup and M/tune paths remain. `window.roomAudio.getMuted()` / Boolean `setMuted(value)` share the existing page-lifecycle mute truth without altering `window.game`.

Inventory: **2 events, 2 procedural cue definitions, 0 audio file assets**. No music, VO, ambience, reverb, occlusion, streaming, preload downloads, new middleware or dependencies. Native node/context overhead, total memory/CPU, aggregate overlap comfort and -12 dBFS target are unmeasured. No speculative concurrency policy was added.

## Actual test runs and retained raw evidence

Both runs used Node `v24.22.3` with this exact executable and argument list, in the project root:

```text
node24 --test --test-reporter=tap tests/audio-events.test.mjs tests/scoring.test.mjs
```

The Node subprocess's stdout/stderr were captured verbatim, separately from metadata recording its actual exit code, timestamps, signal and executable. The enclosing capture script completed normally; the test process's real status is the `exitCode` in each retained JSON, not the wrapper shell status. No tests beyond these two files were executed, and unchanged passing tests were not rerun.

| Run | Actual outcome | Raw evidence |
| --- | --- | --- |
| RED, tests written before implementation | Exit **1**; 11 tests, 4 pass, 7 fail, 0 skipped. Actual source lacked score dispatch; manager/UI listener/mute bridge were absent. The manager-only test also records the original ENOENT. | `tests-red.stdout.txt`, `tests-red.stderr.txt` (empty), `tests-red.exit.json` |
| GREEN, after actual source/module implementation | Exit **0**; 11 tests, 11 pass, 0 fail, 0 skipped: **8 new audio + 3 original scoring**. | `tests-green.stdout.txt`, `tests-green.stderr.txt` (empty), `tests-green.exit.json` |

GREEN TAP summary:

```text
1..11
# tests 11
# suites 0
# pass 11
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

The source harness follows actual core script includes/order from `src/index.html`, executes real `src/config.js`, `src/rules.js`, `src/room-audio.js` and the actual inline game program in a fresh VM, then drives `window.game.press` / `step`. It does not duplicate score logic. Controlled event, drawing and audio adapters record source-produced events, visible-score draw calls and oscillator/gain scheduling. Assertions cover:

- Actual +2 score change and one award/cue, 60 idle steps without another award/cue, next +2 action, health 3 and fixed-step elapsed time.
- Title-to-play, pause and key-repeat silence; the existing numerical score draw after an action.
- Exact UI contract, absent/unknown type silence, no game-state mutation and one reused context/master route.
- Pre-gesture silence/no context, suspended-context discard/no event-driven resume, gesture resume without replay.
- Shared mute output zero, both cues dropped while muted, no replay on unmute, pause persistence, M/bridge agreement and tune volume routing.
- Both waveform/frequency/duration/gain choices and 5 ms attack/decay/stop scheduling; malformed score filtering, immutable cue and disposal.

The original scoring test still reads `prototypes/imported/rules.js`; its three passes alone do not establish active source behavior. The new harness explicitly runs `src/rules.js` and the actual source dispatch. Tests never require the unimplemented UI producer.

## Preservation and status

Inspected the narrow source diff against the coordinator's pre-run source snapshot: only the named include/audio adapter/score dispatch changes occurred. SHA-256 checks against its pre-run baseline match:

| Preserved original | SHA-256 |
| --- | --- |
| `src/rules.js` | `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c` |
| `tests/scoring.test.mjs` | `fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c` |

The fixed-step loop, manual/clock/capture paths, `window.game` state/press/hold/events/step contract, visible score and health 3 are preserved. No level/art/narrative/locale or global/shared configuration, hooks, runtime, checkpoint or acceptance-status writes were made. No install, commit, publication or external message was performed.

Assigned two-event consumer and actual score integration are **implemented; authorized deterministic tests PASS**. This is not browser/engine execution, physical input validation, hearing, loudness measurement, human accessibility or fun acceptance. Those layers remain **NOT ASSESSED**. The final UI integration group owns its single browser run after convergence and delivery/verification of the real UI emitter and visual result. Engine-specialist validation remains NOT ASSESSED under the small roster; routed notes do not substitute for it.
