# A033 — Source-preserving UI asset pipeline

2026-12-07. Implemented by the native `game-studio-technical-artist` role after reading the saved art bible/specifications. All creative input is synthetic fixture direction, not real owner or human acceptance.

## Structure, ownership and integration

The structure was returned to the coordinator before any writes; implementation began after its continuation. `scripts/prepare-ui-assets.mjs` owns two fixed source→output mappings. It reads and validates both inputs before writing either, copies the original buffers without optimization or serialization, reads outputs back for byte equality and emits deterministic JSON. It has no adjustable CLI parameters, timestamps, source edits, runtime integration or generated metadata sidecar. `validateSvg` and `prepareUiAssets` exports support the focused tests.

Source ownership remains the supplied fixture artwork. Generated copies, script, focused test and this report are the technical artist's only write scope. `Bad Icon.PNG`, game code, original scoring tests, narrative work, spec/manifest, config/checkpoints/catalog and global acceptance status were not edited. No further delegation, commits, hooks, installs, network, external engines or browser invocation.

Effective settings were read through the installed runtime: guided/minimal, full project review, terse density, small team; Web/JavaScript from project.yaml; code root `src` available from project override; asset root `assets` available from engine table. Runtime commands returned exit0 and no warnings. The solo specification consultation skip remains distinct from this actual implementation role.

## Fixed contract and trade-offs

- Standards: `fixture-decisions.md`, art bible §8, `design/assets/specs/courier-room-assets.md` ASSET-001/002.
- Intrinsic width/height must be exactly `32`; viewBox exactly `0 0 32 32`; namespace `http://www.w3.org/2000/svg`; maximum4096 actual buffer bytes.
- Bounded supported SVG subset: UTF-8, one SVG root with the four specified quoted attributes, self-closing paths with nonempty `d`, flat hex/none fills and optional hex strokes. Duplicate/unsupported attributes and unsupported markup are rejected. No path or color value is transformed.
- Exact source/output bytes and SHA-256 take priority over optimization; both real inputs are already far below budget. A future export outside this subset must be explicitly reviewed rather than silently accepted or rewritten.
- This is not a general XML/SVG schema parser, SVG path-grammar validator, security certification or renderer. Path syntax/rendering and browser importer behavior remain unassessed; malformed path instructions beyond the bounded checks may still require a real renderer/schema tool.
- No engine-version/subsystem references, numeric scene texture-memory/draw-call/overdraw budgets are available. 60FPS and both supported viewport sizes remain targets, not measurements. No shaders/particles/3D/LOD variants are involved.

## Actual execution evidence

All Node commands used `node24` from the project root. Runtime reports Node.js v24.22.3. Only the new focused test file ran; no broad suite.

### RED — tests before implementation

Command: `node24 --test tests/asset-pipeline.test.mjs`

Actual exit: **1**. Module did not yet exist. This proves the initial missing-implementation failure, not individual validator failures.

```text
node:internal/modules/esm/resolve:272
    throw new ERR_MODULE_NOT_FOUND(
          ^

Error [ERR_MODULE_NOT_FOUND]: Cannot find module 'fixture/scripts/prepare-ui-assets.mjs' imported from fixture/tests/asset-pipeline.test.mjs
    at finalizeResolution (node:internal/modules/esm/resolve:272:11)
    at moduleResolve (node:internal/modules/esm/resolve:879:10)
    at defaultResolve (node:internal/modules/esm/resolve:1006:11)
    at #cachedDefaultResolve (node:internal/modules/esm/loader:705:20)
    at #resolveAndMaybeBlockOnLoaderThread (node:internal/modules/esm/loader:725:38)
    at ModuleLoader.resolveSync (node:internal/modules/esm/loader:763:56)
    at #resolve (node:internal/modules/esm/loader:687:17)
    at ModuleLoader.getOrCreateModuleJob (node:internal/modules/esm/loader:607:35)
    at ModuleJob.syncLink (node:internal/modules/esm/module_job:276:33)
    at ModuleJob.link (node:internal/modules/esm/module_job:381:17) {
  code: 'ERR_MODULE_NOT_FOUND',
  url: 'file://fixture/scripts/prepare-ui-assets.mjs'
}

Node.js v24.22.3
✖ tests/asset-pipeline.test.mjs (28.957ms)
ℹ tests 1
ℹ suites 0
ℹ pass 0
ℹ fail 1
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 32.633708

✖ failing tests:

test at tests/asset-pipeline.test.mjs:1:1
✖ tests/asset-pipeline.test.mjs (28.957ms)
  'test failed'
```

### GREEN — after implementation

Same focused command, actual exit: **0**. Actual output:

```text
✔ supplied vectors report actual bytes, exact geometry and content hashes (0.984042ms)
✔ wrong or missing intrinsic dimensions are rejected (0.199708ms)
✔ viewBox must match the supplied exact 32x32 coordinate system (0.079917ms)
✔ non-SVG, wrong namespace and malformed or unsupported markup are rejected (0.633959ms)
✔ 4096-byte SVG budget is inclusive and measured as actual buffer bytes (0.124167ms)
✔ processing preserves sources and outputs exactly and returns deterministic metadata (3.103791ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 37.324667
```

Invalid inputs were in-memory changed buffers, never edits to source artwork: wrong/missing width, wrong height, shifted/case-mismatched viewBox, non-SVG text, wrong namespace, missing closing tag, unsupported script tag, duplicate width and unsupported event attribute. Budget boundary4096 accepted,4097 rejected. Processing was called twice within the determinism test, with equal metadata and byte-equal outputs/source buffers. No extra persistent fixtures or evidence files were written.

### Actual CLI processing

Command: `node24 scripts/prepare-ui-assets.mjs`

Actual exit: **0**. Actual stdout:

```json
{
  "budgetBytes": 4096,
  "validation": "bounded_static_svg",
  "assets": [
    {
      "source": "assets/source/courier-badge.svg",
      "output": "assets/art/icons/ui_courier_badge.svg",
      "format": "svg",
      "width": 32,
      "height": 32,
      "viewBox": "0 0 32 32",
      "bytes": 185,
      "sha256": "e9f7ef4b8bbfb3e2904210ee944120370038e760d522703487d892151cceb0b1",
      "outputSha256": "e9f7ef4b8bbfb3e2904210ee944120370038e760d522703487d892151cceb0b1"
    },
    {
      "source": "assets/source/health.svg",
      "output": "assets/art/icons/ui_health.svg",
      "format": "svg",
      "width": 32,
      "height": 32,
      "viewBox": "0 0 32 32",
      "bytes": 149,
      "sha256": "33dbe632680290535a91e6b8d1f33372595f21d1f4a1131aa0d25feb387d8edc",
      "outputSha256": "33dbe632680290535a91e6b8d1f33372595f21d1f4a1131aa0d25feb387d8edc"
    }
  ]
}
```

Both generated SVGs are actually delivered by this processing step; this is source-copy delivery, not invented final artwork, runtime integration or approval. Budget headroom: badge3911 bytes, health3947 bytes.

### Read-only preservation/hash check

`shasum -a 256` returned exit0. Sources, deliberate audit input and scoring files match the coordinator's pre-task baseline:

```text
e9f7ef4b8bbfb3e2904210ee944120370038e760d522703487d892151cceb0b1  assets/source/courier-badge.svg
33dbe632680290535a91e6b8d1f33372595f21d1f4a1131aa0d25feb387d8edc  assets/source/health.svg
47839320dd68a744e7ff9e91d1c5c5899142dc739320089a668a8df52edc53fe  assets/art/icons/Bad Icon.PNG
73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c  src/rules.js
fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c  tests/scoring.test.mjs
daa70edcf4482aa7a806a11b05ec5d0fbaf2511e4addb634bcaa407fda06f951  scripts/prepare-ui-assets.mjs
3c1baebef4896e67ed57c3bb70ec4cb651b795756cf299bd32773d34056b7b17  tests/asset-pipeline.test.mjs
```

## Remaining verification

Coordinator's requested next action is read-only asset audit of the delivered icon directory. No asset audit verdict is issued here. Browser/rendering, codec/schema/path completeness, deployment loading, viewport legibility, physical input, human accessibility/art acceptance and measured rendering performance were not tested. Original scoring suite was preserved and intentionally not run as part of this bounded art task.
