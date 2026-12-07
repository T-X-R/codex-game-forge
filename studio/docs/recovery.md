# Checkpoints and recovery

Current source builds provide `checkpoint show`, `checkpoint save`,
`checkpoint append` and `checkpoint rotate`. These are
unreleased additions; the `v0.1.0-alpha.0` archive does not include them. Automatic
Stop/compaction Hooks are optional in current development builds; `init`/`attach`
does not configure or trust them. Native host acceptance remains pending. See
the bundled integration guide for explicit setup and artifact contracts.

The coordinator owns `production/session-state/active.md`. Keep a concise
CHECKPOINT region for recovery and longer narrative notes outside it. Saves
replace only the region body, preserving surrounding history and existing line
endings. A legacy file with no markers is retained when a region is inserted;
incomplete or duplicated markers require repair rather than a guessed overwrite.

```bash
node .game-studio/run.cjs checkpoint show --json
node .game-studio/run.cjs checkpoint save --input production/checkpoint-draft.md --expect-hash missing --dry-run
node .game-studio/run.cjs checkpoint save --input production/checkpoint-draft.md --expect-hash missing
```

Use `missing` only when no checkpoint exists. For an existing record, use the
exact `data.sha256` returned by `checkpoint show`. The draft is a project-relative
Markdown file, for example:

```markdown
**Updated:** 2026-11-12
**Branch:** `game/jump-buffer`
**Stage:** Production
**Current task:** Add jump buffering to src/player.js
**Next step:** Replay the late-jump scenario and compare landing state
**Blocked on:** nothing
**Constraints:** Preserve keyboard controls and the 60 Hz simulation
**Decisions:** Buffer input for 100 ms
**Files in progress:** src/player.js, tests/player.test.js
**Evidence:** tests/player.test.js passes; human play review is still pending
**Open questions:** Does the new timing feel too forgiving?
```

Keep `Branch` and `Stage` values to the exact observed names, optionally wrapped
in backticks. Put annotations such as an unborn branch, dirty files or an unchanged
stage in `Evidence` or `Run result`, not in those values: branch comparison reads
the complete field. If no branch can be observed, omit `Branch` and explain why
in `Evidence` rather than recording a guessed branch name.

The CLI records supplied observations; it does not certify the statements in
the draft. On resume, inspect the referenced files and evidence, compare current
Git state and rerun relevant checks. A checkpoint cannot prove a preview server
or a subagent process survived. `checkpoint show` observes Git branch, commit
and dirty state and warns when the recorded branch differs. Missing Git is
reported as not assessed. The preview is capped at 25 lines and 3000 characters;
read `active.md` directly for longer records and narrative. Keep essential
next actions near the beginning.

Save plans check the whole previous file, including narrative, before writing.
They use the same lock, journal, rollback and recovery mechanism as installation.
`game-forge recover --project . --dry-run` inspects interrupted writes; applying
recovery refuses later user edits. Detach preserves checkpoints and evidence.

Each changed checkpoint creates one separate immutable record in
`production/session-logs/events/`. For lifecycle retries, supply the same
`--event-id` and the original input/hash. Reusing an ID for different content is
a conflict; retrying a completed event never rewinds a newer checkpoint. Without
an explicit ID, the operation's input/hash identifies it. An unchanged checkpoint
creates no additional event. These records describe checkpoint saves only; they
do not claim a host hook or a role actually ran.

## Append and rotate narrative explicitly

Use a project-relative UTF-8 draft for additional human-readable notes. Read the
whole-file hash with `checkpoint show`, then preview and apply the authorized
operation using that same hash:

```sh
node .game-studio/run.cjs checkpoint append --input production/notes-draft.md --expect-hash <observed-sha256-or-missing> --dry-run
node .game-studio/run.cjs checkpoint rotate --expect-hash <observed-sha256> --dry-run
```

Remove `--dry-run` to apply the selected operation. Append preserves current bytes
and line endings, closes an unterminated final line, and skips an exact repeated
tail. For a missing file it creates blank STATUS/CHECKPOINT regions and Notes;
it does not invent a task or evidence. Legacy markerless notes remain intact.
Malformed regions or nested marker input are refused rather than guessed.

Rotation keeps every byte through the closing CHECKPOINT line, appends the exact
narrative to `production/session-logs/session-state-<UTC-date>.md`, and resets
Notes with a pointer. At most five narrative lines or only the prior rotation
pointer is a no-op. Missing state is a no-op; a markerless legacy file needs
`checkpoint save` before rotation. No startup or Stop event automatically rotates.

Both operations share optimistic file guards and the installation journal. An
archive conflict prevents changing active state; interrupted transactions use
explicit recovery. `--event-id` can identify a retry with the original hash/input;
reusing it for different content conflicts, while a completed retry never rewinds
new notes. Read and written recovery files are bounded to 4 MiB and valid UTF-8;
over-limit or unsafe paths leave the files unchanged. UTC naming, atomic archive
and state activation, and refusing to rotate a generated pointer improve the
source helper's date/retry behavior without discarding history.

## Optional lifecycle records

After explicit Hook setup and native trust review, SessionStart supplies bounded
observations of effective settings, current Git state, candidate planning files,
source gaps and the saved checkpoint. Candidates and source-marker counts are
not readiness verdicts. Missing/unreadable inputs are visible rather than inferred.

Subagent events record actual supplied identities under `production/session-logs/`;
PreCompact records the received event and checkpoint hash. Stop archives changed
checkpoint bytes and current Git observations without replacing `active.md`.
Recent Git activity is not attributed exclusively to the session. Spawn counts
are observations, not token usage or monetary cost. Turning `features.session_state`
off suppresses this persistence, while explicit child-artifact checks still apply.

Records share the installation transaction lock and bounded conflict retries.
Stable event identities deduplicate repeats. Without a turn identity, compaction
receipts cannot prove unique compactions; child Stop uses message-content
deduplication and reports its limits. No event record proves that all host events
were delivered. A repeated child Stop does not rewrite its original outcome.
The coordinator must still inspect returned artifacts, failures and pending work;
an existing output file alone is not successful task completion.
