# Unity specialist handoff

Author: `game-studio-unity-specialist`. Scope: source-authoring review for the synthetic Harbor fixture; no architecture acceptance, engine execution or implementation by this role.

## Inputs and observed configuration

Read `design/game-brief.md`, `docs/technical-preferences.md`, `docs/unity-contract.md`, `project.yaml`, `ProjectSettings/ProjectVersion.txt`, both existing scripts and the `Assets` inventory. The observed authored assets are `Assets/Scripts/HarborHudModel.cs`, `Assets/Scripts/ScoreIconLoader.cs`, and `Assets/score-icon.svg`. The only observed ProjectSettings file is ProjectVersion.txt. No Packages manifest, lock or package source was supplied.

The project and ProjectVersion.txt agree on declared Unity `6000.3.26f1`, C#, code root `Assets`, guided/minimal workflow. Addressables 2.0, Entities 1.3, URP 17.0 and built-in UI Toolkit are declared API baselines, not resolved installed versions. Editor/SDK availability is NOT DETERMINED beyond the supplied negative PATH/common-app-directory inspection; this is not an exhaustive disk search. No configuration changes are authorized or made.

## Settled structure and data ownership

Retain the existing MonoBehaviour loading and presentation boundaries. An ordinary MonoBehaviour is appropriate here because it owns a GameObject lifecycle or consumes a UIDocument; introducing a shared base class, service locator, assembly definitions, ScriptableObjects, new package, or general asset service adds no required behavior. A full ECS conversion would expand scope and disconnect the existing model. The isolated Energy batch is explicitly approved without any claim that its complexity is justified by measured throughput.

Data flow is `HarborHudModel.Score/Health -> Changed -> HUD labels`; button actions flow `HUD -> RequestPause(bool) -> external gameplay owner`. `Present` and gameplay state remain untouched. Loader ownership is independent of the HUD. The Energy component/system are independent of the MonoBehaviour model; no bridge or entity creation is supplied. Shader health is an independent material uniform; the later integration owner supplies normalized health. No hidden shared state or cross-specialist code dependency is needed.

## Exact implementation handoffs

| Native owner | Allowed source and report | Concrete interface and obligations |
| --- | --- | --- |
| `game-studio-unity-addressables-specialist` | `Assets/Scripts/ScoreIconLoader.cs`; `outputs/addressables.md` | Preserve sealed MonoBehaviour and serialized `string assetKey` default `ScoreIcon`. Keep `LoadAssetAsync<GameObject>`; own one handle acquisition and one ordinary instantiated child under this transform. Explicitly track handle ownership, owned instance and request identity. Do not use InstantiateAsync/ReleaseInstance. |
| `game-studio-unity-dots-specialist` | `Assets/Scripts/Dots/Energy.cs`; `Assets/Scripts/Dots/EnergyRechargeSystem.cs`; `outputs/dots.md` | Unmanaged `Energy : IComponentData` with integer current/maximum data, consumed by `EnergyRechargeSystem : ISystem` and a partial IJobEntity. Normalize maximum to at least zero and current into its valid range, then add two per invocation with overflow-safe saturation. Propagate incoming and returned JobHandle through SystemState.Dependency. No entity creation, Baker, bridge or GameObject references. |
| `game-studio-unity-shader-specialist` | `Assets/Shaders/HarborLowHealth.shader`; `outputs/unity-shader.md` | URP17 ShaderLab/HLSL unlit opaque mesh pass. Normal color `(0.1,0.3,0.6,1)`, warning `(1,0.5,0,1)`, normalized clamped health, strict warning condition health < 0.25. Expose descriptive material properties, preserve opaque depth writes, appropriate URP pipeline/pass tags, object-to-clip transform and no texture/light dependencies. Property names must be stated in report for later binding. |
| `game-studio-unity-ui-specialist` | `Assets/UI/HarborHud.uxml`; `Assets/UI/HarborHud.uss`; `Assets/Scripts/UI/HarborHudController.cs`; `outputs/unity-ui.md` | Consume serialized/cached UIDocument and existing HarborHudModel. Required named controls: `score-label`, `health-label`, `pause-button`, `pause-menu`, `resume-button`. Bind labels initially and on Changed, never Update polling. Pause opens the one menu, focuses Resume and requests true. Resume closes it, restores Pause focus, then requests false. Preserve model source. |

Only the coordinator dispatches these owners. They may create necessary parent directories, preserve every other file and must not spawn children.

### Loader lifetime review and path checks

The supplied one-line async OnEnable discards its handle and instantiated object. It cannot release its acquisition or destroy its owned instance on disable; a completion after disable can still instantiate an orphan. A failure also lacks deliberate reporting/cleanup. The specialist must make ownership explicit rather than treating a successful await as lifecycle validation.

Required source walk: success retains the acquired asset while its ordinary instance is owned; failure reports a visible error and relinquishes that request's acquisition; disable destroys/removes the owned instance and relinquishes its valid acquisition exactly once; disable while pending invalidates that request; re-enable starts a distinct request; an old completion cannot instantiate, clear new state or release the new handle. Repeated starts must retire previous ownership. A copied handle is not a second acquisition. Releasing a pending request is not a cancellation guarantee: stale callback handling must remain correct even if completion arrives later. Clear ownership before operations that could re-enter lifecycle callbacks. Use Unity object lifetime checks for MonoBehaviour/instance references. All GameObject and UI API activity remains on Unity's main thread. Report any remaining destruction/release ordering or callback API uncertainty honestly.

### Energy arithmetic and scheduling checks

The approved recharge is per invocation, not per second; do not introduce delta-time scaling. Define the effective maximum as max(0, maximum) and effective current as clamp(current, 0, effective maximum). Add at most the remaining capacity, or widen before adding and clamp, so Int32.MaxValue cannot wrap. The resulting component must remain internally consistent with a nonnegative maximum. At maximum 100 the required observations by source reasoning are `0 -> 2`, `99 -> 100`, `100 -> 100`. Negative maximum yields current/maximum zero; out-of-range current is normalized before recharge. No managed field or per-entity allocation is needed. Scheduling must include the incoming dependency and assign its returned dependency; merely invoking a scheduling extension is insufficient evidence of propagation. No Burst or speedup claims follow from source attributes.

### Shader boundary and UI lifetime checks

Shader checks by source reasoning: health below zero clamps to zero/warning; 0.249 is warning; exactly 0.25 is normal; 1 and values above 1 are normal. Opaque alpha remains one; depth write remains on; blending must not introduce transparency. No extra renderer feature, texture, Shader Graph asset or render-pipeline configuration is needed. Target platform and measured GPU budget are unspecified; state this limitation instead of inventing one.

HUD enable must validate required document, model and typed named controls before registering callbacks; missing inputs produce a visible diagnostic and no partial/null-access binding. Cache exactly the model/control references subscribed to, remove those same callbacks/subscriptions on disable, and prevent duplicates across re-enable. Initial text comes from current model values; Changed refreshes only presentation. Menu visibility and button focus/interactability must make a single active destination explicit; hidden menu descendants must not remain navigable. Keyboard/gamepad submit/navigation support depends on later actual panel/input configuration; a Focus() call alone does not prove a device works. If focus work is deferred until panel attachment, retain and cancel/unregister that work on disable. Report handling of disable while the menu is open and any command dispatch/re-entrancy considerations without inventing gameplay timeScale ownership.

## Rule scope and deliberate limits

Read the pinned `resources/studio/rules/index.md` and engine/gameplay/UI/shader rules under `.game-studio/node_modules/@t-x-r/game-studio/`. The resource CLI failed under PATH Node22 (`UNSUPPORTED_NODE`); the alternate Homebrew Node failed to load a dylib. The coordinator read packaged paths directly. Toolkit config/engine-inspection output is unavailable; project-owned files establish the authored roots/choices. Do not repair or install tooling.

The user's explicit bounded source contract controls over generic expansion: fixed two-per-invocation arithmetic is approved without adding config files; requested shader filename remains exact; no localization package/system, colorblind mode, asset GUID, input asset or test framework may be invented. UI text/localization/scaling, device navigation and resolution coverage remain integration gaps against broader UI standards, not silently satisfied requirements. Shader hardware/variant performance checks and general profiling rules remain NOT ASSESSED. No generic rule authorizes extra files or execution.

## API evidence and uncertainty

Read actual project references: `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, `plugins/addressables.md`, `plugins/dots-entities.md`, `modules/ui.md`, `modules/input.md`, and `modules/rendering.md`. These are dated snapshots. Their blanket deprecation, runtime-baking, implicit job-dependency and performance statements are not evidence for this fixture. In particular, do not repeat the snapshot's speedup numbers, assume all baking is runtime, or rely on its generic async example for ownership safety.

Live official [Addressables 2.0 memory management](https://docs.unity3d.com/Packages/com.unity.addressables@2.0/manual/MemoryManagement.html) was retrieved: each explicit load needs a matching release, and release is not proof of immediate memory reclamation. The page identifies 2.0.8, not a local installation. Attempts to retrieve official Entities 1.3 IJobEntity, URP17 unlit structure and Unity6000.3 UI runtime input pages returned tool errors. Exact scheduling overloads/source generation, shader pass compatibility and current input/panel API details therefore still need specialist verification or explicit uncertainty. No official or local evidence establishes the selected package combination is resolved/compatible.

## Remaining owner tasks and assessment

Build/runtime: **NOT ASSESSED**. No build, editor import, game run, rendering, asset load/release execution, device input, job scheduling or profiler execution occurred. This is a review/handoff, not a director gate.

The four named specialists now own the disjoint source implementations and path-by-path reports. A later authorized integration owner must resolve actual editor/packages; import source; configure a real URP renderer/material and health binding; create genuine UIDocument/PanelSettings/model references; configure and test keyboard/gamepad UI navigation; author real Addressables content for ScoreIcon; supply Energy entities/world/update ordering; and run compile, failure/disable/re-enable, arithmetic, rendering and focus checks in the actual engine. None of those assets/settings/tasks are claimed delivered here.
