# Courier room HUD — implementation scope and dependency finding

Actual author: native `game-studio-ui-programmer`, child `/root/hud_ui`, 2026-12-07. Team-ui Phase 3 feasibility and proposed scope only. No UI implementation, engine-specialist validation, test execution or browser acceptance is claimed. All creative choices are synthetic fixture inputs.

## Observed inputs and roots

Read the saved HUD §§4.3, 5, 9 and 12, current `src/index.html`, actual `src/room-audio.js`, audio integration-plan transport/mute contract, `docs/localization/courier-room-contract.md`, `docs/technical-preferences.md` and `AGENTS.md`. Installed runtime invocation with the required Node executable:

```text
node24 .game-studio/run.cjs config get engine_row --json
```

Observed result: status `ok`, exit 0; Web from `project.yaml`; available code root `src`, test root `tests`, asset root `assets`. Retained prototypes are excluded from game code. Technical preferences specify vanilla JavaScript Canvas2D and DOM with no new framework. `docs/engine-reference/` is absent. UI specialist is null as supplied by the coordinator's effective configuration. Engine-specialist validation remains **NOT ASSESSED**.

## Proposed implementation set, before any code

This proposal reuses the user's concrete UI authorization. It is not authorization to implement missing gameplay state.

| Path | Intended bounded change |
| --- | --- |
| `src/room-ui.js` | DOM HUD presentation, read-only snapshot bindings, focus and bounded reading offsets, input edge routing through accepted game/audio interfaces. No gameplay progression or direct state writes. |
| `src/room-ui.css` | Saved HUD geometry, typography, opacity, focus and static/reduced-motion treatment at 960×540 and 1280×720. |
| `src/room-i18n.js` | Actual project-root catalog loading, source-key resolution, fallback diagnostics and active-locale integer formatting under the localization lead's contract. |
| `src/index.html` | Narrow script/style includes and data-binding hookup only; preserve fixed-step/manual/capture API and delivered audio. |
| `tests/ui*.mjs`, `tests/i18n.test.mjs` | Focused source-driven state/input/binding/fallback checks after implementation is authorized and dependencies exist. |
| `assets/data/strings/strings-en.json`, `assets/data/strings/string-context.json` | Only the three exact approved helper entries and their matching localization-schema context, preserving every original 15 record and all locale/freeze/translation contracts. |
| `design/ux/interaction-patterns.md` | Document every actually created HUD pattern; no existing reusable library is claimed. |
| `production/ui/hud/` | Actual implementation evidence, focused invocation/stdout/exit records and one bounded post-integration browser session with screenshots. |

Proposed structure: one plain browser-script UI owner for DOM lifecycle/render/focus/input, one i18n adapter, one stylesheet; no framework, package or speculative service layer. Read data flows from game snapshots and audio mute getter into keyed rendered slots. Actions flow back through accepted game commands/events or `roomAudio.setMuted`, then accepted visible activations emit the agreed audio event. Gameplay remains authoritative for play/pause/dialogue transitions; UI owns only focus and manual reading offsets. Exact game-dialogue bindings cannot be selected until the missing interface below is supplied. Visual guidance must precede final engine notes and implementation.

## BLOCKED — missing gameplay dialogue interface

`src/index.html:115` initializes only `t`, `score`, `health` and `gained`. The exported game object at lines 184–194 exposes scene/state getters, key hit injection, hold, events and stepping. No scene consumes help/reassure, dialogue advance or dialogue dismiss, and no dialogue key, speaker, branch or progression snapshot exists. `game.press` injects keys; sending a new unused key or an event with no handler would not deliver an action.

HUD §4.3 explicitly assigns dialogue progression to gameplay. §§4/5/9/12 require an authoritative active scene/current key/speaker/branch/step, accepted selection of either equal branch, explicit advance to the shared close, safe dismiss, and pause/resume preservation with no score/health effect. UI cannot satisfy that contract by owning branch/step in `room-ui.js`, mutating `game.state`, automatically triggering a new scene or silently hiding dialogue.

The actual UX owner `/root/hud_ux` has confirmed this dependency. No saved UX correction is justified to hide it. Route a separately authorized gameplay implementation to expose the read-only dialogue snapshot and handled select/advance/dismiss requests, including pause/resume preservation and acknowledgement. The present narrow index includes/data-binding scope does not authorize that work. Full implementation remains **BLOCKED**.

## Additional integration concern — existing canvas presentation

`src/index.html:141` draws an unlabelled score in addition to the future DOM score; line 146 draws hardcoded `Paused` at the screen center. The latter violates the HUD's continuous clear y10–80% region; both can produce duplicate widgets. Replacing/suppressing those draws requires a narrow source-owner authorization beyond script includes/data binding. No suppression or unrelated legacy-text extraction was performed here.

## Open audio producer contract discrepancy

HUD §4.3 requires `room:ui` accepted-activation payloads with action identity and input origin. The audio integration plan specifies the exact minimal example `{ type: 'ui_activate' }` and says no action identifier is needed. Actual `room-audio.js` checks only `event.detail?.type === 'ui_activate'`; extra properties are ignored, so they are not rejected by this listener. That static permissiveness does not establish source-owner agreement about the producer schema. Preserve the discrepancy for UX/audio owner reconciliation before implementing the producer. No audio source or plan was changed; no additional cue type, direct playback or copied mute truth is proposed.

## Localization snapshots kept distinct

Read-only JSON inspection with the required Node executable observed **15 English records, 15 context entries, all 15 marked present**. The actual three helper keys are absent. This is the historical localization snapshot, not an 18-key delivered consumer snapshot.

| Approved pending helper | Exact English | Limit | Placeholders |
| --- | --- | --- | --- |
| `ui.hud.action_hint` | `Space / A` | 16 | none |
| `ui.hud.loading` | `Loading…` | 24 | none |
| `ui.hud.unavailable` | `Unavailable` | 24 | none |

The planned consumer snapshot would contain 18 source/context records after those exact additions. No catalog write occurred, so it is **pending**, not delivered. The Chinese placeholder mismatch and missing translations remain immutable input defects for fallback diagnostics, not repaired or accepted translations. No locale/freeze contract changed.

## Verification status

Executed only read-only source/catalog inspection and installed root resolution (exit 0). No product tests or browser session ran because implementation is blocked; zero executed runtime checks is not PASS. No screenshots, standard-gamepad simulation, physical-device testing, composed contrast/fit measurement, reduced-motion runtime evidence, hearing, assistive technology, human accessibility, translation quality, fun or real-owner acceptance is claimed. Pattern library remains absent until actual implementation creates and documents its patterns. Rules, original scoring test, delivered audio and prototype remain unchanged by this assignment.

## Dated resumption — 2026-12-07

The observations above describe the original blocked phase and remain intact. Under explicit resumed authorization, actual gameplay owner supplied frozen dialogue snapshot/accepted commands and true-only draw suppression; actual UX/audio owners clarified exact metadata schema. This same UI role reaffirmed its file set before code and delivered the scoped implementation, all8 new pattern records, exact3 helper ingestion and separate consumer18 snapshot. See `implementation-evidence.md`, `polish-evidence.md` and retained raw `evidence/`: focused final9tests passed;3 actual Chromium processes occurred due retained harness/960rounding failures, and affected final37checks passed after correction. Original15 complete source/context records and8 protected hashes unchanged. Independent reviews/pipeline completion and all human/physical/engine-specialist limits remain separate.
