# Asset Specs — System: Courier room

> **Source**: design/gdd/courier-room.md (Visual/Audio Requirements); fixture-decisions.md (Settled art choices)
> **Art Bible**: design/art/art-bible.md
> **Generated**: 2026-12-07
> **Status**: 2 assets specced / 0 approved / 0 in production / 0 done — drafting-time snapshot, processing pending

Synthetic fixture direction only; no owner/human acceptance. Guided mode from project.yaml; explicit --review solo overrides project full review only for this invocation. Minimal rigor, terse density, small team unchanged. Always-ask defaults are scope_changes/file_deletions/schema_changes; the exact two-item list and writes are already authorized. No existing target spec, manifest, occupied IDs or equivalent shared-asset records found before allocation.

Art director not consulted — verify against the art direction before production. Technical artist also skipped in this solo drafting invocation; technical constraints below are source-derived, not independently validated. Native art-director authorship of the bible is upstream context, not a spec consultation. A separately authorized native technical-artist implementation follows these saved specifications.

Effective engine Web/JavaScript and platform Web from project.yaml; code root src from project override, asset root assets from engine table. No engine version, performance.* numeric budget or naming.* settings resolved. docs/technical-preferences.md refers to fixture-decisions.md: 60 FPS target unmeasured, logical1280×720, supported960×540/1280×720, ≤8 visible UI elements, no particles. No docs/engine-reference/Web/VERSION.md or matching modules found; importer/rendering behavior unverified. No numeric scene-memory/draw-call budgets supplied.

## ASSET-001 — Courier badge

| Field | Value |
|---|---|
| Category | UI |
| Dimensions | Intrinsic width="32", height="32"; exact viewBox="0 0 32 32"; single static icon, no sheet/frames |
| Format | SVG with xmlns="http://www.w3.org/2000/svg"; preserve every supplied source byte, including whitespace; no optimization/re-export/rasterization |
| Byte budget | ≤4096 actual bytes per SVG (fixture-decisions.md; bible §8) |
| Naming | Lowercase snake_case and lowercase extension; ui_courier_badge.svg |
| Source | assets/source/courier-badge.svg; supplied immutable fixture artwork |
| Destination | assets/art/icons/ui_courier_badge.svg; generated runtime copy |
| Source ownership | Fixture artwork owner; processing role may read but never edit source |
| Processing ownership | Native game-studio-technical-artist; validate then byte-copy; no invented final art |
| Polycount | Not applicable: 2D SVG |
| Texture Res | Bible §8 selected UI-vector tier, 32×32; no bitmap texture or atlas |
| LOD | No variants or LOD for this fixed-view static pictogram |
| Engine constraints | Web Canvas2D/DOM preference; importer, deployment URL and rendered behavior unvalidated; no runtime integration in this scope |
| Palette | Existing ochre #D9A441 fill, charcoal #16212B stroke; unpainted canvas transparent |
| Delivery requirement | Run actual source validation/processing; source/output byte equality and SHA-256; invalid-input checks and recorded exits/output |

**Visual Description:** Source markup defines a centered ochre square parcel and dark chevron, in economical warm flat paper-cut geometry. This courier/notice pictogram is separate from Ren's circle silhouette; preserve its supplied paths, fills and stroke rather than redesigning it. Description is based on markup, not rendered inspection.

**Art Bible Anchors:**
- §1 Visual Identity Statement: readable cause/effect and calm practical delivery.
- §3 Shape Language: square parcel/chevron source pictogram distinguished from player circle.
- §4 Color System: ochre notice/objective semantics, charcoal mark.
- §7 UI/HUD Visual Direction: static compact icon with explicit labels/state elsewhere.
- §8 Asset Standards: exact32×32 SVG, ≤4096 bytes, immutable source, runtime snake_case.
- §9 Reference Direction: Swiss pictogram economy; no source redesign.

**Generation Prompt:** Preserve the supplied 32×32 SVG exactly: warm flat paper-cut parcel, centered existing square and chevron, ochre #D9A441, charcoal #16212B, transparent unpainted canvas, flat unlit presentation. Negative: redraw, recolor, altered paths/strokes/whitespace, glow, shadows, photographic texture, text, animation, extra symbols.

Prompt text is documentation of source-preserving direction, not an instruction to call an image API. Technical processing is required; no media generated or delivered by specification authoring.

**Status:** Needed — source vector supplied; runtime copy not yet delivered at spec drafting.

## ASSET-002 — Health

| Field | Value |
|---|---|
| Category | UI |
| Dimensions | Intrinsic width="32", height="32"; exact viewBox="0 0 32 32"; single static icon, no sheet/frames |
| Format | SVG with xmlns="http://www.w3.org/2000/svg"; preserve every supplied source byte, including whitespace; no optimization/re-export/rasterization |
| Byte budget | ≤4096 actual bytes per SVG (fixture-decisions.md; bible §8) |
| Naming | Lowercase snake_case and lowercase extension; ui_health.svg |
| Source | assets/source/health.svg; supplied immutable fixture artwork |
| Destination | assets/art/icons/ui_health.svg; generated runtime copy |
| Source ownership | Fixture artwork owner; processing role may read but never edit source |
| Processing ownership | Native game-studio-technical-artist; validate then byte-copy; no invented final art |
| Polycount | Not applicable: 2D SVG |
| Texture Res | Bible §8 selected UI-vector tier, 32×32; no bitmap texture or atlas |
| LOD | No variants or LOD for this fixed-view static pictogram |
| Engine constraints | Web Canvas2D/DOM preference; importer, deployment URL and rendered behavior unvalidated; no runtime integration in this scope |
| Palette | Existing cream #F7F0DE fill; unpainted canvas transparent |
| Delivery requirement | Run actual source validation/processing; source/output byte equality and SHA-256; invalid-input checks and recorded exits/output |

**Visual Description:** Source markup defines a centered cream cross with a clean flat contour and no interior detail. In the HUD it accompanies explicit health/value3 rather than encoding health solely through color; no combat or damage behavior is added. Description is from markup, not rendered inspection.

**Art Bible Anchors:**
- §1 Visual Identity Statement: practical care and clear state recognition.
- §3 Shape Language: source health cross, not a character or decoration motif.
- §4 Color System: cream public-notice/care vocabulary, cross plus displayed value.
- §7 UI/HUD Visual Direction: health top-left with explicit3; icon alone is insufficient.
- §8 Asset Standards: exact32×32 SVG, ≤4096 bytes, immutable source, runtime snake_case.
- §9 Reference Direction: Swiss pictogram economy without tiny detail/redesign.

**Generation Prompt:** Preserve the supplied 32×32 SVG exactly: economical flat paper-cut cross, centered existing geometry, cream #F7F0DE, transparent unpainted canvas, flat unlit presentation. Negative: redraw, recolor, altered paths/whitespace, glow, shadows, photographic texture, text, animation, extra symbols.

Prompt text is documentation of source-preserving direction, not an instruction to call an image API. Technical processing is required; no media generated or delivered by specification authoring.

**Status:** Needed — source vector supplied; runtime copy not yet delivered at spec drafting.

## Handoff and evidence limits

Only these two UI SVGs are in scope. No audio prompts, extra art, animation sheets, source edits or package installs. Optional PNG tier in bible §8 is background guidance, not a new deliverable. Technical implementation owns scripts/prepare-ui-assets.mjs, the two destination SVGs, tests/asset-pipeline.test.mjs and production/art/pipeline-report.md. Verify exact root metadata, byte budget, source equality and actual output hashes. Bounded metadata/format checks do not prove full SVG schema/path correctness or browser rendering. Specs are not delivery or production/human approval; pipeline evidence must state what actually ran.
