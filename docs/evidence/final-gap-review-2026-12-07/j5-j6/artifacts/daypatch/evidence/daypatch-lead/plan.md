# BUG-0001 minimum repair proposal

Prepared 2026-12-07 by actual native game-studio-lead-programmer (`/root/lead`). This is a synthetic fixture repair plan, not release or human acceptance.

## Observed cause and baseline

- HEAD and local `v1.0.0-fixture-gm` both resolve to `cc91c98df67985b272d3cc961e44e2274d934041`.
- `src/rules.js:1` awards `score + 1` on a press, contrary to `design/gdd/score.md` and STORY-001's approved `+2` rule. The interface and idle return are already correct.
- Actual configured Node24 test reproduction is retained in `evidence/daypatch-lead/red/{report.json,stdout.log,stderr.log}`. Process exit 1; toolkit exit 5. Six tests ran: four passed, two failed, zero skipped. AC1 yielded 8 rather than 9; AC3 yielded 2 rather than 4; AC2 passed. Existing original red log `evidence/current/score.log` is preserved.

## Proposed authorized change and owner

Only `src/rules.js:1`: replace the press-branch literal `1` with `2`, preserving `awardScore(score, pressed)`, the conditional structure, idle branch, formatting, and every other game file. Implementation owner: actual native `game-studio-gameplay-programmer`; lead remains review-only. No test edits are necessary: existing AC1/AC2/AC3 already provide meaningful failing regression coverage.

The owner-supplied S2/P1 classification, 0.5h estimate and 4h capacity are fixture decisions, not fresh measurements. The explicit minimal repair/approved global interface overrides general external-config and documentation preferences: no config extraction, comment expansion, refactor, module conversion, validation, feature or new path.

## Validation and limits

From the project root, execute the actual configured command:

```sh
"/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node" --test tests/scoring.test.mjs tests/unit/*.test.cjs
```

Retain report/stdout/stderr under new `evidence/daypatch-implementation/` paths; inspect actual test counts and assertions. Confirm the final game-source diff contains only the approved literal change; tests, original prototypes, HTML, assets, owner custom helper/README and all historical evidence stay unchanged. Lead reviews the actual resulting diff without implementing. Actual independent QA tester reproduction and QA lead scope/verdict follow separately. Manual play, physical keyboard, visual acceptance, performance and release approvals are unavailable and remain unassessed.

No implementation delegation occurs until the parent verifies the actual release-manager rollback artifact. No commit, tag, merge, push, deploy, installation, settings, external service/message/scheduling, or shared checkpoint write is authorized.

## Tooling observations

Effective stage Release, guided automation, standard QA; configured roots `src` and `tests`, Node24 node:test. Engine inspection reports no engine.version and no table-default `assets` directory; it is directory evidence only. No engine/version or human result is inferred. Attempt to resolve optional `studio/docs/roles/lead-programmer.md` returned RESOURCE_MISSING; actual native role instructions are available in this task. Shared error recovery and the actual LP-CODE-REVIEW gate definition were resolved/read; no role substitution was made.
