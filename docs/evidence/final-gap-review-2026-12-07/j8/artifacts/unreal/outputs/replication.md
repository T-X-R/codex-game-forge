# Score authority source result

Exact role/task: `game-studio-ue-replication-specialist` / `score_authority`.

## Inputs and delivered paths

Read `design/game-brief.md`, `docs/technical-preferences.md`, `project.yaml`, `docs/unreal-contract.md`, the actual completed `docs/architecture/unreal-handoff.md`, and the original `Source/Harbor/Network/ScoreActor.h/.cpp`. Read actual Unreal `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, networking reference and relevant current-best-practice sections. Read applicable packaged `studio/rules/index.md`, `network-code.md` and `gameplay-code.md`; the explicit fixed-value/source-only contract governs broader generic defaults. Git-workflow and test-driven-development Skill guidance was read; no commit or added test framework was authorized or performed.

Actual delivered files:

- `Source/Harbor/Network/ScoreActor.h`
- `Source/Harbor/Network/ScoreActor.cpp`
- `outputs/replication.md`

No other files were written by this role. Other workers' files and GAS health ownership were preserved. No children were spawned.

## Implemented authority and recipient contract

The original `ServerAward(int32 ClientAmount)` trusted an arbitrary client integer and added it without eligibility, interval, cap or overflow protection; its replicated property also lacked lifetime registration. The replacement `RequestAward()` is a parameterless Reliable Server RPC. It sends neither an award amount nor an identity claim. A server-spawned actor must be directly owned by its player's `APlayerController`; Unreal's owning-connection RPC routing is responsible for rejecting a different remote caller, while the implementation additionally checks authority and a valid direct PlayerController owner. The owning-player relationship must be established on the server; casting the owner alone does not authenticate an RPC caller independently of Unreal's routing.

`bCanAward` defaults false and is private, nonreplicated server state. The native `SetCanAward(bool)` changes it only with authority. `LastAwardTime` is private and nonreplicated, initialized to -0.2 seconds so the first eligible request at normal world time zero is allowed. Server `UWorld::GetTimeSeconds()` supplies the clock. The implementation checks eligibility, Score <=999998, and elapsed time >=0.2 seconds before changing any state. Success records time, adds exactly 2, and broadcasts `OnScoreChanged(int32)`. The timestamp is recorded before broadcasting, so synchronous listeners cannot re-enter for a second immediate award. This is a game-thread-only interface.

`Score` is private, initialized to zero, `ReplicatedUsing=OnRep_Score`, and registered with `DOREPLIFETIME_CONDITION(AScoreActor, Score, COND_OwnerOnly)` after Super lifetime registration. `GetScore() const` provides the snapshot. `OnRep_Score()` broadcasts the native delegate for receiving clients; successful server writes explicitly broadcast too because C++ server assignments do not automatically execute client RepNotify. No widget dependency, client-side score prediction, interpolation, multicast, Tick, custom transport, dormancy change or replication-frequency tuning was added.

## Concrete source reasoning and checks

These are source traces, not executed engine tests. The final source pair was read back after writing.

| Case | Source outcome |
| --- | --- |
| No authority, invalid/non-PlayerController owner, or eligibility false | Return before score/timestamp mutation or notification |
| First eligible request at server world time 0 | 0 - (-0.2) meets the interval; 0 becomes 2 |
| Elapsed time below 0.2 seconds | Return with score and last successful timestamp unchanged |
| Elapsed time at least 0.2 seconds | Pass interval check, subject to owner/eligibility/cap |
| Score 999998 | One eligible award reaches exactly 1000000 |
| Score above 999998 | Return before addition, preventing cap overflow and integer overflow from this mutation path |
| Rejected eligibility/cap/interval request | Does not move the last-success timestamp or emit the change event |
| Client tries to supply an amount | No amount parameter remains in the declared RPC |
| Server-local subscriber and owning-client subscriber | Explicit successful-write notification on server; RepNotify notification on client |

There is no custom callback subscription owned by ScoreActor to detach. Consumers own their delegate handles and must detach on actor replacement/teardown. The cap is protected for this private mutation path; arbitrary memory corruption or unauthorized engine/property manipulation is not covered.

## Privacy, late join and network limits

Owner-only conditioning limits Score property transmission to the owning connection. It does not hide the existence of the actor or unrelated fields, erase data an earlier owner already received, or establish a tested ownership-transfer privacy guarantee. Actor relevancy remains the engine default; no unsupported culling/dormancy APIs were introduced.

A relevant actor channel for the current owning client is expected to deliver its current Score state, including a nonzero late-join value. The presenter must also call GetScore on bind: initial zero may equal the client default and not invoke RepNotify. Actual relevancy, late join, reconnect, owner assignment/transfer and channel ordering are NOT ASSESSED. No persistence or host migration is implemented or claimed.

Reliable requests are intended for discrete award actions, not per-frame sends; durable score is the replicated property. The server interval limits successful mutations to at most five per second per actor under a monotonic server clock. It does not cap abusive request packet volume or queued Reliable RPC traffic. A no-parameter request and int32 property are small payloads, but wire headers, packet overhead, loss/retransmission, other traffic and recipient scheduling are unmeasured. No bandwidth saving or budget pass is claimed; the studio's general planning target (<10 KB/s/client action, <5 KB/s/client slower games) has no supplied baseline/headroom evidence here. Network load and anti-abuse transport policy remain later owner/profiling work, not invented gameplay rules.

## APIs, sources and uncertainty

The declared source target is UE 5.8 with legacy property replication, explicitly not Iris. The fixture records no SDK/editor found in PATH/common application directories, which is not an exhaustive disk search; installed version remains NOT DETERMINED. The actual project reference files are historical snapshots, much networking content originally written for 5.7. They provide Server RPC, HasAuthority, RepNotify, lifetime registration and owner-condition patterns. Their claim that basic DOREPLIFETIME is deprecated and the sample labeling COND_InitialOnly as merely changed-only are not adopted; owner-only conditioning follows the approved recipient contract.

Official matching-version verification was attempted for [actor owner/owning connection](https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-owner-and-owning-connection-in-unreal-engine?application_version=5.8), [replicated actor properties](https://dev.epicgames.com/documentation/en-us/unreal-engine/replicate-actor-properties-in-unreal-engine?application_version=5.8), and [UWorld::GetTimeSeconds](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/Engine/Engine/UWorld/GetTimeSeconds?application_version=5.8). All three fetches returned inaccessible/Internal Error results. These links are verification targets, not successfully retrieved evidence. Exact installed UHT/RPC generation, ownership-routing, clock return type/precision and lifetime macro signatures therefore remain unverified against 5.8 headers. No unsupported API compatibility assertion is made.

## Remaining integration and execution

Lead/gameplay owner must supply the absent module/targets and server spawning/SetOwner wiring, retain one score actor for each player's routing relationship, set eligibility from approved authoritative gameplay, and replace any old ServerAward callers with RequestAward. Presenter owner must seed from GetScore, subscribe to OnScoreChanged and detach/rebind on replacement/teardown; GAS remains the sole Health owner. Technical owner must verify matching engine headers/toolchain before compilation. A later authorized server/client session must exercise owned versus non-owned requests, missing ownership, first award, cooldown boundary, cap, rejected-request nonmutation, listen-server notification, late join/reconnect, ownership transfer/privacy and Reliable flood behavior.

Build/UHT/link/editor/runtime/network/prediction/performance: **NOT ASSESSED**. No engine, editor, build, game, profiler, package installation, binary generation, .uasset/.umap synthesis, commit, global settings, hooks, checkpoint/registry change or external publication was performed. No all-pass or engine acceptance is claimed from source inspection.
