# A-RUNTIME readiness review — installation, configuration and public CLI

Read-only audit, 2026-12-07. Observed HEAD: `45623be`. Scope: T02–T13, T20, T23–T25. No shared edits, builds, new test execution, browser/engine probes or publication. Prototype and retained helper/Hook/rule source audits were not repeated. Existing evidence below is historical scoped evidence, not a new full-suite pass on this HEAD.

## Concrete remaining implementation work

### R1 — T10 doctor omits dependency/capability observations

`toolkit/src/setup-commands.ts:83–91` returns runtime, onboarding home, Hook/instruction observations and fixed unknown role/desktop states. It never observes the configured engine or browser. Thus a project declaring a nonexistent editor path, or a machine without Chromium, gets no corresponding diagnostic or remedy. This is missing implementation against T10 and plan command `doctor`, not merely missing live acceptance.

Minimum repair: add read-only configured engine/executable and browser discovery observations with provenance and actionable missing/unknown reasons. Reuse existing engine settings and `capture.ts` executable/browser lookup; do not launch editors or equate executable presence with tested capability/license/version. Preserve installed/configured/trust/executed distinctions. Fixed unknown native-host states are honest and need not become synthetic successes.

Source-based reproduction: run `doctor --project <initialized game with engine.path pointing at a missing file> --json`; the output shape has no engine or browser entries. This reproduction was not executed in this audit.

### R2 — T02/T07 local launcher reports the wrong status for a lock

`studio/codex/run.cjs.template:34–40`: `busy` causes exit 4 and `INSTALL_LOCKED`, but `status` is always `not_assessed`. The shared `contract.ts` maps exit 4 to `blocked`; global dispatch does that correctly. A client can therefore classify the same project lock differently depending on its entrypoint.

Minimum repair: `busy ? 'blocked' : 'not_assessed'`; focused launcher assertion for install/transaction/recovery lock and ordinary missing runtime. Existing Hook launcher tests test a synthetic blocked envelope, not this actual launcher branch.

Source-based reproduction: an attached project containing `.game-studio/install.lock`; invoke `node .game-studio/run.cjs status --json`. Expected blocked/4; current source emits not_assessed/4. Not executed here.

### R3 — T02 leaf help breaks the JSON contract

`toolkit/src/cli.ts:58–59` prints text for leaf help regardless of `values.json`, unlike global help at lines 45–47. `game-studio version --help --json` is a finite accepted invocation that returns non-JSON stdout despite plan §Common behavior's one-result-object requirement.

Minimum repair: generate structured leaf-help output from the existing command metadata when `--json` is present; keep normal text help. Add one JSON leaf-help assertion beside existing schema/help tests. No new metadata registry needed.

### R4 — T04/T08 recovery selects cwd rather than the nearest initialized game

`toolkit/src/setup-commands.ts:63–65` passes `resolve(values.project ?? '.')` into `recoverInstall`; it bypasses `resolveProject`. `install.ts:158–209` examines only that directory and returns an empty successful recovery when no local journal/lock exists. In an attached game's `src/` directory, `recover --dry-run --json` therefore reports the source directory with no changes while the actual game's interrupted transaction remains pending.

Minimum repair: when no explicit project is given, select the nearest initialized game, while retaining an explicit directory path for first-install recovery before normal project markers exist. Do not search past a nested repository boundary or silently recover an arbitrary ancestor. The exact fallback for an interrupted first attachment should remain explicit and tested. Current installation recovery unit coverage exercises direct root arguments, not this CLI selection boundary.

### R5 — T24 restore/upgrade child processes bypass cancellation handling

`toolkit/src/runtime.ts:133–138` and `toolkit/src/upgrade.ts:90–106` use promisified `execFile` directly. They have timeouts, but no parent SIGINT/SIGTERM handler or process-tree cancellation. The toolkit's `runProcess` has those mechanisms, but neither path uses it. A signal delivered to the CLI process alone can terminate the parent while npm continues; restore's package restoration/lock release or upgrade staging cleanup is then not awaited. A normal subprocess timeout is converted to generic unavailable (3), rather than the declared timeout (124).

This is a source-confirmed missing cancellation path, not a claim that a native Windows experiment ran. Minimal focused follow-up: controlled npm child fixture with a descendant, signal only the CLI parent, observe termination and preserved active pin/files; timeout fixture must preserve the typed exit. Reuse/extend the existing process helper narrowly to retain cwd/env/bounded output; do not introduce another runner or change upgrade transaction design. Actual OS-level process-tree behavior remains B/C acceptance even after wiring is implemented.

## Implemented contract / evidence map

| Task | Current implementation and focused evidence | Remaining classification |
| --- | --- | --- |
| T02 | `contract.ts`, command metadata, `cli.ts`; `cli.test.mjs` covers one result, invalid command/flag, help/schema metadata. Installed archive version/schema/errors exercised by packed smoke. | R2/R3; otherwise implemented core contract. Do not infer frozen cross-version API guarantees from package version alone. |
| T03 | Private `@t-x-r/game-studio` archive, bin, Node 24–26 metadata, canonical build/resources, no npm lifecycle install scripts. | Implemented; supported OS/client acceptance separate. |
| T04 | `project.ts`, `config.ts`, derived/legacy settings, config init/set/migrate. Nearest initialized root and Git boundary, local whitelist, explicit false, rigor-only-when-absent, source provenance and parse failures. `project.test.mjs`, config/migration tests; workflow-runtime integration records 7 config-init passes and actual installed command. | R4 limited to recovery entrypoint; no general configuration implementation gap found. |
| T05 | `resources.ts` resolves packaged resources, rejects unsafe paths/symlinks; build includes canonical Skills/roles/studio only. Latest prototype evidence compares 732 compiled/resource members and 104 installed resources. | Implemented; latest archive evidence is scoped, not full acceptance. |
| T06 | `skills-setup.ts` uses owned transactional setup/removal, isolated home/CODEX_HOME, one onboarding Skill. `attach.test.mjs` has preview/idempotence/remove; packed smoke invokes setup/remove. | Implemented; natural-language trigger positives/negatives in both hosts are B/C. |
| T07 | `runtime.ts`, local launcher, generation pointer, global single-hop dispatch, exact pins, scripts-disabled explicit restore/offline/local archive. `runtime.test.mjs`; runtime-upgrade evidence and packed single-hop/generation restore checks. `npm-path.test.mjs`: 6 focused passes in workflow batch. | R2 and restore part of R5; old global-version metadata swap verifies dispatch but is not every possible changed command schema. |
| T08 | `install.ts` ownership/hash plans, journals, exclusive locks, before-images, conflict-safe recovery, binary guards. `install.test.mjs` and binary transaction tests; 38 affected install/upgrade tests in 2026-12-03 evidence. | Implemented mechanics; R4 CLI selection. OS crash/power-loss durability not promised. |
| T09 | Shared `planAttach` for init/attach; config parse before write; explicit legacy migration; managed instruction blocks; preserve game deps/unrelated files. Attach tests include existing project, Unicode/new dir, pin mismatch and legacy-preservation cases. | Implemented; native reopen/discovery acceptance remains separate. |
| T10 | Runtime, Hooks and explicit instruction inspection exist; trust/execution are not inferred. Hooks/helpers evidence records actual installed launcher/setup/remove behavior, not host trust. | R1. No need to invent a host execution observer to eliminate honest unknown states. |
| T11–T13 | Reuse prior source audit and `prototype-runtime-integration-2026-12-07.json`: import, references, capture, replay, configuration migration, ZIP32/64, share/scaffold, actual archive command checks and exact payload comparison. | No repeated audit performed. Latest focused groups passed with retained earlier failures/corrections; browser rendering/human play remain B/C. |
| T20 | Content validators, inventory/catalog reconciliation, actual command-example validation, 75 workflow / 49 role / 3 alias accounting; negative metadata, resources, omissions, stale syntax and command fixtures. Latest lint passes in workflow/prototype evidence. `--complete` still means declared verified evidence and is intentionally not A-READY. | Implemented validation mechanics; pending behavioral/catalog promotion is not missing validator functionality. |
| T23 | Engine descriptors/roots; atomic setup + mirror; literal configured executable precedence; Godot scaffold/import; explicit editor-owned Unity/Unreal creation; configured OS-aware test/build/smoke; engine suite handles preparation, independent Web halves, XML/zero-test/exit semantics. | No new missing adapter operation found in this bounded review. Godot-only import verification is explicit; Unity/Unreal use actual configured editor/build/test workflow, not a fabricated generic import. Native engine/license/build evidence remains B/C. |
| T24 | Node fs/path APIs, shell:false argv processes, platform-aware configured-shell wrapper; portable npm CLI lookup; CI matrix Windows/macOS/Linux Node24 + Linux26; spaces/Unicode/CRLF fixtures. | R5 cancellation wiring is implementation work. Native CI/Node26/OS results are acceptance, not assumed current passes. |
| T25 | `upgrade-archive.ts` + `upgrade.ts`: exact archive/package/schema/version validation; read-only preview; isolated scripts-disabled stage; byte/lock/CLI verification; ownership/pin/pointer activation transaction; retirement restore; conflict protection; generation-aware restore/detach. | Core complete; R5 process lifecycle. Rollback means failed/interrupted integration recovery; arbitrary version downgrade deliberately refuses. |

## Evidence actually consulted

- `docs/evidence/runtime-upgrade-2026-12-03.json`: 38 focused, historical 543 full tests and real archive install/upgrade/restore/detach, macOS Node24.22.3. Historical full test is reused evidence only; this audit did not repeat it.
- `docs/evidence/hooks-helpers-integration-2026-12-03.json`: 100 affected cases, installed fixture event routes/setup/remove and 613 byte matches; native dispatch/trust not assessed.
- `docs/evidence/workflow-runtime-integration-2026-12-07.json`: 55 canonical focused tests across the scoped batch (15 suite, 6 npm discovery, 7 config-init etc.), build/type/content, actual installed workflow commands and 718 archive matches. Candidate generic-run checks are separately attributed reused evidence.
- `docs/evidence/prototype-runtime-integration-2026-12-07.json`: successful final scoped groups, actual installation/command checks and 732 exact archive members. Overlapping groups are not summed into a fictitious unique test total.
- `docs/evidence/engine-path-2026-11-13.json`: configured path precedence/dry-run/no shell expansion, focused candidate tests and historical integrated/packed results; limited actual Godot observation.
- `docs/evidence/setup-engine-content-2026-11-13.json`: complete mapped setup resources and installed reference closure; not native full workflow acceptance.
- Current tests were read for assertions, not executed or reported as newly passing.

## Smallest completion sequence

1. Fill R1 read-only diagnostics and repair R2/R3/R4 public boundary behavior; use a small focused CLI/launcher/discovery group.
2. Wire R5 cancellation for existing install processes and run only its meaningful isolated process fixtures plus directly affected installer tests.
3. Record A-RUNTIME ready once those changes and the other owners' A inventories are integrated. Then run the single planned Phase B core campaign. Keep host trust/discovery, native OS/editor/browser behavior and human acceptance in their proper B/C lanes.

No reason found to rewrite the installer, configuration resolver, ownership transaction, engine adapter architecture or CLI framework. No new npm publication or repository action is necessary to implement these fixes.
