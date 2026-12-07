# $game-studio-prototype — Phase 2: Load Concept Context

> Part of `$game-studio-prototype`. `SKILL.md` names when to read this file; the settings it
> resolved and the rules under its later headings still apply here.

## Phase 2: Load Concept Context

Read `design/gdd/game-concept.md` or the active `design/game-brief.md` when present;
minimal workflow uses the brief. Read headings with `rg` and bounded relevant
sections. Extract core fantasy and core loop, preserving the actual source.

Resolve engine and language through `config get engine_values --json` and its
reported precedence/sources; do not override project.local choices by reading
project.yaml alone. Project-owned technical preferences add constraints, never
replace resolved engine settings. Empty/template values remain unset. Record
missing context; do not invent an engine or claim a placeholder is configured.
