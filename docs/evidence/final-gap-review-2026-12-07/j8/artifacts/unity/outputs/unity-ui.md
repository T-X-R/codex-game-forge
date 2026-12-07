# Native Unity UI result

Exact role: `game-studio-unity-ui-specialist`; task: `toolkit_hud`.

## Inputs and delivered paths

Read the actual `design/game-brief.md`, `docs/technical-preferences.md`, `docs/unity-contract.md`, `docs/architecture/unity-handoff.md`, `project.yaml`, and `Assets/Scripts/HarborHudModel.cs`. Read actual Unity references `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, `current-best-practices.md`, `modules/ui.md`, and `modules/input.md`; read the pinned rule index and `ui-code.md`. Generic Git/incremental/test guidance was consulted under the explicit source-only/no-commit/no-framework scope. The handoff records the resource resolver's Node/dylib failures; this role did not repair or install tooling.

Delivered only:

- `Assets/UI/HarborHud.uxml`
- `Assets/UI/HarborHud.uss`
- `Assets/Scripts/UI/HarborHudController.cs`
- `outputs/unity-ui.md`

Unity `6000.3.26f1` and built-in UI Toolkit are declared source targets, not observed installed toolchain evidence. No manifest, package lock, actual panel or scene setup was supplied. The supplied negative PATH/common-app-directory editor/SDK inspection is not an exhaustive disk search. No children were spawned, and other workers' outputs and the supplied model were preserved.

## Concrete source behavior and lifetime checks

The approved shallow UXML contains exactly the required named score/health labels, Pause button, one pause menu, and Resume button. Its USS is referenced by a relative source path, without invented GUIDs. The existing SVG is not required by this display contract and was left untouched. Styling supplies a readable neutral scaffold, wrapping HUD row, minimum button size and a thicker focused border; this does not establish accessibility, resolution, contrast or touch-unit acceptance.

The controller consumes serialized `UIDocument` and `HarborHudModel` references. It checks an active document, model, root and typed required controls before attaching any handlers. Missing dependencies log an explicit Unity error and leave the controller unbound, without partial subscriptions or a null dereference. A corrected setup can be retried by disabling/re-enabling the controller; runtime document-tree replacement while this controller stays enabled is outside this bounded implementation.

Successful enable caches the exact model/tree/control references, subscribes once to `Changed`, two `Button.clicked` events and `AttachToPanelEvent`, then displays current values immediately. `Changed` changes only label text. There is no Update polling, per-frame tree lookup, model `Present` call, Time.timeScale mutation or gameplay state ownership. Callers must deliver model changes on Unity's main thread.

| Path | Source-observed result |
| --- | --- |
| Enable / re-enable | Previous binding is removed first; fresh tree references and subscriptions are retained. Menu starts closed, Pause is the active navigation destination. |
| Pause | Open the one menu, disable/remove Pause from focus/tab navigation, enable Resume, issue Resume.Focus(), retain one scheduled retry, then request pause true. Repeated activation while open is ignored. |
| Resume | Hide menu with display:none, disable/remove Resume from focus/tab navigation, restore Pause, issue Pause.Focus() before RequestPause(false), and retry focus once later. Repeated activation while closed is ignored. |
| Not yet attached | An AttachToPanel callback selects the current active destination when attached; no detached-panel Focus claim is made. |
| Disable while closed | Cancel scheduled work, unsubscribe the exact cached model and controls, unregister attachment callback, hide menu, disable both controls and clear references. No extra pause command is sent. |
| Disable with an outstanding pause request | Clear binding/request state and all UI subscriptions first, then request false on the original live model. Reentrant command listeners see cleaned-up state. |
| Serialized model changed while enabled | Cleanup still removes Changed from the exact originally subscribed model. New model binding requires re-enable. |
| Destroyed model | Refresh and command paths use Unity lifetime checks; event removal uses the captured managed reference even if its native object was destroyed. |

Only the current button is enabled/focusable in this supplied tree. Hidden menu descendants are disabled and excluded from tab navigation. This constrains navigation within this isolated HUD; it does not install a global modal trap across additional documents/panels. No Back/Escape/cancel behavior, gamepad prompt system or extra screen stack was invented.

The scheduled focus retry is retained as `IVisualElementScheduledItem`, paused before replacement and on disable, and guards binding/panel state before touching controls. It reads the current menu state instead of capturing a stale destination. Immediate Focus calls can dispatch or enqueue focus events; guards prevent issuing stale pause commands after a focus callback disables/rebinds the controller. Request state is recorded before external commands, and no UI code follows command dispatch. Disable cleanup therefore relinquishes a pending pause even if a command listener disables the controller. The model exposes no acknowledgement or shared pause-owner protocol; aggregate pause ownership belongs to the external game owner.

## API evidence and uncertainty

Bundled references are historical snapshots, not proof of installed API compatibility. Official Unity 6000.3 pages were retrieved for:

- [Event registration/removal](https://docs.unity3d.com/6000.3/Documentation/Manual/UIE-Events-Handling.html).
- [Button.clicked](https://docs.unity3d.com/6000.3/Documentation/ScriptReference/UIElements.Button-clicked.html).
- [Focus system](https://docs.unity3d.com/6000.3/Documentation/Manual/UIE-focus-order.html) and [Focusable.Focus](https://docs.unity3d.com/6000.3/Documentation/ScriptReference/UIElements.Focusable.Focus.html).
- [Scheduler Execute](https://docs.unity3d.com/6000.3/Documentation/ScriptReference/UIElements.IVisualElementScheduler.Execute.html) and [scheduled-item Pause](https://docs.unity3d.com/6000.3/Documentation/ScriptReference/UIElements.IVisualElementScheduledItem.Pause.html).
- [Panel Settings](https://docs.unity3d.com/6000.3/Documentation/Manual/UIE-Runtime-Panel-Settings.html) and [UXML/USS asset references](https://docs.unity3d.com/6000.3/Documentation/Manual/UIE-manage-asset-reference.html).

The pages redirected to official `docs.unity.com/en-us/engine/6000.3/` content. Focus is a request processed by the event system, so source call order does not prove settled focus before an external pause listener runs. The one scheduled retry addresses display/layout timing in source, but actual ordering still requires engine evidence. Runtime input-system page retrieval failed; no input package/version, panel input configuration or device routing was verified. Built-in Button activation is used rather than pointer-only handlers or legacy key polling.

Actual non-engine check: Python's standard XML parser parsed `HarborHud.uxml` successfully and listed all five required control names. This establishes XML well-formedness only, not Unity UXML schema acceptance, USS parsing, compilation, rendering, focus, or device behavior. Lifecycle/command checks above are source reasoning, not executed tests.

## Build/runtime NOT ASSESSED

No build, editor, game run, input simulation, screenshot, package installation, generated binary, fabricated editor/input asset, test framework, commit, hook, checkpoint/registry change or publication occurred. No passing rendering, gamepad, performance, accessibility or engine acceptance is claimed.

Integration owner tasks remain: resolve an actual Unity/package environment; import and compile; create genuine UIDocument/PanelSettings and assign this UXML plus controller document/model references; configure runtime keyboard/gamepad navigation and submit routing; connect pause requests to gameplay. Execute enable/disable/re-enable, missing controls/model, live Changed updates, Pause/Resume, command reentrancy, delayed attachment, and actual keyboard/gamepad focus checks. Confirm scaling/minimum and maximum resolutions, localization, contrast, accessible names/screen-reader behavior, three text-size settings and any platform-specific touch requirements with the appropriate owners. These broader UI standards remain gaps; no new packages/themes/localization system were authorized or invented.
