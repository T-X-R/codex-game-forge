# Localization observations — 1.0.1-rc1

Author: actual native `game-studio-qa-lead`, routed core observation for `team.size: small`. Date: 2026-12-07. The conventional filename does **not** mean a localization specialist ran or signed off. No localization-lead agent, translation workflow, human review or signature is claimed.

Candidate ID: `sha256:1e7401b41f43373f5e1b56f51e76840a0609309ce371e28bf6d746d0299bb14f`; source digest `sha256:6b2935d37e542a6802a8138bb11d0270407c154c598af68e09637313ec34c9e3`. All 17 frozen inputs match QA's before/after checks. Scope is synthetic internal desktop Web, en source only, STOP/HOLD before Phase 6.

The user and `docs/technical-preferences.md` explicitly settle **en as the only shipped source locale**; `src/index.html:5` declares `lang="en"`. The actual release policy excludes the source locale from translated target-language QA. Thus **translated-locale QA: N/A — no translated locale is shipped**, not a fabricated PASS or a missing requirement to author translations.

## Actual source-string observations

The current HTML contains player text directly in source. Locations below are an observed inventory, not a claim of 100% linguistic coverage or approved proofreading:

| Source location | Text observed |
| --- | --- |
| `src/index.html:9`, `:33` | Page title and game title `demo` |
| `src/index.html:34` | `Arrows: move`, `Space: act`, `P: pause`, `M: mute` |
| `src/index.html:118` | `Enter to start` |
| `src/index.html:133` | `Paused` |
| `src/index.html:138` | `Game over` fallback |
| `src/index.html:139` | `R to restart` |
| `src/index.html:145`, `:146` | Dynamic `Score` and `Enter to play again` messages |

No localization-system lookup or external string catalog is shown for those literals. The existing checklist's source-text externalization finding remains **FAIL, recommended at standard workflow**, rather than a blocking translated-locale failure. Source proofreading, terminology approval, displayed completeness, clipping/readability at supported resolutions and subjective acceptance are **NOT ASSESSED**: current-candidate browser/human evidence and supported resolution/hardware scope are unavailable. Node score assertions exercise numerical logic, not text rendering. Historical B screenshots and the synthetic deferred visual report do not fill this gap.

No text, translation, configuration, locale declaration, existing patch note, game source or evidence history was changed. A future review can inspect the actual candidate on supported desktop browsers/resolutions and obtain real source-text/visual acceptance. No new locale or externalization implementation is authorized by this observation.

Result: **en-only applicability observed; translated-locale QA N/A; source-language acceptance/localization readiness remains incomplete.** See `qa-gate-1.0.1-rc1.md` and the exclusive QA evidence directory for candidate and provenance checks. No release approval follows.
