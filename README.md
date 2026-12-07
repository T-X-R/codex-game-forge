# Codex Game Forge

**Turn a game idea into a playable project with Codex.**

Codex Game Forge gives Codex desktop and CLI a game-development toolkit: 75
workflow Skills, 49 specialist roles, and a local CLI for project setup, design
artifacts, implementation, verification and packaging.

Describe what you want to build. Settle the important choices. Then let Codex
work through the project, with persistent files and checkpoints you can inspect.

> Build a small browser game where a courier delivers packages across moving
> rooftops. First help me settle the core loop and visual direction, then build
> a playable prototype and verify its scoring and restart behavior.

## What you can do

| Work | Capabilities |
| --- | --- |
| Shape the game | Brainstorm concepts, define systems, scope features and plan a vertical slice. |
| Build with specialists | Coordinate gameplay, AI, UI, art, narrative, audio, QA and engine roles. |
| Work in an existing project | Inspect and attach the toolkit while preserving your files and settings. |
| Keep work connected | Maintain design documents, architecture decisions, stories and checkpoints. |
| Verify the result | Run configured checks, inspect artifacts, replay Web prototypes and record evidence. |
| Prepare delivery | Package Web builds, review release readiness and produce changelogs. |

The CLI performs deterministic operations. Codex supplies reasoning and writes
the game. A generated starter is a starting point, not a completed game.

## Requirements

- Node.js **24–26** and npm.
- Codex desktop or Codex CLI for Skill and role workflows.
- A Chromium-family browser for Web capture and replay.
- The relevant engine and toolchain for engine builds.

The toolkit runs locally and does not require a separate model API key. It uses
the Codex session you already have. Engine tools and browsers are not installed
automatically.

## Install from source

This repository distributes source. The package is not published to npm.
Build an installation archive locally:

```sh
git clone https://github.com/T-X-R/codex-game-forge.git
cd codex-game-forge
npm --prefix toolkit ci --ignore-scripts
npm --prefix toolkit run build
npm pack ./toolkit --ignore-scripts --pack-destination .
npm install -g --ignore-scripts ./t-x-r-game-studio-0.1.0-alpha.2.tgz
game-forge version --json
```

The executable is **`game-forge`**. This version does not install a
`game-studio` command or compatibility alias. The archive's internal package name
is retained; it does not create another executable.

Optionally install the onboarding Skill for your Codex account:

```sh
game-forge skills setup --scope user --target codex --dry-run
game-forge skills setup --scope user --target codex
```

This installs the `game-studio` onboarding Skill in your Codex home. Project
Skills use `$game-studio-*` names; those Skill identifiers are separate from the
terminal command. Start a fresh Codex chat after installation.

## Start a game

From the cloned repository directory, using the archive built above:

```sh
game-forge init ../my-game --engine web --dry-run
game-forge init ../my-game --engine web
game-forge restore --project ../my-game --archive ./t-x-r-game-studio-0.1.0-alpha.2.tgz
```

Open `my-game` in Codex desktop, or start Codex CLI from that directory. Describe
the game in natural language, or explicitly invoke a Skill:

```text
$game-studio-prototype
Build a small rooftop courier game with a clear win condition and quick restarts.
```

The default workflow confirms goals and consequential decisions, then continues
within that scope without asking permission for every file write.

Custom roles require Codex's normal project trust. Complete installation and
project trust before opening a fresh chat, then check that the requested roles
are available. The toolkit does not grant trust or change Codex permissions.

## Use an existing project

Preview the integration first:

```sh
game-forge attach --project /path/to/your-game --dry-run
game-forge attach --project /path/to/your-game
game-forge restore --project /path/to/your-game --archive ./t-x-r-game-studio-0.1.0-alpha.2.tgz
```

Attachment preserves existing project content and adds managed integration
sections. Conflicting managed files stop installation for review. The same path
supports a clone or template copy of this repository.

For older framework settings, follow the explicit
[configuration migration](docs/config-migration.md) workflow before attachment.

## Everyday commands

Run these from your game directory:

```sh
game-forge doctor --json
game-forge status --json
game-forge config get --json
game-forge checkpoint show --json
game-forge --help
```

For a Web prototype created in `prototypes/rooftop-courier`:

```sh
game-forge check prototypes/rooftop-courier --json
game-forge preview prototypes/rooftop-courier --json
# Stop the foreground preview with Ctrl-C before continuing.
game-forge capture prototypes/rooftop-courier --log "Enter ArrowRight:1.5 wait:1" --seed 7 --json
game-forge package prototypes/rooftop-courier --output builds/rooftop-courier --json
```

Use `game-forge schema capture --json` for an operation's accepted arguments.
Each attached project keeps its pinned runtime under `.game-studio/`; the local
launcher is `node .game-studio/run.cjs`. Commit the pin, lock, runtime archive and
integration files. Dependency folders, caches and personal settings stay ignored.

## Supported workflows and limits

The toolkit has recorded native Codex CLI/desktop workflow evidence, real Web
browser checks, Godot checks, and Linux/macOS/Windows CI. Unity and Unreal have
specialist roles and engine integration paths; this does not establish that every
licensed editor/build configuration has been exercised.

Automated checks do not replace human playtesting, listening, accessibility
sessions or judging whether a game is enjoyable. Optional Hooks require explicit
review through Codex before they are trusted.

This repository starts with a new Git history. Earlier verification reports are
retained with their original source identities and limits; they are historical
evidence, not claims that those commits exist in this repository.

## Documentation

- [Workflow and role inventory](docs/migration-acceptance.md)
- [Codex compatibility and observed limits](docs/codex-compatibility.md)
- [Configuration](studio/docs/configuration.md)
- [Recovery and checkpoints](studio/docs/recovery.md)
- [Current CLI verification](docs/evidence/game-forge-command-2026-12-07.json)
- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)

Toolkit implementation lives in `toolkit/`, canonical Skills in `.agents/skills/`,
role definitions in `.codex/agents/`, and shared resources in `studio/`. The root
`src/` is reserved for games made from the template. Retained `.claude` files are
historical source material and are excluded from the runtime archive.

## License and credits

[MIT](LICENSE). Based on [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios)
by Donchitos; Codex Game Forge is maintained by [Tori](https://github.com/T-X-R).
Independent community software, not an official OpenAI product.
