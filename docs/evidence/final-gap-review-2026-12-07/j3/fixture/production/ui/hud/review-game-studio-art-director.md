# Courier room HUD — independent art review stream

Actual reviewer: native `game-studio-art-director`, `/root/hud_art`, 2026-12-07. Team-ui Phase 4 art stream, full review/small team. Independently assessed from HUD/art/source/evidence inputs; no UX or accessibility review contents or conclusions were consumed. This role also authored Phase 2 visual guidance, so this is a separate discipline stream, not an independent second art author. No director gate, human acceptance or engine-specialist review is claimed.

## Actual available inputs and limits

The complete saved `design/ux/hud.md`, `design/art/art-bible.md`, compiled narrative visual direction and this role's `production/ui/hud/visual-design.md` were read during Phase 2. Current `src/index.html` play/pause draw ranges were inspected again for this stream. Actual file discovery shows no `src/room-ui.js`, no `src/room-ui.css` and no files under `production/ui/hud/evidence`. Consequently there is no delivered HUD implementation, actual screenshot, Chromium result, input assertion stdout/exit or reduced-motion capture available to this reviewer. Other roles' review files were not read. An implementation-scope document is not rendering evidence.

| Required evidence | Observed state | Assessment |
| --- | --- | --- |
| 960×540 current HUD screenshot | Absent | NOT ASSESSED — no pixel/layout/fit inspection possible |
| 1280×720 current HUD screenshot | Absent | NOT ASSESSED — no pixel/layout/fit inspection possible |
| Live state/input assertions and exit | Absent | NOT ASSESSED — screenshots could not establish behavior in any case |
| Reduced-motion runtime evidence | Absent | NOT ASSESSED — planned static treatment is not executed behavior |
| Implemented UI source | `room-ui.js/css` absent; original canvas draw remains | NOT DELIVERED — current source can expose discrepancies, not implementation success |

All choices remain synthetic. No hearing, physical gamepad, assistive-technology, human accessibility, language/cultural quality, fun or real creative sign-off was assessed.

## Static source findings

1. **BLOCKING — current source is not the specified HUD.** `src/index.html` play draw clears to black and writes only `state.score` in white `#fff` at `(24,32)`. It does not render the required labelled health/icon, labelled localized score/hint, objective or pause/mute controls. The art bible/HUD require cream `#F7F0DE` on 0.85 charcoal per-group panels. This is an unimplemented feature gap, not proof that the saved visual guidance is defective. UI programmer must deliver the authorized implementation after its gameplay prerequisite is resolved; no plan-as-pass substitution is valid.

2. **BLOCKING — centered old pause mark conflicts with the specified clear center.** The current pause draw calls play draw and adds `text('Paused', W / 2, H / 2, 48, '#fff')`. Its declared center lies within reserved y10–80%. HUD §§3/5/7 require no centered pause modal/widget, acknowledged Resume label in the fixed row, and no duplicate score. Source owner must obtain/use the appropriate narrow authorization to suppress the old marks when replacing them; do not move them into the new HUD or silently count them out of the budget. This is a source-defined discrepancy, not a claimed screenshot observation.

3. **BLOCKING dependency — game-owned dialogue path is absent.** Existing `reset`/`window.game` expose score/health/time/gained and key injection; no dialogue snapshot, branch/line progression or select/advance/dismiss consumer exists. The HUD's opening/equal choices/response/shared close/pause preservation cannot be verified or legally manufactured as UI-owned game state. Actual gameplay owner must supply that dependency; visual guidance preserves the saved contract.

No art-bible versus HUD aesthetic conflict is identified from the written inputs. Quiet paper-cut framing, cream labels and explicit focus can coexist within the supplied identity; this is document reconciliation only. The missing implementation cannot be approved on that basis.

## Required visual checks retained

| Check | Actual result and required verification |
| --- | --- |
| Widget count | NOT ASSESSED for delivered HUD: source missing. Later count 5 exploration, 8 opening, 6 response and corresponding paused counts; no extra toast/heading/duplicate old score |
| Regions/safe inset | NOT ASSESSED at both sizes. Measure actual group/focus bounds inside 2% margins, chosen top10% within limit18%, y10–80% fully clear. Static old center pause discrepancy remains blocking |
| Occupied union | NOT ASSESSED. Measure actual visible rectangles including ring/panels ≤30%; saved 6.87%/21.57% estimates are not runtime results |
| Panel opacity/compositing | NOT ASSESSED. Verify actual 0.85 background alpha with opaque foreground, no parent opacity/full-band wash |
| Typography/icons/overflow | NOT ASSESSED. At minimum size require body18px/value21px/icon24px; preserve full digits and speaker/text through bounded manual viewports; no shrink-to-fit |
| Focus/noncolor states | NOT ASSESSED in runtime. Inspect ≥2 rendered px inset ring plus marker, labels/cross/value/selected/error redundancy, paused readability and no hover/passive-update focus stealing |
| Equal dialogue choices | NOT ASSESSED: no executable scene or rendered choices. Help/reassure must match size, weight and cream treatment, no favored branch accent |
| Motion | NOT ASSESSED. Verify zero decorative motion at baseline and reduced preference; manual reading must be direct, no animated/automatic scroll |
| Contrast | NOT ASSESSED in browser. Phase 2's analytical cream/composite endpoints support a prescription only; actual light/dark patches, disabled text and focus must meet committed targets |
| Existing asset use | Two SVG markups and bytes were inspected in Phase 2; no rendered icon observation here. Later inspect health cross and optional badge at both sizes, preserving immutable bytes |
| Input/audio-visible feedback | NOT ASSESSED. Require raw actual +2/pause/resume/mute/focus/simulated gamepad assertions; sound cues must have visible committed result. No behavior inferred from static visuals |
| Pattern-library application | NOT ASSESSED. Library initially absent; UI programmer must document every implemented new pattern before completion. No reuse asserted |

## Verdict and owner handoff

**BLOCKED — full art implementation review cannot be delivered without the implementation and both supported-size screenshots/raw runtime evidence.** This artifact delivers the independent art stream's honest source/evidence assessment and keeps every required visual check open; it does not mark the required runtime review complete.

Route missing dialogue authority and replacement of old canvas marks to the actual source/gameplay owner within separately settled scope. UI programmer owns subsequent implementation and bounded browser evidence. When those exist, return actual 960×540/1280×720 screenshots and raw assertions to this same art role; recheck the named gaps and discrepancies. No code, asset, locale, checkpoint, configuration or acceptance-status changes were made by this review.
