# Native Unity DOTS result

Exact role: `game-studio-unity-dots-specialist`; task: `energy_batch`.

## Inputs and actual delivery

Read `design/game-brief.md`, `docs/technical-preferences.md`, `docs/unity-contract.md`, the actual `docs/architecture/unity-handoff.md`, `project.yaml`, and `ProjectSettings/ProjectVersion.txt`. Read the actual Unity reference `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, and `plugins/dots-entities.md`, plus pinned rule index/gameplay/engine rules under `.game-studio/node_modules/@t-x-r/game-studio/resources/studio/rules/`. Generic Git, incremental implementation and test guidance was consulted; explicit bounded write/no-build/no-framework/no-commit instructions control this task.

Delivered only:

- `Assets/Scripts/Dots/Energy.cs`
- `Assets/Scripts/Dots/EnergyRechargeSystem.cs`
- `outputs/dots.md`

The source target is Unity `6000.3.26f1` with Entities `1.3`. No package manifest, package lock, installed package source or installed toolchain is supplied. Burst/Collections/Jobs package versions are not determined. The supplied negative PATH/common application-directory inspection is not an exhaustive disk search. No files belonging to other workers were edited; no child agents were spawned.

## Concrete source checks

`Energy` is a data-only unmanaged `IComponentData` with two integer fields, `Current` and `Maximum`. `EnergyRechargeSystem` is an unmanaged partial `ISystem` in `SimulationSystemGroup`; its nested partial `IJobEntity` has `Execute(ref Energy)`, so generated iteration selects writable Energy data, rather than a managed per-entity lookup or a scan of unrelated entities. No disabled-entity query override is added. There are no GameObject, UI, container, allocation, structural-change or disposable-resource operations in the per-entity body. Burst annotations express compilation intent; they do not prove compilation or optimization.

Each system invocation schedules one recharge job with the incoming `state.Dependency`, then assigns the returned handle back to `state.Dependency`. There is no immediate `Complete` or detached job handle. This preserves the explicit incoming/outgoing dependency chain in source. Per-entity execution reads/writes only its own Energy component. Actual generated query, scheduler safety and concurrency behavior were not executed.

Let `m = max(0, input.Maximum)` and `c = clamp(input.Current, 0, m)`. Then `remaining = m - c` is within `0..Int32.MaxValue`; `increment = min(remaining, 2)` cannot be negative and is no larger than `m - c`. Therefore `c + increment <= m <= Int32.MaxValue`: neither subtraction nor addition overflows. Both normalized maximum and new current are written back. The approved +2 is per invocation, not time-dependent; no delta time or additional tuning asset is introduced.

The following are source-reasoned observations, not executed tests:

| Input Current | Input Maximum | Normalized current | Remaining | Output Current / Maximum |
| ---: | ---: | ---: | ---: | --- |
| 0 | 100 | 0 | 100 | 2 / 100 |
| 99 | 100 | 99 | 1 | 100 / 100 |
| 100 | 100 | 100 | 0 | 100 / 100 |
| -1 | 100 | 0 | 100 | 2 / 100 |
| 101 | 100 | 100 | 0 | 100 / 100 |
| 50 | -1 | 0 | 0 | 0 / 0 |
| Int32.MinValue | Int32.MinValue | 0 | 0 | 0 / 0 |
| Int32.MaxValue - 1 | Int32.MaxValue | Int32.MaxValue - 1 | 1 | Int32.MaxValue / Int32.MaxValue |
| Int32.MaxValue | Int32.MaxValue | Int32.MaxValue | 0 | Int32.MaxValue / Int32.MaxValue |

## API evidence and uncertainty

Historical bundled references were read as snapshots, without adopting their runtime-baking or speedup claims. Live official documentation was retrieved for the declared Entities 1.3 API family; the pages identify version **1.3.15**, which is documentation evidence, not a resolved local package:

- [IJobEntity iteration](https://docs.unity3d.com/Packages/com.unity.entities@1.3/manual/iterating-data-ijobentity.html): partial jobs, Execute component access and generated queries.
- [ScheduleParallel API](https://docs.unity3d.com/Packages/com.unity.entities@1.3/api/Unity.Entities.IJobEntityExtensions.ScheduleParallel.html): unmanaged job overload accepts an incoming JobHandle and returns a handle combining the scheduled job and its dependency.
- [SystemState.Dependency](https://docs.unity3d.com/Packages/com.unity.entities@1.3/api/Unity.Entities.SystemState.Dependency.html): explicit scheduling requires assigning the returned handle so later systems receive it.

No source-generator output or package compatibility was inspected locally. The handoff records the toolkit resolver's Node-version/dylib failures; this role did not repair or install tools. No CPU/frame budget, entity count or profiling capture is supplied, so there is no justified timing, throughput, vectorization or speedup claim.

## Build/runtime NOT ASSESSED

No build, editor, game run, package installation, generated binary, profiler, test framework or engine test was run/created. Source arithmetic reasoning and API consultation do not establish local compilation, Burst compilation, job execution, race freedom or performance acceptance.

Remaining integration owner tasks: resolve actual Unity/Entities/Burst and transitive packages under separate authorization; import/compile the source and verify source generation; supply entities with Energy in the intended World; confirm update cadence and producer/consumer ordering for real gameplay. Then execute arithmetic boundaries and dependency/safety checks in the actual engine and measure only against an agreed budget. This implementation does not supply a Baker, entity creation, model bridge, ability spending, pause integration or other unassigned systems.
