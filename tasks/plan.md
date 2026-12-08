# Codex Game Forge independence

## Product contract

Codex Game Forge is an independent toolkit for making games with Codex. Project
Skills and specialist roles provide the primary workflows. The `game-forge` CLI
provides deterministic setup, configuration, game operations and verification for
Codex desktop and Codex CLI. It never starts a hidden model session.

The current owner request authorizes removing predecessor compatibility and
migration artifacts. No predecessor package, installation path, configuration
fallback, alias or migration command is supported. Required third-party copyright
and license notices remain intact.

## Interfaces and layout

- Package: `@t-x-r/game-forge`; executable: `game-forge`.
- Skills/roles: `game-forge-*`; onboarding Skill: `game-forge`.
- Project-local runtime: `.game-forge/`.
- Implementation/tests: `toolkit/src/`, `toolkit/test/`.
- Shared resources: `forge/`; native behavior specifications: `verification/`.
- Settings: `project.yaml`, with allowed overrides in `project.local.yaml`.

This is an intentional interface break. Existing game files must still be
preserved on attach/detach; no old-toolkit conversion is performed.

## Execution

1. Replace product identity and remove predecessor configuration/runtime commands.
   Verify fresh initialization, configuration precedence and rejected old commands.
2. Replace source-reconciliation checks with current content/specification checks.
   Remove historical reports, source mappings and predecessor-only tests; retain
   meaningful expected outputs as native regression data.
3. Update Skills, roles, resources and documentation against actual Forge commands.
   Verify metadata, references, resource packaging and scoped behavior.
4. Run build, typecheck, content validation, core tests and packed-install journeys
   after integration. Run browser/engine tests only for affected executable behavior.

Use Node.js 24–26 and `npm --prefix toolkit run <script>`. Keep current TypeScript
style, avoid new dependencies and edit canonical sources rather than generated
`toolkit/dist` or `toolkit/resources`. No publication or Git-history rewrite is
part of this work. Record actual results and support limits separately.
