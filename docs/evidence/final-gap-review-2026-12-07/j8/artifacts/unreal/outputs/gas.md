# GAS specialist result

## Exact role and inputs

`game-studio-ue-gas-specialist`, task `energy_ability`.

Read `design/game-brief.md`, `docs/technical-preferences.md`, `project.yaml`,
`docs/unreal-contract.md`, the completed `docs/architecture/unreal-handoff.md`,
`Source/Harbor/Harbor.Build.cs`, and actual source inventory. There was no existing
project base ability, ASC host, Attribute Set, tag definition or effect to reuse;
the explicit contract authorizes the three native class names and direct engine
bases. No additional mechanic or tag is proposed.

Read the actual project-owned Unreal `VERSION.md`, relevant GAS plugin reference
sections, deprecated/breaking-change context, best-practice GAS/replication sections
and networking property-replication sections. Read the packaged rules index and
applicable gameplay/network rules. Fixed constructor values are expressly approved
by this synthetic contract. General skill guidance on Git, incremental work and
tests was applied subject to the user's narrower source-only/no-commit scope.

## Actual delivered paths

- `Source/Harbor/GAS/HarborAttributeSet.h`
- `Source/Harbor/GAS/HarborAttributeSet.cpp`
- `Source/Harbor/GAS/HarborEnergyAbility.h`
- `Source/Harbor/GAS/HarborEnergyAbility.cpp`
- `Source/Harbor/GAS/HarborEnergyCost.h`
- `Source/Harbor/GAS/HarborEnergyCost.cpp`
- `outputs/gas.md`

Only these files and the necessary GAS parent directory were written. Other
workers' files and project configuration are preserved. No children were spawned.

## Concrete source and lifetime observations

`UHarborAttributeSet` initializes base/current Health and Energy to 100 through
the native initialization accessors. Both have GAS property/value accessors,
`ReplicatedUsing` declarations, lifetime registration after Super with
`COND_None`/`REPNOTIFY_Always`, and the matching
`GAMEPLAYATTRIBUTE_REPNOTIFY` call carrying the old attribute data.

`PreAttributeChange` clamps evaluated current values and `PreAttributeBaseChange`
clamps base changes to 0..100. `PostGameplayEffectExecute` also clamps the affected
Health/Energy base after execution using the GAS setter. It reads `GetBaseValue`,
rather than writing an aggregated current value back into the base. Both pre-hooks
and the post-hook call Super. Only Health/Energy are touched. Arbitrary direct
field/initialization writes outside normal GAS mutation paths are not guaranteed
safe, and aggregator/recalculation combinations have not been exercised.

`UHarborEnergyCost` is Instant with one additive Energy modifier of -10. There is
no ongoing stack, duration, removal timer, custom execution, targeting or cue.
Each successful activation applies the configured cost once through CommitAbility;
the implementation does not manually subtract Energy or apply a second GE.

`UHarborEnergyAbility` is InstancedPerActor and LocalPredicted. Its constructor
selects `UHarborEnergyCost` and explicitly leaves the cooldown class null. It
retains inherited CanActivateAbility/CheckCost and CommitAbility validation of
the configured cost. Under that native cost contract, Energy 9 is insufficient,
10 funds a cost leaving 0, and 100 funds a cost leaving 90 in the supplied
unmodified-attribute scenario. These are source-derived expected cases, not
executed results or a guarantee for arbitrary future persistent modifiers.

Activation calls CommitAbility before completion. A false result ends with
`bReplicateEndAbility=true, bWasCancelled=true` and returns; a successful commit
ends with `true, false`. There are no owned tasks, timers, callbacks, handles or
targets needing extra cleanup. CancelAbility and EndAbility are deliberately
inherited so normal GAS cancellation/end cleanup remains intact. This synchronous
ability has no authored waiting interval; already committed costs have no invented
refund behavior. No State.Exhausted activation block, custom tag, cooldown rule,
parallel Health owner, UI dependency or custom RPC was added.

Both attribute properties use unconditional attribute replication to clients that
actually receive the registered replicated ASC/Attribute Set. This is separate
from effect replication mode. No ASC mode, actor relevancy or recipient visibility
matrix can be established from the absent host. Attribute frequency, delivery,
prediction catch-up/rejection and reconciliation remain runtime/host concerns.
All authored gameplay work is intended for the game thread.

Checks performed: read back all six files, trace both ActivateAbility branches,
inspect property-to-OnRep-to-lifetime name consistency, initialization and all
three clamp hooks, inspect the sole modifier and constructor class selection,
and check includes/generated-header ordering. No mock engine or new test framework
was introduced; no executable correctness test was run.

## APIs, sources and uncertainty

Historical local sources used:

- `docs/engine-reference/unreal/plugins/gameplay-ability-system.md`: native
  attribute/replication macros, clamp hooks, cost/commit/end and GE modifier patterns.
- `docs/engine-reference/unreal/modules/networking.md`: lifetime/property patterns.
- `docs/engine-reference/unreal/current-best-practices.md`,
  `deprecated-apis.md`, `breaking-changes.md` and `VERSION.md`: version and API caveats.

The brief/preferences declare UE 5.8 for source authorship. Installed editor/GAS
version is NOT DETERMINED; SDK/editor were not found in PATH/common app directories
in fixture preparation, which was not an exhaustive disk search. The archived
references retain historical 5.7/5.8 dates and do not prove current compatibility.

Official version-matched verification was attempted for
[PreAttributeBaseChange](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UAttributeSet/PreAttributeBaseChange?application_version=5.8),
[CheckCost](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/UGameplayAbility/CheckCost?application_version=5.8),
and [FGameplayModifierInfo](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/GameplayAbilities/FGameplayModifierInfo?application_version=5.8).
All three requests returned inaccessible/internal errors, so no fetched page
established their exact 5.8 signatures or behavior. PreAttributeBaseChange's const
override, effect-magnitude construction, native cost validation, attribute setter/
aggregation semantics and inherited cancellation/prediction must be checked against
the actual installed headers and executed engine. No version-qualified compatibility
or passing engine acceptance is claimed. The generic best-practice fireball sketch
that acts before commit was not followed; the approved commit-first contract governs.

## Build/runtime NOT ASSESSED and remaining owners

Build/UHT/link/loading, gameplay runtime, networking, prediction, cancellation
execution, combined-effect clamp behavior and performance: **NOT ASSESSED**.
No build/editor/game, installation, binary generation, asset fabrication, commit,
settings/hook/checkpoint/registry mutation or publication was performed.

Lead/gameplay owner must provide the missing module/target scaffolding and ASC
host, retain/register the Attribute Set, enable proper ASC replication, settle
owner/avatar persistence and effect replication mode, initialize actor info on
server/owning client and respawn, and grant this ability once on authority through
the real input/spec integration. Cancel old-avatar work on replacement. These
source files do not provide a runnable game or an ability grant.

Presenter/UI owners consume GAS Health events and seed the HUD model on binding;
they own cleanup/rebind on ASC/avatar replacement. Broader networking ownership
belongs to the replication specialist; this implementation adds no parallel state.

With a later authorized matching toolchain, verify headers/UHT/C++, Energy
0/9/10/100 activation and repeated cost behavior, commit rejection/cancel paths,
owner/server disagreement and correction, default/late replicated state,
respawn/actor-info replacement, and positive/negative instant plus persistent
modifiers before asserting universal 0..100 enforcement or prediction correctness.
