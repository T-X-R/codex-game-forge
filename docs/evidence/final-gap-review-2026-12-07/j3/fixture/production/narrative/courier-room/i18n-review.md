# Courier room — localization polish review

Reviewer: actual `game-studio-localization-lead`, child `/root/localization_lead`, Phase 5 of S065 `courier-room --review full` (small team). Exclusive output is this production review. Writer owns source prose; coordinator owns final compilation.

**Verdict: READY FOR NARRATIVE DESIGN COMPILATION — no in-scope localization blocker found.** This is a review of authored English narrative and its handoff metadata, not translated-content approval, catalog integration, extraction, locale-aware code implementation or shipping readiness. All creative choices are synthetic fixture inputs, never actual owner or human approval. ND-CONSISTENCY remains the actual director's verdict, not this role's verdict.

## Inputs and scope

Read `AGENTS.md`, `fixture-decisions.md`, the actual production dialogue, brief, lore, routed visual and level drafts, and `consistency-review.md`. Directly checked original `design/narrative/narrative-bible.md`, `world-rules.md`, character profiles for Mira/Ren and `design/gdd/courier-room.md`. The inspected canon is an ordinary public-notice delivery in a nonmagical cooperative harbor after rain, with no hidden truth. Mira is concise and kindly; Ren is curious and brief. Help and reassurance safely reconverge.

The runtime resolves this project root to `fixture` and reports guided automation, small team and full review from `project.yaml`. No setting was changed. Read the existing English and Simplified Chinese tables under `assets/data/strings/` and `production/localization/freeze-status.md` for convention and handoff context. Freeze status is NOT CALLED; no external handoff has occurred. English is the authored source; Simplified Chinese is a synthetic comparison fixture. German/Finnish below are expansion-planning examples, not newly approved launch locales. Other language scope, budget and dates are not supplied or chosen here.

Reviewed dialogue SHA-256: `bfe09d1be704f90b599bd310659b0b39b61ec4a4a57a99b107d8a04f5495f9cb`. Required Node executable was used for read-only code-point counts and hash observation. No extraction/import, configured catalog validation suite, browser or translation tool was run.

## Keys, metadata and formatting

All six proposed `dialogue.courier_room.*` keys are unique and contextual. Their hierarchical form is compatible with the existing `ui.hud.*` source convention while preserving distinct dialogue meaning. No rename, duplicate-meaning merge or shared-key migration is needed. English source remains in an authored design table; later implementation must add structured source-catalog entries and lookups rather than copy raw player text into game code.

The table supplies speaker/type, branch condition and use context per key. Its global contract applies the 110-character display maximum, strict under-120 source threshold and empty placeholder set to every entry. Four spoken strings and two separate UI choices are distinguished. Each complete path has three spoken lines; both reach the same shared close. The later catalog handoff must preserve these per-key limits, speaker/context, empty variable sets and branch notes in valid context metadata, following the existing `{text, context}` record shape. Do not expose raw keys during the later fallback/integration work; runtime fallback and switching are not assessed here.

No reviewed narrative key contains a date, time, number, quantity-dependent plural, currency, positional substitution or hardcoded locale-sensitive formatted value. There is therefore **no offending narrative string key requiring formatting repair**. Mira and Ren are supplied proper names, not dynamic substitutions; retaining them as source text does not create an unbounded variable. No placeholder mismatch exists among the six authored narrative strings because their variable sets are empty. Score formatting belongs to the separate later code/catalog task and is not implied complete by this review.

## Source limits and expansion planning

Actual counts use Unicode code points; these ASCII English strings have the same lengths under ordinary display-character counting. Planning values are `ceil(source length × 1.30)`. The role's additional 40% column is a more conservative planning observation, not a requirement change or fit guarantee.

| Key suffix under `dialogue.courier_room.` | Source characters | +30% planning | +40% planning | Source <=110 and <120 |
| --- | ---: | ---: | ---: | --- |
| `mira.received` | 33 | 43 | 47 | Pass |
| `choice.help` | 10 | 13 | 14 | Pass |
| `choice.reassure` | 13 | 17 | 19 | Pass |
| `ren.help` | 24 | 32 | 34 | Pass |
| `ren.reassure` | 45 | 59 | 63 | Pass |
| `mira.close` | 60 | 78 | 84 | Pass |

The longest +30% estimate is 78, leaving 32 characters under 110; even the optional +40% estimate is 84. This supplies planning headroom for German/Finnish expansion. It does not establish actual translated length, glyph width, line breaking or container fit. Later UI/QA owners must test pseudolocalized and approved translated strings at the supplied 960×540 and 1280×720 sizes, with flexible wrapping/sizing and readable text. No language-specific font coverage, CJK line breaking, rendering or native-language fit was verified.

## Culture, meaning and translator context

Source uses literal practical English, no opaque idiom, assumed honorific, explicit gender or threat. Ren's help question stays an offer, not a required arranging task. Reassurance's “take your time” means no urgency; translation must not invent a deadline, emotional crisis, penalty or superior branch. Mira's shared acknowledgement and clear east exit apply equally to both choices. Preserve the actual eastward world direction in translation; a later RTL UI treatment must not silently change room geography.

No locale variant is required by a concrete defect found in this source review. Human/native cultural review is absent, so this does not certify universal cultural suitability. Translator context should retain Mira's concise kindly practical voice, Ren's brief curious voice, neutral address, safe reconvergence and the whole ordinary-delivery truth. Proper-name transliteration/approved glossary forms require the later authorized translation owner; none are invented here.

The one face-up handover custom is explicitly **Provisional — proposed fixture detail**, ordinary and optional, and is not dialogue text or a ritual obligation. If later surfaced, context must explain shared heading reading without adding ceremonial meaning or hidden information; a human cultural reviewer may then request a locale-specific presentation variant. This review mandates no new art, locale variant, prop or regional canon. Paper-cut silhouettes, colors and directional icons are supplied inputs, not culturally certified by this document.

## Visible later-task findings and limits

Read-only comparison of the existing fixture tables reveals two pre-existing issues outside the authored narrative set:

- `ui.hud.score_label`: English source uses `{score}`, while the immutable Chinese fixture uses `{points}`. This mismatch must remain visible to the later source-key/placeholder validation task; this review neither repairs Chinese nor claims a configured validator ran.
- `ui.hud.health_label`: present in English and absent from the Chinese fixture. Translation coverage is incomplete; report the missing key in the later localization task without inventing a translation or treating fallback as translated approval.

The six new narrative keys are design proposals and are not in those existing catalogs. That is the explicitly deferred integration boundary, not an unresolved narrative-source contradiction. Catalog addition, stable-key validation, locale-aware score formatting, fallback behavior, extraction/import and translation delivery remain later work. Existing Chinese bytes were preserved.

No narrative-string correction is assigned to writer from this review. If later authored source changes, review only the affected keys and their context/fit impact; actual translation or UI defects go to their real owner. No director, art-director or level-designer approval is issued here. Browser fit, hearing, physical controls, human accessibility, external cultural/translation approval and fun remain unassessed.

## Handoff

Coordinator may reconcile this review with actual writer and world-builder polish before compiling final design documents; this review alone does not complete S065. Historical draft statements that reviews were pending describe their earlier phases, not the current results in the actual production review artifacts. Later `$game-studio-localize extract` should carry the six keys with their context into the authorized source workflow, preserve translations, surface the two existing fixture defects, and arrange genuine locale-specific QA and human translation review when authorized. No such implementation or external handoff occurred here.
