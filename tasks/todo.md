# Codex Game Studio implementation tasks

> Historical implementation and verification record retained in Codex Game Forge.
> Source commits and release links below identify the original test snapshots;
> they are not commits or releases of this fresh repository. See [README](../README.md)
> for the current name, command and installation instructions.


Status: **The complete migration, integrated core, representative acceptance and
GitHub delivery are complete as of 2026-12-07.** T28 / C5 / C-DELIVERY are closed
by the published alpha.1 archive and public-install/template evidence. This does
not certify every engine, GPU, professional-domain or human-play case.

Requirements and interfaces: [plan.md](plan.md)
Source identities: [migration-inventory.md](migration-inventory.md)
Current item results: [migration acceptance](../docs/migration-acceptance.md)
Observed results and retained history: [implementation status](../docs/implementation-status.md)

## Execution rules

- Preserve the owner-approved order: A implementation, B integrated core, then C
  relevant gaps and delivery. Plan §10 governs required representative evidence
  and test triggers; old expanded specifications are a coverage pool.
- All original capabilities and source identities remain in scope. Checkboxes
  below mean applicable migration acceptance, not only files implemented and not
  a claim that every retained source case passed.
- Reuse valid evidence; rerun only affected assertions after a change, failure or
  required gap. Documentation-only reconciliation needs consistency review, not
  another runtime or engine matrix. Preserve original failed attempts.
- Parallel workers own disjoint paths; the coordinator owns catalog, integrated
  builds and release identity. Never overwrite another worker's changes or edit
  generated runtime/resources manually.
- Owner: T-X-R. Deliver GitHub source and an installation archive; npm registry
  publication remains deferred. Release authorization does not authorize new
  Hook trust, unrelated messaging or game publication.

## Current execution queue

No required migration or delivery work remains. Version `v0.1.0-alpha.1` is
published from source `929927682b0c702cd7e209427d6ba5e1e50b639f`; main contains
merge `3375ea43dcd55a8e383386403455535a1de4ae73`. Final source CI passed all seven
jobs, and the downloaded archive passed clean install plus public-template
attach/restore. See [final release evidence](../docs/evidence/release-alpha1-2026-12-07.json). Alpha.0 assets are unchanged;
no npm registry publication occurred. Optional coverage remains scoped below.

### A — Implementation accepted

- [x] A-IMPL All 75 primary Skills, 49 roles and three retired aliases have complete source mappings, references and adapted specifications.
- [x] A-RUNTIME CLI operations, 54 shared resources, 14 rules and 18 Hook-source dispositions are implemented or have explicit supported replacements.
- [x] A-DOCS English setup/support/attribution and release preparation are complete.
- [x] A-READY Source-duty reconciliation and relevant focused checks passed before B.

Evidence: [readiness](../docs/evidence/implementation-readiness-2026-12-07.json),
[127-item source map](../docs/evidence/implementation-readiness-2026-12-07/content-source-map.json),
[workflow/runtime batch](../docs/evidence/workflow-runtime-integration-2026-12-07.json)
and [prototype batch](../docs/evidence/prototype-runtime-integration-2026-12-07.json).

### B — Integrated core accepted

- [x] B-BASE Build, typecheck, inventory/content and deterministic suites passed; initial failures and affected corrections remain recorded.
- [x] B-INSTALL Actual archive/template lifecycle, conflicts, rollback and detach preserve user files.
- [x] B-JOURNEY Actual Web create/import/change, numeric red→green, browser, recovery, growth and ZIP readback evidence is retained.
- [x] B-HOST CLI and Desktop demonstrate discovery, actual typed-role collaboration, dependency order, guided authorization and restart.
- [x] B-HOOK Native startup, allow/deny, untrusted and broken-runtime observations retain exact scope and unchanged denied targets.
- [x] B-PLATFORM Claimed Node/OS core jobs pass; platform skips remain explicit, not counted as executed assertions.

Evidence: [core integration](../docs/evidence/core-integration-2026-12-07.json),
[native CLI/Desktop](../docs/evidence/native-core-2026-12-07.json) and
[platform CI](../docs/evidence/platform-core-2026-12-07.json). Desktop discovery is
71 implicit plus four actual explicit-only Skill attachments, not 75 implicit.
Desktop QA reproduced two failures before the programmer's same-test two passes.
The malformed production PreToolUse result denied its patch with all 1,427 files
unchanged. Native Windows recorded 740 passes and 79 explicit skips; all seven
platform jobs passed on 640de7a. These observations are not universal host/engine
or human-experience certification.

### C — Representative migration and risk acceptance complete; delivery open

- [x] C-COVERAGE All 127 entries are reconciled with actual source/current content and applicable evidence.
- [x] C-LIVE Each of 75 primary Skills and 49 roles has a reviewed representative native scenario; three aliases have actual routing evidence. Shared journeys count an item only when it actually executed meaningful work.
- [x] C-RISK Applicable permission, preservation, recovery, concurrency and platform assertions pass through current or applicable reused evidence.
- [x] C-DELIVERY Final alpha.1 archive, exact source/checksum, GitHub publication and public-install/template checks complete. [final release evidence](../docs/evidence/release-alpha1-2026-12-07.json). No npm publication.

The [current final-gap index](../docs/evidence/final-gap-review-2026-12-07.json) and
[item acceptance table](../docs/migration-acceptance.md) are authoritative for
current closure. Its original `coverage-map.json` is a historical planning
snapshot, not a current missing-implementation count. Historical native reuse is
bounded by the [applicability record](../docs/evidence/final-gap-review-2026-12-07/historical-applicability.json).
J1–J8 shared journeys close the selected branches; expected game-domain
FAIL/BLOCKED/NOT ASSESSED verdicts are preserved where they are the correct
workflow outcome. They are not fabricated game-quality approvals.

S019 exposed a real polish-title read/write mismatch. The original failure is
retained; root aligned read with the writer's existing fallback, passed 16 related
checks with zero failures and read back the real native artifact successfully.
See [correction evidence](../docs/evidence/final-gap-review-2026-12-07/cut-readback-correction/reviewed-report.json).
This focused correction does not claim another native campaign or final archive
validation; the latter remains C-DELIVERY.

## Historical record handling

Earlier dated partial/pending notes described their recorded revisions. They are
superseded as the active task queue by the results above; their original JSON,
logs, failed attempts and source-case specifications remain unchanged under
`docs/evidence/` and `studio-tests/`. The [historical status record](../docs/implementation-status.md#historical-implementation-and-verification-records)
and source-map batch links retain that provenance. Optional engine/editor/GPU,
assistive-technology, listening, human play and unrun expanded scenarios remain
unassessed unless their own evidence explicitly proves an observation.

The requirements/verification clauses below retain the original work contracts.
They are accepted using the approved representative policy in plan §10, not by
asserting every originally enumerated combination was executed. T27 closes the
implemented release gates and tested archive mechanics; final deliverable bytes
and publication are deliberately separate in T28/C5/C-DELIVERY.

## M0 Compatibility and contracts

- [x] T01 Establish Codex integration evidence
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: none.
  - Verify custom-agent TOML, project Skill discovery, Hook trust, patch payload and real block behavior in desktop and CLI. Include launch from a subdirectory and desktop PATH differences.
  - Acceptance: exact client versions, positive/negative transcripts and filesystem observations recorded; unsupported behavior listed without a silent fallback.
  - Verification: disposable fixtures; a permitted write succeeds and a denied write leaves its target unchanged.
  - Likely files: `toolkit/test/fixtures/codex/` (up to three files per slice), `docs/codex-compatibility.md`. Scope: M.

- [x] T02 Freeze command and version contracts
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `cli-core`. Dependencies: T01.
  - Acceptance: common result/exit schema, command leaf metadata, project root rules and runtime/bundle version checks match the proposal. Name/technology decisions relevant to implementation resolved.
  - Verification: representative valid/invalid result and argument fixtures; help/schema have one source.
  - Likely files: `toolkit/src/contract.ts`, `toolkit/src/commands.ts`, `toolkit/test/contract.test.ts`, `docs/cli-contract.md`. Scope: M.

- [x] T03 Create a minimal packaged CLI
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `cli-core`. Dependencies: T02.
  - Acceptance: `version`, `--help`, `schema`, and a JSON error work from an installed archive; no install script changes Agent directories.
  - Verification: build, typecheck and CLI subprocess tests; inspect `npm pack` contents.
  - Likely files: `toolkit/package.json`, `toolkit/package-lock.json`, `toolkit/tsconfig.json`, `toolkit/src/cli.ts`, `toolkit/test/cli.test.ts`. Scope: M.

- [x] C0 Compatibility checkpoint
  - Current result: applicable migration checkpoint accepted; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - T01–T03 pass within the recorded client/OS/Node baselines; current host and contract evidence establishes the applicable compatibility observations. Optional unrun host variants retain explicit limits.

## M1 Install and inspect

- [x] T04 Implement project discovery and configuration reads
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `project-state`. Dependencies: T03.
  - Acceptance: explicit project wins; nearest nested initialized project is selected; override/rigor resolution and provenance preserve existing semantics.
  - Verification: fixture matrix for empty/missing/legacy config, nested roots, worktrees, spaces and Unicode; `status --json` never invents a stage.
  - Likely files: `toolkit/src/project.ts`, `toolkit/src/config.ts`, `toolkit/src/status.ts`, `toolkit/test/project.test.ts`, `toolkit/test/config.test.ts`. Scope: M.

- [x] T05 Build the canonical content archive
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `distribution`. Dependencies: T03.
  - Acceptance: package assets come from one canonical tree; references resolve without the maintainer checkout; document assets are read-only resources.
  - Verification: pack/install into a clean temporary home; resolve a shared resource and a Skill reference; check all paths stay in the payload.
  - Likely files: `toolkit/build.mjs`, `toolkit/package.json`, `studio/bundle.json`, `toolkit/src/resources.ts`, `toolkit/test/resources.test.ts`. Scope: M.

- [x] T06 Install the global onboarding Skill
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T04, T05.
  - Acceptance: explicit `skills setup` previews exact target paths, installs one owned onboarding Skill, preserves collisions, and supports repeat setup/removal.
  - Verification: isolated home/custom home fixtures; natural-language positive and unrelated negative triggers in both clients.
  - Likely files: `studio/onboarding/game-studio/SKILL.md`, its optional `agents/openai.yaml`, `toolkit/src/skills-setup.ts`, `toolkit/test/skills-setup.test.ts`. Scope: M.

- [x] T07 Implement runtime pin and local launcher
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `cli-core`. Dependencies: T04, T05.
  - Acceptance: project uses an exact runtime; `restore` changes only the private runtime package; hook launcher has no global PATH or implicit network dependency.
  - Verification: missing runtime, version mismatch, offline operation, local packed archive, and global CLI upgrade while old project remains pinned.
  - Likely files: `toolkit/src/runtime.ts`, `studio/codex/run.cjs.template`, `studio/templates/runtime-package.json`, `toolkit/test/runtime.test.ts`. Scope: M.

- [x] T08 Implement owned file planning and rollback
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T04.
  - Acceptance: mutation plans list all effects; expected hashes protect modified/unowned files; journal and project lock recover partial installation.
  - Verification: dry-run creates nothing; failure injection restores prior owned files; repeated application is a no-op; concurrent change yields conflict.
  - Likely files: `toolkit/src/install-plan.ts`, `toolkit/src/ownership.ts`, `toolkit/src/install-apply.ts`, `toolkit/test/install.test.ts`. Scope: M.

- [x] T09 Integrate new and existing projects
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T06, T07, T08.
  - Acceptance: `init` and `attach` use the same content/runtime; preserve game dependencies, root instructions, overrides and unrelated hooks/config; cloned-template flow works.
  - Verification: empty folder and existing Web project snapshots; no writes outside advertised targets; config parse/merge failures stop before mutation.
  - Likely files: `toolkit/src/init.ts`, `toolkit/src/attach.ts`, `toolkit/src/codex-config.ts`, `toolkit/test/attach.test.ts`, `studio/codex/AGENTS.md.template`. Scope: M.

- [x] T10 Implement installation and capability diagnostics
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `cli-core`. Dependencies: T01, T07, T09.
  - Acceptance: doctor separates installed/configured/unknown-trust/observed-running states; missing browser/engine is explicit; commands don't auto-install anything.
  - Verification: dependency absent, unsupported client, trusted/untrusted hook and subdirectory cases; JSON contains actionable results.
  - Likely files: `toolkit/src/doctor.ts`, `toolkit/src/capabilities.ts`, `toolkit/test/doctor.test.ts`. Scope: M.

- [x] C1 Installation checkpoint
  - Current result: applicable migration checkpoint accepted; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - A clean packed install can attach, restore, inspect and reopen a disposable game in both clients. Existing game files remain unchanged. Package ownership and dependency behavior match the plan.

## M2 Complete Web prototype slice

- [x] T11 Scaffold and import a prototype
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `game-operations`. Dependencies: T09 integration and T10 diagnostics interfaces; C1 acceptance was recorded in B.
  - Acceptance: selected genre/template resources create a valid skeleton; import copies the source without changing it; reruns protect existing work.
  - Verification: reference prototype and imported standalone game fixtures; dry-run and destination conflicts; no arbitrary deletion.
  - Likely files: `toolkit/src/prototype/scaffold.ts`, `toolkit/src/prototype/import.ts`, `toolkit/test/prototype-files.test.ts`, two selected resource files. Scope: M.

- [x] T12 Run preview and capture evidence
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `game-operations`. Dependencies: T11.
  - Acceptance: preview lifecycle is explicit, local and stoppable; capture preserves seeded replay semantics and reports missing browser/errors accurately.
  - Verification: replay existing browser-driver fixtures; console failure, timeout and cancellation cases; source game is unchanged by instrumentation.
  - Likely files: `toolkit/src/preview.ts`, `toolkit/src/capture.ts`, migrated `one-shot-driver.js`, `toolkit/test/capture.test.ts`, `toolkit/test/preview.test.ts`. Scope: M.

- [x] T13 Produce checks and a distributable artifact
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `game-operations`. Dependencies: T12.
  - Acceptance: deterministic check results distinguish failed/not-assessed; local package excludes known work/tuning files and preserves required assets; no upload occurs.
  - Verification: failing game, missing check capability, output replacement conflict, and packaged game smoke run.
  - Likely files: `toolkit/src/check.ts`, `toolkit/src/package.ts`, `toolkit/test/check.test.ts`, `toolkit/test/package.test.ts`. Scope: M.

- [x] T14 Migrate the core user journey
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T13.
  - Work queue: the individual Skill rows for `start`, `prototype`, `next-step`, `project-settings`, `smoke-check`; execute each in bounded slices.
  - Acceptance: natural-language request reaches a brief, built game and evidence; subsequent change preserves agreed requirements; guided behavior avoids per-file approval loops.
  - Verification: one full scenario in each client plus the individual Skill specifications. Missing runtime/approval returns a clear next action.
  - Likely files per slice: one Skill body, up to three references, its behavior spec. Scope: M per cohesive slice; implementation readiness and final child acceptance are tracked separately.

- [x] T15 Grow a prototype and configure an engine
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `game-operations`. Dependencies: T14.
  - Acceptance: Web growth preserves the game's behavior and establishes build/test scripts without overwriting toolkit or existing game configuration; engine setup records explicit paths/version.
  - Verification: before/after seeded run, configuration preservation, build/test discovery, and one Web starter fixture per advertised option.
  - Likely files per slice: `toolkit/src/prototype/grow.ts`, `toolkit/src/engine.ts`, one starter resource, two test files. Split additional starters into separate slices. Scope: M.

- [x] C2 Web journey checkpoint
  - Current result: applicable migration checkpoint accepted; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Fresh install to prototype, change, growth, test, package and reopen succeeds in both clients. Browser evidence and a human play observation are recorded separately. This is an internal usable milestone, not full migration completion.

## M3 Collaboration and recovery

- [x] T16 Implement the Codex Hook adapter
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T01, T08, T13.
  - Acceptance: normalize real inputs and translate supported outputs; no false success on unknown events; multiple handler side effects have a defined order/ownership.
  - Verification: captured host fixtures plus live allow/deny tests in both clients; malformed input, timeout, missing runtime and untrusted hook paths.
  - Integration paths: `toolkit/src/hooks/`, shared command/setup/upgrade modules, `studio/codex/hook.cjs.template` and affected Hook tests. Integrate the adapter, policies and installer as dependent slices.

- [x] T17 Port individual guard behaviors
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T16.
  - Acceptance per row: intended check/feedback preserved or named replacement documented; no host permission bypass or fictitious read interception.
  - Development verification: focused positive, negative and unavailable-input cases for changed behavior, with source comparisons where needed. Related rows may share fixtures and a batch check. Real host operations are grouped into B-HOOK/C coverage after integration, not required before the next guard is implemented.
  - Preserve source distinctions: invalid selected commit JSON can deny; write/registry and push/design/code checks provide advisory feedback. Test those actual contracts rather than inventing blocking behavior for every warning.

- [x] T18 Implement checkpoint persistence and recovery
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json).
  - Module: `project-state`. Dependencies: T04, T16.
  - Acceptance: state save is atomic with concurrency detection; repeated Stop events do not duplicate work; recovery checks files rather than assuming surviving processes.
  - Verification: crash/interruption, two attempted writers, stale hash, restart and compaction scenarios; concise context output.
  - Likely files: `toolkit/src/checkpoint.ts`, `toolkit/src/events.ts`, `toolkit/test/checkpoint.test.ts`, `studio/docs/recovery.md`. Scope: M.

- [x] T19 Validate role delegation and guided collaboration
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T01, T18; core role rows for designer, programmer and QA complete.
  - Acceptance: coordinator delegates with explicit scope, aggregates findings and handles blocked roles; independent review is performed by a separate agent; parent permissions remain effective.
  - Verification: parallel read-only tasks, sequential dependency, disjoint writes and shared-checkpoint conflict; unknown task/role returns a clear failure.
  - Likely files per slice: orchestration guidance, one `team-*` Skill, two scenario fixtures, behavior spec. Scope: M.

- [x] C3 Control and recovery checkpoint
  - Current result: applicable migration checkpoint accepted; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Blocking guards deny their tested violations; advisory validators deliver their findings without claiming denial. Evidence is attributed correctly, and desktop/CLI resume use the same project state. Unsupported hook/capability cases are visible in doctor and release notes. Close this checkpoint with applicable B/C evidence, not a new per-handler test campaign.

## M4 Complete content and engine migration

- [x] T20 Replace the content validator and test catalog rules
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `verification`. Dependencies: T02 and T05; C2 acceptance was recorded in B.
  - Acceptance: validate Codex metadata, names, resources and inventory coverage; retire Claude-only linter requirements; aliases remain explicitly accounted for.
  - Verification: invalid frontmatter, missing resource, duplicate name, omitted role, stale command example and residual Claude runtime fixtures.
  - Likely files: `toolkit/src/content-check.ts`, `toolkit/test/content-check.test.ts`, `studio-tests/catalog.yaml`, `studio-tests/quality-rubric.md`, `toolkit/package.json`. Scope: M.

- [x] T21 Complete the individual Skill and role queues
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T20 and the relevant T19 role interfaces for orchestration; C3 acceptance does not block independent content implementation.
  - Acceptance: all S/A rows below complete with evidence; no omitted references or undocumented functionality losses.
  - Verification: catalog lint plus individual live scenarios and cross-workflow regression runs.
  - Likely files: specified by each S/A row contract below. Scope: S/M per row, not one bulk task.

- [x] T22 Migrate shared helpers and scoped rules
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Modules: `project-state`, `game-operations`, `codex-integration`. Dependencies: T20.
  - Work queue: each of 54 shared-script/resource rows and 14 scoped-rule rows in the inventory; complete reused items after their T11–T18 implementation is verified.
  - Acceptance per helper: preserved observations/side effects, correct package/project roots, declared platform dependencies and no active Claude coupling. Acceptance per rule: correct scope and no unrelated global trigger.
  - Verification: representative legacy/new fixture parity; packed-install execution; rule positive/negative applicability cases.
  - Likely files per helper slice: source/resource, consumer, contract fixture, test, source mapping. Per rule slice: rule, applicability index, behavior fixture. Scope: S/M.

- [x] T23 Validate engine-specific operations
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [platform evidence](../docs/evidence/platform-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `game-operations`. Dependencies: T15, T22 relevant helpers.
  - Work queue: separate Web, Godot, Unity and Unreal implementations; split by behavior/interface when useful. Deep runtime acceptance is scheduled in B/C.
  - Acceptance per engine: preserve configured roots/version and command semantics; missing editor/license/tests cannot pass; evidence names the actual environment.
  - Verification: fixtures for configuration and exit interpretation, then an installed-engine smoke run when available. Record unverified live execution explicitly.
  - Likely files per slice: engine descriptor, command adapter, scaffold resource, adapter test, compatibility record. Scope: M.

- [x] T24 Finish native CLI portability
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [platform evidence](../docs/evidence/platform-core-2026-12-07.json).
  - Module: `cli-core`. Dependencies: T22.
  - Acceptance: core install/state/scaffold/check/package paths work on native Windows, macOS and Linux without undeclared shell dependencies; cancellation cleans child processes.
  - Verification: native platform CI, executable paths with spaces, Unicode, quoting, locked files and line endings; fail if a test is skipped while marked supported.
  - Likely files per slice: one platform-sensitive operation, its process/filesystem adapter, two tests, compatibility record. Scope: M.

- [x] C4 Migration checkpoint
  - Current result: applicable migration checkpoint accepted; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [native host evidence](../docs/evidence/native-core-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Inventory reconciles 75 primary Skills, 3 retired aliases, 49 roles, 18 hook-directory files, 54 shared resources and 14 rules. Active Claude-only references are absent; historical mentions remain permitted. Claimed live behavior has evidence.

## M5 Upgrade and publication readiness

- [x] T25 Implement project upgrade and safe detach
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json).
  - Module: `codex-integration`. Dependencies: T07, T08 and the relevant bundle/schema interfaces; C4 acceptance is not a development prerequisite.
  - Acceptance: explicit version upgrades protect modified files; interrupted application restores owned integration; detach preserves all user game artifacts.
  - Verification: old/new packed releases, same-version rerun, conflicting content, incompatible schema, failed install, global/local mismatch and detach snapshots.
  - Likely files: `toolkit/src/upgrade.ts`, `toolkit/src/detach.ts`, `toolkit/test/upgrade.test.ts`, `toolkit/test/detach.test.ts`. Scope: M.

- [x] T26 Finalize public documentation and identity
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [final-gap evidence](../docs/evidence/final-gap-review-2026-12-07.json).
  - Module: `distribution`. Dependencies: actual command/install contracts and source mappings; identity decision resolved. Final support claims use the recorded B/C limits.
  - Acceptance: English setup examples match the package; install-plus-Skills and template use both explained; upstream notice/history preserved; support limits clear.
  - Verification: follow README from a clean environment; inspect links/commands and attribution. No placeholder owner is published.
  - Likely files per cohesive batch: related README, CONTRIBUTING, SECURITY, UPGRADING, CHANGELOG, attribution and GitHub metadata. Scope: M per batch.

- [x] T27 Build release gates and test the archive
  - Current result: implementation and applicable migration acceptance complete under plan §10; [core evidence](../docs/evidence/core-integration-2026-12-07.json), [platform evidence](../docs/evidence/platform-core-2026-12-07.json). Final alpha.1 archive identity and publication checks are closed in T28/C5/C-DELIVERY.
  - Module: `verification`. Dependencies: T24, T25, T26.
  - Acceptance: static/contract/integration/package checks run in CI; archive contains needed runtime/resources and excludes secrets, local state and generated games.
  - Verification in B/C: `npm --prefix toolkit run build`, `typecheck`, `lint:content`, `test`, `test:pack`, `test:browser`; clean packed install and template scenario. Implement CI/package changes during A.
  - Likely files: `.github/workflows/ci.yml`, `toolkit/test/package.test.ts`, `toolkit/package.json`, package file list/build rules, release evidence index. Scope: M.

- [x] T28 Prepare and publish the full-migration release
  - Current result: alpha.1 published; exact archive downloaded, checksum matched, clean installation and public-template attach/restore passed. [final release evidence](../docs/evidence/release-alpha1-2026-12-07.json).
  - Module: `distribution`. Dependencies: T27; external publication authorization and real account/name details available.
  - Acceptance: reviewed release notes, compatibility matrix, archive/checksums and exact source commit are ready before any publish; final repository/npm names match the user's ownership.
  - Verification: release artifact inspection, then public clean install and repository-template walkthrough after authorized publication.
  - Likely files: release notes, compatibility record, release workflow and at most two metadata files. Scope: M plus external actions.
  - The owner has since authorized implementation and GitHub/archive delivery. npm registry publication is explicitly deferred. Initial alpha publication does not close this full-migration release task.

- [x] C5 Completion checkpoint
  - Current result: R01–R08 and required delivery accepted; [final release evidence](../docs/evidence/release-alpha1-2026-12-07.json).
  - All requirements R01–R08 have traceable outcomes. All claimed supported paths have evidence. No open item is hidden by a passing static scan. Optional plugin distribution stays outside this release gate.

## Skill migration acceptance

Each S-row is an individual task owned by `codex-integration`.

- Dependencies: T05 and T20; core journey rows were integrated under T14 and reconciled with T20. Agent/team workflows also need T19 and their selected role rows; engine workflows need the corresponding T23 adapter.
- Files: the canonical `.agents/skills/game-studio-<name>/SKILL.md`, its complete necessary references and adapted spec; review these as a coherent workflow.
- Acceptance: valid metadata and trigger boundaries; explicit CLI/config calls; no Claude tool/model substitution; guided behavior; original domain outcomes retained; all references resolved.
- Verification: A — complete source mapping, instruction/reference review, content validation and relevant package checks. B/C — representative live workflow and trigger coverage; test additional mapped cases when the gap review requires them. Aliases verify replacement mapping and absence of duplicate entrypoints.
- Current result: all 75 primary Skills and three aliases have the required representative evidence. The inventory retains exact source/spec paths; unchecked expanded source scenarios are not implied passes.

- [x] S001 Migrate `adopt` to `game-studio-adopt`. Implementation and representative migration acceptance complete. [Evidence for S001](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S002 Migrate `architecture-decision` to `game-studio-architecture-decision`. Implementation and representative migration acceptance complete. [Evidence for S002](../docs/evidence/authoring-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S003 Migrate `architecture-review` to `game-studio-architecture-review`. Implementation and representative migration acceptance complete. [Evidence for S003](../docs/evidence/architecture-review-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S004 Migrate `art-bible` to `game-studio-art-bible`. Implementation and representative migration acceptance complete. [Evidence for S004](../docs/evidence/final-gap-review-2026-12-07/j3/visual/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S005 Migrate `asset-audit` to `game-studio-asset-audit`. Implementation and representative migration acceptance complete. [Evidence for S005](../docs/evidence/final-gap-review-2026-12-07/j3/visual/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S006 Migrate `asset-spec` to `game-studio-asset-spec`. Implementation and representative migration acceptance complete. [Evidence for S006](../docs/evidence/final-gap-review-2026-12-07/j3/visual/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S007 Migrate `balance-check` to `game-studio-balance-check`. Implementation and representative migration acceptance complete. [Evidence for S007](../docs/evidence/final-gap-review-2026-12-07/j4-reviews/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S008 Migrate `brainstorm` to `game-studio-brainstorm`. Implementation and representative migration acceptance complete. [Evidence for S008](../docs/evidence/brainstorm-directors-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S009 Migrate `bug-report` to `game-studio-bug-report`. Implementation and representative migration acceptance complete. [Evidence for S009](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S010 Migrate `bug-triage` to `game-studio-bug-triage`. Implementation and representative migration acceptance complete. [Evidence for S010](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S011 Retire alias `changelog`; route users to `game-studio-write-changelog`. Alias routing accepted. [Evidence for S011](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S012 Migrate `code-review` to `game-studio-code-review`. Implementation and representative migration acceptance complete. [Evidence for S012](../docs/evidence/final-gap-review-2026-12-07/j4-code-review/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S013 Migrate `consistency-check` to `game-studio-consistency-check`. Implementation and representative migration acceptance complete. [Evidence for S013](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S014 Migrate `content-audit` to `game-studio-content-audit`. Implementation and representative migration acceptance complete. [Evidence for S014](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S015 Migrate `create-architecture` to `game-studio-create-architecture`. Implementation and representative migration acceptance complete. [Evidence for S015](../docs/evidence/create-architecture-skill-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S016 Migrate `create-control-manifest` to `game-studio-create-control-manifest`. Implementation and representative migration acceptance complete. [Evidence for S016](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S017 Migrate `create-epics` to `game-studio-create-epics`. Implementation and representative migration acceptance complete. [Evidence for S017](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S018 Migrate `create-stories` to `game-studio-create-stories`. Implementation and representative migration acceptance complete. [Evidence for S018](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S019 Migrate `cut` to `game-studio-cut`. Implementation and representative migration acceptance complete. [Evidence for S019](../docs/evidence/final-gap-review-2026-12-07/cut-readback-correction/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S020 Migrate `day-one-patch` to `game-studio-day-one-patch`. Implementation and representative migration acceptance complete. [Evidence for S020](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S021 Migrate `design-review` to `game-studio-design-review`. Implementation and representative migration acceptance complete. [Evidence for S021](../docs/evidence/authoring-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S022 Migrate `design-system` to `game-studio-design-system`. Implementation and representative migration acceptance complete. [Evidence for S022](../docs/evidence/authoring-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S023 Migrate `dev-story` to `game-studio-dev-story`. Implementation and representative migration acceptance complete. [Evidence for S023](../docs/evidence/final-gap-review-2026-12-07/j4-dev-story/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S024 Migrate `estimate` to `game-studio-estimate`. Implementation and representative migration acceptance complete. [Evidence for S024](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S025 Migrate `gate-check` to `game-studio-gate-check`. Implementation and representative migration acceptance complete. [Evidence for S025](../docs/evidence/gate-check-skill-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S026 Retire alias `help`; route users to `game-studio-next-step`. Alias routing accepted. [Evidence for S026](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S027 Migrate `hotfix` to `game-studio-hotfix`. Implementation and representative migration acceptance complete. [Evidence for S027](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S028 Migrate `launch-checklist` to `game-studio-launch-checklist`. Implementation and representative migration acceptance complete. [Evidence for S028](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S029 Migrate `localize` to `game-studio-localize`. Implementation and representative migration acceptance complete. [Evidence for S029](../docs/evidence/final-gap-review-2026-12-07/j3/localization/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S030 Migrate `map-systems` to `game-studio-map-systems`. Implementation and representative migration acceptance complete. [Evidence for S030](../docs/evidence/map-systems-skill-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S031 Migrate `milestone-review` to `game-studio-milestone-review`. Implementation and representative migration acceptance complete. [Evidence for S031](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S032 Migrate `next-step` to `game-studio-next-step`. Implementation and representative migration acceptance complete. [Evidence for S032](../docs/evidence/navigation-revision-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S033 Migrate `onboard` to `game-studio-onboard`. Implementation and representative migration acceptance complete. [Evidence for S033](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S034 Migrate `patch-notes` to `game-studio-patch-notes`. Implementation and representative migration acceptance complete. [Evidence for S034](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S035 Migrate `perf-profile` to `game-studio-perf-profile`. Implementation and representative migration acceptance complete. [Evidence for S035](../docs/evidence/final-gap-review-2026-12-07/j4-polish/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S036 Migrate `playtest-report` to `game-studio-playtest-report`. Implementation and representative migration acceptance complete. [Evidence for S036](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S037 Migrate `project-settings` to `game-studio-project-settings`. Implementation and representative migration acceptance complete. [Evidence for S037](../docs/migration-acceptance.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S038 Migrate `project-stage-detect` to `game-studio-project-stage-detect`. Implementation and representative migration acceptance complete. [Evidence for S038](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S039 Migrate `propagate-design-change` to `game-studio-propagate-design-change`. Implementation and representative migration acceptance complete. [Evidence for S039](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S040 Migrate `prototype` to `game-studio-prototype`. Implementation and representative migration acceptance complete. [Evidence for S040](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S041 Migrate `qa-plan` to `game-studio-qa-plan`. Implementation and representative migration acceptance complete. [Evidence for S041](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S042 Migrate `quick-design` to `game-studio-quick-design`. Implementation and representative migration acceptance complete. [Evidence for S042](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S043 Migrate `regression-suite` to `game-studio-regression-suite`. Implementation and representative migration acceptance complete. [Evidence for S043](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S044 Migrate `release-checklist` to `game-studio-release-checklist`. Implementation and representative migration acceptance complete. [Evidence for S044](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S045 Migrate `retrospective` to `game-studio-retrospective`. Implementation and representative migration acceptance complete. [Evidence for S045](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S046 Migrate `reverse-document` to `game-studio-reverse-document`. Implementation and representative migration acceptance complete. [Evidence for S046](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S047 Migrate `review-all-gdds` to `game-studio-review-all-gdds`. Implementation and representative migration acceptance complete. [Evidence for S047](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S048 Migrate `scope-check` to `game-studio-scope-check`. Implementation and representative migration acceptance complete. [Evidence for S048](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S049 Migrate `security-audit` to `game-studio-security-audit`. Implementation and representative migration acceptance complete. [Evidence for S049](../docs/evidence/final-gap-review-2026-12-07/j4-reviews/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S050 Retire alias `settings`; route users to `game-studio-project-settings`. Alias routing accepted. [Evidence for S050](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S051 Migrate `setup-engine` to `game-studio-setup-engine`. Implementation and representative migration acceptance complete. [Evidence for S051](../docs/evidence/setup-engine-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S052 Migrate `skill-improve` to `game-studio-skill-improve`. Implementation and representative migration acceptance complete. [Evidence for S052](../docs/evidence/final-gap-review-2026-12-07/j7/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S053 Migrate `skill-test` to `game-studio-skill-test`. Implementation and representative migration acceptance complete. [Evidence for S053](../docs/evidence/final-gap-review-2026-12-07/j7/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S054 Migrate `smoke-check` to `game-studio-smoke-check`. Implementation and representative migration acceptance complete. [Evidence for S054](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/s054-smoke-evidence.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S055 Migrate `soak-test` to `game-studio-soak-test`. Implementation and representative migration acceptance complete. [Evidence for S055](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S056 Migrate `sprint-plan` to `game-studio-sprint-plan`. Implementation and representative migration acceptance complete. [Evidence for S056](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S057 Migrate `sprint-status` to `game-studio-sprint-status`. Implementation and representative migration acceptance complete. [Evidence for S057](../docs/evidence/sprint-status-skill-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S058 Migrate `start` to `game-studio-start`. Implementation and representative migration acceptance complete. [Evidence for S058](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S059 Migrate `story-done` to `game-studio-story-done`. Implementation and representative migration acceptance complete. [Evidence for S059](../docs/evidence/story-done-skill-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S060 Migrate `story-readiness` to `game-studio-story-readiness`. Implementation and representative migration acceptance complete. [Evidence for S060](../docs/evidence/story-readiness-skill-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S061 Migrate `team-audio` to `game-studio-team-audio`. Implementation and representative migration acceptance complete. [Evidence for S061](../docs/evidence/final-gap-review-2026-12-07/j3/audio/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S062 Migrate `team-combat` to `game-studio-team-combat`. Implementation and representative migration acceptance complete. [Evidence for S062](../docs/evidence/final-gap-review-2026-12-07/j4-combat/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S063 Migrate `team-level` to `game-studio-team-level`. Implementation and representative migration acceptance complete. [Evidence for S063](../docs/evidence/final-gap-review-2026-12-07/j3/level/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S064 Migrate `team-live-ops` to `game-studio-team-live-ops`. Implementation and representative migration acceptance complete. [Evidence for S064](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S065 Migrate `team-narrative` to `game-studio-team-narrative`. Implementation and representative migration acceptance complete. [Evidence for S065](../docs/evidence/final-gap-review-2026-12-07/j3/narrative/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S066 Migrate `team-polish` to `game-studio-team-polish`. Implementation and representative migration acceptance complete. [Evidence for S066](../docs/evidence/final-gap-review-2026-12-07/j4-polish/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S067 Migrate `team-qa` to `game-studio-team-qa`. Implementation and representative migration acceptance complete. [Evidence for S067](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S068 Migrate `team-release` to `game-studio-team-release`. Implementation and representative migration acceptance complete. [Evidence for S068](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S069 Migrate `team-ui` to `game-studio-team-ui`. Implementation and representative migration acceptance complete. [Evidence for S069](../docs/evidence/final-gap-review-2026-12-07/j3/ui-complete/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S070 Migrate `tech-debt` to `game-studio-tech-debt`. Implementation and representative migration acceptance complete. [Evidence for S070](../docs/evidence/final-gap-review-2026-12-07/j4-reviews/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S071 Migrate `test-evidence-review` to `game-studio-test-evidence-review`. Implementation and representative migration acceptance complete. [Evidence for S071](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S072 Migrate `test-flakiness` to `game-studio-test-flakiness`. Implementation and representative migration acceptance complete. [Evidence for S072](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S073 Migrate `test-helpers` to `game-studio-test-helpers`. Implementation and representative migration acceptance complete. [Evidence for S073](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S074 Migrate `test-setup` to `game-studio-test-setup`. Implementation and representative migration acceptance complete. [Evidence for S074](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S075 Migrate `ux-design` to `game-studio-ux-design`. Implementation and representative migration acceptance complete. [Evidence for S075](../docs/evidence/final-gap-review-2026-12-07/j3/ux/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S076 Migrate `ux-review` to `game-studio-ux-review`. Implementation and representative migration acceptance complete. [Evidence for S076](../docs/evidence/final-gap-review-2026-12-07/j3/ux/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S077 Migrate `vertical-slice` to `game-studio-vertical-slice`. Implementation and representative migration acceptance complete. [Evidence for S077](../docs/evidence/final-gap-review-2026-12-07/j4-vertical-route/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] S078 Migrate `write-changelog` to `game-studio-write-changelog`. Implementation and representative migration acceptance complete. [Evidence for S078](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).

### Retained gate coverage pool (historical G1–G6)

G1–G5 source/reference migration is implemented and included in S025. The old G6
trigger × tier/QA × evidence × director × verdict × stage × host matrix is an
**optional coverage pool**, not an executed all-PASS matrix or a remaining serial
migration task. Selected native gate scenarios and relevant corrections support
S025; unrun combinations remain unassessed. See the [retained specification](../studio-tests/skills/gate/gate-check-codex.md)
and [historical/current applicability](../docs/evidence/final-gap-review-2026-12-07/historical-applicability.json).
A future changed behavior, concrete failure or expanded support claim can select
an affected case under plan §10; historical failures are never rewritten as PASS.

## Role migration acceptance

Each A-row is an individual task owned by `codex-integration`.

- Dependencies: T01, T05, T20; core roles may start under T19 and must pass the final validator.
- Files: the canonical `.codex/agents/game-studio-<name>.toml`, all required role-specific references and its adapted behavior spec; add fixtures when needed for the scheduled check.
- Acceptance: expertise and output responsibilities preserved; only supported Codex fields; session model inherited by default; no claims of permissions the role does not actually have.
- Verification: A — full source-duty mapping, instruction review, TOML/content validation and relevant package checks. B/C — one representative actual delegated task with role identity, write boundaries, meaningful output and parent aggregation; deeper cases follow the gap review.
- Current result: all 49 roles have actual representative native delegation evidence, with historical reuse reviewed where applicable. Schema conversion or a parent reading a role file alone does not establish this result.

- [x] A001 Migrate `accessibility-specialist` to `game-studio-accessibility-specialist`. Implementation and representative migration acceptance complete. [Evidence for A001](../docs/evidence/accessibility-specialist-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A002 Migrate `ai-programmer` to `game-studio-ai-programmer`. Implementation and representative migration acceptance complete. [Evidence for A002](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A003 Migrate `analytics-engineer` to `game-studio-analytics-engineer`. Implementation and representative migration acceptance complete. [Evidence for A003](../docs/evidence/analytics-engineer-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A004 Migrate `art-director` to `game-studio-art-director`. Implementation and representative migration acceptance complete. [Evidence for A004](../docs/evidence/director-roles-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A005 Migrate `audio-director` to `game-studio-audio-director`. Implementation and representative migration acceptance complete. [Evidence for A005](../docs/evidence/audio-economy-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A006 Migrate `community-manager` to `game-studio-community-manager`. Implementation and representative migration acceptance complete. [Evidence for A006](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A007 Migrate `creative-director` to `game-studio-creative-director`. Implementation and representative migration acceptance complete. [Evidence for A007](../docs/evidence/director-roles-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A008 Migrate `devops-engineer` to `game-studio-devops-engineer`. Implementation and representative migration acceptance complete. [Evidence for A008](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A009 Migrate `economy-designer` to `game-studio-economy-designer`. Implementation and representative migration acceptance complete. [Evidence for A009](../docs/evidence/audio-economy-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A010 Migrate `engine-programmer` to `game-studio-engine-programmer`. Implementation and representative migration acceptance complete. [Evidence for A010](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A011 Migrate `game-designer` to `game-studio-game-designer`. Implementation and representative migration acceptance complete. [Evidence for A011](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A012 Migrate `gameplay-programmer` to `game-studio-gameplay-programmer`. Implementation and representative migration acceptance complete. [Evidence for A012](../docs/migration-acceptance.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A013 Migrate `godot-csharp-specialist` to `game-studio-godot-csharp-specialist`. Implementation and representative migration acceptance complete. [Evidence for A013](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A014 Migrate `godot-gdextension-specialist` to `game-studio-godot-gdextension-specialist`. Implementation and representative migration acceptance complete. [Evidence for A014](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A015 Migrate `godot-gdscript-specialist` to `game-studio-godot-gdscript-specialist`. Implementation and representative migration acceptance complete. [Evidence for A015](../docs/evidence/godot-gdscript-specialist-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A016 Migrate `godot-shader-specialist` to `game-studio-godot-shader-specialist`. Implementation and representative migration acceptance complete. [Evidence for A016](../docs/evidence/godot-shader-specialist-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A017 Migrate `godot-specialist` to `game-studio-godot-specialist`. Implementation and representative migration acceptance complete. [Evidence for A017](../docs/evidence/godot-specialist-content-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A018 Migrate `lead-programmer` to `game-studio-lead-programmer`. Implementation and representative migration acceptance complete. [Evidence for A018](../docs/evidence/lead-programmer-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A019 Migrate `level-designer` to `game-studio-level-designer`. Implementation and representative migration acceptance complete. [Evidence for A019](../docs/evidence/final-gap-review-2026-12-07/j3/level/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A020 Migrate `live-ops-designer` to `game-studio-live-ops-designer`. Implementation and representative migration acceptance complete. [Evidence for A020](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A021 Migrate `localization-lead` to `game-studio-localization-lead`. Implementation and representative migration acceptance complete. [Evidence for A021](../docs/evidence/final-gap-review-2026-12-07/j3/localization/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A022 Migrate `narrative-director` to `game-studio-narrative-director`. Implementation and representative migration acceptance complete. [Evidence for A022](../docs/evidence/final-gap-review-2026-12-07/j3/narrative/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A023 Migrate `network-programmer` to `game-studio-network-programmer`. Implementation and representative migration acceptance complete. [Evidence for A023](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A024 Migrate `performance-analyst` to `game-studio-performance-analyst`. Implementation and representative migration acceptance complete. [Evidence for A024](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A025 Migrate `producer` to `game-studio-producer`. Implementation and representative migration acceptance complete. [Evidence for A025](../docs/evidence/director-roles-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A026 Migrate `prototyper` to `game-studio-prototyper`. Implementation and representative migration acceptance complete. [Evidence for A026](../docs/evidence/final-gap-review-2026-12-07/j1-j2/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A027 Migrate `qa-lead` to `game-studio-qa-lead`. Implementation and representative migration acceptance complete. [Evidence for A027](../docs/evidence/qa-lead-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A028 Migrate `qa-tester` to `game-studio-qa-tester`. Implementation and representative migration acceptance complete. [Evidence for A028](../docs/migration-acceptance.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A029 Migrate `release-manager` to `game-studio-release-manager`. Implementation and representative migration acceptance complete. [Evidence for A029](../docs/evidence/final-gap-review-2026-12-07/j5-j6/assessment/reviewed-summary.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A030 Migrate `security-engineer` to `game-studio-security-engineer`. Implementation and representative migration acceptance complete. [Evidence for A030](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A031 Migrate `sound-designer` to `game-studio-sound-designer`. Implementation and representative migration acceptance complete. [Evidence for A031](../docs/evidence/final-gap-review-2026-12-07/j3/audio/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A032 Migrate `systems-designer` to `game-studio-systems-designer`. Implementation and representative migration acceptance complete. [Evidence for A032](../docs/evidence/systems-designer-integration-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A033 Migrate `technical-artist` to `game-studio-technical-artist`. Implementation and representative migration acceptance complete. [Evidence for A033](../docs/evidence/final-gap-review-2026-12-07/j3/visual/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A034 Migrate `technical-director` to `game-studio-technical-director`. Implementation and representative migration acceptance complete. [Evidence for A034](../docs/evidence/director-roles-2026-11-12.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A035 Migrate `tools-programmer` to `game-studio-tools-programmer`. Implementation and representative migration acceptance complete. [Evidence for A035](../docs/evidence/final-gap-review-2026-12-07/j4-roles/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A036 Migrate `ue-blueprint-specialist` to `game-studio-ue-blueprint-specialist`. Implementation and representative migration acceptance complete. [Evidence for A036](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A037 Migrate `ue-gas-specialist` to `game-studio-ue-gas-specialist`. Implementation and representative migration acceptance complete. [Evidence for A037](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A038 Migrate `ue-replication-specialist` to `game-studio-ue-replication-specialist`. Implementation and representative migration acceptance complete. [Evidence for A038](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A039 Migrate `ue-umg-specialist` to `game-studio-ue-umg-specialist`. Implementation and representative migration acceptance complete. [Evidence for A039](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A040 Migrate `ui-programmer` to `game-studio-ui-programmer`. Implementation and representative migration acceptance complete. [Evidence for A040](../docs/evidence/ui-programmer-role-2026-11-13.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A041 Migrate `unity-addressables-specialist` to `game-studio-unity-addressables-specialist`. Implementation and representative migration acceptance complete. [Evidence for A041](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A042 Migrate `unity-dots-specialist` to `game-studio-unity-dots-specialist`. Implementation and representative migration acceptance complete. [Evidence for A042](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A043 Migrate `unity-shader-specialist` to `game-studio-unity-shader-specialist`. Implementation and representative migration acceptance complete. [Evidence for A043](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A044 Migrate `unity-specialist` to `game-studio-unity-specialist`. Implementation and representative migration acceptance complete. [Evidence for A044](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A045 Migrate `unity-ui-specialist` to `game-studio-unity-ui-specialist`. Implementation and representative migration acceptance complete. [Evidence for A045](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A046 Migrate `unreal-specialist` to `game-studio-unreal-specialist`. Implementation and representative migration acceptance complete. [Evidence for A046](../docs/evidence/final-gap-review-2026-12-07/j8/report.md); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A047 Migrate `ux-designer` to `game-studio-ux-designer`. Implementation and representative migration acceptance complete. [Evidence for A047](../docs/evidence/final-gap-review-2026-12-07/a047-retries/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A048 Migrate `world-builder` to `game-studio-world-builder`. Implementation and representative migration acceptance complete. [Evidence for A048](../docs/evidence/final-gap-review-2026-12-07/j3/narrative/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).
- [x] A049 Migrate `writer` to `game-studio-writer`. Implementation and representative migration acceptance complete. [Evidence for A049](../docs/evidence/final-gap-review-2026-12-07/j3/narrative/reviewed-report.json); current disposition and limits: [acceptance index](../docs/migration-acceptance.md).


## Requirement traceability

| Requirement | Main tasks | Completion evidence |
| --- | --- | --- |
| R01 Desktop and CLI | T01, T10, T14, T16–T19, T27 | Named client integration/journey records |
| R02 Codex specialization | T17, T20–T22, T26 | Inventory parity and residual-coupling scan |
| R03 English documentation | T26 | Reviewed English install/reference material |
| R04 Template support | T05, T09, T27 | Clean repository-template walkthrough |
| R05 CLI plus Skills | T03–T15 | Packed install, discovery and real operations |
| R06 Guided autonomy | T14, T19, every relevant S/A row | Scenario with key decisions and uninterrupted authorized execution |
| R07 User-owned GitHub | T26, T28 | Verified owner, attribution and authorized release |
| R08 Design before code | Current documents | Original design preceded authorized implementation; this revision changes execution and verification scheduling only |

