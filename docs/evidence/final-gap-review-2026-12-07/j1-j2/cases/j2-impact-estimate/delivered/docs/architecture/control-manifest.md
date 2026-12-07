# Control Manifest

> **Engine**: Web / JavaScript; engine.version unset (explicit null), no bundler declared
> **Last Updated**: 2026-12-07
> **Manifest Version**: 2026-12-07
> **ADRs Covered**: ADR-0001 (Accepted), 1 of 2 total ADRs
> **Status**: Active from Accepted ADRs — regenerate with `$game-studio-create-control-manifest update` when ADRs change

`Manifest Version` is the generation date and equals `Last Updated`. This is a
programmer's rule sheet, with the rationale retained in the cited ADR sections.
Active identifies the Accepted source set; it does not establish design,
architecture-review, engine applicability, implementation or human acceptance.

The fixture owner explicitly authorized this bounded extraction despite missing
broader architecture-review evidence. No successful architecture review is
recorded. Review: **TD-MANIFEST skipped — Solo mode** (`review_gate.skillGates=skip`,
source `project.yaml`). These are synthetic fixture decisions, not player approval.

ADR status observer: 2 total; 1 Accepted, 1 Proposed; all other status counts zero.
The normalized Engine Compatibility tables identify ADR-0001 as Foundation and
ADR-0002 as Feature. Placement below follows the explicit ownership in
[master architecture](architecture.md#layers-and-modules). No Foundation-only or
independent engine architecture approval is implied.

## Foundation Layer Rules

*Applies to: input consumption, fixed-step scene state and reset lifecycle.*

### Required Patterns
- The play scene assigns the returned score exactly once per consumed Space hit — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).
- Reset initializes score to zero — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).
- Pause must return before scoring — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).
- Integration tests cover pause and reset — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).

### Forbidden Approaches
- Never import experimental prototype code into production — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).

### Performance Guardrails
- None recorded for the scene lifecycle; no measured time budget is supplied.

### Engine API Constraints
- Ordinary JavaScript and existing browser input/Canvas code require no bundler or external framework API. Node fixture tests and retained browser evidence are separate; source-only assessment cannot certify future browsers — source: [ADR-0001, Engine Compatibility](adr-0001-scoring.md#engine-compatibility).

## Core Layer Rules

*Applies to: the pure scoring rule and its fixed-step caller.*

### Required Patterns
- Keep `awardScore(score, pressed)` pure: return the next numeric score without mutating global state — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).
- Tests must assert press, idle and separated-press behavior — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).

### Forbidden Approaches
- Never award score on render: rendering cadence must not change game state — source: [ADR-0001, Alternatives Considered](adr-0001-scoring.md#alternatives-considered).
- Never let both the rule and HUD independently increment score: this double-counts the same input — source: [ADR-0001, Alternatives Considered](adr-0001-scoring.md#alternatives-considered).

### Performance Guardrails
- The scoring rule must do constant work per update and allocate no growing collection. No measured milliseconds or GPU claim is supplied — source: [ADR-0001, Performance Implications](adr-0001-scoring.md#performance-implications).

### Engine API Constraints
- Ordinary JavaScript and existing browser input/Canvas code require no bundler or external framework API; Node tests do not certify browser integration — source: [ADR-0001, Engine Compatibility](adr-0001-scoring.md#engine-compatibility).

## Feature Layer Rules

*Applies to: secondary mechanics and planned enemy behavior.*

### Required Patterns
- None recorded in the selected Accepted ADR set.

### Forbidden Approaches
- None recorded in the selected Accepted ADR set.

### Performance Guardrails
- None recorded.

### Engine API Constraints
- None established for enemy APIs. ADR-0002 remains Proposed and is excluded; its proposed implementation approach is not a rule.

## Presentation Layer Rules

*Applies to: score rendering and HUD state ownership.*

### Required Patterns
- None separately recorded in the selected Accepted ADR set.

### Forbidden Approaches
- Never award score on render: rendering cadence must not change game state — source: [ADR-0001, Alternatives Considered](adr-0001-scoring.md#alternatives-considered).
- Never let both the rule and HUD independently increment score: this double-counts the same input — source: [ADR-0001, Alternatives Considered](adr-0001-scoring.md#alternatives-considered).

### Performance Guardrails
- None recorded for presentation; no GPU budget or measured rendering claim is supplied.

### Engine API Constraints
- Existing Canvas/browser code is the stated compatibility context; source-only assessment cannot certify future browsers — source: [ADR-0001, Engine Compatibility](adr-0001-scoring.md#engine-compatibility).

## Global Rules (All Layers)

### Naming Conventions

| Element | Convention | Example | Source |
| --- | --- | --- | --- |
| Classes | Unset | None recorded | Effective `naming.classes`: null, source unset |
| Variables | Unset | None recorded | Effective `naming.variables`: null, source unset |
| Signals / events | Unset | None recorded | Effective `naming.signals`, `naming.events`: null, source unset |
| Files | Unset | None recorded | Effective `naming.files`: null, source unset |
| Constants | Unset | None recorded | Effective `naming.constants`: null, source unset |

### Performance Budgets

| Target | Value | Source |
| --- | --- | --- |
| Framerate | Unset | Effective `performance.target_framerate`: null, source unset |
| Frame budget | Unset | Effective `performance.frame_budget_ms`: null, source unset |
| Draw calls | Unset | Effective `performance.draw_call_limit`: null, source unset |
| Memory ceiling | Unset | Effective `performance.memory_ceiling_mb`: null, source unset |
| Enforcement preference | warn | Effective `performance.enforce`, source default; not a measurement or enforcement result |

### Approved Libraries / Addons
- None recorded. [Technical Preferences, Technology Stack](../technical-preferences.md#technology-stack) records no declared dependencies, bundler or libraries, and no approved allowed-library policy. Absence of dependencies is not a universal library prohibition.

### Forbidden APIs (Web version unset)
- No applicable deprecated API is established. [deprecated-apis.md](../engine-reference/web/deprecated-apis.md) concerns Three.js, Phaser, PixiJS, Vite, TypeScript, Vitest and Playwright; none is declared by this project. These rows are excluded rather than adopted as plain-JavaScript API rules.

### Cross-Cutting Constraints
- Never import experimental prototype code into production — source: [ADR-0001, Decision](adr-0001-scoring.md#decision).
- Use the project-owned engine observations when evaluating version-specific rules: the Web reference pins the template, not this project — source: [VERSION.md, Installed-Version Gap Warning](../engine-reference/web/VERSION.md#installed-version-gap-warning) and [Technical Preferences, Web Reference Applicability](../technical-preferences.md#web-reference-applicability).
- No additional forbidden-pattern policy is recorded in technical preferences; do not manufacture one.

## Unresolved and Excluded Inputs

- **ADR-0002: Room enemy state machines — Proposed** is excluded from the Accepted source set. It addresses TR-room-002 only provisionally. Its date/version is 2026-12-07; it has no Last Verified date. No acceptance or successor is inferred.
- **ADR-0001: Pure scoring boundary** is the sole Accepted source (version 2026-12-07). Status does not prove acceptance quality. The observer reports missing Decision Makers, ADR Dependencies, Risks and Related sections; no dependencies are declared. The normalized layer metadata is Foundation for ADR-0001 and Feature for ADR-0002; placement uses the cited master architecture. All four extraction sections exist in ADR-0001.
- Broader architecture-review evidence is missing. The retained [failed cross-GDD audit](../../design/gdd/gdd-cross-review-2026-12-07.md) is not superseded by this authoring. The [owner resolution](../../production/evidence/c-j2/design-resolution.json) corrects only Room's stale ScoreGain to the Scoring-owned 3; Welcome read ordering, exit/retry mechanics, enemy parameters and human acceptance remain unresolved.
- Web engine.version is unset; no bundler is declared. Historical template pins, dates and risk labels in [VERSION.md](../engine-reference/web/VERSION.md) are not installed-project or current verification evidence. Project-specific engine risk remains **NOT ASSESSED**.
- [current-best-practices.md](../engine-reference/web/current-best-practices.md) was read. Its Canvas resolution/resize, audio-activation, pointer/touch, keyboard, fullscreen/pointer-lock, hidden-tab timing, gamepad, shared-memory, WebGPU and disk-loading guidance is retained as **unverified applicability / verification candidates**, not silently promoted to new mandatory architecture. Technical Preferences explicitly leaves current API/reference applicability unverified. No new support targets, input conversion, rendering behavior or Vite build policy is selected here.
- Naming, numeric performance budgets, approved-library and forbidden-pattern policies remain unconfigured. No measured performance or general design intent is established.
- **TD-MANIFEST skipped — Solo mode**; no director or engine review passed. Human play, content implementation, browser/main-game acceptance and final QA remain unassessed.
