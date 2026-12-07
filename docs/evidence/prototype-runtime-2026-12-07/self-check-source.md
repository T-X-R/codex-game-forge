# Native prototype self-check candidate

Private candidate only. Root owns commands, Skill/docs, catalog and canonical integration. Apply `self-check-modules.patch` (5 new files) and `capture-after-import.patch` AFTER the already-delivered prototype-import patch. Capture delta is relative to that private stopSteps baseline, not current shared capture. Do not replace whole shared modules. No shared changes/build, no full regression/browser matrix, no user Git actions.

## Public interfaces and CLI wiring

`inspectPrototypeSelfCheck(project,folder,only='all')` from prototype-self-check.ts / observations module returns read-only rows and explicit executionAssessed:false/qualityAssessed:false. Suggested `prototype self-check <folder> --keep` / `--checklist`, with only=keep/checklist. All mode enumerates Keep pins, brief words, checklist and emoji observations. Does not execute game/config JavaScript.

`runPrototypeSelfCheck(project,folder,{keys,seed?,browser?,dryRun?})` is the actual run. Suggested default `prototype self-check <folder> --keys LOG --seed N [--browser PATH] [--dry-run]`. No robot/tuning loop: main scripted replay, then exactly two shorter replays from the same start/seed to action step+60, one input and one quiet. Driver emits actual playinput; no play input or missing hooks/replay => responds not_assessed. Reports actual changed/same screen observation only, not success/fun/state correctness. Hookless hidden state is not inferred. Main timeout 60 seconds; two short replays use same bounded runner.

`recordPrototypeSelfCheck(project,folder,{boots,shot,outlines},dryRun=false)` performs validated recording and closes the round. Suggested separate `prototype check-record <folder> --boots ... --shot ... --outlines ... [--dry-run]`, or JSON request if preferable. Each accepts pass / fail[:reason] / not_run:not-assessed:<why>; no extra keys and no not-applicable. Dry run returns an InstallPlan plus document; root CLI should render describePlan, not dump base64 read guards. Apply returns document/wrote/roundClosed. The module applies its own plan inside the per-game lock; don't externally apply a previously returned preview plan to bypass record's fresh checks.

Nonzero run exitCode must drive CLI not_assessed/failed status. Pure rows are observations, never automatic game-quality acceptance. CLI/browserArgs must NOT be exposed; it is an internal process prefix solely for portable subprocess fixtures, matching pageShot's existing interface.

## Execution and recording facts

- Immutable run directories: `<folder>/evidence/self-check/<uuid>/{play,response-input,response-quiet,summary}`. Raw capture reports/browser logs/PNGs remain. self-check.tsv is generated from observations; authoring or editing it cannot establish execution.
- Source budget is TWO completed aggregate checks per round, not two browser calls or separate runs for each checklist item. One aggregate includes one main replay plus two short comparisons. Third aggregate refuses before process launch. Counter persisted immediately when main emits completed run without not_assessed, before any response replay, so interruption cannot erase a played main run. No-browser/no-hook run does not consume a played allowance.
- Scoped exclusive evidence/self-check.lock serializes run/record. Interrupted lock requires explicit inspection/recovery; it is never silently broken. Existing shared InstallPlan journal/atomic apply protects counter/latest/report and final record/reset. Latest receipt hash, per-artifact hashes/lengths, exact current round and source fingerprint, seed/log identity and raw log-to-report row agreement are verified at record. Current round receipt must be latest counted played run. Changed code/assets invalidate recording. Human-authored brief/evidence declarations are re-enumerated at record and guarded in the plan.
- Source fingerprint excludes evidence and narrative brief/feel-log/REPORT, allowing declarations after a run; executable game files/assets/config remain pinned. A concurrent game change during a check marks the observation not_assessed, and later record refuses it.
- boots pass requires actual completed/error-free drawn run; crash/nonfinite/badinput/uncaught/blank cannot pass. shot pass needs current-round actual capture PNG. Missing browser is explicit and can only record justified not_run/fail statuses, never pass.
- outlines pass needs actual current-round pageShot artifacts under `evidence/figures/`: report for this index.html with scene=figures, current timestamp, successful process attempt and original stdout/stderr/PNG files. PNG must match the successful attempt. This establishes capture provenance/shape, NOT whether outlines are distinct. Caller still inspects the image. Existing pageShot handles the capture; no second screenshot framework added.
- nearest-game note, brief words, emoji, every Features/First minute/Challenge/Look/Your systems item and Features/system-mark conflicts are revalidated. Source numeric/path evidence rules are retained as shape checks; semantics and claimed measurements remain caller assessment. Missed brief words remain listed even though enumeration is complete. No claim that an existing source file or authored checklist proves runtime behavior.
- check-run/1 explicitly sets qualityAssessed:false and humanAcceptanceAssessed:false, records receipt/source identity and all observed rows, plus limitations. Unavailable artifacts are not advertised as existing evidence.

## Capture additions shared with growth worker

Building on import stopSteps, capturePrototype gains quietFromStep/traceFromStep (nonnegative integer driver quiet/trace), bot:'end'|'lose', botSource (project-relative regular .js), and internal browserArgs. bot and explicit log are mutually exclusive; botSource requires bot. Default bot source is folder/bot.js. It is copied only into temp game as __studio_check_bot.js and injected after driver/before first game script, as original one-shot-run.sh. Existing temp filename conflict refuses, no source/build mutation. Driver BOT.end/lose dispatch is preserved; config is not evaluated by the host. Report records all supplied options; bot report log is null. Growth worker was notified of this exact contract and private path. General CLI may expose --trace-from-step/--quiet-from-step/--bot/--bot-source, never browserArgs.

## Source mapping

All one-shot-check.sh sections read:

- keep_rows → keepRows static pins (same/changed/gone/unpinned/unreadable) and totals, no eval.
- emoji_rows → top-level html/js, bot excluded, first five affected lines/file, explicit brief emoji request exemption.
- brief_words → source term/reference enumeration and shown/missed/unlisted with existing evidence path.
- checklist_rows → original F/L/S document order, appended M/C sentence beats, later exclusion, stand-in/later conflict rows, declaration/evidence validation.
- main run / run budget / lane_rows / shot_rows → runPrototypeSelfCheck actual captures, immediate played counter, source-compatible measurement/scene/end/storage/error/text/browser rows with lane names.
- response input/quiet → identical seed/input prefix, actual first in-play step, stop step+60, actual completed screenshot hashes, no false same for absent hashes.
- overlap AWK → overlapRows deduplication and >=quarter smaller-box overlap observation.
- record → recordPrototypeSelfCheck actual evidence plus source declaration rules, not a TSV-only trust check; source record/reset now transactionally coupled.

Differences are intentional safety/evidence adaptation: immutable raw run directories instead of replacing play.png; current-round receipt/raw-artifact/config checks strengthen source's simple TSV presence gate; existing shared transaction and scoped lock replace unprotected writes; authored visual judgments are still labeled as judgments.

## Actual focused checks

Node 24 path: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node

- `node node_modules/typescript/bin/tsc -p tsconfig.self-check.json`: passed for modules and actual imported dependencies. Final noEmit pass after omitting nonexistent outlines evidence from not_run records.
- `node --test test/prototype-self-check.test.mjs`: 7 passed, no skips. Subprocess fixture runs Node and emits deterministic capture protocol/valid PNG; tests verify actual subprocess invocation, query/quiet/trace/bot input, current artifact integrity, budgets, false-pass refusal, static enumerations and figures attempt consistency. This is NOT real Chromium, gameplay, human observation or B/C host acceptance.
- `node test/prototype-self-check-parity.mjs <one-shot-check.sh>`: Keep and checklist normal fixtures match retained source rows. Initial parity harness trimmed a final empty TSV column; corrected newline-only trimming, then both passed. Bash parity remains outside portable *.test.mjs.
- No repeated whole-package or unrelated tests. Actual browser/game visual acceptance remains a relevant later gap, not implementation readiness evidence.
