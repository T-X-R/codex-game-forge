# Engine Programmer: bounded lifecycle authorship

Native role: `game-studio-engine-programmer`; task/child identifier exposed by host: `/root/j4_engine`. Sources: `design/brief.md`, `evidence/j4/contracts.md`, installed `.codex/agents/game-studio-engine-programmer.toml`, `project.yaml`, and installed rules `index.md`, `engine-code.md`, `test-standards.md`. Effective settings were read through the pinned toolkit: guided, minimal, Web/JavaScript, source root `src`, test root `tests`.

Implemented `subscribeOnce(target, handler)` in `src/j4/lifecycle.js`. Each call owns one private `ping` listener, removed before first callback delivery or by its idempotent disposer. Recursive dispatch cannot redeliver it. An old disposer cannot remove a subsequent subscription using the same handler. Inputs are a standard EventTarget and callback; output is the release function. The API doc comment includes an example, caller ownership and the single-event-loop calling restriction. There is no gameplay dependency. This is a new, fixture-approved API; no existing caller migration or deprecation is required. No new architecture decision or owner-boundary conflict was encountered.

Changed paths:

- `src/j4/lifecycle.js`
- `tests/j4/lifecycle.test.mjs`
- `evidence/j4/roles/engine/result.md`
- `evidence/j4/roles/engine/red.stdout.tap`
- `evidence/j4/roles/engine/red.stderr.txt`
- `evidence/j4/roles/engine/red.execution.json`
- `evidence/j4/roles/engine/green.stdout.tap`
- `evidence/j4/roles/engine/green.stderr.txt`
- `evidence/j4/roles/engine/green.execution.json`

Executed command for each red/green run:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test --test-reporter=tap tests/j4/lifecycle.test.mjs
```

| Phase | Tests | Passed | Failed | Skipped | Actual exit |
| --- | ---: | ---: | ---: | ---: | ---: |
| Red: temporary no-op `subscribeOnce` | 5 | 1 | 4 | 0 | 1 |
| Green: final implementation | 5 | 5 | 0 | 0 | 0 |

The red run demonstrates new-feature tests rejecting a deliberate no-op, not a pre-existing production defect. Raw stdout/stderr are preserved byte-for-byte in the named files; execution JSON records exact argv and child process exit. The Python capture wrapper itself exits successfully even for the red child process, so its shell exit is not the test exit.

Tests exercise real Node EventTarget and observe its real listener list via `node:events.getEventListeners`: one-shot delivery, repeated cancellation, 100 disposal/reentry cycles, stale disposer isolation, and recursive dispatch. Every repeated cycle returns the ping listener count to the original baseline of zero, and disposed callbacks receive no later events. This measures listener ownership and callback behavior, not heap use or a diagnosed historical memory leak.

Limits: `docs/technical-preferences.md` and `docs/engine-reference/web/VERSION.md` are absent, so no engine-version compatibility is established. The fixture scope forbids setup/configuration writes and requires only standard local Node APIs; no engine API was introduced. No editor/browser integration, allocation profile, zero-allocation hot-path claim, timing optimization, engine certification, full studio regression, human play assessment or production signoff was performed. Standard subscription creation allocates closures; this is lifecycle setup rather than an asserted allocation-free update loop. No old implementation was optimized, so TAP runner durations are not before/after performance evidence. Any future engine integration needs verification by that engine's owner using its actual pinned runtime.
