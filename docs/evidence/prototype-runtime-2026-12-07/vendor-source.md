# Native vendor-three candidate

Install ONLY:
- toolkit/src/vendor-three.ts
- toolkit/test/vendor-three.test.mjs
- toolkit/test/vendor-three-live.mjs (optional explicit network probe; not selected by default *.test.mjs suite)

The other src/dist files under this private root are a verification mirror, not changes. No canonical or generated files were edited; root owns dispatch/docs/resources/build.

## API

`vendorThree(project, game, {addons?:string[], mode?:'auto'|'bundled'|'served', allowNetwork?:boolean}, dryRun, expectPlan?)`.

Defaults preserve source pins: three 0.186.1, esbuild 0.28.2. Addon paths omit .js, export their basename, and duplicate basename exports are rejected. auto uses npm when available, otherwise served. Explicit bundled with missing npm reports DEPENDENCY_MISSING (exit3); acquisition/bundle failures do not silently downgrade. Explicit served is supported even when npm is available.

Dry-run performs no fetch/process/temp/project write. It identifies npm through existing npmPath and returns mode, planned entry/addon rows, network scope, wiring, and a planHash of options plus existing destination byte snapshots. This is an intent/overwrite snapshot, **not** approval or verification of not-yet-downloaded bytes. Actual apply requires matching expectPlan plus allowNetwork:true. The flag enables the explicitly requested acquisition; it does not demand repeated human approval when existing task authorization covers it. Concurrent destination edits after download are caught by the shared binary transaction. All generated assets/provenance are published together and disk bytes checked afterward; failure before publication leaves existing files intact.

Return fields include rows, pins, mode, network, wiring, planHash, dryRun, qualityAssessed:false, exitCode, wrote, warnings, assessment; completed acquisition also includes manifest and change descriptions. Root should keep served missing-addons visible even though source-compatible core acquisition exits0. It must not mark the requested addon feature complete.

Proposed root command is `prototype vendor <folder>` with repeated `--addon`, `--mode`, `--dry-run`, `--allow-network`, `--expect-plan`; not implemented in this candidate. `wiring.serve` and the `serve` row are argument arrays, not shell-escaped strings; root should execute/render appropriately on the host. Existing command is `game-studio preview <folder> --project <root>`.

## Source responsibilities and adaptation

Source `.claude/scripts/vendor-three.sh` was read in full.

| Source | Native behavior |
| --- | --- |
| game directory required; source pins | safe relative existing game folder; exact pins unchanged |
| node+npm => bundled; curl => served | toolkit itself requires Node; npm available => bundled, otherwise Node fetch served; no curl/Python dependency |
| dry-run prints mode/entry/addons without download | same observations, with destination hashes/network scope/wiring, no fetch/process |
| temporary npm/cache acquisition; retries | isolated temporary work/cache/config, official registry, four retries, finite timeout, cleanup |
| npm install three+esbuild | installs exact pins with lifecycle scripts disabled and optional host binary enabled; validates installed package versions/MIT and lock entries/source/integrity before running bundler |
| esbuild IIFE global THREE and named addon exports | same generated entry and --bundle --format=iife --global-name=THREE --minify --legal-comments=eof; actual compiled bundle verified in real probe |
| plain vendor/three.js enables file/offline library loading | produces local classic script and provides before-config.js wiring; actual browser/game loading remains separately assessed; loaders may still need properly local assets |
| served three.module.js+three.core.js; addons missing | fixed-version local module files with actual license; local import map, existing preview command, explicit missing-addon rows and warnings; no nonexistent addon imports advertised |
| file sizes and source origin | file rows; full MIT license copied; version/tool/URLs/integrity/output SHA256 manifest; append each absent provenance record |
| existing provenance kept | preserve existing records byte-for-byte and warn to reconcile against actual manifest; never silently assert an old record matches new artifacts |
| fail fetch/bundle -> not_done | explicit typed failure, preserved old files, no partial install or fallback-on-bundle-failure |

The runtime metadata JSON is origin:code, not falsely attributed as upstream library source. Existing inactive mode files are not deleted on mode switches, matching source preservation; only the returned wiring selects the current mode. Imported addon code remains subject to actual asset/browser dependencies; bundling is not gameplay acceptance.

## Dependency/source decisions

No third-party runtime dependency was added to toolkit. npmPath, runProcess, safePath, binary InstallPlan/applyInstall and existing YAML parser are reused. Actual npm lifecycle scripts are disabled; esbuild's shipped JS launcher uses its optional platform executable. User ESBUILD_BINARY_PATH override is removed in that isolated launcher so the acquired version is used. This is a temporary tool execution explicitly associated with vendoring, not execution of project game scripts.

Official documentation consulted:
- https://www.npmjs.com/package/three?activeTab=versions — retained 0.186.1 exists; no automatic latest-version substitution.
- https://www.npmjs.com/package/esbuild?activeTab=versions — retained 0.28.2 exists.
- https://threejs.org/manual/pages/installation.html — addons import separately; same-version dependency mapping; served module mode needs a local server.
- https://esbuild.github.io/getting-started/#additional-npm-flags — --ignore-scripts still permits use when optional platform package is installed.
- https://esbuild.github.io/api/#global-name and #legal-comments — IIFE global exports and retained legal comments.

Network allow scope returned by dry-run: bundled registry.npmjs.org metadata/tarballs for the pinned packages and @esbuild platform metadata/host binary; served exact three-version jsDelivr build files and LICENSE. No project content is uploaded. An injected Runtime argument is a test seam only, not a CLI-configurable remote host override.

## Focused evidence and honest boundaries

- Private TypeScript noEmit: PASS.
- Final seven targeted tests: 7 PASS, 0 fail/skip. Uses actual local HTTP bytes for served transport; mocked process is only an orchestration fixture, explicitly not evidence of actual esbuild behavior. Cases cover dry-run no-effects, network/hash/addon guards, fallback bytes and local mapping, fetch failure/concurrent edits, bundle command arguments, unexpected dependencies/bundle failure, existing/malformed provenance.
- Restricted sandbox first run hit a Node24.22.3 native InternalCallbackScope assertion at local HTTP setup after 2 PASS; preserved as a failed environmental run. Same test with authorized 127.0.0.1 temporary listening: 7 PASS. No test omitted to claim success.
- Actual pinned acquisition was separately authorized for official registry/jsDelivr, completed with scripts disabled and no project dependency changes. Both bundled and served succeeded. Report: `/var/folders/9c/15n4n4352453j0stxgkrlkkr0000gn/T/studio-three-live-d8n3cs/report.json`.
- Real bundle evaluated in an isolated Node JS context: THREE.REVISION=186; OrbitControls and GLTFLoader are functions. This is actual compiled downloaded code, not the unit fixture.
- Real downloaded module/core also linked through Node's ESM loader and returned REVISION=186; this additional focused read check succeeded after the stored live report. Optional live harness now captures this on future runs. It does not imply browser file:// supports ESM.
- Final edits after live probe only changed metadata provenance origin classification and serve row to structured argument fields. Final seven tests/typecheck cover those; dependencies were not downloaded again.
- No browser/file-URL/offline gameplay, Windows host, rendering, engine, package lifecycle or integrated regression run was performed. These are acceptance limits, not claimed missing implementation. No network/browser observation is inferred from mocks.

## Follow-up composition correction

Read-only A-READY reconciliation found actual scaffold emits a mapping `assets: []`, while the initial candidate only accepted the upstream root sequence. The candidate now supports both. Mapping updates add to its YAML sequence nodes, preserving comments and unrelated fields/records and keeping mapping structure; text formatting may be serialized by YAML. Root-sequence existing records retain the original byte-preserving append path.

One new targeted actual scaffold -> vendor composition test PASS (no HTTP/network/real download rerun), verifies the canonical mapping plus existing comment/owner field. Private typecheck PASS. The previous seven focused and real download evidence remain as recorded above; they were not repeated. The eighth test is now in the delivered test file. Minimal module delta from previous private version: `provenance-mapping-fix.patch`; final module is the integration source of truth.
