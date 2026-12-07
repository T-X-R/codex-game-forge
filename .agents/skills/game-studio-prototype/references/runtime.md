# Runtime, ownership and evidence

Use the actual game root and `node .game-studio/run.cjs`; inspect `--help` and
`doctor --json` for its pinned capabilities. Resolve settings with:

```sh
node .game-studio/run.cjs config get --json
node .game-studio/run.cjs config get engine_values --json
```

Read `data.settings`, values, sources and warnings. Resolve review_mode, workflow,
automation and always-ask independently; a requested review override affects this
run only. Project AGENTS.md and any existing `docs/technical-preferences.md` supply
project preferences, not an engine inferred from template text. Verify changed
engine APIs against the actual pinned version at use time.

Shared resources are read through `resource path <resource> --json`, using the
returned `data.path`, or `resource read <resource> --json`:
`studio/templates/game-brief.md`, `studio/docs/templates/prototype-report.md`,
`studio/docs/director-gates/cd-playtest.md`, `studio/docs/recovery.md`.
Skill-local references resolve relative to this Skill's directory; the genre
index/sheets are under `references/genres/`. These retained domain hypotheses are
proposed studio defaults, not newly verified research or guarantees of capability.
A sheet's later-system labels describe intended scope; availability must be checked
at use time. Never promise a current platform/library feature from an old citation.

## Guided execution

A request to build an agreed scope authorizes its game files, brief, observations,
evidence and checkpoint. Resolve missing creative decisions and actual always-ask
categories; reuse decisions already supplied. The old per-file permission loop is
replaced by this scope authorization. An explicit read-only request still forbids
writes. Autonomy cannot manufacture human play, creative verdicts, changed Keep
acceptance, engine migration, Git publication or independent director approval.
Build this agreed brief may already be authorized; do not ask again in that case.

This session implements the one-shot by default. Delegate only when requested or
required by the selected workflow and actually supported by the host; use a real
available role and bounded file ownership, preserve other workers, and collect
results. Model/effort changes require an explicit selection and actual API support.
A separately required full-mode creative review uses the real native
`game-studio-creative-director`; missing review is NOT ASSESSED, not a self-review.
Engine implementation uses the project's selected language and actual tools;
missing access may require a human engine run. Do not downgrade to a plan silently.

Existing user work is preserved, including evidence files. Commits/tags/init use
existing Git authorization or a concrete remaining decision. Inspect status/diff,
commit only intended paths even with unrelated staged files, and never overwrite
an existing tag. Undo only this iteration's edits. Restore across uncommitted user
work needs a decision preserving those edits. Never change Git identity or publish
from this workflow alone.

## Available operations

All lines below run from the game root, prefixed by `node .game-studio/run.cjs`:

| Operation | Actual contract |
| --- | --- |
| `prototype scaffold <name> --title "Title" --question "Question" --dry-run` | Preview a new exclusive `prototypes/<name>` directory; apply without --dry-run within scope. Existing directory is a conflict, not overwrite. |
| `prototype import <source> [name] --dry-run` | Preview single HTML/game/export import and intended source bytes; apply within scope. Hidden/dist assets are retained, source omissions explicit, no Git commit/tag automatic. |
| `game read <path> --json` | Read-only HTML/folder observations; no execution or quality assessment. Use with prototype inspect for source evidence; no quality assessment. |
| `check prototypes/<name> --json` | Classic-script inspection; not browser or module validation. |
| `preview prototypes/<name> --json` | Foreground localhost preview; stop when no longer needed. |
| `capture prototypes/<name> --log "Enter ArrowRight:1.5 wait:1" --seed 7 --output <new-evidence-directory> --json` | Temporary-copy deterministic replay, report/browser log/PNG. Space-separated tokens. --hookless for an import without window.game, with CSS-animation/worker/pointer-lock limits. |
| `prototype tune <folder> --json` | Observe static literal slider values without executing configuration. |
| `prototype tune <folder> --input <request.json> --dry-run --json` | Preview panel changes and obtain planHash; apply with --expect-plan. Inspect every row: skipped/moved/pick/unreadable values are not applied. |
| `prototype tune-add <name> --dry-run --json` | Preview missing tune.js; apply with --expect-plan. Existing panel stays unchanged; index.html wiring remains an explicit game edit. |
| `prototype inspect <source> [name] --json` | Read source classification, file hashes/size and omissions. |
| `prototype verify <name> <source> --json` | Check actual raw baseline-tag blobs after authorized Git baseline creation. |
| `prototype record <name> <source> --dry-run --json` | Preserve existing records and preview missing provenance/byte facts; never assert a nonexistent baseline. |
| `prototype baseline-capture <name> --start <log> --play <log> --json` | Four fresh hookless observations; --check reuses baseline inputs and requires new evidence. |
| `references save <local-image> --dry-run --json` | Byte-preserving reference import and deduplication; inspect every partial outcome. |
| `package zip <build-folder> --output <archive.zip> --dry-run --json` | Preview an actual ZIP32/ZIP64 archive; apply with --expect-plan and read back all entries/CRC/hash. |
| `prototype self-check <folder> --keys <log> --seed 7 --json` | One aggregate check with main play and two short action/quiet comparisons; two completed checks per round. --keep or --checklist reads declarations only. |
| `prototype check-record <folder> --boots <result> --shot <result> --outlines <result> --dry-run --json` | Validate current-round evidence and declared judgments; apply to record/reset. Visual quality still requires actual inspection. |
| `prototype vendor <folder> --addon controls/OrbitControls --dry-run --json` | Preview pinned dependency acquisition; apply with --allow-network and --expect-plan. Served fallback explicitly lacks requested addons. |
| `prototype grow-replay <name> --stage reference --log <log> --output <new-evidence-directory> --json` | Runs reference twice; copy/typescript/story consume --reference with frozen inputs and compare actual evidence. |
| `prototype grow-accept <name> <story-evidence-directory> --output <new-evidence-directory> --dry-run --json` | Explicitly select an intended-change baseline; original mismatch remains unchanged, failed playback is refused. |
| `prototype grow-check <name> --json` | Read guard; complete growth is in grow.md. |
| `prototype grow <name> --stage copy --dry-run --json` | Copy stage only, never complete growth. |
| `package prototypes/<name> --output <new-project-relative-directory> --dry-run` | Preview export excluding working files and tune.js; apply then verify output. It rejects unresolved tune.js references and output within the source folder. |

Resolve `studio/docs/prototype-io.md` for import, reference-input and ZIP boundaries. Never call a retained Bash helper. For a scene/query, viewport or full-render
observation, resolve the already bundled `studio/scripts/page-shot.mjs` with
`resource path`, then invoke its returned path:

```sh
node <resolved-page-shot.mjs> --project . prototypes/<name>/index.html <new-evidence-directory> --query 'scene=look' --size 960x540 --full
```

This observes the actual page without injecting replay controls. Use `--profile`
only for a deliberate project-local persistence check; the default uses a fresh
isolated profile. `--software`, `--wait`, `--file-access` and `--once` follow that
helper's help, not capture's flags. File access is for an existing trusted local
build; it does not fix root-relative asset URLs. Record actual PNG, console,
viewport and rendering options, and distinguish screenshot capture from replay
or visual acceptance. Missing browser observations remain NOT ASSESSED.
Capture also accepts --press with --quiet-from-step, --cap-seconds,
--audio-seconds (offline measurement, not listening), --size, and an explicit
project-local --profile kept separate from source/evidence. --cold with optional
--previous emits only screen-change/stopped-working observations and PNG, without
state/trace/raw console output; failed or missing observations remain explicit.
Capture's text/state/storage rows are observations, not universal UI or save
correctness. Source `saved` shows storage activity, not persistence across reload.

Use the native self-check and check-record operations described in
[the small check](one-shot-2c-self-check.md). They enforce the two-check round,
compare actual action/quiet observations and validate current evidence before
recording. They do not decide visual quality, checklist semantics or human play
acceptance. Authored TSV/YAML cannot replace the original runtime artifacts.
Resolve `studio/docs/prototype-runtime.md` for evidence, replay and vendor contracts.
The tune request is JSON with `schemaVersion: 1`, `lines` containing each actual
panel-output line, and optional `why`, `said`, `widen`, `today`. Set `said` only for
a direct user value and `widen` only when range widening is authorized. Read values,
preview, inspect rows, then apply with that planHash. These are concurrency checks,
not extra approval prompts. The static parser never evaluates config.js; complex
expressions, duplicate keys or ambiguous literals remain unassessed intact.
Changed numeric spans and feel-log records share one recoverable transaction.
Other-game blocks change nothing. String picks remain explicit source edits.
The requested panel uses [the retained local template](templates/tune.js) through
`tune-add`; wire and verify it in the actual game after adding. Copy success does
not demonstrate browser behavior or clipboard support.
Vendoring uses `prototype vendor` with pinned Three.js/esbuild versions and actual
acquisition. Bundled mode supplies a local classic script; served mode supplies
local ES modules and requires preview. Inspect missing-addon rows and provenance
warnings. Dependency acquisition does not prove offline game or browser behavior.

## Checkpoint

Use `checkpoint show --json`, inspect the actual `data.sha256`, branch and active
task, then read the relevant full checkpoint region if the preview is capped.
Prepare one unique project-relative Markdown draft with concept/question/path,
phase/scope, decisions, real evidence and next action; preview
`checkpoint save --input <draft> --expect-hash <actual-sha256-or-missing> --dry-run`
and apply without --dry-run. Remove only this draft afterward. A conflict requires
rereading/reconciling, not bypassing the hash. Spike completion restores the prior
actual task through the same operation; preserve unrelated narrative/history.
