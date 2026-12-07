# $game-studio-prototype — One-shot 4: Change it

> Part of `$game-studio-prototype`. `SKILL.md` names when to read this file; the settings it
> resolved and the rules under its later headings still apply here.

The person has played and asks for a change. Make it without touching what they love, keep the
brief in step, and make each change they accept a checkpoint they can go back to. The asks in one
message are one change, unless they ask to split it into rounds (section 4).

**In this file:** 1 Which game · 2 Read again · 3 Their hand edits · 4 Check the ask · 5 Make the
change · 6 Keep the brief in step · 7 Check before accept · 8 Accept or undo · Going back ·
Share it

## 1. Which game

The game just handed over, or the one the person names. Its brief is `prototypes/<name>/brief.md`,
and `design/game-brief.md` too while that is the same game's (`one-shot-files.md`, The folder).
A change shown and not yet accepted or undone is answered first: ask again before the next one.

## 2. Read again

Before each change, read the game's brief by section, and read the person's
references as `one-shot-files.md` says: `notes.md` again, and any file added since the build.

## 3. Their hand edits

Run `git status --short -- prototypes/<name>` and `git diff HEAD -- prototypes/<name>`, adding
`design/game-brief.md` to both when it is this game's. A change there you did not make is the
person's hand edit: keep it, never undo it, and name it in the Changed line (section 8).
A hand edit that moves a pinned Keep value moves its pin too: say so. User edits in `evidence/` are preserved too; an artifact path is not permission to overwrite it. With no commit to compare with, say once: "Hand edits are not tracked:
nothing is committed yet."

## 4. Check the ask

Before you change anything, check the ask against the brief's Keep, then Avoid, then Out of scope:

- **Keep:** an ask that changes what a Keep line names, or moves one of its pins: ask first, "This
  changes <the Keep line>. Change it anyway, or keep it and <another way>?"
- **Avoid:** an ask that goes against an Avoid line: ask the same way.
- **Out of scope:** an ask for something the brief leaves out: ask whether to bring it in.

On a yes the brief changes with the game (section 6): the Keep line and its pins rewritten or
taken out, the Avoid line taken out, the item moved to Features. An ask none of them touch goes
straight on. If a needed decision is unavailable, preserve the protected line/pin and pause that dependent change; continue only independent authorized work.

**A big ask goes all at once.** When the note asks for more than one change beyond tuning, or for
one big one (a new roster or faction, many new units or levels, a rebalance across every matchup,
a new look), make it all at once, with no time or cost estimate.

**A change does what the note says.** Offer a bigger rework only when they ask for one, and never
recommend one.

- **They ask to split it** (now or before you start): make the first round as this file says,
  accept or undo it, and hand back to play. The next round waits for their word, and their notes
  after play may change it. Never offer or suggest rounds yourself.
- **Tuning, or one small change** (a fix, one new thing) goes straight on.
- **Authorized autonomous scope:** complete the agreed batch; do not invent acceptance of a changed constraint.

Note the clock (`date +%H:%M`) when you start making a change: asked how long it is taking, answer
as `one-shot-2-build.md` section 1 says.

## 5. Make the change

- Tuning goes into `config.js`'s values (`one-shot-files.md`), never into the game's code.
- **Too easy, or every part the same:** add at least one rule that raises the pressure or gives a
  new choice (a threat that escalates, a chase, a new hazard or tool), then move numbers. Numbers
  alone do not answer this note.
- **Values from the tweak panel:** a block starting `Tuned in the panel: <name>` targets that actual game. Compare each key and its old/base value to the current config before editing. Changed base (`moved`) requires choosing which to keep; unknown keys and out-of-range values stay unchanged and are reported. Multiline/computed/unreadable values require an explicit source edit preserving the expression, not eval or blind JSON conversion. A block naming another game changes nothing; malformed lines are reported. String-option switches are edited explicitly against allowed options. A value the user directly states uses the current value as its base; widen min/max only when explicitly requested and log the old/new range. Apply authorized valid values, record old/new/why/date and actual source (panel or said) in feel-log.md (design/feel-log.md for a grown game), and update pins only when the user explicitly changed that pinned value. Use `prototype tune <folder> --input <request.json> --dry-run --json`, inspect the actual rows, then apply with its `--expect-plan`; see [the native tuning contract](runtime.md). Its numeric literal checks do not automate string picks or evaluate computed code.
- **Requested panel:** copy [the local tune.js template](templates/tune.js) into this existing game only if absent, replace @QUESTION@/@DATE@ with safe single-line comment text, and wire it after config.js. Preserve its [files contract](one-shot-files.md): backquote or ?tune, sliders in config order, live mutable values, tune event for setup-only values, Save copy block identifying game/base/changed values. Verify it actually updates the game and copies/restores meaningful values; clipboard unavailable needs a visible copyable text fallback. The template is retained code, not a claimed browser-tested delivery; verify the actual panel in this game. Use `prototype tune-add <name> --dry-run --json`, inspect the preview, then apply with its `--expect-plan`; this adds only the missing panel, leaving index.html wiring to the authorized game edit. Then give the actual operation instructions. Without a tuning block, ask them to open the existing panel, Save and paste its real output.

- The build's rules still hold: who wins (`one-shot-1-card.md` section 1) and Never (`one-shot-files.md`).

## 6. Keep the brief in step

With every change, in the game's brief (both copies while they are the same game's):

- **In your words:** add what they said, word for word, on a line that starts `After play:`. What
  is there already is never rewritten.
- **Keep:** each thing they say they love becomes a line in their words, marked *(you said)*, then
  the `config.js` values behind it as they are now, when there are any:
  `- the dash feels snappy *(you said)* · pins: dash_speed 14, dash_time 0.12`
  A line with no value behind it ("the music") has no pins. Never add a line they did not say, and
  never move a pin without their yes or their own hand edit.
- **Avoid:** each thing they turn down ("no screen shake") becomes a line in their words.
- **Features, Controls and the rest** change to match the game; a feature added is `[x]`.
  A system added goes on Your systems as `in the slice`.

Their best moment in the debrief, and anything they say they love while they play, become Keep
lines the same way, with or without a change.

## 7. Check before accept

A light check of the changed behavior, not the whole first-build campaign. Preserve
prior evidence; use new iteration directories. N comes from actual iteration history.

1. **Keep, without a game run:** read every pin and current config value. A changed
   or gone value is restored or gets the actual constraint decision. Review unpinned
   lines against the diff. Unreadable pins must be resolved to real key/value pairs;
   unresolved values are NOT ASSESSED. This is source review, not an automatic
   Keep helper result. Imported games without config get a per-line manual review.
2. **Play once:** actual native capture with the same seed and controls that start
   the game and exercise the change. Read crash/error/nonfinite/console/uncaught
   rows and screenshot. Fix a change-caused error and repeat once; remaining errors
   stay on the card. Missing browser means "not checked: <why>", never "none".
3. **Inspect touched content:** capture each affected screen/new thing using real
   reachable controls. Text/screen edits also need one actual 800×450 browser view;
   resolve `studio/scripts/page-shot.mjs` and use its `--size` option, or use available browser viewport controls or
   explicitly mark that observation unassessed. No extra balance campaign: name
   changed config values and let the next human play assess feel. Use targeted
   screenshots, not a robot player or new speculative harness.
4. **Record:** append `evidence/changes.tsv`: iteration N TAB what changed TAB
   errors: none / actual errors / not checked: reason TAB actual image paths.
   Never infer no errors from a missing run.

Imported games use the four untouched-baseline traces from door.md/inputs.txt,
new output directories and --hookless where originally used. Compare actual
screens and errors; inspect differences because an intended change may alter the
screen. Do not overwrite the baseline to make a comparison pass. Hookless traces
do not establish hidden-state equivalence. Additional focused captures use the
actual input trace and `--stop-steps` to reach the target. `prototype baseline-capture <name> --check --output <new-evidence-directory>` reuses the recorded baseline inputs.

## 8. Accept or undo

Show the 1 to 3 shots that show the change best, then this block:

```text
Changed: <what, from → to>
Errors: none | <each, in a few words> | not checked: <why>
```

Ask in plain text or an available question tool: "Accept this change? It becomes checkpoint iteration <N>." Options:
Accept / Undo it. The question is the last thing in the reply.

- **Accept:** `git add prototypes/<name>`, with `design/game-brief.md` when it is this game's, then
  `git commit -m "iteration <N>: <what>" -m "Brief: <the brief's path>" -- <the paths added>`:
  the paths keep every other file out of the commit, staged or not. N is one more than the
  iteration commits in `git log --oneline -- prototypes/<name>`. A change that adds something
  new (a mode, levels, saves, menus, a system) is `iteration <N>: added <what>`. With no git,
  say "Not a checkpoint: this project has no git." Say in one line what happened.
- **Undo it:** put back each edit you made for this change, the brief and the feel log included;
  their hand edits stay. Say "Undone".

**Growing.** When they say grow it: `SKILL.md`, One-shot 5.

Then go back to where you were: the debrief's next question, or the person's next ask.

## Going back

"Go back to iteration 2", or to the first build: the checkpoint is a commit in `git log --oneline
-- prototypes/<name>`, or the tag `one-shot/<name>` (`baseline/<name>`: a game brought in, as it
came). Uncommitted changes in the game's files would
be lost: ask first. Then run `git restore --source <commit> -- prototypes/<name>`, with the brief
when it is this game's, run the light check (Check before accept), and commit as
`iteration <N>: back to <checkpoint>`.
Going back is a checkpoint too.

## Share it

When asked to export, preview `node .game-studio/run.cjs package prototypes/<name>
--output builds/<name>-<unique> --dry-run --json`, then apply within scope. Output
must be a new directory outside the source game. Inspect the actual package for
tune.js/work files/references and runtime dependencies; the command rejects an
unremoved tune.js reference. Correct only the authorized development reference,
then repeat to a fresh destination. Give the package path. If asked for an itch.io
archive, preview `package zip <build-folder> --output <archive.zip> --dry-run --json`, then apply with its `--expect-plan`. Use the exported build, with index.html at archive root. Inspect actual readback and source-limit observations; ZIP64 handles extended fields/counts; actual host memory/capacity limits remain explicit, never a successful export.
Export is not publication; retain every original and evidence record.
