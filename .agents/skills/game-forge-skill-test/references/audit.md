# Read-only coverage audit

Read the project's `verification/catalog.yaml`; if absent, report first-run state
and still enumerate actual Skills/roles. Reconcile both filesystem sets and
catalog targets. Include uncatalogued targets by name, and expected-but-missing
files as gaps.

For each actual or catalogued Skill/role collect name, category, canonical target,
specification presence at `spec`, priority and review dates/results from `checks`.
Keep missing and uncatalogued entries visible. Blank dates/results mean never
reviewed, not pass. File presence does not prove observed execution.

Output date and separate Skill/role tables with those fields and coverage gaps.
Show actual totals, spec counts, never-reviewed counts, numerator/denominator
and percentage for each kind. The denominator is the reconciled covered set,
with actual installed count and missing expected count shown, not a historical
constant. Zero targets yields `0/0 — no targets`, not a fabricated 100%.
List the top five critical/high-priority missing-spec gaps, stating when priority
is unknown. Counts must reconcile with the tables.

No verdict, writes, new catalog, record updates or repairs. Recommend static all,
category all, a specific spec review or creation of the highest-priority missing
spec. Template resources are available without a maintainer checkout:

```sh
node .game-forge/run.cjs resource path forge/testing/skill-test-spec.md --json
node .game-forge/run.cjs resource path forge/testing/agent-test-spec.md --json
```

Read the resolved template only when drafting is requested; an audit does not
create specs by itself.
