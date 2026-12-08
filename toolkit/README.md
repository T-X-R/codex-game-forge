# Codex Game Forge CLI

The local companion CLI for Codex Game Forge workflows. Use the repository
[README](https://github.com/T-X-R/codex-game-forge#readme) for setup and use.

Requires Node.js 24–26 and npm. Build from source with
`npm --prefix toolkit ci --ignore-scripts` and `npm --prefix toolkit run build`.
The executable is `game-forge`; each game pins its runtime in `.game-forge/`.
Current project Skills and roles use the `game-forge-*` namespace.

The CLI performs deterministic operations, preserves game files and makes
configuration, recovery and verification results inspectable. Codex provides
creative reasoning and writes the game. No separate model API key is required.

MIT licensed; required copyright notices are included in LICENSE.
