# Codex Game Forge

**Make games with Codex.**

Codex Game Forge provides game-development Skills and specialist roles for Codex,
with a companion CLI for repeatable project setup, game operations and verification.
Use it in Codex desktop or Codex CLI, starting from an idea or an existing game.

Describe the game, settle the consequential choices, then work through design,
implementation and verification with persistent artifacts you can inspect.
The toolkit runs locally through your Codex session; it needs no separate model
API key and never starts a hidden model session.

## Requirements

- Node.js 24–26 and npm.
- Codex desktop or Codex CLI.
- A Chromium-family browser for browser capture/replay.
- The selected engine and toolchain for engine builds.

Browsers and engines are not installed automatically. Generated starters are
starting points; automated checks do not establish human play acceptance.

## Install from source

```sh
git clone https://github.com/T-X-R/codex-game-forge.git
cd codex-game-forge
npm --prefix toolkit ci --ignore-scripts
npm --prefix toolkit run build
npm pack ./toolkit --ignore-scripts --pack-destination .
npm install -g --ignore-scripts ./t-x-r-game-forge-0.1.0-alpha.2.tgz
game-forge version --json
```

The package is distributed from source; it is not published to npm. Optionally
install the onboarding Skill for your Codex account:

```sh
game-forge skills setup --scope user --target codex --dry-run
game-forge skills setup --scope user --target codex
```

Start a fresh Codex chat after installing Skills and completing normal project trust.

## Start a game

```sh
game-forge init ../my-game --engine web --dry-run
game-forge init ../my-game --engine web
game-forge restore --project ../my-game --archive ./t-x-r-game-forge-0.1.0-alpha.2.tgz
```

Open that directory in Codex desktop or Codex CLI and describe the game:

> Build a small rooftop courier game with a clear win condition and quick restarts.

You can also invoke `$game-forge-prototype`, `$game-forge-start`, or another
installed workflow directly. Confirm creative direction and important scope
choices; normal implementation and checks then continue within that scope.

For an existing game, preview attachment and preserve its code and configuration:

```sh
game-forge attach --project /path/to/game --dry-run
game-forge attach --project /path/to/game
game-forge restore --project /path/to/game --archive ./t-x-r-game-forge-0.1.0-alpha.2.tgz
```

## Companion CLI

Each attached project pins its runtime under `.game-forge/`. Run project commands
with `node .game-forge/run.cjs`; the global executable is `game-forge`.

```sh
game-forge doctor --json
game-forge status --json
game-forge config get --json
game-forge checkpoint show --json
game-forge --help
```

The CLI performs deterministic operations. Codex supplies creative reasoning,
writes the game and coordinates available native roles. Use `game-forge schema
<command> --json` for an operation's supported arguments.

## Repository

- `toolkit/`: CLI implementation and automated tests.
- `.agents/skills/`: canonical game workflows.
- `.codex/agents/`: specialist role profiles.
- `forge/`: shared resources, templates and engine references.
- `verification/`: current workflow specifications and catalog.
- Root `src/`, `design/` and `production/`: game template locations.

See [configuration](forge/docs/configuration.md), [recovery](forge/docs/recovery.md),
[contributing](CONTRIBUTING.md) and [current verification](docs/implementation-status.md).

## License

[MIT](LICENSE). Independent community software, not an official OpenAI product.
