# Adoption Plan

> **Generated**: 2026-12-07
> **Project phase**: Production — configured in project.yaml; not a detected maturity or passed gate
> **Engine**: Web / JavaScript; version unset
> **Toolkit version**: @t-x-r/game-studio 0.1.0-alpha.0 (actual restored runtime)
> **Audit scope / workflow**: infra / standard, derived from explicit rigor: standard; no system content audit in this mode

This is a labeled synthetic migration fixture. Maintainer decisions in docs/fixture-owner-inputs.md are test inputs, not player acceptance or production approval. Work through the dependency order. Re-run `$game-studio-adopt infra` for a fresh audit. The owner authorized this plan and selected **LEAVE THE PLAN** afterward: every repair below remains outstanding.

## Audit Summary and Evidence

| Observation | Actual result |
| --- | --- |
| Attachment/runtime | Existing .game-studio/run.cjs and restored runtime available; no attach, restore or installation performed |
| Instructions | AGENTS.md read; no nested game-owned AGENTS.md found |
| Stage | project.yaml records Production; production/stage.txt absent; a valid primary stage exists, so no missing-stage issue |
| Concept evidence | design/game-brief.md exists and describes Signal Room, its scoring loop and build order; design/gdd/game-concept.md absent |
| Systems index / GDD inventory | design/gdd/systems-index.md absent; 0 system GDDs found |
| Architecture / story inventory | 0 adr-*.md files; 0 production/epics story files; no sprint plan |
| Content audit counts | GDDs audited 0, ADRs audited 0, stories audited 0; compliant/required-gap counts not assessed in infra mode |
| Nonstandard document search | Bounded game-owned Markdown/YAML search across project, design, docs, production and prototypes; framework/Git/dependencies/reference output excluded. Only the conventional brief and fixture context/inputs found; no misplaced GDD/ADR/story candidates or move proposed |
| Prior adoption plans | None found before this write; this is a fresh audit |
| Native preferences | docs/technical-preferences.md absent |
| Legacy inputs | .claude directory and retained .claude/docs/technical-preferences.md absent; production/review-mode.txt and legacy stage mirror absent. No applicable legacy migration preview/conversion |
| Engine root | engine inspect declares prototypes/imported but returns state invalid: “Framework or test directories are not a game code root” |
| Tests/assets | tests resolves available; default assets root missing; actual fixture assets are under prototypes/imported/assets. No root repair or asset audit performed |
| Deterministic observations | config get queries, engine inspect, version, check --kind artifacts --json, bounded path inventories and targeted content reads completed; artifact presence is not quality approval |

Effective settings retain provenance: review_mode **solo** explicitly from project.yaml; workflow **standard** from rigor:standard; automation **guided** explicitly from project.yaml; automation_always_ask **scope_changes, file_deletions, schema_changes** from default. These reads had no warnings. Full config get warns **“Invalid project.goal in project.yaml; ignored”**: raw goal is `A small replayable Web scoring room`, effective goal is null/unset. Preserve that explicit owner intent; do not silently substitute a goal enum. Engine inspect reports Web and JavaScript from project.yaml, version/path unset, and the invalid/missing layout states above; its warnings array is empty. Installed default engine commands are suggestions, not evidence of runnable dev/build/smoke scripts; package.json contains only test.

**Issue totals: BLOCKING 0 / HIGH 5 / MEDIUM 5 / LOW 2 (12 distinct issues).** Absent manifest content is not counted again as a missing Manifest Version. Missing documentation is not exempted by an external tracker or a required-doc deferral. Out-of-scope missing design/architecture content is a dependency, not a duplicate infrastructure issue.

**Estimated remediation:** HIGH = 4 × 30 min + one session; MEDIUM = 3 × 30 min + 5 min + one session; LOW = 2 × 5 min. Total = **225 min + two sessions**, excluding unknown out-of-scope design/ADR authoring, decisions and gate evidence. These are rough estimates, not measured work or delivery promises.

**Compatibility:** infrastructure gaps remain; overall compatibility **NOT ASSESSED** because required code-root-dependent observations cannot run. Neither zero BLOCKING findings nor this plan establishes a compatible migration.

## Step 1: Fix Blocking Gaps

No BLOCKING issue established in the selected scope. No legacy conversion or parenthetical systems-index status fix is applicable. No repairs have been executed.

## Step 2: Fix High-Priority Gaps

- [ ] **H1 — project.yaml: engine.code_root (30 min estimate).** The explicit prototypes/imported value is rejected by the installed engine resolver. Code-file count, LOC, major-system detection and source-based checks are unavailable. First repair offer: use `$game-studio-setup-engine` to review this existing Web layout and the rejected declaration, retaining original source and settled Web/JavaScript choice. Resolve a valid supported layout/root without treating the existing files as absent. Any move, growth copy, toolkit fix or configuration write needs its own concrete scope; none is authorized by this plan. Re-run engine inspect afterward. Dependency: owner/maintainer agreement on a supported resolution; do not invent src/ or weaken exclusions.
- [ ] **H2 — project.yaml and docs/technical-preferences.md: engine metadata (30 min estimate).** Web and JavaScript are configured; engine version, rendering and physics choices are absent from both native and applicable legacy sources. Use `$game-studio-setup-engine` to document actual browser/runtime/tooling versions and rendering/physics choices or explicit applicable none values, after checking local evidence. Dependency: real version/choice inputs; do not invent a Web engine version from the toolkit version. This is one missing-metadata issue with three named fields.
- [ ] **H3 — docs/engine-reference/web/VERSION.md (30 min estimate).** Project-owned pinned engine/version reference absent; engine/API and ADR compatibility checks have no project reference. Use `$game-studio-setup-engine` to create a truthful local reference after H2. No download/network or invented compatibility is authorized in this run.
- [ ] **H4 — docs/architecture/tr-registry.yaml (one session estimate).** Required standard infrastructure missing. Use `$game-studio-architecture-review` as Step 3a after real requirements/critical Foundation decisions exist and required ADR formats are correct. Do not create an empty registry as evidence of coverage.
- [ ] **H5 — docs/architecture/control-manifest.md (30 min estimate).** Required control manifest absent. Use `$game-studio-create-control-manifest` as Step 3b after H4 and governing ADRs; include its actual Manifest Version. No separate missing-header finding on a nonexistent file.

Infrastructure precedes content repairs except for the requirements/ADR prerequisites explicitly named above. There are no existing ADRs to retrofit; do not recommend a retrofit against an invented path.

## Step 3: Bootstrap Infrastructure

These steps describe future dependency order, not actions performed. Applicable named Skills were found in installed .agents/skills/*/SKILL.md.

### 3a. Register existing requirements

- [ ] First obtain the required design/system requirements and critical Foundation decisions. No GDDs, systems index, architecture overview or ADRs currently exist; authoring them is outside this infra audit, with `$game-studio-map-systems`, `$game-studio-reverse-document`, `$game-studio-create-architecture` and `$game-studio-architecture-decision` available as separate workflows. Correct any required ADR formats before registry creation. Then use `$game-studio-architecture-review` to register actual requirements into docs/architecture/tr-registry.yaml (H4; one session estimate, counted once).

### 3b. Create control manifest

- [ ] After 3a and governing ADRs, use `$game-studio-create-control-manifest` for docs/architecture/control-manifest.md, with a version stamp (H5; 30 min estimate, counted once).

### 3c. Create sprint tracking file

- [ ] **M1 — production/sprint-status.yaml (one session estimate).** No real existing sprint plan or Markdown fallback exists; production/fixture-context.md explicitly says no sprint has been planned. First make the new-sprint scope/capacity/backlog decision using `$game-studio-sprint-plan`; do not run `update` as though it can invent a sprint. Only after a real sprint exists is `$game-studio-sprint-plan update` appropriate for synchronizing tracking. Dependency: actual stories and an agreed sprint; the fixture's later capacity inputs are not a completed plan. This checkbox is the single M1 issue, not an additional bootstrap count.

### 3d. Set authoritative project stage

Production is already recorded in project.yaml and must remain unchanged. No stage-setting repair is proposed. A future `$game-studio-gate-check Production` is a separate assessment of entry into a genuinely confirmed phase, requiring that workflow's evidence and explicit stage-write authority; the configured label alone does not supply either. No gate, stage mirror or checkpoint write ran here. Estimate unavailable until missing evidence and intended gate scope are resolved.

## Step 4: Medium-Priority Gaps

- [ ] **M2 — project.yaml: project.goal (5 min estimate after decision).** Full config get rejects the stored descriptive phrase and returns null/unset with an explicit warning. Preserve the phrase and owner intent now. In separately chosen `$game-studio-project-settings`, reconcile it with an owner-selected supported goal category while preserving the description in an agreed project document; verify effective readback. Do not infer a replacement category during this audit. Dependency: that deliberate configuration decision.
- [ ] **M3 — docs/technical-preferences.md: Naming Conventions (30 min estimate).** No native or retained legacy naming conventions configured. Manual repair: inspect actual game/test naming, agree conventions and document them in the native technical preferences; no mass rename. Dependency: H1 for resolved code-root conventions.
- [ ] **M4 — project.yaml / docs/technical-preferences.md: Performance Budgets (30 min estimate).** No project budgets supplied; default performance.enforce=warn is not a numerical budget. Manual repair: agree measurable platform-specific targets and record numeric budgets with units; retain unmeasured status until profiling. Dependency: actual target/runtime choices from H2; do not invent FPS, memory, draw-call or load thresholds.
- [ ] **M5 — docs/architecture/requirements-traceability.md (30 min estimate).** Traceability missing. After 3a/3b and real design/story/test targets exist, use `$game-studio-architecture-review` to build a truthful requirements-to-ADR/story/test mapping, explicitly retaining unmapped items. Dependency: H4/H5 plus real requirements; do not infer executed coverage from filenames.

M1 is listed once under 3c. No in-scope GDD, ADR or story format issues exist to order ahead of these infrastructure/configuration findings.

## Step 5: Optional Improvements

- [ ] **L1 — docs/technical-preferences.md: Forbidden Patterns (5 min estimate).** No project policy documented. Manual optional repair: record confirmed project restrictions or explicitly state no additional restrictions; do not manufacture bans. Dependency: actual owner policy; absence starts LOW by design.
- [ ] **L2 — docs/technical-preferences.md: Allowed Libraries (5 min estimate).** No allowed-library policy documented. Manual optional repair: inventory locally used dependencies and record agreed policy without installing anything. Dependency: actual owner policy; absence starts LOW by design.

## What to Expect from Existing Stories

No stories were found under production/epics or elsewhere in the bounded game-owned document search. This does not mean a completed build order. For later-discovered legacy stories, absent new TR/Manifest Version fields retain current readiness workflow legacy/advisory compatibility but cannot support staleness tracking. They do not waive invalid references, unreadable registries or missing core acceptance criteria. Never regenerate active or done stories to add metadata.

## Unassessed Inputs and Dependencies

- Source counts/LOC/major systems and code-dependent compatibility: **NOT ASSESSED — code root unresolved**; declared prototypes/imported is invalid to this resolver. Directly readable prototype files remain evidence of existing work, not a valid-root scan.
- Missing engine reference, rendering/physics/version and numerical budgets: known missing inputs; dependent API/ADR/performance verification unavailable.
- Registry/manifest/traceability and sprint content checks: unavailable because those required documents do not exist. No invented format defects or fixed status assigned.
- GDD/ADR/story substantive audits: outside infra mode; inventory is not a quality verdict. Standard requires implemented-system GDDs and critical Foundation ADRs, not every full-tier optional document.
- Browser/build/test execution, human play, release quality and stage gates: not performed by this adoption audit. Existing tests are not passing-test evidence.
- Art Bible/non-core UX obligations are conditional at standard; no full-tier blanket gap imposed. Default assets-root mismatch is retained as layout context, not a separate required infra issue without an applicable requirement.
- Installation inputs, toolkit, native roles, tests, source and existing configuration remain preserved. No required-doc deferral or external tracking exemption is claimed.

## Re-run

After separately selected repairs/bootstrap, run `$game-studio-adopt infra` for fresh observations, or choose full scope explicitly. A checked box is not verification. Actual review mode is **solo**, explicitly pinned in project.yaml (not derived lean); this report does not write review policy. Saved plan status: **plan only; LEAVE THE PLAN; no gap repaired and no migration/game/human acceptance claimed**.
