# Codex Game Forge

This is an independent game-development toolkit for Codex desktop and Codex CLI.
The product contract is documented in README.md and contributor guidance in
CONTRIBUTING.md. Internal plans and execution records stay local and are not
required to build or use the toolkit.

Work on the toolkit under `toolkit/`; root `src/` is reserved for games created
from the template. Canonical Skills live in `.agents/skills`, role profiles in
`.codex/agents`, shared resources in `forge/`, and native workflow specifications
in `verification/`. Do not edit generated `toolkit/dist` or `toolkit/resources`.
Preserve required copyright and third-party license notices.

Use Node.js 24–26. Install dependencies with
`npm --prefix toolkit ci --ignore-scripts`. Run `build`, `typecheck`,
`lint:content`, `test` and `test:pack` with `npm --prefix toolkit run <script>`.
Use affected checks during development, then run core and package verification
once the implementation is integrated. Documentation-only changes need content
and link checks. Browser/engine checks require actual available tools; missing
or skipped execution is never a pass.

Confirm the goal and consequential choices, then continue within the authorized
scope. Keep changes focused, preserve user files and test observable behavior,
including failure and dry-run paths. Keep implementation, automated verification,
native host observations and human play acceptance distinct. Do not infer a
completed game from a starter, screenshot or replay.

For a game in a template checkout, attach the toolkit and restore its archive
as documented in README, then follow the relevant installed game-forge Skill.
