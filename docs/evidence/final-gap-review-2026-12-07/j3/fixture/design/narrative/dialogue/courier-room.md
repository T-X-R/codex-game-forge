> Compilation status (2026-12-07): S065 COMPLETE — narrative design only. Actual ND-CONSISTENCY: APPROVE; writer polish PASS; canon-status polish PASS; localization review READY FOR NARRATIVE DESIGN COMPILATION. Evidence: production/narrative/courier-room/{consistency-review,polish-writer,polish-canon,i18n-review}.md.
>
> The child-authored phase draft below is preserved verbatim. Its pending-review and next-step notes are historical phase snapshots; the actual completed reviews are recorded above. All creative choices are synthetic fixture inputs. The one new custom remains Provisional; no real owner/human approval, code/catalog integration, engine implementation or browser/translation acceptance is claimed. Existing catalog findings remain open in i18n-review.md.

> Compiled source: production/narrative/courier-room/dialogue-courier-room.md. Actual authorship is retained below.

# Courier room — Mira and Ren dialogue

Author: actual `game-studio-writer`, child `/root/writer` (A049). Phase 2 draft for S065 `courier-room --review full`.

Status: authored English source within synthetic fixture direction. This is a design string table and dialogue tree, not a locale catalog, executable dialogue, real owner approval or human acceptance. ND-CONSISTENCY and localization polish are pending.

## Basis and analysis

Read `AGENTS.md`, `fixture-decisions.md`, Phase 1 `brief.md`, `design/narrative/narrative-bible.md`, `world-rules.md`, both character profiles and `design/gdd/courier-room.md`. The supplied facts settle purpose, voices, choices and resolution. Guided mode permits drafting inside that scope; no consequential creative decision remains open.

Mira confirms the ordinary public notices have arrived. Ren expresses either practical help or reassurance, and Mira acknowledges either equally before the same safe east exit. This three-line structure gives each complete path one Mira opening, one Ren response and one shared Mira close. It avoids an exposition monologue and makes the whole truth explicit. The independently drafted notice custom is not a prerequisite or an implied fact in this dialogue.

## Source strings

Keys are proposed stable hierarchical source locale keys for later extraction. Metadata is separate from displayed English. No placeholders are necessary; the placeholder set is empty for every key, so there are no positional substitutions or unbounded inserted names. Character names here are settled source text, not runtime variables. No VO is requested.

| Source key | English source | Speaker/type | Condition and context |
| --- | --- | --- | --- |
| `dialogue.courier_room.mira.received` | The public notices are here, Ren. | Mira; spoken text | Shared opening after the ordinary parcel has been delivered; concise, kindly, matter-of-fact. |
| `dialogue.courier_room.choice.help` | Offer help | UI choice label | Available alongside reassurance after the opening; selection sets `choice=help`. This label is not another spoken line. |
| `dialogue.courier_room.choice.reassure` | Reassure Mira | UI choice label | Available alongside help after the opening; selection sets `choice=reassure`. This label is not another spoken line. |
| `dialogue.courier_room.ren.help` | May I help arrange them? | Ren; spoken text | `choice=help`; curious, brief offer. No additional task, required interaction or reward is created. |
| `dialogue.courier_room.ren.reassure` | The notices are here. You can take your time. | Ren; spoken text | `choice=reassure`; brief, warm reassurance. This does not imply an existing deadline or danger. |
| `dialogue.courier_room.mira.close` | Thank you. The delivery is complete. The east exit is clear. | Mira; spoken text | Shared follow-up after either Ren response; practical and kindly, with the same safe resolution. |

All six displayed source strings have a 110-character maximum and must remain strictly under 120 characters. Proposed source wording is deliberately short for translation planning; exact source counts and expansion checks belong in Phase 5 writer/localization artifacts. The English table is not a claim of translated fit.

## Tree and complete path counts

```text
ordinary delivery presented
  → dialogue.courier_room.mira.received
  → present BOTH keyed choice labels
      choice=help
        → dialogue.courier_room.ren.help
        → dialogue.courier_room.mira.close
        → SAME safe-exit resolution
      choice=reassure
        → dialogue.courier_room.ren.reassure
        → dialogue.courier_room.mira.close
        → SAME safe-exit resolution
```

| Complete path | Spoken keys in order | Spoken line count |
| --- | --- | --- |
| `choice=help` | `mira.received` → `ren.help` → `mira.close` | 3 |
| `choice=reassure` | `mira.received` → `ren.reassure` → `mira.close` | 3 |

There are four unique spoken strings and two separate UI choice labels. The shared close is counted once on each complete path. Conditions above are narrative annotations, not code or an authorization to add new state storage. Both choices are equally valid and reconverge without a canon fork, lockout, penalty or future obligation. Reversibility means harmless consequences; this document adds no undo or reset mechanic. The east exit is safe and is not locked behind dialogue or optional lore.

## Voice, canon and mechanics checks

- Mira uses short practical statements and a kindly acknowledgement; no exposition, hidden motive or new arc.
- Ren's help offer is a brief question; reassurance remains brief and neutral. No gendered wording, honorific assumption, opaque idiom or cultural ritual is used.
- The parcel contains ordinary public paper notices in the nonmagical cooperative harbor after rain. This delivery is the whole truth: no antagonist, mystery, secret power, reveal or concealed consequence.
- No timer, failure penalty, faction, inventory, currency or new level is introduced. Neither branch awards points or changes health; the original Space-edge +2, idle 0 and displayed static health 3 remain external unchanged contracts.
- Writer authored this dialogue; it is pending the actual director review and localization lead's review. Source authoring does not establish browser rendering, hearing, physical input, human accessibility, translation quality or fun acceptance.

## Next owner handoff

Phase 3 writer-routed integration must read the actual lore and visual draft before mapping the scene into the supplied room. Later implementation/extraction belongs to its authorized workflow; this draft changes no code, catalog, shared configuration, art or immutable canon.
