# Onboarding: Gameplay Programmer

**Date**: 2026-12-07
**Scope**: Signal Room, existing Web/JavaScript synthetic migration fixture
**Status**: COMPLETE — onboarding document saved; unavailable evidence remains marked below

## Project Summary

Signal Room is a small replayable Web scoring room with a substantive brief and readable prototype source: the current awardScore rule adds 2 for a new press and preserves score on idle input. The settled future change is +2→+3 only, retaining literal storage and starter input/reset/pause behavior; the broader room/combat/enemy/dialogue/HUD/localization ideas are future test-design inputs. Production is deliberately recorded ahead of the documentation: no sprint, required system GDD, architecture decisions or human play acceptance is evidenced, and the installed resolver rejects the declared code root.

### Available inputs and provenance

| Input | Observation | Consequence |
| --- | --- | --- |
| Project instructions | FOUND: root AGENTS.md; no nested game-owned AGENTS.md found | Apply local instructions and toolkit domain-rule loading |
| Native role definition | FOUND: .codex/agents/game-studio-gameplay-programmer.toml, read directly | Responsibilities/reporting below are installed role requirements; role was not spawned |
| Project configuration | FOUND: project.yaml, effective config queries and engine inspect | Preserve configured choices and warnings |
| Brief and decisions | FOUND: design/game-brief.md, docs/fixture-owner-inputs.md, production/fixture-context.md | Current and proposed work can be distinguished; synthetic decisions are not play acceptance |
| Relevant area files | FOUND directly: prototypes/imported/index.html, rules.js, config.js, tune.js, assets/provenance.yaml and fixture.png | Existing prototype work exists; this is not a successful resolved-code-root scan |
| Resolved code root | UNRESOLVED: declared prototypes/imported rejected as invalid | Code-fed architecture, key-file selection, LOC and source-system completeness remain unassessed |
| Resolved test root | FOUND: tests, available; tests/scoring.test.mjs read | One test file and three definitions observed, no current execution evidence |
| Architecture/design inputs | ABSENT: systems index, system GDDs, overview, ADRs, registry, manifest, traceability | No approved system contract or accepted architecture inferred |
| Engine preferences/reference | ABSENT: docs/technical-preferences.md, retained legacy preferences and docs/engine-reference/web/VERSION.md | Version-compatible engine/API guidance remains unavailable |
| Sprint/milestones | ABSENT: production/sprints, production/milestones, roadmap.md, sprint-status.yaml, epics/stories | Sprint expectations, dates, estimates and velocity: NOT ASSESSED — NO DATA |
| Git history | ABSENT history: Git repository/branch fixture-c-live exists, but HEAD is null and git log reports no commits | Recent change history: NOT ASSESSED — NO DATA; do not conclude no changes |
| Recovery context | ABSENT: production/session-state/active.md, confirmed by checkpoint show | No inherited active task or historical completion assumed |
| Current reports | FOUND: docs/adoption-plan-2026-12-07.md and production/project-stage-report.md | Audit context only; adoption repair choice remains LEAVE THE PLAN |

Effective automation is **guided** from project.yaml. Always-ask categories are **scope_changes, file_deletions, schema_changes** from default. Workflow is **standard** derived from explicit rigor:standard; review_mode **solo** and qa.level **standard** are explicitly from project.yaml. Targeted automation/root queries returned empty warning arrays, but engine inspect reports invalid code_root and missing default assets root. Full config get warns **“Invalid project.goal in project.yaml; ignored”**: the explicit descriptive goal phrase remains stored, with null/unset effective enum value. No settings were rewritten to hide that disagreement.

## Your Role

The installed gameplay-programmer definition assigns approved player systems, combat and interactive mechanics, with deterministic logic and meaningful tests. **Report to the lead programmer**; this is the native role's reporting relationship, not evidence of an assigned human manager. The fixture context names one maintainer but assigns no lead-programmer person.

Read the assigned story, brief/GDD, relevant source/tests, standards and governing ADRs before implementation. Preserve approved design, architecture and scope; route ambiguous mechanics to the game designer/systems designer through the caller, interface conflicts to the lead programmer, and design/performance conflicts to the technical director with the lead informed. UI presentation, enemy AI, networking and engine internals belong to their respective installed role domains; no consultation or assignment is claimed here.

Deliver actual changed paths, implemented contract, test commands/counts, failures and unassessed layers. A passing logic suite alone does not complete a game. This orientation authorizes no role spawn or implementation.

## Project Architecture

**NOT ASSESSED — code root unresolved.** engine inspect returns code_root prototypes/imported with state invalid and reason “Framework or test directories are not a game code root.” Do not silently choose src/, count toolkit files or infer an approved architecture from readable prototype files. Architecture documentation and governing ADRs are absent, so documented project architecture is also **NOT ASSESSED — NO DATA**.

Web and JavaScript come from project.yaml; version/path are unset. test_root tests is available. The engine-table asset_root assets is missing, whereas the nominated prototype has its own assets directory; those are distinct observations. Engine table defaults suggest npm run dev/build/smoke and npm test, but package.json defines only test. Directory inspection does not prove a browser, editor, build or runner passed.

### Key Directories

| Directory | Contents | Your Interaction |
| --- | --- | --- |
| prototypes/imported/ | Directly readable existing standalone Web prototype; rejected as resolved game root | Inspect only within task scope; preserve source and do not move/grow it as a documentation repair |
| tests/ | Available configured test root; scoring.test.mjs | Read tests as behavior evidence; execute only in separately authorized implementation/verification work |
| design/ | game-brief.md; no gdd/ directory | Read present intent and distinguish future design; reconstruct required docs through their own workflows |
| docs/ | fixture inputs and current adoption plan; architecture/reference/preferences absent | Read decisions, planned dependencies and explicitly unknown architecture |
| production/ | fixture-context.md and stage report; no sprint/milestone/backlog | Do not invent an assignment or current sprint from the Production label |
| .codex/agents/ | Installed native role definitions | Read responsibilities; preserve installed roles |
| .agents/skills/ | Installed workflow instructions | Use actual Skill fields/modes for separately selected work; preserve installed files |
| .game-studio/ | Existing attached/restored launcher and pinned toolkit | Run read/verification operations with the specified Node; no installation, Hooks or toolkit edits |

### Key Files

| File | Purpose | Read Priority |
| --- | --- | --- |
| AGENTS.md | Project conventions, domain-rule loading and preservation rules | First |
| docs/fixture-owner-inputs.md | Settled synthetic decisions, authority limits and leave-plan choice | First |
| project.yaml | Raw engine, stage, rigor, automation, roots and test command | First; compare effective provenance/warnings |
| design/game-brief.md | Scoring loop, existing +2, future +3 and build order | First |
| .codex/agents/game-studio-gameplay-programmer.toml | Actual role scope, reporting and evidence requirements | First |
| production/fixture-context.md | No sprint yet; later capacity and systems inputs | Before planning |
| docs/adoption-plan-2026-12-07.md | Ordered unresolved infra findings | Before proposing repairs |
| production/project-stage-report.md | Configured/observed distinction, FAIL confidence and unknown counts | Before readiness claims |
| tests/scoring.test.mjs | Three current +2 scoring test definitions in resolved test root | Before future tuning; not a passing-run claim |
| Code-fed key files | **NOT ASSESSED — code root unresolved** | Resolve the root before authoritative code-map selection; direct prototype observations below are supplemental |

## Current Standards and Conventions

Apply AGENTS.md: state assumptions, keep code simple, make surgical changes and define verifiable success. Use the installed rules index and load applicable domain rules before affected work. Relevant read standards for gameplay/prototype/test work are the resolved resources studio/rules/gameplay-code.md, prototype-code.md and test-standards.md inside .game-studio/node_modules/@t-x-r/game-studio/resources/; they are explicit reads, not auto-injected glob rules.

The native role requires testable logic separate from presentation, explicit state transitions, delta/elapsed-time simulation, seeded randomness, approved interfaces and meaningful logic tests. Normal gameplay/one-shot tuning rules favor external configuration, but the owner explicitly accepts the existing literal in rules.js for this bounded scoring change. Preserve that specific exception; do not add a settings file or broaden it into a general exemption. Current tests use Node's built-in test runner, assert and vm; generic Web Vitest/Playwright examples do not authorize converting this fixture.

Existing observable conventions: JavaScript browser globals/classic script loading, a pure scoring function, event.code inputs, a 1/60 simulation step and window.game hooks; these observations are not approved Foundation ADRs. Project-wide naming conventions and numeric performance budgets are absent: **NOT ASSESSED — NO DATA**. Forbidden-pattern and allowed-library policy is undocumented, not an implied ban or permission to add dependencies.

Use `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node` for every toolkit operation. If a later authorized command launches child Node processes, prepend `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin` to its PATH. Current commands.test is `node --test --test-reporter=tap tests/scoring.test.mjs`; it was read, not run here. No network, installs, commits, external messages, default/global changes, Hooks/trust edits or profile changes are in scope. An authorized future commit would follow AGENTS.md's Conventional Commits rule; none is authorized now.

## Current State of Your Area

Supplementary direct prototype observations, distinct from the unassessed resolved architecture:

- prototypes/imported/index.html loads config.js then rules.js, calls awardScore during play, clears hit input after each simulation step, ignores OS key-repeat events, and exposes window.game inspection/step hooks. Title/play/pause/over/results/figures scenes are declared; declaration alone does not establish every scene's reachability or runtime quality.
- prototypes/imported/rules.js currently defines `awardScore(score, pressed)` returning score + 2 when pressed, otherwise unchanged. This confirms current source behavior, not human-tested acceptance.
- prototypes/imported/config.js declares seed and volume; tune.js contains a development sentinel. No gain range or tunable data field is evidenced; retain the accepted literal storage for the future +3 change.
- tests/scoring.test.mjs declares three checks: one press from 7 gives 9; idle from 7 remains 7; two separated presses give 4 from zero. **Execution, coverage, browser integration and human play: NOT ASSESSED.**
- design/game-brief.md proposes +3, preserving idle/reset/pause and current mechanics. It is pending: no quick tuning spec, scoring GDD, story or updated tests exists. No In Progress story or implementation history is available.
- Later one-room combat, patrol enemy, branching dialogue, HUD and two languages are planned fixture inputs only. Do not treat starter screens or proposed systems as completed versions of those features.
- Prototype README.md, local brief.md, REPORT.md, feel-log.md and grow.md are absent. Project-level design/game-brief.md is available; active versus archived prototype lifecycle remains unknown. Timestamps do not prove lifecycle or acceptance.

## Current Sprint Context

**NOT ASSESSED — NO DATA.** No sprint has been planned, per production/fixture-context.md and the absent sprint plans/status/backlog. There are no sprint IDs, current assignments, completion dates, velocity measurements, milestones or roadmap to report.

One maintainer, 12h capacity across three days is a future synthetic planning input only; it is not a sprint commitment. The +3 change is a documented prospective task, not an assigned Ready story. New sprint planning requires real scoped Ready stories; `$game-studio-sprint-plan update` cannot invent a missing plan. The recorded Production navigation route identifies sprint planning first, but the adoption plan and stage report retain its earlier design/architecture/root dependencies.

## Key Dependencies

- **Design contract:** design/game-brief.md and docs/fixture-owner-inputs.md settle the bounded tuning intent. The missing standard scoring GDD and absent story/criteria remain dependencies for formal readiness. Game designer/systems designer clarification responsibilities come from the native role, not a claimed consultation.
- **Lead programmer / architecture:** the native role reports to lead programmer and follows accepted ADR interfaces; no person is assigned and no accepted ADR exists. Resolve actual root/version and document critical decisions before claiming architecture compliance.
- **Input and presentation:** index.html supplies new-press input and consumes the pure scoring result; preserve this boundary. UI/AI/network/engine work has separate role owners by the installed definition, with no current tasks assigned to them.
- **QA:** the available Node scoring test file supplies current expected behavior; retained execution reports and browser/human checks do not exist. No test-file count stands for coverage or quality sign-off.
- **Production:** the brief's build order and fixture context are the planning inputs; missing stories/sprint and bootstrap dependencies are documented in the two current reports. The saved plan does not satisfy those dependencies.

## Common Pitfalls

- Treating configured Production or an approved synthetic decision as a passed gate, complete game or human acceptance.
- Treating readable prototypes/imported as a successful code-root resolution, or inventing src/ to bypass the resolver's rejection.
- Silently changing explicit solo/guided/standard choices or rewriting the invalid descriptive goal as an inferred enum.
- Moving the scoring literal into a new data system despite the owner's bounded storage decision, or applying that exception to unrelated future mechanics.
- Awarding points while held/idle, or changing pause/reset/input semantics while making a numeric tuning change.
- Treating three test declarations as three passes, or Node logic checks as browser/human play coverage.
- Inferring current assignments or recent progress from an unborn Git branch, a checked brief item attributed to a prior fixture, or future sprint capacity.
- Repairing bootstrap gaps after the owner selected LEAVE THE PLAN, or editing native roles/toolkit to make current observations look clean.

## First Tasks

1. Read AGENTS.md, docs/fixture-owner-inputs.md, design/game-brief.md, the installed gameplay role, production/fixture-context.md and the saved adoption/stage reports. Keep settled choices and unresolved inputs distinct.
2. Review the code-root rejection and missing project engine reference. Directly inspect the named prototype scoring/input files and tests as supplemental evidence, without claiming a resolved source architecture or executing changes during orientation.
3. **Prospective small task, not an assignment:** the brief's first pending step is to document existing scoring before the +3 tuning spec/implementation. `$game-studio-reverse-document design prototypes/imported/rules.js` names the actual readable file for that future workflow. It must retain current +2 versus proposed +3 and unknown ranges. No Ready story/backlog ID exists, and no implementation is performed by onboarding.

## Questions to Ask

These are future contributor questions, not prerequisites for saving this orientation:

- What supported layout/root resolution will preserve the existing prototype while enabling the installed code-root checks?
- Which actual local browser/runtime/tooling version and rendering/physics choices should the missing project reference record?
- Who is the human lead-programmer contact, if responsibilities are assigned beyond the one maintainer?
- When the owner deliberately chooses a settings repair, which supported goal category should accompany the preserved descriptive goal? Do not ask the owner to restate the already settled game intent.
- What numeric performance budgets, naming policy and actual Ready-story/sprint scope will be adopted? No values or deadlines are currently evidenced.

The scoring amount, literal storage, standard rigor, guided automation, solo review and Production preservation are already settled and need no repeated choice. The adoption follow-up remains LEAVE THE PLAN. No required-doc deferral, external tracking exemption or human-play proof is supplied.

Share this document with the contributor before their first session if desired; this is a recommendation, not authority to send it. Use `$game-studio-sprint-status` for actual sprint progress (currently no sprint) and `$game-studio-next-step` for read-only next-action navigation. Recheck these dated observations when project files change. Only this orientation and the two separately authorized reports were written; no game, migration, story or human acceptance is claimed.
