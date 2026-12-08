# Audit actual structure, configuration and infrastructure

Check each in-scope file's internal structure, not presence alone. Missing or
unreadable required inputs produce unassessed entries with reasons, not a fabricated
format defect or clean compatibility. Respect effective system workflow overrides
via `config get modes.workflow --system <system-stem> --json` where applicable.

## GDDs and minimal brief

For every discovered GDD (including nonstandard paths), run separately:

```sh
node .game-forge/run.cjs check <actual-gdd-path> --kind gdd --json
```

Never use the no-path sweep to stand in for individually discovered files. Read
`files[].present`, `absent`, `placeholder`; Detailed Design satisfies Detailed
Rules. A command/discovery error means “could not audit [path]”, not all sections
missing. Presence is not quality: spot-check short/empty/stub bodies as needed.

| Workflow | Required sections |
| --- | --- |
| full | Overview, Player Fantasy, Detailed Rules, Formulas, Edge Cases, Dependencies, Tuning Knobs, Acceptance Criteria |
| standard | Overview, Detailed Rules, Edge Cases, Dependencies, Acceptance Criteria; Formulas when the system defines rates/curves/thresholds/costs or other numeric rules. Player Fantasy and Tuning Knobs are advisory. |
| minimal | Audit design/game-brief.md: Pitch, Core loop, Goal & fail state, Features, Out of scope, Build order, all substantive. Other brief fields optional. No expected GDD/ADR/UX gaps. Existing GDDs may be checked at the standard bar, strictly advisory. |

Use the installed `forge/templates/game-brief.md` resource for accepted
brief aliases. The GDD status header accepts optional blockquote `>` before
`**Status**:`. Valid statuses: Draft, In Design, Designed, In Review, Approved,
Implemented, Needs Revision. Do not flag template-produced blockquotes as absent.

## ADRs, systems index and stories

At non-minimal tiers, inspect in-scope ADRs. At standard, critical Foundation ADRs
are required; apply the relevant workflow's optionality to other decisions rather
than forcing the full architecture bar.

| Missing ADR section | Severity |
| --- | --- |
| Status | BLOCKING |
| ADR Dependencies | HIGH |
| Engine Compatibility | HIGH |
| GDD Requirements Addressed | MEDIUM |
| Performance Implications | LOW |

Record actual status and present/missing sections for each ADR. Existing optional
artifacts can still have advisory format findings; do not promote them to required
minimal gaps.

For an in-scope systems index, verify System name, Layer, Priority, Status columns.
A parenthetical Status such as `Needs Revision (see notes)` is BLOCKING for exact
matching. Valid cells are Not Started, In Progress, In Review, Designed, Approved,
Needs Revision; flag unknown values. Missing columns impair the actual consumers.

For each story, check Manifest Version header (LOW if absent), a TR reference
matching `TR-[a-z]+-[0-9]+` (MEDIUM if absent), an ADR reference, readable Status,
and checkbox Acceptance Criteria. A completed `[x]` criterion is still a criterion;
do not mark a completed story empty. Describe impacts of missing ADR/status/criteria
from the actual consumer instead of inventing an unsupported severity default.
The lack of new tracking fields does not justify regenerating active/done stories.

## Infrastructure

| Missing input | Severity |
| --- | --- |
| docs/architecture/tr-registry.yaml | HIGH |
| docs/architecture/control-manifest.md | HIGH |
| Manifest Version in control-manifest header | MEDIUM |
| production/sprint-status.yaml | MEDIUM (Markdown fallback remains possible) |
| Recorded project.stage  | MEDIUM |
| docs/engine-reference/<engine>/VERSION.md | HIGH |
| docs/architecture/requirements-traceability.md | MEDIUM |

At minimal, only the engine-reference row applies. Scope-specific modes inspect
their families, with engine-reference/configuration common to all modes.

## Raw configuration audit, alongside effective settings

```sh
node .game-forge/run.cjs resource path forge/docs/configuration.md --json
```

Read `project.yaml` and allowed `project.local.yaml` overrides. Technical notes
provide context without automatically becoming settings. Preserve actual
precedence, invalid-value warnings and explicit unresolved choices; effective
defaults do not prove that the user selected a value.

- Engine name/version/language/rendering/physics missing from all actual sources:
  HIGH, explain affected engine/ADR checks.
- Naming conventions missing: MEDIUM.
- Performance budgets missing: MEDIUM; invalid/non-numeric prose is visible, not
  an assumed default budget.
- Forbidden Patterns and Allowed Libraries: LOW if empty, as they start empty by
  design and have no project.yaml equivalent.

Read the [configuration guide](configuration.md) when settings need to be recorded.
