Codex Game Studio 0.1.0-alpha.1

Migrates the upstream framework to a Codex-specific CLI and Skills toolkit: 75 project Skills, 49 custom roles and 14 scoped rule documents. Supports existing projects and repository-template checkouts, guided autonomous execution, pinned runtime restore/upgrade, game workflow state, Web prototyping/replay/packaging and reviewed native Hook adapters.

Source commit: `929927682b0c702cd7e209427d6ba5e1e50b639f`  
Tag: `v0.1.0-alpha.1`  
Archive: `t-x-r-game-studio-0.1.0-alpha.1.tgz`  
SHA-256: `bebe2792d91fd3ab8446c62c825ede9c43109c73cb3a2f845021592aeea0c116`

Download the archive and checksum below, compare SHA-256, then use Node.js 24–26:

```sh
npm install -g --ignore-scripts ./t-x-r-game-studio-0.1.0-alpha.1.tgz
game-studio skills setup --scope user --target codex
game-studio init ./my-game --engine web
game-studio restore --project ./my-game --archive "$PWD/t-x-r-game-studio-0.1.0-alpha.1.tgz"
```

For existing projects use [attach/restore](https://github.com/T-X-R/codex-game-studio/blob/929927682b0c702cd7e209427d6ba5e1e50b639f/README.md#existing-project-or-repository-template); read [upgrade guidance](https://github.com/T-X-R/codex-game-studio/blob/929927682b0c702cd7e209427d6ba5e1e50b639f/UPGRADING.md). Install custom roles before opening a fresh chat and grant project trust through Codex's normal flow. The toolkit does not grant trust itself.

Validation includes integrated core, final Linux Node 24/26, macOS Node 24 and Windows Node 24 CI, actual Chromium, and Godot 4.7.2 on Linux/Windows. Native acceptance used CLI 0.170.0 and desktop 26.1201.41126 (bundled CLI 0.174.0-alpha.17), including explicit Skill loading, typed role collaboration, recovery and scoped trusted/denied Hook cases. See [migration acceptance](https://github.com/T-X-R/codex-game-studio/blob/929927682b0c702cd7e209427d6ba5e1e50b639f/docs/migration-acceptance.md) for per-item evidence and retained failures.

This is an alpha toolkit, not a finished game. Windows-specific skips, unselected behavioral cases, human play/hearing/assistive-device acceptance, licensed Unity/Unreal execution and full GPU/performance matrices remain unassessed. A workflow correctly returning BLOCKED/NOT READY does not approve the game.

Derived from [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios); original history and MIT attribution retained. GitHub distribution only; no npm registry publication. Published alpha.0 assets are unchanged.
