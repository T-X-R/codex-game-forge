---
name: game-studio-prototype
description: Build, import, change or grow a playable Web game; test a concept with an engine or paper prototype; or run a focused technical spike. Capture real play feedback and proceed, pivot or kill decisions.
---

# Prototype a game or mechanic

Read [runtime and authorization](references/runtime.md) first. Accept the user's
concept plus `--from <path>`, `--path html|engine|paper`, `--review full|lean|solo`
and `--spike` as workflow intent, not CLI flags. Reuse settled goals and approvals.
The fixed-step starter is a skeleton: implement the agreed game, never present it
as the finished result. Every non-spike route reaches PROCEED, PIVOT, KILL or
NOT ASSESSED when nobody has played it. A spike records YES/NO/PARTIAL instead.

## Route from actual context

| Context, in this order | Workflow |
| --- | --- |
| Explicit spike or quick test of one mechanic | [Spike](references/spike-mode.md) |
| Brought game / `--from` | [Bring it in](references/one-shot-0-door.md), then change/grow |
| Explicit engine or paper path | Phases 1–9 below |
| Explicit HTML, unset engine, or Web engine | One-shot below |
| Another engine is configured | Phases 1–9; browser sketch is an optional throwaway experiment |

Unset includes empty/template placeholder engine values. Do not guess from a
stale host file. With no configured engine, the browser one-shot comes first;
an engine wish is recorded on its card and handed to `game-studio-setup-engine`
after play. An explicit engine-path instruction overrides that default. Do not
ask an extra route question or silently convert an existing engine project.

## One-shot: a complete browser slice

Read each reference at its phase, again after compaction if needed:

0. [Bring it in](references/one-shot-0-door.md): unchanged copy, baseline,
   provenance, evidence and inferred brief; engine exports are references.
1. [Questions and card](references/one-shot-1-card.md): one round of missing
   decisions, matched [genre index](references/genres/chipsets.yaml) and only its
   matched sheets, full one-page brief, explicit Build decision.
2. [Build](references/one-shot-2-build.md), [files](references/one-shot-files.md)
   and [small check](references/one-shot-2c-self-check.md): implement, execute the
   available checks, inspect images and name every unassessed observation.
3. [Handover](references/one-shot-3-handover.md): full card, scoped Git decision,
   human play, then keep going/change direction/drop it. Those are the one-shot's
   PROCEED/PIVOT/KILL decisions. No report/index or director gate here; the
   configured-engine browser sketch instead continues with Phases 6–9.
4. [Change](references/one-shot-4-change.md): Keep/Avoid protection, real changes,
   relevant light check, acceptance/undo, checkpoints, export.
5. [Grow](references/one-shot-5-grow.md) and [native growth](references/grow.md):
   optional guarded copy into a typed Web project, preserved baseline, real
   rule tests and replay comparison. Ordinary iteration does not imply growth.

## Engine or paper experiment: Phases 1–9

1. [Question](references/1-question.md): intent/skip evidence, carry-forward,
   falsifiable hypothesis and riskiest assumption. Stop and narrow vague input.
2. [Context](references/2-load-context.md): actual concept/brief and engine.
3. [Path](references/3-choose-path.md): genre recommendation, engine/paper or
   optional browser sketch, chosen by what must be learned.
4. [Plan](references/4-plan.md): 3–5 bullets, one mechanic, agreed scope/checkpoint.
5. [Implement](references/5-implement.md): actual engine files and run/fix loop,
   or paper rules plus an explicitly simulated full-cycle log.
6. [Debrief](references/6-debrief.md): actual human play; five questions one at a
   time, or NOT ASSESSED with no invented verdict.
7. [Report](references/7-report.md): all fields from the resolved
   `studio/docs/templates/prototype-report.md`, real observations, index history.
8. [CD-PLAYTEST](references/8-cd-review.md): real creative director in full mode;
   APPROVE/CONCERNS/REJECT/NOT ASSESSED are separate from the user's verdict.
9. [Next step](references/9-summary.md): tier-specific PROCEED, PIVOT note or
   KILL soundness/graveyard; preserve human ownership of these decisions.

## Constraints

- Prototype and production code never import one another. Engine/paper PROCEED
  leads to production written afresh; an approved Web one-shot may grow.
- Three PIVOT verdicts for the same concept force KILL: no fourth iteration by
  renaming the folder. Considering 2–3 different concepts is a studio heuristic,
  not a measured success guarantee.
- Engine/paper concepts test one mechanic in at most one working day. No menus,
  music or polish unless that is the mechanic; if not playable after two hours of
  engine iteration, reframe or change path. Spike cap is about four hours.
- Local multiplayer can test interest, not network feel. Real peers/latency
  evidence is needed for network claims. Simulated paper/NPC behavior is labelled.
- Missing tools/reviewers are real limitations. Never fake a run, record, approval,
  clock duration, model setting or helper command. Read [runtime](references/runtime.md)
  for the exact native operations and supported manual equivalents.
