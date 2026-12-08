# Codex Game Forge integration

The toolkit supplies local commands and focused Skills. Codex owns reasoning,
code changes and delegation; no second model client or API credential is needed.

Run project operations through `node .game-forge/run.cjs`. The launcher checks
the exact version pinned in `.game-forge/package.json` and never downloads code.
Use `game-forge restore --project .` when a committed runtime lock is present.

The default collaboration mode is `guided`: settle the goal and important
decisions, then implement and verify within the agreed scope. Ask again when
the requested scope changes or a consequential decision is still unresolved.
File writes already covered by the task do not require repeated approval.

Keep game artifacts in the game workspace. Treat bundled resources as read-only.
Record observed test results and outstanding limitations separately from design
judgments. A configured role or hook is not evidence that the host ran it.
For declared input availability and approximate game-content inventory, resolve
`forge/docs/content-observations.md`; use its read-only `inputs check` and
`content` operations without treating file counts as design or quality approval.

The development package installs `game-forge-qa-tester` and
`game-forge-qa-lead` as project-scoped custom agents in `.codex/agents/`.
In a trusted project session, explicitly ask
Codex to delegate a bounded QA task to that role, naming the input paths, allowed
writes and expected artifact. For example: "Delegate a read-only audit of the
score story and its test evidence to game-forge-qa-tester; summarize defects,
unverified claims and the next verification step."

Both roles inherit the session model and permissions. The tester produces test
cases, test scaffolds, bug reports and targeted regression checklists. The lead
plans QA, assesses readiness/coverage, rules on severity and evaluates quality
gates; it routes implementation to the appropriate programmer or tester. For
example: "Delegate QL-STORY-READY for these three story paths to
game-forge-qa-lead; read the installed gate definition, return one verdict per
story and identify unresolved requirements without editing files."

The lead resolves `forge/docs/director-gates/ql-story-ready.md` and
`forge/docs/director-gates/ql-test-coverage.md` through `resource path` in the
pinned runtime. Gate assessments do not execute tests or change story status.
Neither role may invent missing execution, human observations or sign-off, or
publish a release. Any nested delegation must stay within the caller's explicit
authorization and the host's actual available roles.

`game-forge-game-designer` authors and reviews mechanics against approved pillars,
rules and the effective documentation tier. It reads the installed
`forge/docs/roles/game-designer.md` resource, keeps unresolved creative decisions
with their owners, and does not implement code or final narrative lore. For
example: "Delegate the approved dodge design to game-forge-game-designer; write
only design/gdd/dodge.md using our workflow tier and return unresolved rule conflicts."

`game-forge-lead-programmer` reviews code, feasibility and module interfaces within
the approved architecture. Its LP-CODE-REVIEW and LP-FEASIBILITY definitions are
under `forge/docs/director-gates/`. Supply implementation, story, GDD and ADR paths
for code review, or architecture, requirements and ADR statuses for feasibility.
It separates static findings, supplied estimates and actual execution; feature
implementation remains with the appropriate specialist. A review verdict does
not merge code or approve a release.

`game-forge-gameplay-programmer` implements approved mechanics and their logic
tests using project interfaces and external tuning. Supply the story/brief or GDD,
accepted ADR where applicable, allowed source/test/evidence paths and authorized
test commands. It keeps gameplay separate from UI/AI/networking and returns missing
rules or engine capabilities instead of guessing them. For example: "Delegate the
approved combo contract to game-forge-gameplay-programmer; implement only these
module/test paths, run the existing suite and retain its actual results."

The development package also includes `game-forge-creative-director`,
`game-forge-art-director`, `game-forge-technical-director` and
`game-forge-producer`. Their gate definitions live under
`forge/docs/director-gates/`. Supply the specific gate, effective workflow,
actual evidence paths and applicable phase requirements. Distinguish missing
required inputs from artifacts not expected until a later phase. Each reviewer
returns its own verdict and unresolved findings; a review does not itself change
scope, accept risks, advance the stage or publish a release.

All 49 role definitions are now packaged; the roles above are examples. They
remain subject to observed workflow acceptance. Package availability does
not establish that a particular project installed them or its host exposes them;
inspect the project's role files and actual native delegation types. A reference
to another professional owner is a hand-off recommendation, not proof that the
owner is installed or was consulted. Request only roles the current host exposes.

For an authorized sequential feature task, the coordinator can hand the approved
rules to the designer, the resulting brief to the gameplay programmer, and the
actual implementation and evidence to a separate QA tester and lead programmer.
Give each assignment its inputs, allowed write paths, expected output and checks.
Wait for each prerequisite to finish before dispatching dependent work; pass the
actual artifact paths, results and unresolved decisions, not a predicted summary.
Keep independent review in a separate child from the implementation author.
Use a native close operation if exposed and needed for the host's concurrency
limit; do not invent that operation. Report an actual refused spawn as a host
limit rather than silently replacing the requested role.

If a role is unavailable or a required design decision is unresolved, name the
blocked dependency and return the decision to its owner. Continue only work that
does not depend on it. A coordinator may not silently replace independent custom
roles with its own implementation and claim equivalent verification. Assign
disjoint write paths; independent reviewers preserve the artifacts they review.
Shared checkpoints remain coordinator-owned and use the toolkit's expected-hash
save contract. Conflicts require reading the current record and reconciling it,
not overwriting another writer's progress. This guidance does not establish host
enforcement or prove parallel/checkpoint behavior; consult recorded compatibility
evidence for the specific client and scenario.

The installer does not edit `.codex/config.toml`, enable agents globally or trust
Hooks. Follow the client's native project trust/discovery controls. If the role
is unavailable, report that limitation rather than claiming a generic-agent or
single-agent result proves custom-role execution. See the host compatibility
evidence before assuming support in a particular client.

## Optional project Hooks

Current development archives provide explicit setup after the pinned runtime is
restored. The earlier published alpha does not include these commands.

```bash
node .game-forge/run.cjs hooks setup --dry-run
node .game-forge/run.cjs hooks setup
node .game-forge/run.cjs doctor --json
```

Setup merges `.codex/hooks.json` and installs `.game-forge/hook.cjs`, preserving
unrelated entries. Review the concrete commands using Codex's native `/hooks`
controls; setup does not trust them or change `.codex/config.toml`. Existing trust
authorization applies only to its named files. Modified managed files cause a
conflict rather than being overwritten. Setup is repeatable, and explicit upgrade
updates an owned launcher through the same preservation rules.

The launcher uses the absolute Node executable selected at setup and the exact
project runtime. If Node moves, rerun setup with the matching project version and
review the changed command. Windows uses PowerShell to invoke that executable;
native Windows host execution remains unverified. No automatic restore, global
toolkit fallback or network update runs inside a Hook.

Startup and lifecycle events observe state and preserve recovery records.
PreToolUse checks native `apply_patch` proposals and recognized shell commands;
write/registry and push/design/code findings are advisory. Invalid selected commit
JSON can deny the proposed command. PostToolUse checks confirmed patch output for
asset/Skill feedback after writing; it cannot undo a write. Unsupported payloads,
dynamic shell behavior and unavailable observations remain NOT ASSESSED. These
checks are not a sandbox or universal interception of file reads/writes.

Remove only unchanged owned configuration/launcher files with
`game-forge hooks remove --project . --dry-run`, then the same command without
`--dry-run`. Removal restores the original unrelated configuration and does not
change host trust records. Full detach uses the same ownership rules.

## Child output contracts

When a delegated task requires a concrete output file and the host exposes actual
parent-session and child IDs, register that agreed path immediately after spawn:

```bash
node .game-forge/run.cjs agent expect production/qa/story-review.md --session-id <actual-session-id> --agent-id <actual-child-id>
```

Use only an authorized project-relative output path. Do not invent IDs or a file
for a read-only conversational task. If IDs are unavailable, report the automatic
artifact check as unassessed and inspect the returned artifact explicitly. A child
can finish before registration; late registration is reported and does not rewrite
the earlier event. Missing output is unfinished, and file presence proves neither
quality nor acceptance. The coordinator still reviews the child's actual result.

## Saving configuration before attachment

For an existing directory without `project.yaml`, `game-forge config init
--project . --dry-run --json` previews a schema-only configuration. Apply without
`--dry-run` within the accepted settings scope, then use `config set` for each
accepted value. Initialization installs no runtime, Skills or roles and selects
no stage, engine or rigor. Existing valid configuration is preserved byte for
byte. Confirm project settings explicitly before recording them. Normal transaction recovery metadata may be created; it does
not mean the project is attached.
