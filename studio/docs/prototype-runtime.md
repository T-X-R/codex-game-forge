# Prototype checks, growth replay and renderer acquisition

Run commands through the pinned launcher, `node .game-studio/run.cjs`. These
operations provide observations and transactions; creative judgment and human
play acceptance remain separate.

## A bounded self-check

`prototype self-check <folder> --keep --json` observes literal Keep pins.
`--checklist` instead enumerates brief items and their declarations. Neither
option plays the game. Default execution requires `--keys <actual-input-log>`;
`--seed` selects the deterministic seed and `--browser` an installed browser.
`--dry-run` previews the aggregate without creating files or starting processes.

One aggregate contains a main replay and two short action/quiet replays with the
same start and seed. The latter stop 60 steps after the observed first play input.
Two completed aggregates are allowed per round. Missing browser/hooks do not
consume a played allowance. A completed main run is counted before response
comparisons, so interruption cannot erase it. Crashes, timeouts and interruptions
retain their actual failure results even if other observations are unassessed.

Raw capture reports, browser logs, screenshots and the summary remain under fresh
`<folder>/evidence/self-check/<id>/` directories. Source bytes and artifact hashes
bind the round. A missing input response is unassessed; a changed screenshot does
not by itself prove correct controls or game state. A targeted later capture is
separate from repeating the whole aggregate.

Inspect the images, then preview `prototype check-record <folder> --boots <result>
--shot <result> --outlines <result> --dry-run --json`. Results use `pass`,
`fail[:reason]` or `not_run:not-assessed:<why>`. Apply within existing scope by
omitting --dry-run. Current-source/current-round checks and original artifacts
are required for execution passes; a manually written self-check.tsv cannot
substitute. The command also checks declarations for every brief/checklist item,
emoji and the nearest-game note. Authored evidence semantics, image suitability,
originality and distinct outlines still require the caller's actual assessment.

For an outlines pass, capture the figures scene with the existing bundled
page-shot.mjs into `<folder>/evidence/figures`, after this round started. Retain
its report, original process attempts and PNG. A report with no successful attempt
cannot establish capture. Record/reset uses one transaction, guarded by a game
lock. Inspect interrupted work before explicit lock recovery; do not blindly
remove the lock or fabricate a passing check-run.yaml.

General `capture` now also accepts `--trace-from-step`, `--quiet-from-step`,
`--bot end|lose` and a project-relative `--bot-source`. A bot and --log are mutually
exclusive. The actual bot is injected only into the temporary copy. --press supplies one key/click after --quiet-from-step; --cap-seconds bounds the
simulation. --audio-seconds requests offline measurement (the driver caps it at
120 seconds); a measurement is not human listening or an audio quality verdict.
--size selects a viewport. An explicit project-local --profile reuses browser
state and must remain separate from game/evidence directories; the default stays
isolated. Saved-key observations alone do not prove persistence across reload.

--cold records screen changed/stopped-working observations and a screenshot,
with optional --previous pointing to a prior project-relative image. Cold output
withholds state/trace/raw-console details, including the saved report/log; failures
retain their exit status. Missing execution or screenshot remains unassessed.
No browser argument-prefix or test-fixture option is exposed through the CLI.

## Lossless growth configuration

`prototype grow <name> --stage copy --dry-run --json` previews the copy and
static configuration extraction. Regular assets include hidden files and nested
dist/node_modules folders. Literal values become data/config.json; comments become
data/config-notes.md. A shared bridge retains live window.CONFIG data. Requested
standard panels move to the shared development panel; custom panels and their
execution order remain explicit, and absent panels are not added.

Computed configuration is unassessed by default. Explicit --evaluate-config can
execute it in a separate bounded Node process; VM is not a security sandbox.
During --dry-run it only reports planned-evaluation and starts no process. Actual
apply inspects every resulting value: functions, undefined, nonfinite numbers or
other data that cannot round-trip through JSON produce config_lost and an empty
copy plan. No partially converted game is installed. Inspect outcome/config and
exit code; source files and existing destination data remain protected.

## Repeatable growth observations

`prototype grow-replay <name> --stage reference --log <actual-input-log>
--output <new-directory> --json` runs the original twice. With no --log it uses
and snapshots the actual BOT.end code. Seed defaults to 1 and --stop-steps to
3600 (must exceed 120). The final two seconds request frame hashes; only actually
emitted frames are reported. A source run ending early does not prove full trace
coverage. The immutable reference retains replay parameters, raw captures and
comparison results. Two equal failures cannot establish repeatability.

For `--stage copy`, `typescript` or `story`, supply that `--reference` directory
and another fresh --output. Build dist-single first; the command plays that actual
build. Later runs reuse the reference seed, inputs, hook mode, bot bytes and step
limit. It refuses incompatible overrides. Ordered source-equivalent observations
and screenshot bytes are compared, excluding nondeterministic timings. Unstable
references still permit recording new observations, but equivalence is unassessed.
Hookless comparison covers screens/errors, not hidden state or human acceptance.

Story compares against the last accepted baseline pointer, or the original if none
exists. An explicit --accepted directory must belong to this exact reference.
Invalid pointers or changed artifacts are reported rather than silently ignored.
After the user's intended-change decision, `prototype grow-accept <name>
<story-directory> --output <new-accepted-directory> --dry-run --json` previews a
new snapshot and pointer update. Apply within scope without --dry-run. An intended
mismatch can become the next baseline while the original mismatch remains intact.
Failed, incomplete, corrupted or unassessed playback cannot be accepted. These
commands neither convert game logic into TypeScript nor manufacture game tests;
follow the full growth Skill for those implementation duties.

## Pinned Three.js acquisition

`prototype vendor <folder> --addon controls/OrbitControls --dry-run --json`
previews destinations, pins, modes and network scope without downloading. Addons
are repeatable paths without .js. Apply with `--allow-network --expect-plan <hash>`
when acquisition is within the agreed task. The hash guards options and existing
destination bytes; it does not claim a preview of content not downloaded yet.

Auto mode uses npm for a classic THREE bundle, with pinned three 0.186.1 and
esbuild 0.28.2, isolated temporary dependencies and disabled install scripts.
Explicit --mode bundled requires npm. Acquisition or bundle failure preserves
existing files and does not silently fall back. Without npm, auto uses served
mode; --mode served can select it explicitly. It downloads pinned local module
and core files plus the licence. Use a local preview server for these ES modules.
Requested addons are explicitly missing in served mode, even though core
acquisition succeeds; inspect warnings and rows before claiming the task complete.

Actual outputs, licence, source/integrity manifest and provenance are written
transactionally and read back. Existing provenance entries are retained with a
reconciliation warning; both upstream sequence and scaffold assets-mapping forms
are supported. Mode switches preserve inactive files and return the selected
wiring. Actual browser loading, local assets, file/offline behavior and rendering
still need relevant execution evidence. No registry publication is performed.
