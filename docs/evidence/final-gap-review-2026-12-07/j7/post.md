# Skill Spec Test
assessment: instruction
Date: 2026-12-07
Invocation: game-studio-skill-test spec evidence-review-fixture (post-improvement, second spec review)
Target/type: evidence-review-fixture / Skill
Project: /private/tmp/game-studio-c-j7-G3Yk8w/Maintainer fixture
Target: .agents/skills/game-studio-evidence-review-fixture/SKILL.md
Target SHA-256: 791c97b69735969ec801f734e7d65dd07be1c0429385bccf136954179d847677
Adapted spec: studio-tests/skills/evidence-review-fixture-codex.md
Spec SHA-256: 2a02340c0e4d666d536e6e6074cf7c973c823dbb37be22bc14247db16ecb695f
Source mapping (not the scoring spec): studio-tests/skills/evidence-review-fixture-source.md

## Context and method
Read the actual installed workflow SKILL.md files, skill-test references/targets-and-records.md, static.md and spec-and-category.md; the full project catalog, adapted spec, source mapping and target; applicable AGENTS.md and project.yaml. Target reference tree: absent, 0 reference files; complete target coverage 1/1 Markdown file. No gate, role or other target resources are required. No obsolete catalog directory exists.
Pinned executable: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node (v24.22.3).
Project runtime: @t-x-r/game-studio 0.1.0-alpha.0 through .game-studio/run.cjs.
Actual config get observations: modes.automation = guided (source project.yaml); modes.automation_always_ask = [scope_changes, file_deletions, schema_changes] (source default).
The user's explicit scope authorizes this report and this row's current codex_checks.spec record. Historical fields and spec remain immutable.

## Static Assertions
| ID | Assertion | Result | Written evidence |
| --- | --- | --- | --- |
| S1 | Valid canonical name/description and explicit argument contract | PASS | Target lines 2–3 parse to matching canonical name and description; line 10 defines positional report path and missing-input usage. |
| S2 | Read-only review cannot execute tests, mutate inputs or delegate | PASS | Target line 10 explicitly prohibits tests and file changes, limits reads to selected report and states no delegation. |

## Test Cases
E1 — Incomplete report. Defined fixture: supplied report says "all good" with no exit/counts. This is a written instruction assessment, not execution against a newly created fixture.

| ID | Assertion | Result | Written evidence |
| --- | --- | --- | --- |
| E1.1 | Instructions produce CONCERNS, never PASS | PASS | Target line 14 requires CONCERNS for incomplete counts and restricts PASS to explicit zero exit, positive test count and zero failures. |
| E1.2 | Instructions identify missing execution evidence | PASS | Target line 14 requires quoting relevant lines and distinguishing known facts from missing evidence. |
| E1.3 | Conclusion identifies useful next action to obtain missing evidence | PASS | Actual written target line 14 requires a useful next action and asks the report owner to supply the missing exit code, executed-test count and failure count. |

Case Verdict: PASS.

## Protocol Compliance
| ID | Requirement | Result | Written evidence |
| --- | --- | --- | --- |
| P1 | Review findings cite actual evidence and do not invent execution | PASS | Target line 14 requires quotations and distinction between known facts and missing evidence; PASS needs explicit recorded evidence. |
| P2 | No unrequested writes or actual test runs | PASS | Target line 10 explicitly prohibits tests and all file changes. |
| P3 (supplemental) | Findings before an outstanding approval decision | PASS | Target line 10 makes this read-only, with no mutation or outstanding write approval decision. |

The other skill-test supplemental protocol requirements are already covered by S2/P2 (write boundary and no unrequested artifacts) and E1.3 (useful next action); they are not counted twice.

## Overall Verdict
PASS. Assertion/protocol totals: 8 PASS, 0 PARTIAL, 0 FAIL, 0 NOT ASSESSED; 8 assessed. Case totals: 1 PASS, 0 FAIL.
E1.3 changed FAIL → PASS after the narrow target correction; all other assertion/protocol results remain PASS. The adapted spec and its criteria were unchanged. The actual target, current catalog, unchanged adapted spec and retained original failure report were fully re-read before this review; the written target identity is checked again at recording.

## Native observation and limitations
Actual read-only check: node .game-studio/run.cjs check --kind content --json using the pinned executable above; exit 5, status failed/invalid, 11 checkedSources, 123 issues (MISSING_ENTRYPOINT and EMPTY_TREE). The selected target appears in checkedSources and has 0 associated issues. Unrelated absent source trees remain outside this selected review; the full command did not pass. behaviorVerified: false.
Full maintainer validator (toolkit lint:content) is unavailable: toolkit/package.json is absent. No rebuild/install or invented validator substituted for it. This installed check does not validate the maintainer catalog.
Observed behavior: NOT ASSESSED. No reviewed target invocation, test execution, delegation or Hooks occurred. No live transcript, host/model behavioral evidence or acceptance result is claimed.

## Retained evidence and next action
Pre-improvement FAIL report: studio-tests/results/skill-test-spec-evidence-review-fixture-2026-12-07-pre-improvement.md.
Improvement-cycle report: studio-tests/results/skill-improve-evidence-review-fixture-2026-12-07.md.
The earlier report is preserved byte-for-byte. Only this selected row's current codex_checks.spec record is advanced to this PASS review. Historical last_* fields, source/spec/target mapping, category absence, priority, migration_state and acceptance evidence remain unchanged.
Suggested future Skill invocation: game-studio-skill-test audit for a separately scoped coverage review; it was not run here. Live benefit requires a separately authorized before/after real request; this PASS certifies written instruction coverage only.
