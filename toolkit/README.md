# Codex Game Forge CLI

Local game-development operations and Codex Skills. Requires Node.js 24–26.

Build from [codex-game-forge](https://github.com/T-X-R/codex-game-forge) using the
source installation instructions. There is no npm registry publication.

```sh
npm install -g --ignore-scripts ./t-x-r-game-studio-0.1.0-alpha.2.tgz
game-forge version --json
game-forge skills setup --scope user --target codex
game-forge init ./my-game --engine web
game-forge restore --project ./my-game --archive ./t-x-r-game-studio-0.1.0-alpha.2.tgz
```

`game-forge` is the only installed CLI command. There is no `game-studio` alias.
Project Skills retain their `game-studio-*` identifiers, and project runtime state
lives in `.game-studio/`. These identifiers are separate from the executable name.

Open the game root in Codex. Project roles require normal Codex project trust;
install before opening a fresh chat. The toolkit does not grant trust or replace
host permissions. Run `game-forge --help` for available commands and
`game-forge schema capture --json` for accepted arguments.

Restore is explicit and disables dependency lifecycle scripts. Commit the pinned
archive, lock, launcher and managed integration; do not commit dependency folders,
caches or personal configuration. A Chromium-family browser is needed for Web
capture/replay. Engine builds require the engine's own toolchain.

See [compatibility](https://github.com/T-X-R/codex-game-forge/blob/main/docs/codex-compatibility.md)
for observed host/engine boundaries. Automated checks do not establish human play,
listening or accessibility acceptance.

MIT licensed. Based on Claude Code Game Studios by Donchitos; original copyright
and permission notices are included in LICENSE.
