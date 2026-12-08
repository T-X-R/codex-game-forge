# Project settings

Forge reads `project.yaml` and allowed personal overrides in `project.local.yaml`.
Technical documents provide context; their prose is not an additional settings
source. Initialize a schema-only configuration with `game-forge config init`,
then record confirmed choices with `config set`.

```sh
node .game-forge/run.cjs config get modes.automation --json
node .game-forge/run.cjs config get modes.workflow --system combat --json
node .game-forge/run.cjs config set modes.automation guided --dry-run
node .game-forge/run.cjs config set modes.automation guided
node .game-forge/run.cjs config set modes.review_mode solo --local
node .game-forge/run.cjs config set project.stage Production
node .game-forge/run.cjs config set platform.targets '["PC","Web"]'
```

`config get` reports effective values, source provenance and annotations for
local-override eligibility, reserved status and both stored layers. An ignored
personal setting or invalid enum produces a warning. Reserved values do not
implement enforcement merely by being stored.

Precedence is the requested system's workflow override, allowed local setting,
project setting, rigor-derived value, then explicit default. Unknown engine,
stage and performance budgets stay unset. `modes.rigor` expands workflow depth,
document density, QA level, story granularity, review mode and team size; explicit
settings take precedence. Default automation is guided.

Use `engine.name` values `Web`, `Godot`, `Unity` or `Unreal`. Store engine version,
language, paths, specialist choices and naming in their corresponding YAML
sections. Explicit null values remain unset. Stage updates edit `project.stage`;
no separate text-file mirror is written.

Per-type strictness uses `testing.strict.logic`, `.integration`, `.visual`, `.ui`
and `.config`. Derived gate summaries distinguish explicit values from default
policy; they do not infer that any gate ran. Other derived views include
`review_gate`, `engine_values`, `perf_budgets`, `engine_row`, `input_methods` and
`specialists`. Input methods derive only from declared platform targets, support
and primary input; an absent platform block stays unset.

Writes preserve unrelated YAML, comments and line endings. Invalid values,
destructive mapping replacements, aliases and concurrent edits fail before
mutation. Preview writes with `--dry-run` and inspect their effects.
