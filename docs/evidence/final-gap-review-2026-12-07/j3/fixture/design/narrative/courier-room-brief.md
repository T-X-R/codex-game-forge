> Compilation status (2026-12-07): S065 COMPLETE — narrative design only. Actual ND-CONSISTENCY: APPROVE; writer polish PASS; canon-status polish PASS; localization review READY FOR NARRATIVE DESIGN COMPILATION. Evidence: production/narrative/courier-room/{consistency-review,polish-writer,polish-canon,i18n-review}.md.
>
> The child-authored phase draft below is preserved verbatim. Its pending-review and next-step notes are historical phase snapshots; the actual completed reviews are recorded above. All creative choices are synthetic fixture inputs. The one new custom remains Provisional; no real owner/human approval, code/catalog integration, engine implementation or browser/translation acceptance is claimed. Existing catalog findings remain open in i18n-review.md.

> Compiled source: production/narrative/courier-room/brief.md. Actual authorship is retained below.

# Courier room — narrative brief

Author: actual `game-studio-narrative-director`, child `/root/narrative_director` (A022). Phase 1 direction draft for S065 `game-studio-team-narrative courier-room --review full`.

Status: authored direction within an isolated synthetic fixture. The decisions below are supplied test inputs, not actual owner creative approval, human acceptance, implemented behavior or a consistency-gate verdict.

## Basis and phase decision

Read inputs: `AGENTS.md`; `fixture-decisions.md` (Scope, Creative decisions, Settled art choices, Settled UX/accessibility, Boundaries and delivery); `design/game-brief.md`; `design/narrative/narrative-bible.md`; `design/narrative/world-rules.md`; `design/narrative/characters/mira.md`; `design/narrative/characters/ren.md`; `design/gdd/courier-room.md`; `design/player-journey.md`.

The installed runtime reports `team.size: small`, review `full`, automation `guided`, each from `project.yaml`. The invocation also requests full review. Always-ask defaults are scope changes, file deletions and schema changes; none is required by this brief. All consequential story direction is supplied, so Phase 2 can draft within this settled synthetic scope. No new creative approval is inferred.

The pillars are readable cause/effect, calm helpfulness and a short reversible choice. This delivery offers a small expression of helpfulness rather than a branching plot: the parcel's ordinary purpose is clear, both responses support Mira, and neither closes a safe route or changes canon. These are intended effects for casual adult Web desktop players, not observed player responses.

## Story beat and complete truth

Ren brings a light parcel containing public paper notices to Mira's public notice room in a cooperative, nonmagical harbor after rain. Mira maintains the room. Ren can offer help or reassure Mira, then leave through the same safe east exit.

This stated delivery is the whole truth. The parcel contains ordinary public notices; Mira has no hidden motive; Ren is an ordinary courier. There is no antagonist, secret power, hidden plot, missing truth, mystery, surprise reveal, concealed threat or later twist. Neither response reveals a different truth. No additional backstory is needed to understand the scene.

## Characters and motivations

| Character | Established function and motivation | Voice requirements |
| --- | --- | --- |
| Mira | Keeper maintaining the public notice room; receives the notices and responds kindly to Ren. | Concise, kindly, practical words; no exposition monologue or hidden motive. |
| Ren | Courier bringing public notices; can offer practical help or a reassuring response. | Curious and brief; neutral gender, no assumed honorifics. |

No character arc, relationship reversal, faction, historical event or new motivation is introduced. The shared cooperative setting supplies the relationship context.

## Micro-arc, branching and pacing

1. Arrival and purpose: the west entry and visible notice context make the ordinary delivery legible. Preserve the existing journey's HUD/action beat before dialogue; narrative does not redefine the scoring action.
2. Contact: one short Mira/Ren exchange establishes receipt or present purpose without an exposition stop.
3. Expression: `choice=help` offers help; `choice=reassure` offers reassurance. Keep both options gentle and equally valid, with no moral ranking or implied future debt.
4. Resolution: both paths reconverge on the same completed-delivery, safe-exit state. The choice is reversible in consequence: no persistent canon fork, penalty or lost route. Do not invent a new reset or undo mechanic.

Player-controlled reading and response set the pace. No timer, forced delay, threat, failure condition or urgency language. No numeric duration is claimed. Optional pause/resume remains compatible with the calm scene. No mandatory lore detour or additional conversation is required.

## Dialogue delivery contract

- One scene, Mira and Ren only; branches are exactly `choice=help|reassure`.
- At most three spoken lines on either complete path, counting any shared opening and closing lines. Choice labels are separately keyed UI text and must not hide extra spoken lines.
- Every displayed line and choice label is at most 110 characters and strictly under 120 characters. Prefer short source text with translation headroom; count actual source strings in writer polish.
- All player-facing copy has stable source locale keys in the authored document. Use named placeholders only if needed; no positional placeholders. Any substituted text also needs a display-budget policy; omitting unnecessary substitutions is permitted.
- Warm practical English source; neutral gender; no culturally assumed honorific or idiomatic reassurance that implies a threat.
- Both choices explicitly reconverge. No divergent reward, score bonus, health change, inventory, currency, timer, new faction, adjacent level or locked exit.
- Narrative keys and transitions are design handoffs, not catalog additions, executable conditions or implementation of a dialogue system. Writer owns final dialogue prose.

## Lore dependency and authorized new detail

Existing foundation has canon level **Established — synthetic fixture only**: a nonmagical cooperative harbor, public paper notices, rain preceding this delivery, Mira's keeper role and Ren's courier role. Existing bible, world rules and character profiles remain immutable.

World-builder may author exactly one regional detail about a cooperative notice custom consistent with that foundation. Its canon level is **Provisional — proposed fixture detail**, not Established or actually owner-ratified. Mark any unresolved conflict **Under Review** rather than promoting it. The custom must remain ordinary and optional to comprehension, without a new institution/faction, rule of physics, ritual obligation, historical claim or gameplay requirement. It cannot alter character motives or make one branch more canonical. Dialogue must stand on the settled facts while that independent proposal is drafted.

## Routed visual and level context

At small/full, writer owns routed visual-direction and level-integration drafts; art-director and level-designer are excluded, not consulted or impersonated. The separate visual workflow's bible/assets/pipeline are neither a dependency nor write targets.

Use settled fixture inputs only: warm flat paper-cut geometry; charcoal `#16212B`, cream text `#F7F0DE`, ochre goal `#D9A441`, teal confirmation `#72C8B3`, red error/damage `#E47777` with `!`, supporting slate `#667A89`. Ren is a circle with courier chevron; Mira a rounded square with notice icon; the goal door an outlined rectangle. These are supplied visual facts, not new art direction. No glow, flashing, full-screen motion, particles or photorealism; no damage event is introduced merely because an error color exists.

Map narrative beats to the existing 12-by-8-metre room: west entry `(0,4)`, north noticeboard `(6,1)`, keeper `(8,3)`, east exit `(12,4)`; optional bench `(4,6)`. Identify a clear entry-to-contact-to-exit route and optional board observation, with no mandatory bench visit, secret, puzzle, hazard, combat, new level construction or adjacent-level dependency. Narrative trigger proposals and dialogue-zone notes must be labeled design-only; no engine coordinates or triggers are implemented here.

## Mechanics and accessibility boundaries

The GDD's existing action gives +2 for a Space edge and zero on idle; health is a static displayed fixture value of 3; pause preserves score. The dialogue does not introduce a score award or health consequence. This avoids presenting help as mechanically superior to reassurance while preserving the scoring contract. Any later implementation must retain existing game behavior rather than infer new mechanics from prose.

Use keyed labels, readable short text and noncolor cues. Basic accessibility requirements in the fixture are targets, not achieved certification. No spoken VO is requested. Authored dialogue must not require sound, motion, time pressure or physically tested device behavior. Browser display fit, hearing, translation quality, human accessibility and fun remain unassessed.

## Ownership and next step

Proceed to independent Phase 2 world-builder lore and writer dialogue/routed visual drafting from this brief. Writer then performs Phase 3 routed narrative integration from the actual brief, lore and visual draft. Narrative-director must subsequently review actual Phase 2–3 artifacts against the installed ND-CONSISTENCY resource and original canon, including the explicit no-mystery truth and pacing versus the fixed layout. This brief does not pre-approve those outputs.

No unresolved consequential story choice is identified in the supplied inputs. New lore remains honestly proposed until its authorized fixture-status treatment is finalized. No engine, locale catalog, shared registry/config/checkpoint, art asset or immutable canon change is authorized by this document.
