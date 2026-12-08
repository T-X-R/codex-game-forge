# Codex Game Forge status

Forge implements local project setup, pinned runtime installation/restoration,
configuration, checkpoints, native Skill/role resources, game operations and
verification helpers. `verification/catalog.yaml` owns the current content list.

The product uses `@t-x-r/game-forge`, `game-forge-*` workflow/role identifiers,
`.game-forge/` project runtimes and `forge/` shared resources. Configuration comes
from `project.yaml` and allowed `project.local.yaml` overrides.

The independence work in `tasks/todo.md` is implemented and verified within the
following scopes on 2026-12-08:

- Node.js 26.14.0: build, typecheck and content validation passed.
- Core tests: 835 passed, zero failed, zero skipped.
- Installed-package journeys: setup, restore, upgrade, generation restore,
  dispatch, onboarding and detach passed. Final instruction-only updates passed
  content/resource checks separately.
- Real browser smoke: HeadlessChrome 158.0.0.0 passed replay determinism,
  screenshot equality, source preservation and explicit failure-state checks.
- Current catalog: 75 Skills and 49 roles. No predecessor module remains in the
  generated output; documentation links and whitespace checks passed.

Fresh-session native discovery/loading of the renamed Skills and roles has not
been re-observed. No new cross-platform or engine certification is inferred. Package/content
tests do not establish native host discovery, all-engine execution or human play
acceptance. Source publication and binary distribution are separate release tasks.
