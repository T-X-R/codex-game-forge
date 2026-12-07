# $game-studio-prototype — One-shot 2: The build

> Part of `$game-studio-prototype`. `SKILL.md` names when to read this file; the settings it
> resolved and the rules under its later headings still apply here.

Build the actual game from its agreed brief and the rules below. The matched genre sheets have already contributed to the brief; the builder does not reload them or expand its scope.

**In this file:** 1 Who builds · 2 The rules · 3 Build it · 4 Day-one screens · 5 The small
check · 6 The report

## 1. Who builds

1. Preview `prototype scaffold <name> --question "<Question>" --title "<title>" --dry-run`, then apply within authorization. Prefix with `node .game-studio/run.cjs`. It creates the starter and copies the main brief when present. If the main brief belongs to another game, write this game's agreed brief to the new folder after scaffolding; leave the other game's main brief intact. Existing folder means carry on/change that game or choose a free sibling name; never overwrite. Report other failures honestly.
2. This session builds by default. A requested builder runs only through an actual available host API with the selected supported effort/model, the same permissions and ownership of `prototypes/<name>/` only. Pass its exact brief and named images plus this build reference; no other agent may edit those files concurrently. Do not advertise a host setting you cannot select. Collect the actual files, runs and report before claiming completion.
3. Record actual start time and report current phase. Asked how long: read the clock and report real elapsed time plus remaining work. Existing evidence from a prior iteration is not evidence of this build's progress. No invented duration or phase inferred solely from an old filename.
4. The handover names this session's setting or the actual explicitly selected builder setting; unknown numeric effort stays unknown.
5. Verify the actual `evidence/check-run.yaml` record and its linked artifacts. A missing record means "Not checked: the build recorded no check". Continue with an honest handover, not an invented pass.

## 2. The rules

You are building one browser game from its brief. Four hard rules:

1. **No emoji art.** Every figure, prop, tile, icon and HUD piece is drawn in code in the
   brief's Look, never an emoji or a font symbol (unless the brief asks for emoji by name),
   never a plain rectangle or circle standing in for a figure. Every enemy kind and unit has
   its own silhouette, never one shape recoloured or resized.
2. **No copying a game.** A named game and the genre's best games give values (a timing, a
   range, a count, what makes a moment work), never one game's signature: its mechanic as that
   game does it, its scene, screen layout, figures, names or minigame. A new name or an
   "original" label does not change this rule. Before building the hook, write one line to
   `evidence/nearest-game.txt`: "Nearest game: <name>; this one differs in <what>". Nothing to
   say there is a copy: change the hook's form first.
3. **Keep the brief's words.** Every look, view and reference word in In your words ("2.5D",
   "flat vector", "like Manor Lords") is built as named and listed in
   `evidence/brief-words.tsv` (section 5). One you cannot build is a miss with its reason, never
   a silent swap.
4. **Playable and not trivially easy.** It boots and plays a complete session to the brief's goal/end, or its explicitly chosen no-goal/soft-failure outcome,
   and the brief's Challenge is built, with its numbers from the genre's starting values.

And how to build:

- **The brief is the game.** Avoid first, then In your words, then the rest of the brief. Out of
  scope stays out. Look and references, First minute and Challenge are built as they read.
- **Always a game, never a plan.** Build it and run it yourself. A game you could not run is
  never reported as done: the report says so by name.
- **Every tuning value goes in `config.js`** from the first line of code, with `value`, `min`,
  `max` and `step`, read through `tune.<name>` each time it is needed: the sliders and the Keep
  check read them. Game logic runs on the step, never on a timer or the real clock.
- **Keep the starter's check hooks:** the fixed step, the clock hook, `window.game` (`scene`,
  `state`, `press`, `hold`, `step`) and the scene names `play` and `figures`: the small check
  plays through them.
- **3D:** follow [files](one-shot-files.md), select and vendor the actual pinned renderer/add-ons, and preserve the agreed 3D look. Missing dependency access is a blocker to that implementation, not permission to silently flatten it.
- **A slow check may run in the background** while you work on something else in the same
  turn. Collect each one before your report; never end your turn waiting on one: a notice that
  never comes ends the build with nothing handed over.
- **Focused verification:** use the small check's fixed traces and actual available browser. Do not create a robot player, simulator or speculative new test harness for this first slice. This short smoke check is not fun validation. Collect every started process/result before reporting; report missing capability by name.
- **Browser failure:** use an installed browser or an explicitly authorized setup. Do not infer a universal sandbox cause or bypass restrictions. Missing/failed browser execution stays NOT ASSESSED.

## 3. Build it

- **The slice:** Build order step 1 with the goal and the way to lose: a start, a ramp and an
  end. Thin is the common failure: one verb and nothing that builds is not done. The brief's
  Features are the parts; the genre's staples on it are built, not skipped.
- **Your systems,** when the brief has them: each `in the slice` system built for real, each
  `thin stand-in` there, working and wired to the rest at its simplest, and each `later` one
  left out like Out of scope.
- **The first minute** plays as the brief's First minute says, taught by doing.
- **The challenge** arrives when the brief's Challenge says, and ramps. Its numbers start from
  the genre's starting values in `config.js`; the person's notes after play move them, never a
  script.
- **The look:** the brief's Look and references, its view and camera as named. The `figures`
  scene draws every enemy kind and unit side by side, each with its name under it. An image the
  prompt names is a reference: it guides the build and is never copied in, except a file that a
  line in the `notes.md` beside it marks `use`, which goes into `assets/` with `origin: you`.
- **Sound** through Web Audio, when the brief gives it.
- **Two to four players on one machine,** when the brief asks: split screen, a shared view or a
  hot seat, written for this game.

## 4. Day-one screens

From the brief's Goal & fail state and its Intent line, decide: the goal, failure (hard, soft or
none), what carries over between sessions, and what a restart clears.

| Screen | Build it when |
|---|---|
| Start: the title and the controls | Always |
| Pause | The game runs in real time |
| Game over and restart | Failure is hard |
| A restart or reset, and no game over | Failure is soft or none, or *no goal to reach* |
| Results | The game has an end |
| Mute | The game makes sound |

Controls are shown on screen, with standard defaults: nothing inverted unless the brief asks.
A staged failure (the game "crashes" on purpose) recovers, and its screen says it is part of the
game.

## 5. The small check

Follow [the small check](one-shot-2c-self-check.md): parsing and actual browser errors,
play/figures screenshots, brief words, outlines, response against no input, then the
brief checklist. Use actual controls, one combined fix round and at most one repeat
of this aggregate assessment; later fixes get their targeted check. This is a
workflow bound, not a claimed CLI enforcement. Unavailable observations remain
NOT ASSESSED. No game quality or human acceptance follows from trace repeatability.

## 6. The report

End with these lines, for the handover:

```text
How to play: <controls>
Small check: <each of the four rows: passed, failed or not assessed, and why>
Brief checklist: <passed> of <items>; <each item that is not a pass: id, its words, missing | broken | not assessed (why)>
Fixed: <what the fix round changed>
Nearest game: <name>; this one differs in <what>
Not as you said: <a brief word missed>: <why>
Still broken: <what>
Guessed: <what you decided that the brief did not say: taste, feel, the hook's numbers>
Shot: <the play screenshot's path>
```

Leave out Fixed, Not as you said, Still broken and Guessed when they are empty.
