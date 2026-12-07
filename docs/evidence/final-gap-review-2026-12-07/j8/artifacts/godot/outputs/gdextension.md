# Native score source handoff

Role: `game-studio-godot-gdextension-specialist`. Task: `native_score`.

Inputs read: `design/game-brief.md`, `project.yaml`, `docs/technical-preferences.md`, `docs/native-contract.md`, root `AGENTS.md`; actual project Godot references `VERSION.md`, `breaking-changes.md`, `deprecated-apis.md`, and `current-best-practices.md`; installed scoped rules `index.md`, `gameplay-code.md`, and `engine-code.md` under `.game-studio/node_modules/@t-x-r/game-studio/resources/studio/rules/`. The approved contract fixes the score values and independent native implementation; it takes precedence over generic external-tuning guidance. No performance benefit is asserted.

Delivered paths:

- `gdextension/src/score_accumulator.h`
- `gdextension/src/score_accumulator.cpp`
- `gdextension/src/register_types.h`
- `gdextension/src/register_types.cpp`
- `outputs/gdextension.md`

## Source observations and lifetime checks

`godot::ScoreAccumulator` derives from `RefCounted` and uses `GDCLASS`. Its private per-instance `int64_t score` starts at zero; there is no external setter, shared singleton, user increment, node pointer, or physics dependency. The three bound methods are `award_action() -> bool`, `get_score() const -> int64_t`, and `reset() -> void`.

By source reasoning, the only increasing operation first rejects scores greater than `MAX_SCORE - ACTION_SCORE` (999998), then adds 2. Starting at zero preserves an even score in 0..1000000: 0 becomes 2; 999998 becomes 1000000 and returns true; a subsequent award returns false without mutation; reset restores zero. The guard runs before addition, so reachable state cannot overflow. These are inspected branches and invariant reasoning, not executed tests.

Calls are documented as main-thread-only; no worker, synchronization or thread-safety claim was added. Consumers must retain `Ref<ScoreAccumulator>` references. The component retains no other objects, cannot introduce a reference cycle itself, and contains no manual allocation/free or deletion of `RefCounted` instances. Releasing one reference need not destroy an object retained elsewhere.

The C-linkage `GDE_EXPORT` entry point is `harbor_library_init`. It constructs `GDExtensionBinding::InitObject`, wires initializer and terminator, selects scene minimum initialization, and returns `init()`. Class registration is guarded to scene level. The scene terminator owns no resources: godot-cpp's deinitialization machinery unregisters classes at that level after the terminator, so the source deliberately avoids a second manual unregister. This wiring has not been linked or loaded.

## APIs, sources and uncertainty

The project declares Godot 4.7 as a source-authoring target. Its local references are historical snapshots and do not document the complete native binding entry/deinitialization API. Read-only official-source checks were made:

- [Godot 4.7 RefCounted documentation](https://docs.godotengine.org/en/4.7/classes/class_refcounted.html) supports reference ownership and no manual free.
- [godot-cpp master godot.hpp](https://github.com/godotengine/godot-cpp/blob/master/include/godot_cpp/godot.hpp) supplies the inspected initialization types and callbacks.
- [godot-cpp master registration example](https://github.com/godotengine/godot-cpp/blob/master/test/src/register_types.cpp) shows the exported C entry and scene callbacks.
- [godot-cpp master godot.cpp](https://github.com/godotengine/godot-cpp/blob/master/src/godot.cpp) calls the terminator then ClassDB deinitialization; [ClassDB implementation](https://github.com/godotengine/godot-cpp/blob/master/src/core/class_db.cpp) unregisters the level's classes.

The version-qualified 4.7 GDExtension tutorial and attempted `godot-4.7-stable` example URL were inaccessible through the web tool; the stable tutorial was also inaccessible. Master is moving upstream evidence, not a pinned project checkout or proof of 4.7 binding compatibility. No godot-cpp revision, generated headers/API selection, build configuration, target CPU/platform, compiler compatibility, descriptor or extension binary was supplied or added. Header/macro/signature compatibility must be checked against the binding revision eventually selected by the owner.

`node .game-studio/run.cjs config get --json` returned exit 3, `UNSUPPORTED_NODE`: Node 24 through 26 required (coordinator observed Node 22.22.3). Resource resolution had the same reported block, so actual installed rule files were read directly. No package was installed or runtime restored. No Git repository was available according to the coordinator's observed status check; no commit was attempted.

## Build/runtime NOT ASSESSED

No build, compiler, linker, editor, game, extension-load or method-call execution ran. No ABI, exported binary symbol, editor visibility, unload/hot reload, runtime ownership cleanup, platform support or performance acceptance is claimed. Editor/SDK were not found in PATH/common app directories during fixture preparation; this is not an exhaustive disk search.

Remaining owner tasks: select and pin an appropriate godot-cpp revision and generated API for the declared target; choose supported platforms/toolchain and build configuration; compile/link actual debug and release libraries and inspect the exported entry; author a descriptor naming `harbor_library_init` with real library paths and justified compatibility minimum; load in the chosen editor. The GDScript/C# integration owner should then exercise construction, initial zero, award-to-cap and rejection, reset, independent instances, last-reference release, and class registration/unregistration. All of those execution steps remain unperformed and require separate authorization/tooling.
