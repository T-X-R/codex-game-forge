# Read the project and choose the first action

## Phase 1: Facts, not an inferred progress verdict

Work from the actual game root. When its pinned launcher is available, use:

```sh
node .game-studio/run.cjs config get --json
node .game-studio/run.cjs config get engine_row --json
node .game-studio/run.cjs status --json
node .game-studio/run.cjs check --kind artifacts --json
```

Retain values, provenance, annotations and unavailable observations. `status`
reports recorded settings; it does not detect a stage or count source files.
No separate `project-state` command is required or assumed. Supplement these
observations with bounded directory/file reads:

| Fact | Inspection and use |
| --- | --- |
| engine, code root, source files | Use the resolved engine/code root, including custom roots and a flat Web root. Count actual game `.gd`, `.cs`, `.cpp`, `.c`, `.h`, `.hpp`, `.rs`, `.py`, `.js`, `.ts` source files there, excluding the engine resolver's framework/vendor/cache/test directories. An invalid/unresolved root or failed listing is unknown, never zero. Unity's Assets and Unreal's Source are not an empty src. |
| concept | `design/gdd/game-concept.md`, else `design/game-brief.md`; record the actual path. |
| GDDs, ADRs | Top-level `design/gdd/*.md` count; `docs/architecture/adr-*.md` count. Retain names and the raw denominator; Phase 4 explains its concept/index subtraction heuristic. |
| systems index | Whether `design/gdd/systems-index.md` exists, independently of the raw GDD count. |
| other work | `prototypes/*/`, actual `prototypes/*/index.html`, `production/sprints/*.md`, `production/milestones/*.md`, `production/epics/**/story-*.md`. Existing files are observations, not proof of quality or active lifecycle. |
| recorded stage | Raw shared `project.stage`, the first nonblank `production/stage.txt` line and effective stage/provenance (valid shared value before valid mirror); keep conflict/invalid evidence. Do not use an inferred phase or code count as a Production verdict. |
| choices already set | Raw shared `modes.rigor`, `project.goal`, `modes.automation`, plus effective automation/review and their sources. A default or rigor-derived value is not an explicit user choice. |
| origin | Read `git config --get remote.origin.url` (also works in Git worktrees), or the actual Git config when Git is unavailable. Missing/unreadable is unknown. Match the full GitHub owner/repo identity case-insensitively against T-X-R/codex-game-studio and Donchitos/Claude-Code-Game-Studios. Other owners' forks are their own remotes. |

If a helper/read fails, say what is unavailable and inspect the same facts directly
where possible. Do not run retained host scripts. With no launcher/runtime, use
available file reads for orientation and report the explicit attach/restore
prerequisite; do not download, fabricate config, or reinterpret “unknown” as fresh.
Legacy settings needing conversion route to `$game-studio-adopt`, preserving them.

**Returning user:** engine configured and concept/brief present means no A–D
question or config write. Name the engine and artifact, report effective review
mode and its actual source (explicit/local/legacy wins; otherwise rigor minimal →
solo, standard → lean, full → full), suggest `$game-studio-next-step`, add the
applicable remote note once, and stop unless the next action was already requested.
An old preview URL or process note is not evidence a preview is currently running.

## Phase 2: Starting-point question

“Where are you starting from with your game?”

- **A) Make me a game (playable in your browser):** a small game from a few quick
  answers; “you pick” is allowed. With a configured non-Web engine, label this
  “Make me a game” and preserve that engine: the intended route is a throwaway
  prototype of one mechanic in it, with a browser sketch only as an explicit option.
- **B) An idea, or none yet:** a theme, feeling or genre, or nothing yet.
- **C) Clear concept:** core idea and genre known, not written down yet.
- **D) Existing work:** design documents, prototypes, code or plans already exist.

Use a question tool only if it supports these choices; otherwise present A–D in
ordinary text and wait. Do not collapse options to fit an incompatible widget.
An unanswered consequential choice remains pending. If answers conflict with facts,
name the evidence once and clarify: B with code may mean D; D on an empty tree
first asks where the game is (path or place it here), then offers A/B if no game
is provided. Free text can supply a situation none of the labels captures.

## Phase 3: Route without drafting the next workflow's artifacts

**A — make a game.** Ask no more onboarding questions. The selected prototype
workflow obtains only missing creative choices and owns its build card. Go to
Phase 7 without saving any start settings. The currently packaged
`$game-studio-prototype` implements Web. For a configured non-Web engine, do not
claim it builds that engine or silently convert the game: retain the desired
engine prototype route and surface its missing implementation, or use a browser
sketch only if selected. `$game-studio-setup-engine` owns engine setup; it is not
itself proof that an engine-specific prototype was built.

**B — an idea or none.** If no hint was supplied, ask for a few words (theme,
feeling, genre, or none). None selects `$game-studio-brainstorm open`; a hint
selects `$game-studio-brainstorm` with their original words. With a hint and no
engine, offer Build it now (recommended) / Shape the idea first. Build selects
prototype and follows A; shape selects brainstorm. Explain that brainstorm turns
the idea into a chosen concept or written design according to rigor and the
user's formalization choice; the minimal brainstorm flow need not write a brief
before prototype. Preserve the full path until Phase 6.

**C — clear concept.** Obtain only a missing one-sentence genre/core-mechanic
concept. With no engine configured or named, offer Build it now (recommended)
(prototype) / Formalize it first (brainstorm with the concept) / Jump straight in
(setup-engine, design after). With an engine configured or named, offer Formalize
it first / Jump straight in / Browser sketch first. Explain that the browser
sketch is throwaway and the engine game must be rebuilt, so it is not the default
recommendation. Build/sketch follows A and retains the person's concept.
“Browser sketch” is a request to the prototype Skill, not an invented CLI flag.

**D — find a brought game first.** A user-supplied path is inspected directly.
Otherwise search at most two folders deep for HTML outside prototypes, framework
and Git directories, docs, design, production, references, node_modules, dist and
build. An eligible page has a script and canvas, requestAnimationFrame or a real
engine-loader indication; a static page is not a game. Offer one to three actual
candidates by name plus Something else; with more candidates, ask which path
rather than choosing one. A folder with root package.json is an existing Web
build project: route to `$game-studio-setup-engine` for that existing Web project,
not the standalone importer.

A chosen standalone game routes to `$game-studio-prototype` with its exact source
path, preserving it and copying rather than rebuilding it; skip Phases 4–6. The
real operation is `prototype import <source> [name]` with a dry run. It accepts a
single HTML file or an index.html directory, classifies exports into references,
and preserves original bytes. Existing build projects use the setup-engine route.
Do not rename/move the original, copy an unbounded parent tree, or invent
`prototype --from`/`--path` commands.

**D — project artifacts.** State source count/root (or unknown), GDD count and
engine. If GDDs exist but no `prototypes/*/index.html`, design exists without a
known playable prototype:

- No engine or Web: select prototype from the actual whole-game concept/GDD,
  naming its path. Existing design remains the source of truth; the build brief
  is a summary. Inspect which GDD describes the whole game instead of inventing one.
- A non-Web engine: select `$game-studio-project-stage-detect`; mention an explicit
  throwaway browser sketch as the fast alternative, without changing the engine.

Otherwise select setup-engine only when no engine is configured and work is no
more than a concept; select project-stage-detect for other existing work. For D's
document-driven prototype suggestion continue the assumptions/path phases; only
an actual direct build/import choice takes A's no-settings shortcut.

For every route continuing to Phase 4, name just this immediate step and say the
full path follows once the assumptions are settled.
