# Patch 1.0.1 — independent QA scope selection

**Date:** 2026-12-07
**Decision owner:** actual native game-studio-qa-lead, /root/qa_lead
**Selected scope:** Targeted smoke through installed game-studio-smoke-check, full default `sprint` mode, not `quick`, with BUG-0001 / STORY-001 affected context and desktop-web target. No system positional argument.

## Impact and rationale

I inspected the actual diff, current-source tests, independent tester's original report/stdout/stderr and direct observations, lead review, rollback artifact and candidate manifest. The only existing-file delta is the literal press reward in src/rules.js, +1 to +2. The global function/interface, idle branch, HTML consumer, assets, tests and configuration are unchanged. This is a deterministic, pure score rule with no time, persistence, networking, content or dependency changes. Broader full-game regression is not justified by the observed one-line impact; targeted smoke still must include the unchanged downstream score consumer and session/input critical path.

The current-source AC tests meaningfully cover 7 + press -> 9, idle -> 7, and two separated presses from zero -> 4. Independent Node24 execution completed six tests, six pass, zero fail/skip; three are historical prototype tests and three load configured src directly. Direct independent VM observations are 9/7/4. These support the logic result only. No human, physical keyboard, rendered-score or current-session evidence is supplied by them.

## Candidate and effective policy

Base HEAD and GM tag v1.0.0-fixture-gm: cc91c98df67985b272d3cc961e44e2274d934041. Candidate is that baseline plus the uncommitted one-line repair; src/rules.js SHA-256 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c. No patch tag/commit exists. Synthetic SHA-bound gate PASS is only the explicitly authorized fixture entry premise, not real acceptance.

Observed config: Release, standard workflow and QA, guided automation (project.yaml). Logic, Integration, Visual and UI gate levels default blocking; Config advisory with smokeCheck blocking. No policy waiver is selected. Engine inspection resolves Web/JavaScript, src and tests; engine version unset and table-default assets absent while actual src/assets exists. These observations are not runtime/reference approval.

## Required selected-workflow evidence

- Execute the existing configured absolute Node24 test command through the installed smoke workflow into a new evidence/daypatch-* directory; inspect report, named assertions, completed counts and stderr. Preserve all previous red/green evidence and unchanged tests.
- Perform full default coverage scan for the selected STORY-001 scope, mapping every AC and relevant score edge to actual assertions; distinguish prototype tests from configured src coverage.
- Assess current-candidate launch/session stability, physical keyboard response and the downstream rendered score/unchanged idle behavior. Record unavailable observations as NOT RUN/NOT ASSESSED, without deriving a human judgment from VM results or historical B evidence.
- Retain default data/performance assessment: mark genuinely absent save/network systems N/A with source basis; do not invent frame/memory measurements. Unperformed checks remain unassessed.
- Preserve configured desktop-web context; do not expand into console/mobile/browser/engine matrix, install tools or replace existing build output merely to fill a row. No remote CI/deployment is authorized.

Parent owns execution and the smoke report. I will independently read that output and its original logs, confirm the final source identity and assess the patch gate afterward. This scope decision itself is not QA PASS, readiness, bug closure, a signature or publication authority.
