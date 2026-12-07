# Contributing to Codex Game Forge

This is an executable alpha toolkit. Propose a focused improvement or fix with
observable acceptance criteria. See the existing [verification evidence](docs/implementation-status.md)
for tested behavior and support limits. Preserve all upstream copyright and license notices.

Keep toolkit code under `toolkit/src`, project Skills under `.agents/skills`, and
shared resources under `studio`. Generated `toolkit/dist` and `toolkit/resources`
are build outputs. The retained `.claude` tree is migration input, not the active
Codex runtime. Do not mechanically substitute Claude tool/model names and claim
behavioral equivalence.

Use Node.js 24–26 and install maintainer dependencies with
`npm --prefix toolkit ci --ignore-scripts`. Follow the
[test trigger policy](tasks/plan.md#10-verification-and-release-criteria):

- Phase A: complete implementation with source/content review and affected checks.
  Run build/typecheck for affected TypeScript contracts and targeted tests for
  changed behavior. Batch content/resource checks; documentation-only edits need
  consistency and link checks, not runtime regression.
- Phase B: after implementation readiness, run the integrated core suite and
  required installed-archive and host journeys. Do not repeat the full suite for
  every content addition or to close the implementation checklist.
- Phase C: reuse valid evidence and fill relevant remaining coverage gaps. Run
  browser/engine checks when changed executable behavior, a defect or a support
  claim requires them. Keep unavailable checks explicit.

The package scripts are `build`, `typecheck`, `lint:content`, `test`, `test:pack`
and `test:browser`, invoked through `npm --prefix toolkit run <script>`.
`test:browser` requires an installed Chromium-family browser. Record actual
platform/client versions and distinguish protocol fixtures from live execution.

Test observable behavior relevant to the change: preserve user code and
configuration, reject collisions, and exercise dry runs and failures. Use an
installed archive when packaging or installation behavior changes. A metadata
validator cannot prove host Skill discovery, role selection, hook trust or enforcement.
Maintain the source identities, targets and migration states in
`studio-tests/catalog.yaml`; an added file is `partial` until its full behavior
has evidence. See [content validation](docs/content-validation.md) for the
static and complete-declaration checks. Neither substitutes for live acceptance.

Skills need concise `name` and `description` metadata and focused triggers.
Follow guided execution within the user's approved scope. Resource references must
work outside the maintainer checkout. Only implemented commands belong in help,
schema and public examples. Keep generated games and personal credentials out of
contributions to this toolkit repository.

Describe the problem, resulting behavior, validation and remaining limitations in
your pull request. A migration row closes only after its documented acceptance
evidence is available; an alpha entry point is not a full upstream workflow port.

For GitHub archive preparation, source/version identity and checksums, follow the
[toolkit release guide](docs/toolkit-release.md). npm registry publication remains
outside the agreed scope.
