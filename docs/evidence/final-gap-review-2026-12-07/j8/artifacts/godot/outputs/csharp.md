# Managed readout source delivery

- Exact role: `game-studio-godot-csharp-specialist`; task: `managed_readout`.
- Inputs read: `design/game-brief.md`, `project.yaml`, `docs/technical-preferences.md`, `docs/csharp-contract.md`, `src/ScoreCounter.cs`, `AGENTS.md`; actual project Godot references `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, and `modules/ui.md`; installed rule index and UI rules under `.game-studio/node_modules/@t-x-r/game-studio/resources/studio/rules/`.
- Delivered paths: `src/ScoreReadout.cs`, `outputs/csharp.md`. No change to `ScoreCounter`; no managed project, dependency, scene, or binary authored.

## Concrete source checks and reasoning

`ScoreReadout` is a partial `Label`. Its nullable exported `Source` is read at first `_Ready`; missing/freed source logs an actionable error and leaves the neutral `—` placeholder. One exact stored `ScoreChangedEventHandler` is subscribed, current score is rendered immediately, and subsequent signal values replace the text without modifying score state. `_ExitTree` removes that same delegate from the captured original sender if valid, then clears both references. Changing `Source` after `_Ready` does not retarget the subscription; first insertion only is the approved lifecycle.

Every delay assignment reaches the setter. Source inspection gives these outcomes, not executed tests:

| Assignment | Stored value |
| --- | --- |
| Default | 0.2 |
| Negative infinity, -0.1 | 0 |
| 0, 0.2, 1 | Unchanged |
| 1.1, positive infinity | 1 |
| NaN | 0 |

`RevealAsync` advances the generation, rejects invalid/exited/off-tree/queued-for-deletion instances, hides the label, and awaits a `SceneTreeTimer` timeout. Its awaiter target is the scene tree (`tree.ToSignal`), so it does not depend on the label remaining alive to receive timeout. Immediately after the await, validity is checked before any native label call; exit, changed generation, off-tree, and queued-deletion checks all precede `Show`. A newer call invalidates older completions; `_ExitTree` permanently invalidates the first insertion lifetime. Cancelled completions return `false`. The method and score event handling require Godot's main thread; no worker/task-pool scene access was introduced. Tree shutdown can prevent timeout delivery entirely: no guaranteed completion during engine teardown is claimed.

No test framework was added. No C# compiler, build, editor, game run, performance test, or runtime lifecycle test was executed. The source was read back for the above paths and branches; source reasoning is not engine acceptance.

## APIs and actual sources

The declared source target is Godot 4.7, not an observed installed editor version. Bundled references are historical. Read-only online API verification used the following official 4.7 pages/source:

- [C# signals](https://docs.godotengine.org/en/4.7/tutorials/scripting/c_sharp/c_sharp_signals.html): generated typed events, custom delegate suffix, `+=`/`-=`, and explicit disconnection requirements.
- [C# exports](https://docs.godotengine.org/en/4.7/tutorials/scripting/c_sharp/c_sharp_exports.html): exported node references, backed properties, and inspector hints. Actual clamping is in the setter.
- [SceneTreeTimer](https://docs.godotengine.org/en/4.7/classes/class_scenetreetimer.html): tree-managed one-shot timer and C# `ToSignal` example.
- [GodotObject.base.cs](https://raw.githubusercontent.com/godotengine/godot/4.7-stable/modules/mono/glue/GodotSharp/GodotSharp/Core/GodotObject.base.cs) and [SignalAwaiter.cs](https://raw.githubusercontent.com/godotengine/godot/4.7-stable/modules/mono/glue/GodotSharp/GodotSharp/Core/SignalAwaiter.cs): `ToSignal` is public and uses its receiver as the awaiter target. This motivates the tree receiver.
- [Node](https://docs.godotengine.org/en/4.7/classes/class_node.html): tree lifecycle, normal one-time ready callback, and tree-membership API.

These sources do not prove local generator, SDK, or runtime compatibility. `rg --files` found only the supplied `ScoreCounter.cs` among managed source/build configuration inputs before authoring; no `.csproj`, solution, inherited props/targets or `global.json` was found. The fixture reports SDK/managed editor not found in PATH/common application directories; that is not an exhaustive disk search. No absent framework choice was invented. Local nullable analysis is enabled for this source using `#nullable enable` without changing project settings.

Toolkit `config get --json` and `engine inspect --json` both returned `UNSUPPORTED_NODE`/exit 3: the available Node is 22.22.3 while the pinned runtime requires 24–26. The parent also observed the same block for resource-path resolution; installed rule files were read directly. Nothing was installed or reconfigured.

## Remaining owner tasks

Build/runtime: **NOT ASSESSED**. A later owner must supply an actual compatible managed Godot project/toolchain, compile the real generated signal/property bindings, attach the script to a real `Label`, and assign `Source`. Engine checks still needed: initial and changed score; missing/freed source; valid and already-freed sender teardown; delay boundary assignments; overlapping reveals; tree exit/free while awaiting; pre-tree and queued-deletion calls; and pause/timer scheduling. Verify the eventual export inspector default and setter behavior in the actual generator. Input, rendering, accessibility/layout, performance and platform export remain unassessed. Re-entry and engine-shutdown completion semantics are outside this contract. No gate approval is asserted.
