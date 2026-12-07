# $game-studio-prototype — The one-shot's files

> Part of `$game-studio-prototype`. `SKILL.md` names when to read this file; the settings it
> resolved and the rules under its later headings still apply here.

**In this file:** The folder · config.js · Built to be checked · 3D · Origin lines and
placeholders · The person's references · Never

## The folder

```text
prototypes/<name>/
  index.html     the game, from the lean starter
  config.js      window.CONFIG: every tuning value
  tune.js        the tweak panel, added when the person asks to tune: sliders for config.js
  brief.md       this game's brief: a copy of design/game-brief.md while that is this game's
  feel-log.md    a line per value tuned in the panel, recorded from actual tuning changes
  assets/        images and sounds, and provenance.yaml (where each came from)
  vendor/        libraries, kept in the folder (three.js for 3D)
  evidence/      screenshots and logs from the runs
  (export lives outside this folder; package excludes the development panel/evidence)
```

A self-contained classic-script build plays offline from `index.html`; a module-based build uses the actual localhost preview and must be verified there. Plain JavaScript, no build step: Canvas
2D, three.js only when the look's `renderer:` is `webgl`, HTML and CSS when it is `dom`, and
Web Audio for sound. Each file that can hold a comment keeps the starter's three header lines
(PROTOTYPE - NOT FOR PRODUCTION, the Question, the Date) at the top.

**One brief per game.** `design/game-brief.md` is the game being worked on; each game keeps its
own brief in `prototypes/<name>/brief.md`. The two are written together while they are the same
game's. A change to another game writes only its folder's brief and leaves `design/game-brief.md`
as it is.

## config.js

Every number a designer would tune lives here, each with `value`, `min`, `max` and `step`:

```js
window.CONFIG = {
  seed: 1,
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },
  jump_height: { value: 3, min: 1, max: 8, step: 0.25 }, // tiles
};
```

- **The game reads values through `tune.<name>`** each time it needs one, never a copy, so a
  value changed while the game runs takes effect at once.
- **The tweak panel** ([template](templates/tune.js), copied as `tune.js`) opens on the backquote key, or `?tune` in the address, with a
  slider for each value that has `value`, `min`, `max` and `step`, in this file's order: put the
  values that matter most first. It is not in the first build: the change loop adds it when the
  person asks to tune, with its `<script src="tune.js"></script>` line right after config.js's.
  Where the game reads a value only once (a level's size), it listens for the panel's `tune`
  event and reads it again. The backquote key is not one of the game's controls:
  leave it off the game's screens and the brief's Controls, since a shared build has no panel;
  the change loop tells the person when it adds the panel.
- **A value worked out from others** (gravity from jump height and time to apex) is computed in
  the game, not stored.
- **`seed`** is a plain number. Every gameplay random call goes through `rng()`; `Math.random`
  never appears in game code. `?seed=` in the address overrides it.

## Built to be checked

Keep the starter's parts the checks read, whatever else changes:

- the fixed step (`STEP`): motion is per second, never per frame;
- the clock, which a check may replace (`window.GAME_CLOCK`);
- the `figures` scene: every enemy kind and unit side by side, each named;
- `window.game` (`scene`, `state`, `press`, `hold`, `step`) and the address options `scene=`,
  `seed=` and `manual=1`;

Keep the game's own state in `state`, so `window.game.state` reports it: score, lives, level,
whether the goal is reached.

- **The scene name the checks look for:** `play` for the game itself.
- **Game logic runs on the step,** never on a timer (`setTimeout`, `setInterval`) or the real
  clock, so a replay of the same inputs repeats the game exactly.

## 3D

Keep the agreed renderer, camera and look. Select and verify a real pinned three.js
version and each needed add-on (for example controls/OrbitControls or
loaders/GLTFLoader) against its official version documentation at implementation
time. Use `prototype vendor <folder> --addon controls/OrbitControls --dry-run
--json` to inspect the pinned acquisition and destinations, then apply with
--allow-network and the returned --expect-plan hash within the agreed scope.
Retain local vendor files and licence/provenance; the native source manifest
records actual acquired versions. Inspect warnings for existing provenance or
missing served-mode addons. No inherited API claim is treated as current.

- A verified classic bundle may expose THREE/add-ons before config.js and work
  offline from a file URL; test that exact artifact before claiming it does.
- An ESM/import-map build must resolve local module/add-on URLs and be served
  through `preview`; give that actual command at handover. A missing add-on needs
  an actual implementation or a missing-feature report, never a claimed import.
- If 3D cannot be delivered, explain the specific blocker and resolve 2D or stop
  with the user; never silently change the brief's Look.

Preserve the source's explicit cheap render contract where implemented:
`CHEAP` disables antialias/shadows/post effects, uses pixel ratio 0.5, and leaves
HUD text full-sized. Capture requests cheap rendering; it cannot judge full-quality
lighting/effects. An authorized real browser full-render observation is separate.
Headless WebGL may use software; do not assume every slowdown is the sandbox or
change production-quality settings just to make a screenshot faster. The HUD is
HTML or a 2D canvas over WebGL in the agreed look. Game logic stays fixed-step.

## Origin lines and placeholders

Every file in `assets/` and `vendor/` has an entry in `assets/provenance.yaml`; the field names
are in the file's opening comment. `origin: ai` for a file a generative model made (with `tool`
and `model`), `code` for one made by code or written as code, such as an SVG or a sprite a script
baked (with `tool`, and `model` when an AI wrote the code), `cc0` or `licensed` for a download
(with `source` and `licence`), `you` for the person's own file. A placeholder carries
`placeholder: true` on its entry and `_ph` before its extension (`hero_ph.png`) until it is
replaced. Art and sound the code makes while the game runs have no file and need no entry.

## The person's references

The project's `references/` folder sits at the project's root, beside `prototypes/`. It is the
person's: every game reads it and none owns it. The card file says how to read it.

```text
references/
  notes.md       optional: a line per file or clip link
  cave-ui.png    what they dropped in: images, screenshots, UI, sounds
  pasted-1.png   an image pasted in the chat, saved only when actual image bytes are accessible
```

A `notes.md` line names a file or a link, then what to take, what to avoid, or `use`:

```text
- cave-ui.png: take: the HUD in the corners, the dark blue · avoid: the pixel font
- https://www.youtube.com/watch?v=<id>: take: how the dash snaps
- my-hero.png: use
```

- **A reference guides the build; it is never copied into the game.** Only a file marked `use`
  is copied into `assets/` with `origin: you`.
- **Before any change after the handover,** read `notes.md` again and look at any file added
  since the build, as the card did.

## Never

- A request to the network while the game runs: no web fonts, no libraries from a CDN, no
  remote images. Fonts are a system stack or a file in `assets/`.
- A server, or play between tabs, windows or machines (a `server.js`, WebSocket, WebRTC,
  BroadcastChannel): online play is the card's stand-in, and LAN play only when the person asks
  for it by name.
- Unrelated writes. Authorized exceptions to the prototype folder are this game's main brief, actual reference images/notes, scoped checkpoint, import byte-protection metadata, external package output and explicitly selected growth.
- An import from the project's code root, or the code root importing from `prototypes/`.
- `tune.js` in anything shared: share the verified external package directory created by `package`, without it.
