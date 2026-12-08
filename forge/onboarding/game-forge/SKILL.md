---
name: game-forge
description: Set up Codex Game Forge for a new game or an existing workspace, then route to installed game workflows. Use to make a game, enable the toolkit.
---

# Codex Game Forge

## Set up a game workspace

Use the user's current game directory. Inspect its files before choosing `init`
for an empty directory or `attach` for an existing project. Preserve the chosen
engine and existing code.

Run `game-forge version --json` and `game-forge --help`. The installed CLI is
the authority for available commands; don't invent operations from a future
release. If the command is missing, report that the toolkit must be installed
using its distribution instructions. Do not fetch an unverified package.

Confirm only the missing creative goal, engine choice, and material scope
decisions. An already approved implementation authorizes normal file changes
and local checks within that scope. Continue without per-file permission prompts.

Preview integration with `game-forge init <directory> --engine web --dry-run`
or `game-forge attach --project <directory> --dry-run`. Apply when that scope is
already authorized. Report collisions instead of overwriting them. Follow the
CLI's runtime restoration instructions; project setup never implies permission
to publish, change Git remotes, or install system dependencies.

After attachment, read the installed `.agents/skills/game-forge-*` Skill most
relevant to the task. Project custom roles require Codex's normal project trust.
If installation happened during an existing chat, explain that after installation
and normal project trust, the user should reopen the game in a fresh chat and
verify that the requested role is exposed for native delegation. Role files alone
do not establish discovery; do not substitute a generic agent and claim that role
ran. Do not grant trust or edit the user's Codex configuration automatically.

Use `node .game-forge/run.cjs doctor --json` to distinguish available operations
from missing dependencies. Hook installation is not proof of hook trust or
execution. Do not promise a game was play-tested without observed evidence.
