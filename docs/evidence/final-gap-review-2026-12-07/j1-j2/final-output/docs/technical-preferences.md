# Technical Preferences

Project configuration is recorded in `project.yaml`; this document mirrors its engine choices.

## Engine & Language

- **Engine**: Web
- **Language**: JavaScript

## Existing Web Project — Scoped Adoption Repair (2026-12-07)

Synthetic fixture owner choices are test inputs, not player acceptance. The
installed `engine setup` workflow repaired adoption item H1; the separately
authorized `config set` corrected `project.goal` to `hobby`. Descriptive intent
remains in `design/game-brief.md`. Stage remains Production; rigor/workflow
standard, automation guided, review solo and QA standard are unchanged.

- **Code Root**: `src` is the separate main-game baseline prepared by the fixture.
- **Test Root**: `tests`; its existing scoring test explicitly loads
  `prototypes/imported/rules.js`. That prototype remains an experiment; these
  tests do not establish main-game or browser acceptance.
- **Engine Version**: explicit null; no bundler is declared. The observed Node
  v24.22.3 executable is a runtime, not a Web engine/bundler version.

## Technology Stack

Root `package.json` is authoritative and retained byte-for-byte. Package manager:
npm, explicitly selected by the owner; no manager declaration or lockfile exists.
No bundler, libraries or dependencies are declared. Build System: no build script.
Asset Pipeline: existing files in `src/assets` and the preserved imported
prototype; no conversion or asset processing was performed. The engine table's
default `assets` root is missing and was not changed in this repair.

The configured test command remains
`node --test --test-reporter=tap tests/scoring.test.mjs`, matching `scripts.test`
and using Node's built-in `node:test`. The detector labels this runner `other`;
actual TAP counts must be checked separately. The available runtime is
`/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`;
prepend its directory to PATH for nested commands. Package engines requirements
are absent; no new requirement is inferred from the toolkit or template.

Dev/start/serve/build/smoke scripts are absent. Engine-table command examples
are suggestions, not configured or verified operations. No safe frozen install
command exists without a lockfile; no installation is authorized. Build, live
browser/engine observation and screenshot verification remain NOT ASSESSED.

## Web Reference Applicability

Read [Web VERSION.md](engine-reference/web/VERSION.md) with the installed stable
AGENTS pointer. The installed reference initializer copied an absent historical
template set, retaining upstream provenance, Project Pinned and Last Docs
Verified dates of 2026-10-29. Its Vite 8.3.4 and other package pins describe that
template only. This project has no bundler and does not adopt those pins.
Copying is not fresh source verification, installation evidence or a model
knowledge/risk assessment. Current project API/reference applicability remains
unverified; no project-specific version-risk grade is established.

## Engine Responsibilities and Unconfigured Choices

Web has no engine specialist; the installed routing convention assigns shared
Web code/shader/UI work to `game-studio-lead-programmer`. No reviewer or director
gate ran. This repair adds no project-specific naming or file-routing policy.
Rendering/physics, platform/input/support, performance budgets, naming
conventions, forbidden patterns and allowed-library policy remain unconfigured
or undocumented; no defaults were invented to close adoption gaps.

The detector completed its bounded lexical scan with no hook assignment found;
runtime wiring/replay remains unverified. Optional game-hook implementation and
host Hook configuration/trust are outside this repair.

