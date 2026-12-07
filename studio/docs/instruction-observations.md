# Instruction observations

Use the pinned runtime to collect mechanical facts before the skill-test workflow's
semantic review. These commands replace the source skill-lint, agent-check and
compat-inventory helpers; none produces a quality score or executes a host scenario.

```bash
node .game-studio/run.cjs instruction skill --skill game-studio-start --json
node .game-studio/run.cjs instruction agents --role game-studio-qa-tester --json
node .game-studio/run.cjs instruction compat --skill game-studio-start --json
```

Omit the selector for all public targets. `agents` and `compat` accept either
`--role` or `--skill`, never both. Names are concrete installed folder/role stems,
not filesystem paths or globs. Inspect `readFiles`, `filesRead`, `unassessed` and
`complete`: complete describes read coverage, not passing instructions. Missing
targets and unreadable files are explicit; malformed readable metadata is an
observed defect. `qualityAssessed` and `behaviorVerified` remain false.

Skill observations cover metadata, headings, phase locations, outcome vocabulary,
authorization phrases and whole-Skill handoffs. Agents reports native role metadata,
legacy-field observations, delegation markers and exact distinctive-word Jaccard
facts. All roles form the overlap population even with a selected target; marker
counts and shared vocabulary require judgment before declaring a routing defect.

Compatibility inventories constructs and locations in public native Skills,
roles, AGENTS instructions, shared docs/rules, Hook code and project configuration.
It does not scan retained legacy trees, personal settings or global home files.
Constructs in examples are not proof of execution. Public import text is observed,
not a claim that Codex automatically imports it. Source Bash/Python parity harnesses
are maintainer checks only; these installed commands require neither language.

For local file availability and hashes, use `doctor`'s instructionDiagnostics.
That inventory is restricted to project AGENTS.md and installer-owned entrypoints;
it does not certify loading, compliance, or the contents of unowned instructions.
