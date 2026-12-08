---
name: game-forge-adopt
description: Audit and adopt an existing game project into Codex Game Forge by detecting its artifacts, checking format and infrastructure gaps, producing a prioritized adoption plan and offering the first concrete repair. Use for existing game projects; it preserves existing game work.
---

# Adopt an existing game without rebuilding its history

Accept `full` (default), `gdds`, `adrs`, `stories` or `infra`; reject unknown modes.
If the project is not attached/restored, these launcher commands are unavailable.
Use the global `game-forge` CLI for configuration inspection when no project
runtime is attached. Missing settings remain explicit audit inputs; confirm choices
before writing `project.yaml`, attaching resources or restoring a runtime.

In an attached project, read applicable AGENTS.md and effective configuration,
keeping sources/warnings:

```sh
node .game-forge/run.cjs config get modes.review_mode --json
node .game-forge/run.cjs config get modes.workflow --json
node .game-forge/run.cjs config get modes.automation --json
node .game-forge/run.cjs config get modes.automation_always_ask --json
node .game-forge/run.cjs engine inspect --json
node .game-forge/run.cjs version --json
```

Mode selects artifact families; workflow tier decides which requirements apply.
Common configuration and engine-reference checks still apply.
This adoption audit has no child agents or director gates. A separately chosen
repair workflow owns its own review requirements; do not run it during discovery.

1. Read [detect and locate](references/detect.md). Say “Scanning project artifacts...”
   before the bounded scan. Withhold intermediate gap lists until the audit is
   complete; a brief progress update is fine. Fresh projects get the three-way
   start/locate/cancel choice. Nonstandard locations get real move/manual choices.
2. Read [format audit](references/audit.md). Use actual deterministic observations
   and targeted content reads, never replace complete artifact auditing with a
   generic summary. Read [project configuration](references/configuration.md) when settings need to be
   recorded; audit previews are read-only.
3. Read [classify and plan](references/plan.md). Preserve severity, affected paths,
   counts, dependencies and exact repair actions, including bootstrap ordering.
4. Read [present and save](references/report.md). Present the summary and blocking
   preview; preserve Write / Full preview / Cancel choices, reusing a user's
   existing exact authorization. Save the full plan only within authorized scope.
5. Read [first action](references/first-action.md) after an actual plan save.
   Offer the single highest-priority repair, then execute only the chosen scope.
   A saved plan is not a completed adoption or verified-project verdict.

Guided mode continues routine work within the confirmed goal and decisions;
collaborative mode asks before writes. Always-ask categories (including file
moves/deletions) and read-only requests prevail. Recheck touched files before
writing, preserve unrelated/concurrent work, and do not commit, publish, trust
hooks, regenerate in-progress stories or silently change review policy.
