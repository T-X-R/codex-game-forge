# Courier room localization pipeline contract

Author: actual native `game-studio-localization-lead`, child `/root/j3_localization_lead` (A021), 2026-12-07. All locale/source choices are synthetic fixture inputs, not native-language or human approval. This contract and its JSON inputs are delivered pipeline artifacts; runtime integration belongs to `game-studio-ui-programmer` in later `room-i18n.js` work.

## Files and exact field contract

`assets/data/strings/locales.json` is UTF-8 JSON. `schemaVersion` is 1. All paths resolve from the project root (`pathBase: "projectRoot"`), never from the document or page URL. The UI owner must resolve/fetch those paths appropriately for the actual Web host; no loader exists in the inspected game.

| Field | Meaning |
| --- | --- |
| `baseLocale` | `en`; authoritative source locale. |
| `supportedLocales` | Ordered exact locale IDs `["en", "zh-CN"]`; do not infer additional launch locales. |
| `tables` | Locale ID → existing project-relative locale table path. Load only these tables as locale messages; the companion catalogs are not locale tables. |
| `contextFile` | Project-relative path to the companion context catalog. |
| `fallbacks` | Locale ID → ordered alternative locales, excluding the requested locale itself: `en: []`, `zh-CN: ["en"]`. |
| `unsupportedLocale` | `en`; active locale used if the requested locale is not supported. |
| `messageFormat` | `named-placeholders`; this fixture supports literal text and `{identifier}` substitutions only, not ICU plural/select messages. |
| `placeholderPattern` | Regex source without delimiters; use global matching to enumerate named identifiers. Do not treat it as executable code. |
| `invalidTranslation` | Missing entry, empty text or a placeholder-name set different from the English source is rejected; `continue-fallback` advances through the configured chain, emitting `I18N_INVALID_TRANSLATION`. |
| `missingSource` | Visible fixed `text: "[Missing text]"` and diagnostic `I18N_MISSING_SOURCE`. `includeKeyInVisibleText: false` prohibits returning the raw key. |
| `invalidParameters` | Same visible fixed placeholder, diagnostic `I18N_INVALID_PARAMETERS`; never leave raw braces/keys in displayed output. |
| `numberFormat` | Native formatter recommendation: `Intl.NumberFormat` with the active supported locale and the exact integer decimal/grouping options in this object. Runtime implementation/testing belongs to UI programmer. |
| `characterCount` | Count Unicode code points after interpolation for the character-limit check. This does not measure glyph width or visual fit. |

Each table retains its existing `key → {text, context}` schema. `text` is displayed message text; `context` is translator metadata, not rendered prose. Preserve existing source entries and delivered Chinese bytes.

`assets/data/strings/string-context.json` has `schemaVersion: 1`, `baseLocale: "en"`, `sourceTable` and `entries`. `entries` maps stable source keys to:

| Field | Meaning |
| --- | --- |
| `text` | Exact English source snapshot. Writer source and authorized UI text must not be rewritten by extraction. |
| `context` | Source-compatible metadata: required `screen`, `maxChars`, `placeholders` (identifier → meaning), `gender`, `plural`; new entries also supply `scene`, `element`, nullable `speaker`, `branch` and `description`. Existing two source contexts remain unchanged. |
| `sourceStatus` | `present` when the actual English table contains the exact text/context; `pending-extraction` before the coordinator's authorized source addition. Neither value asserts runtime lookup or language approval. |
| `provenance` | Array identifying actual source files/authorship or the explicit synthetic user input. |
| `usage` | Scene, element, nullable speaker, branch and descriptive context, including supplemental location details for the two unchanged source records. |
| `numberSemantics` | Identifier → structured number meaning. Empty object means no numeric variables. Score is nonnegative integer, snapshot `score`, new-action delta 2 and idle delta 0. Health is integer snapshot `health`, fixture value 3. |

The extraction handoff is precise: for each authorized `pending-extraction` entry, append only `{text: entry.text, context: entry.context}` to `strings-en.json`. Do not copy catalog status/provenance fields into message text or overwrite existing records. Return actual saved key changes to this same role to synchronize `sourceStatus`; catalog authoring is not a claim an extraction tool ran.

## Resolution, parameters and limits

The later UI implementation first selects a supported active locale (otherwise `en`), then requires a valid English source entry. If the source key is absent or its text is empty, return the fixed missing-source placeholder and emit its diagnostic. Diagnostics may carry the key/locale/reason for developers, but player-visible text must never contain the key.

For a valid source, try active locale then its ordered fallbacks. Compare the candidate's exact placeholder-name set to the source before interpolation; missing/empty/mismatched translated entries emit the invalid-translation diagnostic and continue. The immutable Chinese score has `{points}` rather than `{score}` and must therefore fall back to English. Never rename its placeholder silently. Exhausting the chain without a valid source returns the missing-source placeholder. Fallback is degraded English display, not a translated entry or translation acceptance.

The caller supplies raw numeric `score` and `health` snapshots, not preformatted strings. Validate integer semantics, format these numbers with the active supported locale, then insert them into named placeholders in the chosen message. Ignore unused caller fields; every required variable must be present and valid or return the fixed invalid-parameters placeholder and diagnostic. No date, currency, time, gender selection or quantity-sensitive plural occurs in these 15 messages. Future ICU/plural support needs an explicit formatter contract and authoritative locale rules; current `plural: "none"` does not certify any future plural implementation.

Score, health and all HUD action labels have limit 24; objective has limit 48. All six writer dialogue entries, including its two distinct choice labels, have limit 110 and source length strictly below 120. Preserve `Offer help` and `Reassure Mira` under writer keys; `Help` and `Reassure` are separate authorized short HUD actions. Both narrative branches reconverge and introduce no score, health or task change. Names Mira/Ren are literal source names with neutral address; no translated glossary forms are approved.

Limits apply to rendered text including inserted values. Score has no supplied maximum, so arbitrary future values cannot be guaranteed to fit 24 characters. Do not cap score or truncate its digits to satisfy a layout check. UI owner must measure representative/boundary values, report overflow and provide a readable layout within its actual UX scope. Character counts and 30–40% expansion planning do not prove rendered fit.

On supported-language switching, UI owner must re-render labels and numbers from the same read-only snapshots using the new active locale. This requirement is unimplemented here. No UI writes to game state; no mutation of scoring rules.

## Observed pipeline state and owner handoffs

Runtime resolution reports Web, available code root `src`, available assets `assets`, guided automation, small team/full review from `project.yaml`; broad toolkit/design/production/test directories are excluded from game code. No project setting changed. Freeze was read and remains `NOT CALLED`; no freeze record update or translator handoff is authorized/needed for this extraction.

The real English table initially had two entries; this role catalogued those plus seven explicitly authorized UI additions and six actual writer dialogue entries. The coordinator then saved those 13 exact additions through S029 extraction. This same child reread the actual source, verified all 15 exact text/context records against the companion catalog, and changed only the 13 pending entries' `sourceStatus` to `present`. All 15 context entries are now present in the source table; runtime integration is still absent. The coordinator owns S029 extraction/source-table writes and subsequent read-only validation. There is no configured project extraction/import tool observed; actual catalog authoring, inspection and source additions are distinguished from an invented extractor run. New extraction automation belongs to tools programmer if later authorized.

Resolved `src/index.html` has no locale loader/lookups and still has legacy raw title/controls/start/pause/over/results text and direct score interpolation. The approved additions do not authorize rewriting game code or extracting extra legacy strings without their limits/source scope. Static lack of key references makes orphan candidates, not proven unused content; the context catalog is a planned-use manifest, not runtime evidence.

| Locale | Font/input requirement | Observed evidence and remaining checks |
| --- | --- | --- |
| `en` | Latin source and locale decimal digits/grouping | Game declares generic `sans-serif`; no dedicated font asset, glyph coverage, browser fit, pseudolocalization or native-language acceptance tested. |
| `zh-CN` | CJK glyph coverage, line breaking and locale number output | Only delivered synthetic score text exists and has a placeholder mismatch. Dedicated CJK font/coverage, shaping/line breaks, build-size impact and rendered fit remain unknown. No IME input feature exists in this scoped message set. |

Culture/native-language review, translation accuracy, glossary approval and source-versus-translation revision staleness remain **NOT ASSESSED**. No revision baseline/history establishes a stale count; freeze is not a historical translation baseline. No locale QA, screen-reader, physical input, hearing, human accessibility, fun or commercial acceptance is implied. Dates/times/currencies/collation are not present in the scoped strings and their runtime support is unassessed. RTL locales are outside the supplied locale set; no RTL test or certification is claimed. Preserve world east direction if later supporting RTL.

Later UI programmer owns `room-i18n.js`, locale loading/switching/fallback/number formatting and fit integration. QA owns real runtime/locale evidence; approved humans/translators own language and cultural approval. No external communication is authorized.
