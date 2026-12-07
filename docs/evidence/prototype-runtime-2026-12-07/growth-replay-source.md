# Growth replay and explicit acceptance candidate

Candidate: `candidate/toolkit/src/grow-replay.ts` and `candidate/toolkit/test/grow-replay.test.mjs`.

Read all 469 lines of retained `.claude/scripts/one-shot-grow.sh`, existing grow-check/grow-copy/capture/prototype/engine-setup, and S040 `references/grow.md`.

## Existing duties reused

Guard remains `inspectGrowth`; source copy/scaffold remains `planGrowthCopy`; build and TypeScript conversion remain their actual existing commands/workflow; configuration/engine record remains `engine setup` with resolved Web/Vite metadata and readable preferences. This candidate does not duplicate those modules, install npm dependencies, change game source, perform commits/tags, or claim instructions constitute execution.

## API for root command wiring

- `replayGrowth(project, name, stage, {output, reference?, accepted?, seed?, log?, hookless?, stopSteps?, browser?, timeoutMs?, dryRun?})`.
- `stage`: reference, copy, typescript, story. Reference uses `prototypes/<name>` twice. Other stages use built `dist-single` only; the caller must actually build it first.
- New reference defaults: seed 1, stop 3600, trace starts stop minus 120. Stop must exceed 120. With no log, uses original BOT.end; no bot and no log means NOT ASSESSED.
- Later stages require `reference` evidence directory and reuse its exact seed/input/hook/stop settings. Supplying different values is rejected; no silent stimulus change. `accepted` applies only to story and must be a compatible verified accepted directory.
- Story defaults to the last accepted pointer at `production/qa/evidence/grow-<name>/accepted-baseline.json`; without it compares the reference. Malformed/stale/cross-reference pointers are not silently consumed. Explicit accepted directories still undergo reference/hash/result checks.
- `acceptGrowth(project,name,storyDirectory,output,{dryRun?})` stores a new immutable accepted snapshot and updates only the protected pointer in the same existing applyInstall transaction. It returns plan; root should use describePlan and omit raw base64 payloads from normal output.
- Accept is an explicit action reflecting the caller's authorized intended-change decision. Valid story playback may differ from its baseline; acceptance preserves the original mismatch and exit code while making that behavior the next comparison target. Actual failed/incomplete/unassessed playback, missing screenshot, changed evidence, unstable reference or unassessed comparison cannot be accepted.
- Exports `normalizeGrowthRows` / `compareGrowthEvidence` for focused deterministic comparison.

## Source replay/accept duties

| Source | Native behavior |
| --- | --- |
| `replay.args`: stop/log/hookless recorded for later calls | immutable replay.json + parameters in growth.json; seed is also explicit and frozen |
| reference plays twice, stores first plus repeat and `exact` | reference/reference-repeat capture directories with reports/screens; full observations and first ordered difference stored in growth.json |
| `--bot end` fallback and copied bot for grown built game | reference bot bytes snapshotted inside its evidence directory; capture's botSource injects that same snapshot only into temporary games for original and later built replay |
| final two seconds `--trace stop-120` | public capture traceFromStep + stopSteps; actual emitted frame count recorded, early termination limitation explicit |
| normalizer ordered scene/state/frame/screen/end/left/noexit/stuck/crash/error/playinput/nonfinite/staged/recovered/norecover/badinput, uncaught count, done first five columns | matching native normalizer; browser/timestamps/file paths excluded; short/empty runs produce a real first-difference rather than AWK empty-first-file ambiguity |
| copy/typescript compare reference, story compares last accepted or reference | corresponding stage selection, persisted pointer, explicit baseline identity and per-record hash validation |
| no reference, missing built game, no browser, nonrepeatable reference → not assessed | typed prerequisite errors or durable unavailable capture result; unstable references still allow recording current game screenshots/errors, but comparison remains null |
| run row, error count, crash/error/uncaught, match/was | capture records with raw exit/hash/reason, errors, rowsMatch/screenshotMatch/firstDifference {was,now}; actual failed/absent runs cannot yield equality success |
| accept copies last story rows/screen | new snapshot copies actual capture report and screenshot plus original story provenance; same transaction updates pointer; previous evidence is not overwritten |

## Explicit host adaptations / corrections

1. Source overwrote named reference/story/accepted files. Native output directories are fresh; references and accepted snapshots remain immutable. Only the accepted pointer is intentionally updated with a before-image conflict guard.
2. Capture reports/screens are hashed and revalidated. Baseline identity includes the original reference manifest hash. Saved bot bytes are immutable replay inputs, so editing the prototype bot cannot silently change later stimuli.
3. Screenshot bytes are compared in addition to source's ordered normalized screen/frame rows, as required by current S040. Differences remain observations, not reasons to silently edit references.
4. Two equally failing, incomplete or missing runs do not establish repeatability. Runtime errors, nonfinite/badinput/botfail and positive uncaught rows prevent acceptance. A story with only intended behavioral differences can be explicitly accepted without changing its original mismatch result.
5. Hookless matching is labeled recorded screens/observations only; hidden state and human play acceptance remain unassessed. Frames are counted only when actually emitted; an early-ending run may not reach requested trace start.
6. Native result exit: 0 completed comparison matches; 5 mismatch/actual error; 3 unassessed; 124/130 retained timeout/interruption. Source Bash used zero for most observation output, so consumers should inspect comparison and capture results rather than translating code 0 into full game acceptance.

## Dependency and integration boundary

Requires the coordinated capture public options `stopSteps`, `traceFromStep`, `bot`, `botSource` from `/private/tmp/game-studio-self-check-bxr1qiau/toolkit/src/capture.ts` (private tested hash f5b7abde437c6f659d0bef2d1f5722e3a15ddc6d6911e633e3c9eabe75f6d9af), plus the import candidate's readImportFiles already used by that capture. No capture source is included/owned here. Root owns combined capture integration and commands/docs.

## Focused evidence

Private TypeScript compilation PASS. Eight focused tests PASS, zero skips on current macOS/Node24 (`focused.log`). They cover source row normalization, two-run stability, immutable parameters and source, unstable-reference observation, BOT snapshot/temp injection, intended-change acceptance and automatic accepted pointer, failed/missing/tampered evidence refusal, transactional pointer conflict, dry-run/no-input/missing build/cross-reference handling.

Tests execute a tiny deterministic fake-browser child through the real capture process/copy/report API. It verifies arguments and temporary injected bot, emits controlled observation rows and screenshot bytes. This is orchestration/data-contract evidence, not actual Chromium rendering, visual/gameplay acceptance, engine QA, or Windows execution. No full browser/native matrix was run.
