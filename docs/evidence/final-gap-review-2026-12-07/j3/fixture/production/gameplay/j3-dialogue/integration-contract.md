# C-J3 gameplay dialogue prerequisite — S069 handoff

Author: actual native `game-studio-gameplay-programmer`, child `/root/j3_gameplay_dialogue`, inherited model/effort/permissions. Synthetic fixture dependency only. No director gate or human acceptance is asserted. The coordinator compiles this real child output; gameplay source and this contract are authored by this role.

Implemented files: `src/room-dialogue.js`, `tests/dialogue-model.test.mjs`, minimal `src/index.html` integration, and records in this directory. No UI presentation, locale/copy/canon/audio/level source or shared status/config/checkpoint was changed. Read AGENTS.md, fixture-decisions.md, saved HUD, compiled writer dialogue, existing index/config/rules/test, implementation scope, technical preferences, brief and GDD before source implementation. Installed read-only runtime resolved Web JavaScript code `src`, tests `tests`, assets `assets`; minimal rigor/workflow, guided automation, small team, full review setting. No engine-reference directory was present; no engine-specialist validation is claimed.

## Public API and acknowledgement

`window.roomDialogue` is a frozen object with exactly two methods:

```js
window.roomDialogue.snapshot()
window.roomDialogue.request({ action: 'open' | 'select' | 'advance' | 'dismiss', choice?: 'help' | 'reassure' })
```

`snapshot()` returns a fresh frozen detached record:

```js
{
  active: false,              // Boolean; phase !== 'inactive'
  phase: 'inactive',          // 'inactive' | 'choice' | 'response' | 'close'
  messageKey: null,           // exact spoken source key while active
  speaker: null,              // 'Mira' | 'Ren' while active
  choiceKeys: []              // frozen array; two source keys only in choice phase
}
```

The request return is exactly `{ accepted: Boolean, snapshot: <record> }`, frozen, with a detached frozen snapshot of that request's result. There is no reason code, pending status or extra model state to mutate. `accepted: true` means a state transition was committed synchronously. `accepted: false` means no progression and no success/state event. Each snapshot is stable even after later actions.

Inputs must be non-array objects with their own `action` property and no keys except `action` and (for select only) `choice`. Select requires its own choice equal to `help` or `reassure`. Unknown/missing action, invalid/missing choice, extra keys, choice on other actions, null/primitive/array input, invalid phase and no-op requests reject. The UI must check `accepted` before its one acknowledged activation cue.

## Exact phases and opening requirements

Let `D = 'dialogue.courier_room.'`. Initial state is the inactive record above, with no synthetic initial state event.

| Current phase / guard | Explicit request | Accepted result |
| --- | --- | --- |
| inactive, `game.scene === 'play'` | open | choice; message `D + 'mira.received'`, speaker Mira; choices `[D + 'choice.help', D + 'choice.reassure']` |
| choice, active play | select help | response; message `D + 'ren.help'`, speaker Ren, choices `[]` |
| choice, active play | select reassure | response; message `D + 'ren.reassure'`, speaker Ren, choices `[]` |
| response, active play | advance | close; message `D + 'mira.close'`, speaker Mira, choices `[]` |
| close, active play | advance | inactive; message/speaker null, choices `[]` |
| any active phase, including paused | dismiss | inactive; message/speaker null, choices `[]` |

Everything else rejects. Opening is ONLY an explicit game-side request/event representing externally supplied encounter activation. It requires existing active play and inactive dialogue. No input binding, score threshold, idle trigger, auto-open/auto-select, parcel model, encounter radius or spatial dispatcher was added. A later controlled browser scenario can explicitly call the real request or dispatch the real action event before exercising DOM choices/advance/back. **Spatial encounter triggering is not implemented by this UI fixture.**

Each complete branch has exactly three spoken keys: opening → selected Ren response → shared Mira close. Choice labels are separate; no text/canon was copied or rewritten. Selecting hides choices. Advance cannot skip an unanswered opening. Two deliberate consecutive advances mean response → close → inactive; requests contain no physical-edge ID, so the UI owns held/repeated input deduplication. Duplicate open while active, select after selection and dismiss while inactive reject. Reopening after dismissal begins fresh at choice; no branch history, reward, penalty or gate persists.

Pause keeps the exact dialogue snapshot. Open/select/advance reject while paused (and in title/figures/over/results). Dismiss remains safe while paused without resuming the game, awarding score or changing health. UI can disable dialogue progression during pause and route its established back/resume priorities explicitly. Existing P/Escape pause behavior and all existing `window.game` properties/methods remain unchanged; this adapter adds no keyboard/gamepad binding.

Existing internal run reset (start/restart) dismisses active dialogue and publishes the resulting inactive snapshot once. Reset when inactive emits nothing. `window.game` never had a public reset method; none was added. Restart is tested through the existing `over` scene's KeyR handler after controlled scene setup.

## Event transport and audio ownership

```js
window.dispatchEvent(new CustomEvent('room:dialogue-action', {
  detail: { action: 'open' }
}));
window.addEventListener('room:dialogue-state', event => {
  // event.detail is the frozen detached snapshot itself, not { snapshot: ... }.
});
```

`room:dialogue-action` calls the same request handler with `event.detail`. It does not mutate the incoming event detail or add an acknowledgement field/callback. `dispatchEvent()`'s Boolean is an event-dispatch result, NOT the model's accepted flag. The event transport acknowledges only accepted committed transitions through synchronous `room:dialogue-state`; rejected requests emit nothing. Use direct `request()` when per-request acceptance is needed, especially for UI audio. Subscribe before dispatching if consuming state events. Read `snapshot()` to obtain initial/current state; do not infer acceptance solely from dispatchEvent's return.

Every accepted change emits exactly one `room:dialogue-state`, after the private state commits. The detail is detached/frozen, including its choice array. This model emits no `room:ui`, score or other audio event. UI owns one `room:ui` cue after an actual acknowledged activation, with its separately agreed action/origin schema. Existing audio source is untouched.

## Score and canvas integration

The fixed step, clock/manual/capture hooks and original `window.game` shape remain. `src/rules.js` and original scoring test bytes are unchanged. Active dialogue blocks Space scoring; every accepted dialogue transition clears any pending Space hit so opening/dismissal cannot leak a queued game action. Paused inputs still clear through the existing step loop. Idle awards zero, a valid new game-context Space edge awards +2, and health remains 3. UI still owns focus-based input routing and must not request game actions while a HUD control has focus.

When and ONLY when `window.roomUIActive === true`, play drawing omits the legacy numeric score and pause drawing omits the central `Paused` text. Absent, false, string `'true'` or other truthy values preserve both existing labels. The UI owner must set the marker when its HUD is actually active and clear it on teardown. This adapter does not set it. Canvas clearing, world draws, other scenes and DOM presentation are unchanged.

## Validation and remaining S069 work

See `evidence.md`: final focused run 12 passed, 0 failed/skipped, process/runner exit 0. Tests execute the actual classic module and actual inline index/dependencies in controlled Node VM adapters for DOM events, Canvas2D, audio and clock. Development tune.js is excluded from this gameplay harness. No real browser, physical device, DOM HUD, hearing, composed layout/contrast, accessibility, localization, fun or human acceptance is claimed. No unrelated suite was run.

This supplies the confirmed game-owned interface prerequisite. S069 itself is not completed or status-promoted: the UI owner must bind presentation/focus to snapshots and acknowledged actions, set the active marker during HUD lifecycle, implement its scoped DOM controls, and run the already planned actual integrated browser scenario. Other recorded UI/audio producer/localization obligations remain with their owners. No fabricated director gate resolves them.
