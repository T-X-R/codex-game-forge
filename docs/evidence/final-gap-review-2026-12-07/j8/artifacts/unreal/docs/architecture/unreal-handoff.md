# Harbor Unreal specialist handoff

Author: `game-studio-unreal-specialist`, task `unreal_architecture`.
Status: bounded source architecture review and implementation handoff; no architecture gate acceptance. Implements the approved boundaries in `design/game-brief.md` and `docs/unreal-contract.md`.

## Inputs and evidence

- Read `project.yaml`, `docs/technical-preferences.md`, the brief and contract, `Harbor.uproject`, `Source/Harbor/Harbor.Build.cs`, both existing `Network/ScoreActor` files, immutable `UI/HarborHudModel.h`, and `docs/blueprint-synthetic.json`.
- Read the applicable packaged rules: `studio/rules/index.md`, `engine-code.md`, `gameplay-code.md`, `network-code.md`, and `ui-code.md`, under `.game-studio/node_modules/@t-x-r/game-studio/resources/`.
- Read relevant sections of actual project references under `docs/engine-reference/unreal/`: `VERSION.md`, `PLUGINS.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, `modules/networking.md`, `modules/ui.md`, `modules/input.md`, `plugins/gameplay-ability-system.md`, and `plugins/common-ui.md`.
- Read-only toolkit `config get --json` reports Unreal, C++, declared 5.8, guided automation, minimal workflow/QA. These settings do not prove engine compatibility.

The declared target is UE 5.8 using legacy property replication, not Iris. Installed engine version is NOT DETERMINED. Fixture preparation found no SDK/editor in PATH/common application directories; that was not an exhaustive disk search. Reference claims dated February/October 2026 remain historical archive evidence. Live attempts to open the official 5.8 `UGameplayAbility`, `UCommonActivatableWidget`, and actor-owning-connection pages returned inaccessible/internal errors, so their signatures were not freshly verified. Specialists must retain specific API uncertainty in their own reports.

## Actual module and plugin review

`Harbor.uproject` declares one Runtime module, `Harbor`, loading at Default, with GameplayAbilities, EnhancedInput and CommonUI enabled. `Harbor.Build.cs` declares Core, CoreUObject, Engine, GameplayAbilities, GameplayTags, GameplayTasks, EnhancedInput, UMG, Slate, SlateCore and CommonUI. These are coherent declarations for the assigned source responsibilities. No dependency change or extra plugin is required by this handoff; declarations are not installed-plugin or link evidence.

The initial source inventory contains only Build.cs, `Network/ScoreActor.h/.cpp` and `UI/HarborHudModel.h`. No module implementation/`IMPLEMENT_PRIMARY_GAME_MODULE`, target rules, pawn, player state/controller, ASC host, HUD presenter, stack host, input assets or widget assets are supplied. Consequently the fixture is not established as a buildable/runnable game. Those omissions stay owner integration work outside all assigned source write sets.

Keep one module for this bounded task. GAS owns numeric Health/Energy, ScoreActor owns score authority, the HUD model carries a presentation snapshot, and widgets only display/request UI actions. Do not introduce a parallel health component, custom network protocol, new plugin, subsystem, ticking presenter, or extra economy. Fixed values are explicitly approved in the contract and override the general gameplay rule preferring external tuning; no unapproved configuration files are needed.

## Shared interfaces and ownership

All gameplay, widget and delegate work below is game-thread-only. Reflected declarations need normal Unreal reflection macros, generated header ordering and `HARBOR_API`. UObject ownership uses reflected object references where retention is intended; callback subscriptions require explicit removal, even when an object-aware delegate also prevents calls to a destroyed subscriber.

| Boundary | Concrete interface to deliver | Lifetime responsibility |
| --- | --- | --- |
| Attributes | `UHarborAttributeSet : UAttributeSet`; `FGameplayAttributeData Health`, `Energy`; normal GAS `GetHealth`, `GetEnergy`, attribute/accessor functions; both start at 100 and remain 0..100 through supported GAS mutation paths | Future ASC host registers/retains this set; GAS specialist provides RepNotify, lifetime registration and clamp hooks |
| Ability | `UHarborEnergyAbility : UGameplayAbility`; `ActivateAbility(...)`; LocalPredicted; constructor selects `UHarborEnergyCost` as `CostGameplayEffectClass`; no cooldown effect | ASC grants on server and initializes owner/avatar info on server and owning client; specialist uses normal commit/end/cancel lifecycle |
| Cost | `UHarborEnergyCost : UGameplayEffect`; Instant duration, one additive Energy modifier of -10 | Class default defines the fixed cost; CommitAbility applies the configured cost once, with no second manual subtraction |
| Score command | `AScoreActor::RequestAward()` has no amount or claimed player parameter; a Server RPC on the owned replicated actor, with `_Implementation()` validating server state | Server integration assigns the actor's owning PlayerController/connection; caller uses its own actor. RPC routing establishes remote caller ownership, not client-supplied identity |
| Score state | Read-only `GetScore() const`; `SetCanAward(bool)` changes eligibility only under authority; `OnScoreChanged` carries current score; `OnRep_Score()` notifies local subscribers | Score remains private/replicated owner-only. Server mutation must also notify local listeners because C++ server writes do not automatically run client RepNotify |
| HUD input | Existing immutable `UHarborHudModel` with `Score`, `Health`, and native `Changed` multicast | Future presenter owns model updates and broadcasts Changed; widgets never write its values or own gameplay authority |
| HUD view | `UHarborHudWidget : UUserWidget`, public `SetModel(UHarborHudModel*)`; `BindWidget` HealthText/ScoreText `UTextBlock`s; reflected retained model reference and an owned delegate handle | Rebinding removes the old subscription, construction binds at most once and renders the current snapshot, destruction removes the subscription; null model/widgets are safe |
| Pause view | `UHarborPauseWidget : UCommonActivatableWidget`; `BindWidget` ResumeButton (`UCommonButtonBase`); `OnResumeRequested` multicast; `NativeOnActivated`, `NativeGetDesiredFocusTarget` | Bind click once per construct/destruct lifetime; activation requests Resume focus; click broadcasts the request then deactivates the widget. Guard missing button and preserve Super calls |

The score event may be a native one-parameter multicast (`int32 NewScore`); the presenter is C++ and can adapt it without involving widget assets. Pause's public multicast may be Blueprint-assignable for later host hookup. These event interfaces introduce no gameplay-to-widget dependency. Specialists may use equivalent Unreal-native declarations while reporting actual final names.

## Required behavior and lifecycle checks

### GAS — owner `game-studio-ue-gas-specialist`

Write only `Source/Harbor/GAS/HarborAttributeSet.h/.cpp`, `HarborEnergyAbility.h/.cpp`, `HarborEnergyCost.h/.cpp`, and `outputs/gas.md`.

Use `ReplicatedUsing`, `GetLifetimeReplicatedProps`, `DOREPLIFETIME_CONDITION_NOTIFY(..., REPNOTIFY_Always)` and `GAMEPLAYATTRIBUTE_REPNOTIFY` for both attributes. Clamp current-value changes and instant/base effect changes; archived GAS guidance explicitly warns that data-table min/max fields do not clamp attributes. State exactly which GAS mutation hooks are covered; do not promise arbitrary direct field writes are safe.

Activation must fail for Energy below 10 through normal cost validation, then CommitAbility must succeed before successful completion. Commit failure ends as cancelled; success ends normally. Inherited cancellation must retain normal EndAbility cleanup; do not leave an active ability after any terminal path. No async work is needed, and costs already committed are not an invented cancellation refund. No extra cooldown, targeting/damage, tag blocking or custom prediction. `State.Exhausted` is presentation only; no new activation rule or tag registry is needed.

The absent ASC host is future gameplay integration: create/retain a replicated ASC and attribute set; choose the game's actual owner/avatar and replication mode; initialize/reinitialize actor info on possession/respawn on server and owning client; grant once on authority; cancel old-avatar work and detach presentation subscriptions on replacement. Pawn versus PlayerState persistence is not settled by this fixture and does not block class source delivery. Do not pretend that a memorized possession hook fits an absent host.

### Score — owner `game-studio-ue-replication-specialist`

Write only existing `Source/Harbor/Network/ScoreActor.h/.cpp` and `outputs/replication.md`.

Replace `ServerAward(int32 ClientAmount)` and its unchecked addition. Eligibility starts conservatively false and changes only through server-owned SetCanAward. Request validation requires authority, valid owning-player routing, `bCanAward`, server time interval at least 0.2 seconds, and Score at most 999998; only then add exactly 2 and update last-award time. First eligible request is allowed; eligibility/cap/cooldown failures mutate neither score nor timestamp. No client amount, identity claim, health ownership, multicast, or per-frame score work.

Register Score owner-only with RepNotify and Super lifetime registration. Owner-only property replication protects that property's transmission, not every field on the actor or previously received client memory. Late-joining/current owning clients receive the current replicated value when a relevant channel supplies state; UI must also read GetScore on bind because an unchanged default 0 may not trigger a notification. Ownership transfer, channel relevancy, reconnection and initial-state ordering remain integration/runtime checks, not source-proven privacy guarantees. Do not invent persistence or host migration.

### UMG/CommonUI — owner `game-studio-ue-umg-specialist`

Write only `Source/Harbor/UI/HarborPauseWidget.h/.cpp`, `HarborHudWidget.h/.cpp`, and `outputs/umg.md`; preserve `HarborHudModel.h` byte-for-byte.

Use lifecycle-scoped click/model delegates; avoid duplicate binds after reconstruction or model swaps. Use localized FText formatting/numeric conversion for Health/Score; do not use Tick or raw input bindings. Pause must not change pause/gameplay state itself. The request delegate is a host command boundary. Return a safe focus target when ResumeButton is missing.

UNAPPLIED editor/host requirements: create widget subclasses with exact BindWidget names/types; configure focusability and keyboard/gamepad navigation/Confirm; provide a CommonUI viewport/router and activatable stack; route Pause to one menu instance with duplicate-open protection; stack owns Back as close-top; restore focus to the initiating Pause control on pop/deactivation. Host owns pause state and must handle Resume and Back consistently. Desired-focus C++ alone does not prove focus restoration or input routing. The presenter creates/retains the model, seeds Score and GAS Health on bind, subscribes to their events, broadcasts model Changed, and detaches/rebinds on pawn/ASC/owner replacement and teardown. No presenter source is authorized here.

### Synthetic Blueprint — owner `game-studio-ue-blueprint-specialist`

Write only `outputs/blueprint.md`; preserve graph JSON. Review N1..N8 concretely. In the supplied graph N1..N5 caches/binds only at BeginPlay; N3 lacks a failure path; N6..N8 read the cached pawn and HealthWidget during Tick without respawn/teardown guards. Report old-pawn unsubscription, cache clearing, initial snapshot, possession/ASC replacement, null/cast failure, widget teardown and callback paths, with exact node IDs. Propose corrected event-driven graph structure with responsible controller/presenter/ASC owners. Do not claim actual Blueprint nodes, binary assets, editor edits or compilation exist.

## API evidence limits and remaining owners

Historical GAS reference contains attribute replication/notify macros, clamp hooks, configured costs, CommitAbility/EndAbility and attribute-change delegate examples. Historical networking reference contains legacy lifetime registration, COND_OwnerOnly and owning-controller examples. Historical CommonUI reference contains activation/desired-focus and OnClicked examples. They are patterns to inspect, not compiled headers. In particular, the CommonUI snapshot has simplistic stack and input helpers and the deprecated-APIs table calls ordinary DOREPLIFETIME deprecated without establishing that claim here; do not blindly propagate either. Contract-selected conditional legacy replication is required for behavior, independently of that questionable table wording.

Specific official API verification targets, attempted but inaccessible in this run:
- [UGameplayAbility, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UGameplayAbility?application_version=5.8)
- [UCommonActivatableWidget, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/CommonUI/UCommonActivatableWidget?application_version=5.8)
- [Actor owner and owning connection, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-owner-and-owning-connection-in-unreal-engine?application_version=5.8)

Lead/gameplay owner must later supply missing module/targets, ASC host, controller/presenter and server eligibility/spawn wiring. UI/editor owner must supply actual widget/input/stack assets and focus return. Technical owner must establish an installed matching toolchain/API surface before compiling. A later authorized engine/network QA run must check UHT/C++ build, prediction correction at Energy 9/10/100, repeated activation/cancel, respawn/teardown, owned/non-owned score requests, 0.2-second boundary, first award, cap, late join, owner-only visibility, repeated model/construct lifetimes and keyboard/gamepad focus restoration.

Build/runtime/prediction/network/input/performance: **NOT ASSESSED**. No editor, build, game, binary generation, asset fabrication, install, commit, registry/checkpoint/hook/settings change or publication was performed by this role. No children were spawned. This handoff defines work; it does not count as the four specialists' implementations or approval.
