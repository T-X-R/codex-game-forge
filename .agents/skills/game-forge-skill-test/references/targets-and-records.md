# Targets, context and records

## Resolve files, names and context

Work in the explicitly selected project/maintainer root. Enumerate
`.agents/skills/*/SKILL.md` and `.codex/agents/*.toml`; include directories with a
missing entrypoint as unreadable candidates. Resolve names through
`verification/catalog.yaml`; use each row's `target` and `spec`. Without a row,
use the actual canonical file and report the missing catalog entry. If a name
matches both a Skill and a role, resolve that ambiguity before reviewing it.

Read SKILL.md plus **every file in its references tree**, not only files linked
by the entrypoint. Read additional executable/templates as data when an assertion
actually concerns them. Roles use their full TOML `developer_instructions` and
explicitly required resources/Skills. Read applicable AGENTS.md and the referenced
coordination, coding, gate and other instructions needed by the scenario. Cite
which files are actually available; do not assume automatic imports, Skill preload,
parent conversation inheritance or unavailable host tools. A specific role cannot
override higher-priority instructions or the user's scope. Report contradictions.

The canonical metadata profile is the project's convention: Skill YAML has
nonempty `name` and `description`, optional mapping `metadata`, matching
`game-forge-*` folder name; roles have `name`, `description`,
`developer_instructions` only. This is not a universal claim about all Codex
versions. Unsupported user-owned namespaces remain outside native content-check
coverage unless independently reviewed under their own applicable profile.

## Available validators and missing capabilities

In an attached project, run the actual read-only installed validator:

```sh
node .game-forge/run.cjs check --kind content --json
```

It covers actual installed toolkit entrypoints, nested Markdown references,
canonical metadata and literal command examples; it lists excluded namespaces
and reports `checkedSources`, issues and `behaviorVerified: false`. It does not
score the seven semantic checks, the rubric, native discovery or live behavior,
and does not inspect the maintainer source catalog. Report relevant target issues
separately from unrelated project issues. Do not claim all targets passed from a
filtered result when the full command failed.

In the maintainer checkout with a current built runtime,
`npm --prefix toolkit run lint:content` also checks the source catalog and
inventory. Do not rebuild or run whole suites merely to review instructions;
if the required validator/runtime is unavailable, say which check was not run.
A malformed readable YAML/TOML file is a defect; a denied read is missing evidence.
There is no native semantic-spec runner, score updater or automatic improvement
command here: Codex performs the stated reading, edits and comparisons explicitly.
Never substitute execution of old host scripts or invent a command to fill a gap.

## Save actual reviews without rewriting history

Static and audit do not write results or dates. Spec and category first display
findings, proposed report path and exact catalog row/fields. Reuse an explicit
request to record those results in guided mode; otherwise offer recording and
wait for the user's choice. Honor a decline/read-only request. Collaborative
mode asks at its selected boundary. Save reports under
`verification/results/skill-test-<spec|category>-<name>-<date>.md`; use a distinct
suffix for a repeat run, preserving previous failures and user edits.

The report identifies target/type, actual paths and content identity, spec/rubric,
date, settings and sources, reviewed context, per-assertion/metric results,
counts, overall result and limitations. Set `assessment: instruction` and record
observed behavior separately as NOT ASSESSED unless an existing cited live record
actually proves it. Do not synthesize missing runtime evidence.

Record instruction checks under the selected row's
`checks.spec` or `checks.category` mapping with `date`, `result`,
`report` (the actual project-relative saved path), and `assessment: instruction`.
For spec use PASS/PARTIAL/FAIL/NOT ASSESSED; category uses
PASS/WARNINGS/FAIL/NOT ASSESSED. These fields are review records, not acceptance.
Do not change the target, category, priority or specification merely to record
a check. Record review dates and results separately under `checks`.
