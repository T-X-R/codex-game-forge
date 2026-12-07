# The one-shot small check

Run before handover. This is a short smoke assessment, not a judgement of fun or
difficulty. No robot player or newly invented probe harness; challenge comes from
the agreed brief/defaults and actual human feedback. Use [runtime](runtime.md).

## 1. Words and four rows

| Row | Evidence required for pass |
| --- | --- |
| boots | Actual run without crash/error/nonfinite/uncaught/console errors, and a drawn screen; parsing alone is insufficient. |
| shot | Actual play screenshot in evidence, inspected against the brief. |
| brief words | Every look/view/reference word in In your words has a brief-words.tsv entry, plus nearest-game.txt names a real nearest game and this one's difference. |
| emoji and outlines | Code/art inspection finds no unrequested emoji art; inspected figures screenshot shows every enemy/unit with its own distinct outline. |

Write `evidence/brief-words.tsv` with `<word>` TAB `<how shown>` TAB `<actual shot>`
or `<word>` TAB `miss: <why>`. Write `evidence/nearest-game.txt` before building the
hook: "Nearest game: <name>; this one differs in <what>". Naming a difference is
not an automatic originality finding. A word missed is never silently replaced.

## 2. Actual runs

Run classic parsing, then an aggregate self-check with the game's real start/move/action
inputs and an explicitly recorded seed:

```sh
node .game-studio/run.cjs check prototypes/<name> --json
node .game-studio/run.cjs prototype self-check prototypes/<name> --seed 7 --keys "Enter ArrowRight:1.5 Space wait:1" --json
```

Inputs are space-separated; button text tokens use underscores for spaces, for
example `click:text=Start_game`. Read the report, trace and browser log; inspect
its actual screenshot. Retain raw files; copying that actual PNG to `play.png`
may provide the source workflow's stable display name, never replace the raw run.
The command preserves immutable main and response-input/response-quiet evidence
under evidence/self-check/. The short comparisons share the same seed/start and
stop 60 steps after the first observed play action. Compare expected action
effects and scene/state rows; mere image difference does not prove correct
response. Missing play inputs/hooks remain unassessed. Use targeted hookless
captures for an import; they do not establish hidden-state response.

For figures, resolve `studio/scripts/page-shot.mjs` and invoke the returned path
with the game index.html, a fresh evidence/figures directory and --query
'scene=figures', as described in runtime.md. Inspect the actual screenshot. The
record operation requires that current-round report, PNG and raw process attempts
for an outlines pass. Without actual capture, outline assessment is NOT ASSESSED.

The command writes `evidence/self-check.tsv` from original observations; do not
replace it with fabricated helper output. Keep renderer/storage/text
rows when emitted. A saved-key row establishes observed storage activity only;
actual persistence requires reload evidence. Unavailable sound is not heard.
Missing browser, render capture, hook or execution = NOT ASSESSED with a reason.
Restore an accidentally removed required hook; never change behavior to hide a
failed check or secretly detect headless execution in game rules.

## 3. Inspect, fix once

- Compare actual play/figures images to view, camera, palette and every figure.
- Fix actual crash/error/nonfinite/uncaught/console errors and unintended blank screens.
- Equal action/no-action result: verify controls first, then fix ignored input.
- Source studio readability defaults: text within the viewport, at least 14 px
  at 1080p, at least 3:1 contrast, no text overlap covering a quarter of the smaller
  text box. These are prototype screening heuristics, not accessibility compliance.
  Use actual measured/visible evidence at the tested dimensions; unavailable
  measurements stay unknown. Correct size/spacing/layout, not only the label.
- Inspect stuck/noexit/norecover observations: frozen input, trapped end screens
  and staged failures that fail to recover. Do not claim an unobserved end path ran.
- Build or explicitly mark missing brief words; replace unrequested emoji art;
  retain a substantive nearest-game difference.

Combine needed fixes with checklist fixes below, then repeat this aggregate check
once in fresh evidence directories. Remaining failures go on Still broken. The
CLI enforces two completed aggregate checks per round; missing browser/hooks do
not consume a played check. Record the outcome to close the round. A later specific fix gets the relevant targeted
run, not another whole campaign. Slow/cheap rendering limits do not justify
changing the agreed game or falsely passing a full-quality look assessment.

## 4. Brief checklist

Use `prototype self-check prototypes/<name> --checklist --json` to enumerate
all Features as F1…,  First minute sentences M1…, Challenge sentences
C1…, Look and references lines L1…, and `in the slice`/`thin stand-in` Your systems
lines S1…. Exclude `later` systems. A thin stand-in passes only when present and
wired at its stated depth. Features promising a system beyond its mark are a
brief conflict: resolve the scope consistently, not by silently removing a promise.

Write `evidence/checklist.tsv`: `<id>` TAB `pass|missing|broken|not_assessed` TAB
`<actual evidence>` TAB `<observation or limitation>`. Use existing shots or exact
code locations; no new run per item. Pass means present and performs the stated
behavior, never "feels good". Code can establish a static implementation fact,
not runtime behavior that was never observed. Sound/feel without corresponding
observations stays not_assessed. Missing/broken items survive into the card.

## 5. Record actual evidence and judgments

Use `prototype check-record prototypes/<name> --boots <result> --shot <result>
--outlines <result> --dry-run --json`, inspect the record, then apply without
--dry-run within scope. Each result is pass, fail[:reason], or
not_run:not-assessed:<why>; no not-applicable substitution. The command verifies
current-round source/artifact identity, completed drawn execution for boots/shot,
figures provenance for outlines, and complete brief/checklist declarations. It
transactionally writes evidence/check-run.yaml and closes the round.

Inspect actual images and checklist behavior before supplying passes. The native
record validates execution and declaration shape, not visual quality, originality,
fun or truth of authored measurements. It cannot replace caller judgment or
human play. Preserve missing/broken rows and fixes in the handover. A rejected
record requires correcting the actual evidence or declaration; never hand-author
a passing YAML to bypass it. An interrupted lock requires inspecting the pending
process and evidence before recovery, not deleting the lock blindly.
