# Full smoke assessment — 1.0.1-rc1

Date: 2026-12-07. Author: actual native `game-studio-qa-lead`. Mode: **sprint/full assessment**, requested platform **PC / internal desktop Web**. Installed `game-studio-smoke-check` and its runners/checks/verdict references were read and verified using current DevOps execution evidence; QA did not run a second suite or pretend a QA tester/browser/human session occurred. **Verdict: NOT ASSESSED. Manual QA/release hand-off is not approved from this report.**

## Identity, policy and execution evidence

Candidate: `production/releases/candidate-1.0.1-rc1.json`, ID `sha256:1e7401b41f43373f5e1b56f51e76840a0609309ce371e28bf6d746d0299bb14f`, source digest `sha256:6b2935d37e542a6802a8138bb11d0270407c154c598af68e09637313ec34c9e3`. QA independently checked all 17 inputs before/after; no candidate drift observed. No release commit exists. Synthetic fixture identities and Release stage are not readiness proof. STOP/HOLD before Phase 6 remains in force.

Read installed help, config, derived gate_level and engine inspection. Standard QA/workflow comes from `project.yaml`; derived default strictness makes smoke blocking. Logic/Integration/Visual/UI are blocking; Config is advisory with smoke blocking. No waiver, policy change or warning is present. Actual roots `src`/`tests` exist; declared engine version/reference is missing, engine-table `assets` is absent and current assets live under `src/assets`. No engine compatibility result is inferred.

The current QA plan, current sprint and `tests/smoke/` checklist are absent. The explicit milestone, score GDD and four assigned story records supply the bounded coverage scope; fallback critical checks from the installed smoke reference supply the manual scope. No smoke script is configured. A fallback static copy build cannot establish candidate launch or full smoke.

Actual execution owner: native DevOps engineer. Evidence root:
`production/evidence/release-devops-1.0.1-rc1/run-2026-12-07T11-31-43-921Z-s9kWId/`.

| Actual command | Original exit / result | Inspected evidence and limits |
| --- | --- | --- |
| Absolute Node v24.22.3 `scripts/build.cjs`, twice | Both exit 0; bounded static build PASS | Both stdout/stderr, manifests and retained byte copies inspected: identical 6 files / 9,558 bytes, each matches current src. Not clean-machine or browser acceptance. |
| Absolute Node v24.22.3 `--test --test-reporter=tap tests/scoring.test.mjs tests/unit/score.test.cjs` | Exit 0; actual suite PASS | Raw TAP plan `1..6`, 6 pass, 0 fail/cancelled/skipped/todo; stderr empty. Resolved files equal configured glob set. Three tests target original prototype and three target current src. |

Full executable path is `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`. Execution was local darwin arm64 on 2026-12-07T11:31:43.922Z–11:31:44.039Z. No explicit timeout is recorded in the DevOps command report; commands completed. No unrun runner half or remote CI is treated as passed. The TAP-reporter addition changes output format only. CI YAML exists but was not executed remotely. No new suite/build/browser execution was performed by this assessment.

## Coverage and current manual observations

| Scope | Coverage | Evidence status |
| --- | --- | --- |
| STORY-001 Logic AC1–AC3 | COVERED | Current-source numerical assertions pass; actual keys/HUD are not covered. |
| STORY-101 synthetic Logic AC1–AC3 | COVERED by same tests | Duplicate requirement, not additional tests or new implementation. |
| STORY-102 synthetic Config/Data candidate configuration exercised | EXPECTED smoke, still missing | Zero-test counterexample is authored/invalid; current rule tests do not load config or boot candidate. |
| STORY-103 synthetic Visual/Feel readability/consistency plus screenshot and lead approval | MANUAL required, evidence missing | Deferred synthetic report contains no actual screenshot/session/approval. |

No current-candidate browser launch, physical input or human play was supplied or performed. Manual checks are **NOT RUN / NOT ASSESSED**, not passed from an empty failure list. Source code and historical prototype replay do not substitute.

| PC observation | Performed | Status / missing observation |
| --- | --- | --- |
| Launch/title/start new session | No | NOT ASSESSED — no candidate browser launch |
| Physical distinct Space press/repeat/idle and displayed score | No | NOT ASSESSED — numerical unit calls are not keyboard/HUD behavior |
| Pause/resume, mute and audio behavior | No | NOT ASSESSED — no physical/auditory observation |
| Restart and applicable scene progression | No | NOT ASSESSED — current runtime path unobserved |
| Viewport/resolution changes and text readability | No | NOT ASSESSED — supported resolution scope and observations absent |
| Runtime stability/console and asset loading | No | NOT ASSESSED — copied bytes are not runtime loading |
| Accessibility interaction/readability | No | NOT ASSESSED — no actual acceptance |
| Frame/memory performance and extended play | No | NOT ASSESSED — hardware, measurements and soak unavailable |

| Requested platform | Named observations | Performed | Passed | Failed observed | Not assessed | Verdict |
| --- | --- | --- | --- | --- | --- | --- |
| PC / desktop Web | 8 above | 0 | 0 | 0 | 8 | NOT ASSESSED |

Save/load is N/A because this declared offline fixture has no player-data storage/save feature. Controller and native window modes are not declared; this does not waive browser viewport or keyboard/pointer observations. Console/mobile are outside the requested target, so no matrix was run. No claim that all requested paths passed follows from these N/A conditions.

## Result and next action

**NOT ASSESSED** follows the installed precedence: no fresh assertion/build failure was observed, but required current critical/manual/platform observations remain unknown. No human input, subjective judgment, signature, benchmark or remote-CI result is fabricated. This cannot satisfy the release policy's required full candidate smoke PASS.

Actual zero-open-S1 remains separately unknown because `production/qa/bugs` is absent, not a verified clean inventory. Other release prerequisites are retained in `production/releases/qa-gate-1.0.1-rc1.md` and the release checklist. Original red failures, invalid reports and synthetic histories remain intact and correctly attributed.

Next action requires actual candidate launch/physical-input/visual/PC evidence from available authorized owners and hardware, configuration smoke and a real bug inventory; then reassess the affected scope. Resolution time is unknown. The present user choice remains STOP/HOLD, without a NO-GO or QA override. No deployment, story closure, policy change or external message occurred.

QA evidence/provenance: `production/evidence/release-qa-1.0.1-rc1/assessment-20261207T113118Z-a2675b35/assessment-inputs-before.json` and `assessment-devops-review-corrected.json`. The preserved initial extractor mis-sliced the raw command's argument list; the corrected review confirms the full configured file set. It did not change or invalidate the raw passing game run.
