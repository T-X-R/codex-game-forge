# Addressables specialist result

Exact native role: `game-studio-unity-addressables-specialist`; task `addressables_fix`.

## Inputs and delivered paths

Read `design/game-brief.md`, `docs/technical-preferences.md`, `docs/unity-contract.md`, the actual `docs/architecture/unity-handoff.md`, `project.yaml`, and the supplied `Assets/Scripts/ScoreIconLoader.cs`. Read actual project Unity references `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, and `plugins/addressables.md`; pinned packaged rule index and engine rules. Consulted the Git/TDD Skills for narrow changes and verification, with the user's explicit no-commit/no-build/no-new-framework scope controlling over their general workflows.

Delivered only:

- `Assets/Scripts/ScoreIconLoader.cs`
- `outputs/addressables.md`

The declared source target is Unity 6000.3.26f1 / Addressables 2.0. No installed package/editor/version is established. No Packages manifest, lock or source was supplied. The supplied negative PATH/common-app-directory SDK/editor inspection is not an exhaustive disk search. The toolkit resolver failures recorded in the handoff were not repaired.

## Actual source outcome and ownership

Preserved `[SerializeField] private string assetKey = "ScoreIcon"`, `LoadAssetAsync<GameObject>` and ordinary `Instantiate(..., transform)` semantics. No InstantiateAsync/ReleaseInstance mix, new loading service, catalog/group configuration, assets, address changes, gameplay changes or renderer code was introduced.

Each enable creates a distinct private request record. It holds the acquisition, callback and owned instance; reference identity distinguishes enable cycles without a wrapping integer generation. Cleanup clears ownership before invoking callbacks through deactivation/destruction/release. All entry points are private Unity lifecycle/completion paths intended for Unity's main thread. A request/closure allocation occurs per enable, not per frame; no performance result is claimed.

`Destroy` is deferred, so cleanup deactivates the clone, schedules destruction and transfers its handle acquisition to one static Task continuation. That continuation waits using Unity object lifetime comparison until the clone is destroyed before releasing its captured valid handle. It is intentionally independent of the disabled/destroyed MonoBehaviour and not cancelled by a subsequent enable. This means disable initiates exactly one release path; release of an instantiated asset happens after deferred destruction rather than immediately unloading dependencies still used by its clone. Pending/failed loads with no clone release immediately. Release does not prove memory reclamation.

## Source path walk (observations, not executed tests)

| Path inspected | Concrete source behavior |
| --- | --- |
| Successful load while active | Checks request identity/owner lifetime/handle validity/status/non-null result; unregisters completion; instantiates one child and retains its acquisition. |
| Failed status or null result | Logs a visible error, retires that request and releases its valid owned acquisition once. No instance is made. |
| Synchronous start/registration exception | Catch logs the exception and retires the request; a returned owned handle is released if valid. A throw before a handle is returned gives this owner no acquisition to release. |
| Disable while pending | Detaches current identity, marks retired, unregisters completion and releases the pending acquisition once. This relinquishes ownership; it does not claim cancellation. |
| Disable after success | Detaches identity, clears instance/handle ownership, deactivates and destroys the clone, then the captured cleanup continuation releases only that acquisition after destruction. |
| Disable then re-enable before old completion | New enable has a distinct record. Even a previously queued old completion hits the retired/identity guard before reading status/result; idempotent old cleanup cannot touch the new record or handle. |
| Repeated starts | OnEnable first retires prior ownership. A guard preserves a newer request created by lifecycle re-entry during that retirement rather than overwriting it. |
| Prefab callback disables/re-enables owner during Instantiate | Instantiating flag defers release until Instantiate returns. The returned clone remains on its original request; finally retires it if stale/disabled/destroyed, leaving a new generation intact. |
| Instantiate exception | Catch retires; finally clears the instantiating guard and completes cleanup. Unity's internal behavior for a partially created clone when Instantiate itself throws remains an engine integration check; no returned object exists for this owner to track in that exceptional path. |
| Repeated teardown / OnDestroy after OnDisable | Current pointer and per-request ownership were already cleared. No second release or destruction is scheduled by that request. |
| External destruction of owned clone | Later loader teardown sees Unity-null clone and directly releases the still-owned handle. Other consumers must not steal/release this loader's handle. |

Read back the final source and traced all branches above. No test process, engine mock, editor, build, game run, generated binary, installation, commit, child agent, checkpoint/registry/global change or publication was performed. The inspection command's process status is not engine acceptance.

## APIs, sources and uncertainty

The bundled best-practice async example discards ownership, and its blanket failure/deprecation statements are historical guidance rather than verified installed behavior. The implementation uses Completed/status instead of depending on Task exception behavior for load completion.

Version-matched official pages retrieved during this task:

- [Addressables 2.0 operation handles](https://docs.unity3d.com/Packages/com.unity.addressables@2.0/manual/AddressableAssetsAsyncOperationHandle.html): retain ownership for asset use, release failures too. Its pending-load release discussion explicitly names LoadAssetsAsync; applying pending ownership relinquishment to this single-asset load still needs local package execution/source confirmation.
- [Addressables 2.0 Release API](https://docs.unity3d.com/Packages/com.unity.addressables@2.0/api/UnityEngine.AddressableAssets.Addressables.Release.html): typed handle release overload.
- [Addressables 2.0 AsyncOperationHandle API](https://docs.unity3d.com/Packages/com.unity.addressables@2.0/api/UnityEngine.ResourceManagement.AsyncOperations.AsyncOperationHandle-1.html): validity, status/result and Completed event; completed-operation registration is deferred to LateUpdate. These pages identify 2.0.8, not an installed package.
- [Unity 6000.3 Destroy](https://docs.unity3d.com/6000.3/Documentation/ScriptReference/Object.Destroy.html): native destruction is deferred, motivating retained ownership until Unity-null.
- [Unity 6000.3 continuations](https://docs.unity.com/en-us/engine/6000.3/manual/scripting/programming-distribute-work-threads/async-await-support/async-awaitable-continuations): Tasks called from Unity's main thread resume on its synchronization context. Cleanup assumes this normal lifecycle context; it is not a background-thread API. No guarantee is made that a further context tick will occur after process shutdown/Play-mode exit; that lifecycle needs actual engine validation.

## Assessment and owner work

Build/runtime: **NOT ASSESSED**. Compilation, package compatibility, pending release behavior, callback timing, failed content loading, native destruction/continuation ordering, Play-mode exit, memory and load timings were not executed. No group/bundle/catalog/content artifact or memory budget measurement exists for this synthetic asset.

Later authorized integration must resolve the actual editor/package, author genuine ScoreIcon Addressables content, attach the loader in a real scene and exercise success/failure, disable-before-complete, rapid disable/re-enable, prefab lifecycle re-entry, repeated teardown and Play-mode exit while observing handle/reference lifetimes. The deferred cleanup Task and pending-operation behavior need verification against the resolved local package and Unity loop; no asset/editor acceptance is claimed here.
