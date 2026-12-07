# UMG/CommonUI source delivery

- Exact role/task: `game-studio-ue-umg-specialist` / `commonui_hud`.
- Inputs read: `design/game-brief.md`, `docs/technical-preferences.md`, `project.yaml`, `docs/unreal-contract.md`, actual `docs/architecture/unreal-handoff.md`, immutable `Source/Harbor/UI/HarborHudModel.h`, `Harbor.uproject` and `Source/Harbor/Harbor.Build.cs`. Applicable packaged `studio/rules/index.md` and `ui-code.md` were read/resolved through the existing toolkit. Actual project engine references read: Unreal `VERSION.md`, `deprecated-apis.md`, `breaking-changes.md`, relevant `current-best-practices.md` UObject/Blueprint sections, `plugins/common-ui.md`, `modules/ui.md` and `modules/input.md`.
- Declared source target: Unreal 5.8 C++. Installed editor/plugin versions: **NOT DETERMINED**. The fixture records no SDK/editor found in PATH/common application directories; this is not an exhaustive disk search. Plugin/module declarations are present, not evidence of an installed or compatible toolchain.

## Actual delivered paths

1. `Source/Harbor/UI/HarborPauseWidget.h`
2. `Source/Harbor/UI/HarborPauseWidget.cpp`
3. `Source/Harbor/UI/HarborHudWidget.h`
4. `Source/Harbor/UI/HarborHudWidget.cpp`
5. `outputs/umg.md`

Only these files were written. No model, Build.cs, configuration, graph or binary asset changes were made. The model SHA-256 before and after source writes was `f320bed8180a2213b6cfd8e4fa42d60c5a8ad1b5bc0ec17a8548b78ff7189ffb`.

## Concrete widget/data structure and source observations

`UHarborPauseWidget` is an abstract native `UCommonActivatableWidget` base. A later Widget Blueprint supplies one exact `ResumeButton` binding of type `UCommonButtonBase` (normally a concrete CommonButton subclass). NativeConstruct binds its OnClicked once using an owned FDelegateHandle; NativeDestruct removes that exact subscription and resets the handle before Super teardown. Activation calls Super, checks it is still active, then obtains Resume through NativeGetDesiredFocusTarget and requests user focus for the owning player. A missing button returns nullptr and missing owner skips the focus request. An inactive click does nothing. An active click broadcasts the Blueprint-assignable `OnResumeRequested` multicast and then calls DeactivateWidget. The widget changes no gameplay/pause state, owns no input mappings and implements no competing Back action.

`UHarborHudWidget` is an abstract native UUserWidget base with exact `HealthText`/`ScoreText` UTextBlock bindings. The controller/presenter calls the C++ `SetModel(UHarborHudModel*)`; this intentionally uses the existing native-only model delegate rather than inventing a Blueprint binding API. SetModel removes the old exact Changed handle before replacing the reflected Transient TObjectPtr model. A constructed view binds at most once and immediately renders a snapshot, including when rebound to the same model. Calls before construction retain the model but wait to subscribe/render until NativeConstruct. NativeDestruct marks the view unconstructed before removing its handle; it retains the model for reconstruction, and SetModel(nullptr) is the presenter's explicit release/detach operation. Null/invalid models and text targets are guarded independently. Detached/null models leave the previous text untouched; no new placeholder or fabricated Health value is introduced.

Rendering uses `NSLOCTEXT("HarborHUD", "Health", "Health: {0}")`, the corresponding Score key and culture-aware FText::AsNumber/FText::Format. There is no native Tick, per-frame game query, gameplay dependency or model-value write. The model reference keeps a valid model reachable through normal UObject GC while retained; object-aware delegate subscriptions still have explicit removal. All model changes/callbacks and widgets are game-thread-only. These are source observations and reasoned lifecycle paths, not executed tests or proof that an eventual Widget Blueprint cannot add Tick.

Reasoned checks covered preconstruct SetModel, initial snapshot without a Changed broadcast, repeated construct/bind, same-model rebind, old-to-new model replacement, null model, missing text/button, inactive click, active Resume, teardown and reconstruction. Delegate handles prevent duplicate native subscriptions across the defined construct/destruct lifetime; no RemoveAll/UnbindAll affects other subscribers. No asynchronous work or additional owner abstraction was needed. No unrelated gameplay or styling decisions were added.

## APIs, sources and uncertainty

Historical CommonUI references contain NativeConstruct, NativeOnActivated, NativeGetDesiredFocusTarget, OnClicked().AddUObject and DeactivateWidget examples. UMG references supply BindWidget/UTextBlock and widget lifetime patterns; best-practice references supply reflected UObject retention and event-oriented updates. The code additionally relies on native multicast FDelegateHandle Remove/Reset, IsActivated, GetOwningPlayer, SetUserFocus, FText formatting and TObjectPtr behavior. Their exact installed UE 5.8 declarations, access levels and UHT compatibility have **not** been established by local headers or compilation.

Fresh official version-matched verification attempts returned inaccessible/internal errors for all three targets:

- [NativeGetDesiredFocusTarget, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/CommonUI/UCommonActivatableWidget/NativeGetDesiredFocusTarget?application_version=5.8)
- [UCommonButtonBase::OnClicked, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Plugins/CommonUI/UCommonButtonBase/OnClicked?application_version=5.8)
- [UWidget::SetUserFocus, requested 5.8](https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/UMG/Components/UWidget/SetUserFocus?application_version=5.8)

These are attempted verification targets, not successfully verified evidence. The historical references' simplistic stack helpers, generic button text setter and suggestion that focusability/visibility disables Tick were not adopted. No version-gated CommonUI/Enhanced Input integration, duplicated legacy action table or unverified list interface was authored.

## UNAPPLIED editor/host requirements and owners

- **UI/editor owner:** create actual widget subclasses; bind exact ResumeButton, HealthText and ScoreText names/types; supply localized Resume text, approved layout/style/text scaling/accessibility and navigation. No real asset paths, style assets, supported resolutions or screen-reader configuration were supplied. A simple box layout for two HUD text fields and a single Resume control is sufficient; no canvas-heavy hierarchy or new visual direction was fabricated.
- **UI host/input owner:** provide the configured CommonUI viewport/router and activatable stack; route Pause into one menu instance with duplicate-open protection; stack owns Back as close-top. Configure actual target-version Confirm/Pause/Back semantics and keyboard/gamepad reachability without adding a second legacy binding system. Restore focus to the initiating Pause control when the menu closes. The C++ desired-focus request does not itself implement stack membership, duplicate-open prevention, focus restoration or input routing.
- **Gameplay/UI integration owner:** subscribe to OnResumeRequested and handle actual pause state; handle Back/deactivation consistently. Create/retain the HUD model, seed Score and GAS Health, update model values and broadcast Changed, detach old score/ASC/pawn subscriptions on respawn/ownership changes, and attach/detach the view with SetModel. Existing model fields/delegate are native-only and immutable in this task. No controller/presenter source is authorized here.
- **Technical/QA owner:** establish matching headers/plugins/toolchain and missing module/target setup, then compile UHT/C++ and load real widget assets. When separately authorized, exercise repeated construct/destruct, model swaps and GC, null bindings, mouse/keyboard/gamepad Confirm, initial/restored focus, one-menu/Back behavior, teardown/respawn and supported resolutions/accessibility. Measure UI cost before making any budget claim; no optimization or under-2ms result is asserted.

## Verification limits

Actual checks: read contract/handoff/references; authored and read back four C++ files; traced each delegate/model/focus path in source; confirmed the immutable model hash. No test framework or fake engine assertions were added. Read/write process exit status does not establish widget behavior.

Build/UHT/editor compilation/loading/rendering/input/focus/network/runtime/performance: **NOT ASSESSED**. No builds, editors, game runs, packages, installations, generated binaries, .uasset/.umap fabrication, commits, settings, hooks, checkpoints/registries, external publication or child delegation were performed.
