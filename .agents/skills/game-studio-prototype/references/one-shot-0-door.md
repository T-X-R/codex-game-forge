# Bring an existing game in unchanged

An actual source file/directory is read only. Never move, edit or delete it. A copy
is the working game. Accept `--from <path>` or a clear request to bring a game in.
Use [runtime](runtime.md) and the installed `studio/docs/prototype-io.md` contract. The native import commands replace the former Bash door helper.

## 1. Look before copying

Inspect the actual path and, for paths inside this game root, `game read <path>
--json`. Read its observations and relevant HTML/script/assets, not its appearance
alone. External source inspection uses available read-only filesystem tools; never
pretend the CLI accepts an out-of-root game-read path.

Classify from evidence:
- Standalone HTML/script game: original page title → valid 1–40-character slug;
  inventory intended relative files, bytes and SHA-256, omissions/reasons, and
  files over 50 MiB. A lone named HTML page maps to index.html in the new copy.
- Engine/tool export (Godot, Unity, Construct, Twine, etc.): use section 6. Identify
  the actual marker; a library mention alone is not proof of an engine export.
- Existing Web project with its own package/build: preserve it, explain the
  `game-studio-setup-engine` Web adoption handoff and stop this import route.
- No recognizable game/script/page: name what's missing and request the actual
  source. A folder with a differently named page can be reselected as that file.

`prototype inspect <source> [name] --json` observes classification, intended files,
source bytes and omissions. `prototype import <source> [name] --dry-run --json`
previews the same native single-page/directory/export route. Hidden and dist files
are preserved; .git, node_modules and reported OS metadata stay in the source.
Unsafe entries are refused. A plan is not proof of copy identity or playability.

## 2. Copy and baseline decision

Show title, source/destination, counts/size, omissions and large files. Resolve the
combined copy/commit/tag decision only if it is not already authorized: Bring it in
as `prototypes/<name>/`, unchanged, tagged `baseline/<name>`; or Not now. With no
Git offer initialize-and-import, import-without-Git, or Not now. Keep original
in-place even when it lives inside this project.

Apply the previewed `prototype import` within the accepted scope. The source is
read only, and the exclusive copy plus tracked attributes use one transaction.
If required paths cannot safely be represented, stop with that concrete blocker.
Do not silently omit a dependency or change the source to fit the importer.

Compare every intended source/destination SHA-256 before proceeding. Preserve
existing `.gitattributes`; scoped no-transform attributes for imported paths must
not override unrelated rules. If committing, ensure both working-tree and stored
Git blobs retain original bytes (including binary and line endings). Commit only
the copied game's paths, tag only a free `baseline/<name>`, then verify hashes
again with `prototype verify <name> <source> --json`. A differing/missing file stops the door; no repair of the original. Without
Git say the original is the backup and there are no Git checkpoints.

## 3. Untouched observations

Read the game's real start/move/action controls. Use `prototype baseline-capture
<name> --start <actual-start-log> --play <actual-play-log> --json`; it records exact
inputs and four fresh captures: first screen, after start, after 10 seconds and
30 seconds of play. Each runs in a temporary copy/profile, hookless with explicit
instrumentation limits. General focused captures also support `--stop-steps`.
Do not inject a new game-state hook into the imported original or copy without
that change decision.

Inspect all four actual images and logs. A blank first screen may await input;
record it rather than inventing visible content. Preserve untouched errors as
baseline defects. Unavailable execution or an unobserved screen stays NOT ASSESSED.
Keep baseline immutable; later iteration captures use new directories.

Use `prototype record <name> <source> --dry-run --json`, then apply to create missing byte/provenance records. Supplement `evidence/door.md` with observed facts: actual source, classification, copy plan/omissions,
every original/copied file hash, controls/input traces, baseline evidence and
limits, Git tag/commit only when real. Add provenance records without overwriting
an imported file of that name; if it already exists preserve it and use a named
sidecar or additive nonconflicting entries. Do not overwrite imported brief/evidence
files either: resolve record collisions before the relevant writes.

## 4. Brief and card

Use the actual installed `game-studio-reverse-document` from-a-game workflow,
sections 1–6, against this copy. Its read-only observations plus actual source and
runs inform the brief; mark [x] only with evidence in door.md. If unavailable,
state the missing workflow and draft title/raw user words with Features left for
confirmation; never invent a complete reverse-document result.

Show the following, omitting empty lines:

```text
<Pitch> · <Genre> · Controls: <actual controls>
Brought in: <source> → prototypes/<name>/ (<count>, <size>) · <actual baseline tag or no checkpoint>
Made with: <observed HTML/JavaScript/library/runtime>
Has: <evidenced [x] Features> · Next: <[ ] Features or ask for next change>
Keep: tell me what you love about it, and I'll preserve it
Origin: unknown for <count> files; identify actual origin when known
Fan game: <named material observed; provenance/rights unresolved, preserve attribution>
Not read: <each unread source and why>
Checked: <four actual observations> · not assessed: <limits>
Writes: <actual brief/provenance/evidence/attributes paths and same-game main brief>
```

Resolve Looks right/Change something for an inferred brief unless the actual
same result is already approved. Write the own brief, and main brief only under
the same-game/safe-old-copy rule. Commit only newly authorized metadata paths
when Git scope permits. No blanket conclusion that a fan game may be published
or sold; a mere mechanics reference needs no fan-game label.

## 5. Provenance

Every imported file retains SHA-256 and initially `origin: unknown`, unless
actual supplied provenance establishes otherwise. A user statement may identify
`ai` plus actual tool/model when known, `you`, `cc0` or `licensed` with actual
source/licence. Never infer a licence or creator from an asset filename. Keep
original imported provenance and record the source of later corrections.

## 6. Engine/tool export

Explain that edits to generated exports are lost on re-export. Resolve bringing
it unchanged into a new `references/<name>/` as a remake reference. This requires
an explicit safe copy plan; native prototype import targets prototypes only and
is not an export-classification command. No baseline tag or config.js extraction
offer on this route. Capture/inspect the first screen using actual supported
preview/capture/browser controls; name unavailable rendering.

Read visible/readable material (such as Twine passages/Bitsy text), draft a brief,
then offer Remake it here through the one-shot card. To continue a Godot/Unity
game itself, request its actual project and use setup-engine, not the generated
export. Never claim the remake is the original project.

## 7. After import

Optional tuning extraction is a separate decision after the brief: move actual
speeds/damage/timings into config.js entries with value/min/max/step, preserve
seed only if the game already has seeded randomness, and add live reads/panel
only when requested. This is iteration 1; baseline remains unchanged. Run all
four recorded baseline traces again and compare actual state/screens/errors;
resolve unintended differences before accepting extraction. Missing comparisons
mean equivalence NOT ASSESSED, not four claimed "same" results. Declined sliders
are not offered again until requested.

Continue [change](one-shot-4-change.md) and optional [growth](one-shot-5-grow.md).
If the user has actually played this imported game, reuse that fact; importing
alone is not proof they played it. `baseline/<name>` means the untouched copy.
The door does not change project.yaml or install window.game automatically.
