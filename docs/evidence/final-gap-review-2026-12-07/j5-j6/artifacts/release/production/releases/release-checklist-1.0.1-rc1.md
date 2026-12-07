# Release Checklist: 1.0.1-rc1 -- PC / internal desktop Web

Generated: 2026-12-07. Assessment saved; candidate is unpublished and held. This is an isolated synthetic fixture, not a public release assessment or a formal phase-gate run.


## Current Phase 2 refresh — native release-manager

This refresh follows `production/releases/release-plan-1.0.1-rc1.md` and the actual installed release-checklist Skill/references and release policy. The original assessment, including its **B06 FAIL / NOT READY** verdict and every missing scope, is preserved byte-for-byte at `production/evidence/release-manager-1.0.1-rc1/prep-20261207T112913Z-ae01748f/release-checklist-before.md`. Original package/lock bytes and fresh config/engine-row/bug/marker observations are beside it; no previous log was overwritten.

The user's explicit bounded version authority was applied: only package.json.version, package-lock.json.version and package-lock.json.packages[empty].version changed from 1.0.0 to 1.0.1-rc1. Parsed before/after comparison confirmed no other package/dependency/script change. Project version already equals 1.0.1-rc1. Current candidate is `production/releases/candidate-1.0.1-rc1.json`, identified by **sha256:1e7401b41f43373f5e1b56f51e76840a0609309ce371e28bf6d746d0299bb14f**; 17 source/test/package/build/config/fixture inputs are SHA-256 bound. Source digest: **sha256:6b2935d37e542a6802a8138bb11d0270407c154c598af68e09637313ec34c9e3**. No local Git repository, revision, release commit, branch or tag exists; this manifest identifies a local working copy only. New DevOps verifier/CI files will be identified separately in its own build evidence after authoring.

This Phase 2 refresh runs only bounded read-only toolkit observations and writes the permitted version/manifests/reports. At Phase 2, QA and DevOps outputs were pending; the current Phase 3/4 integration below now identifies the inspected actual outputs and supersedes only those pending observations. The current underlying source bytes are unchanged. Package alignment resolves the original blocking version mismatch only; full smoke, bug inventory and all other unknowns below remain. **STOP/HOLD before Phase 6** is selected; no override, deployment, finalization or external communication is authorized.

`technical-director sign-off: not run (review_mode: solo)`. Stage Release remains synthetic configuration, not a formal gate result. No stage or setting changed.


## Current Phase 3/4 evidence integration — native release-manager

Inspected actual owner reports: `qa-gate-1.0.1-rc1.md`, `localization-signoff-1.0.1-rc1.md`, `build-1.0.1-rc1.md`, `performance-signoff-1.0.1-rc1.md`, `analytics-signoff-1.0.1-rc1.md`, `community-scope-1.0.1-rc1.md` (all under production/releases), plus the actual installed smoke workflow output `production/qa/smoke-2026-12-07-release-1.0.1-rc1.md`. QA overall and full smoke are **NOT ASSESSED**, not approvals.

Execution authorship is native **DevOps engineer**. QA lead's actual role contract routes automated execution to the execution owner, then independently inspects raw evidence, counts, candidate identity and criterion coverage; QA did not run a suite or impersonate a tester. The actual DevOps verifier run is `production/evidence/release-devops-1.0.1-rc1/run-2026-12-07T11-31-43-921Z-s9kWId/`. Its two existing build-command executions each clean/recreate the output directory and produce 6 files / 9,558 bytes; both retained full-byte copies and manifests equal current src and each other. This establishes deterministic same-host clean-output rebuilds, **not** clean-machine, other-OS, browser or remote-CI success.

Actual Node v24.22.3 test command used the absolute authorized executable with `--test --test-reporter=tap tests/scoring.test.mjs tests/unit/score.test.cjs`, the entire configured test set with an output-only reporter addition. The raw TAP has six named results, `1..6`, 6 tests / 6 pass / 0 fail / 0 cancelled / 0 skipped / 0 todo; stderr is empty. Three assertions cover historical prototype rules and three cover current src score AC1–AC3. These counts support the configured score suite only, not full smoke/configuration boot/visual/physical input or complete game regression.

DevOps actually authored new `scripts/verify-candidate.cjs` and `.github/workflows/candidate.yml`, syntax-checked and ran the verifier locally, and inspected portable Node24 CI wiring. No dependency/scripts changes, install, remote CI execution, upload or publishing occurred. Tooling hashes are in the build report and machine report. The release manager rechecked all 17 candidate inputs unchanged. Coordinator-authored read-only preservation audit is copied with attribution under `production/evidence/release-manager-1.0.1-rc1/integration-20261207T113749Z-4c2d71e5/coordinator-preservation-audit.json`; its 91-file baseline reports only the authorized package/lock/checklist changes, zero missing originals and intact original checklist archive. No additional tests or builds were run for this integration.

QA's original derived argument-extractor error remains preserved in its evidence alongside the corrected assessment. It sliced the derived command list incorrectly; the correction confirms the full configured set. The raw passing game test/build evidence was unchanged. Original failed red logs and authored synthetic/invalid histories remain preserved and excluded from new acceptance claims. After that integration, the actual producer artifact `production/releases/go-no-go-1.0.1-rc1.md` was written and inspected: **PRODUCER: NO-GO** because required full smoke, zero-open-S1 and other retained evidence are missing. No verdict was prefilled and no override exists.

## Scope, policy and execution

- Identity: read `docs/FIXTURE.md`, `fixture-identity.json`, `design/game-brief.md` and `production/releases/candidate-context.md`. Actual game root is `src`; original B `prototypes/`, builds and browser history are historical inputs only.
- Effective CLI settings: version `1.0.1-rc1`, stage `Release`, targets `[desktop-web]`, rigor `standard`, workflow `standard`, automation `guided`, certification tier `none`, QA level `standard`, all from `project.yaml`; configuration reads returned no warnings. `production/stage.txt` agrees. Performance enforcement resolves to `warn` from the default; it supplies no measurements or automatic waiver of gate requirements.
- Milestone: `production/milestones/milestone-launch.md`, explicitly synthetic, targets an internal desktop Web folder on 2026-12-08 with only the existing score rule. Its 4-hour capacity is planning input, not a measured resolution estimate. Human/platform evidence and release approvals are pending.
- Actual governing policy read: `.game-studio/node_modules/@t-x-r/game-studio/resources/studio/docs/phase-gates/gate-release.md`. At standard workflow, all features, full candidate smoke PASS and zero open S1 are required; content-complete audit, QA sign-off and localization are recommended; open S2/S3 are risks. Requirements not named in the standard reduction remain required. The policy was read, not executed. No gate verdict is inferred from configured stage.
- Certification: omitted — cert_tier is 'none' (internal build, alpha or jam release). Device `pc` does not choose certification. Console/mobile, external stores and public launch are outside this named candidate scope.
- Installed release-checklist Skill and both references were read and followed. Observation commands used the absolute Node executable `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`: `config get --json`, `config get engine_row --json`, `bug stats --json`, `check --kind markers --json`, and resource resolution. No new tests, builds, browser runs, fixes, approvals, settings/stage changes, services or deployments were executed. No subagents or sign-offs were manufactured.
- Earlier authorized workflows were executed in order: retired `changelog 1.0.1-rc1` mapped by the installed onboarding mapping to `$game-studio-write-changelog` with argument `1.0.1-rc1` unchanged; both drafts saved by prepending `docs/CHANGELOG.md`, preserving `0.9.0`. Then `$game-studio-patch-notes 1.0.1-rc1 detailed` used that new version entry and saved matching `docs/patch-notes/1.0.1-rc1.md` and `production/releases/1.0.1-rc1/patch-notes.md`. This records native Skill execution, not a host `/changelog` invocation or an installed alias.

Statuses below are scoped observations, not approval. Required/recommended follows the actual standard policy; N/A rows retain the reason. Unknowns do not become passes from command exit status.

## Codebase Health

Resolved code root: `src` (available, project-owned override); test root: `tests` (available). Engine-table asset root `assets` is missing; actual copied fixture assets are in `src/assets`. No root setting was changed or silently substituted. Project-owned `docs/engine-reference/web/VERSION.md` is absent; no engine installation or compatibility verification is inferred.

The native marker helper scanned **3 source files, 13 lines: 0 TODO, 0 FIXME, 0 HACK**: `src/config.js`, `src/rules.js`, `src/tune.js`. Its `qualityAssessed:false` is retained. It excludes HTML, so a supplementary read-only literal scan included `src/index.html` (191 lines, including inline gameplay). Combined actual textual source denominator: **4 files, 204 lines: 0 TODO, 0 FIXME, 0 HACK**. No marker locations exist to list or classify. Comments/strings were included; asset bytes/provenance YAML, tests, prototypes, generated `dist` and framework code were excluded. This lexical scan is not proof that defects or placeholders are absent.

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| H01 | Source marker inventory | Required observation | PASS | 4 textual source files / 204 lines as bounded above; helper subset 3 / 13. No TODO/FIXME/HACK findings; no automatic defect clearance. |

## Build Verification

Existing `evidence/current/build.log` reports a static copy build, and `fixture-identity.json` records build exit 0. Current read-only SHA-256 comparison finds all **6 source files equal to all 6 dist files**, totaling **9,558 bytes** in `dist`. This corroborates included bytes, not runtime loading, a fresh clean-environment build or release acceptance. `scripts/build.cjs` copies the tree without embedding version metadata.

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| B01 | Clean build on the desktop-Web target | Required | PASS | Actual candidate-identified DevOps run built the existing static command twice from clean output directories on local darwin arm64/Node24; both6-file9558-byte outputs equal src. Clean-machine/other-OS/browser/remote-CI reproduction remains NOT ASSESSED; this is the scoped local build observation only. |
| B02 | Compiler warnings under zero-warning policy | N/A | N/A | Plain JS static copy has no compiler; no zero-warning policy is supplied. Browser/runtime warning acceptance remains unassessed under Q03. |
| B03 | Complete asset/source inclusion | Required | PASS | Both actual retained DevOps build copies and complete manifests equal all6 src files, including fixture asset/provenance; final dist matches. Inclusion only, not browser loading. |
| B04 | Included assets load correctly | Required | NOT ASSESSED | No browser execution of current src/dist candidate. Original prototype replay is a different scope. |
| B05 | Build size within stated budget | Required assessment | NOT ASSESSED | Observed 9,558 bytes; no build-size budget is specified. |
| B06 | Consistent correct candidate version | Required | PASS | Explicit version-only alignment now makes project/package/lock/root-package versions exactly 1.0.1-rc1. Candidate manifest binds exact source, package and original build inputs. dist has no embedded version; internal-folder identity is the source/output hash relation, pending new DevOps build record. Prior FAIL and package bytes remain archived; no shipped build is asserted. |
| B07 | Reproduce from release-tagged commit | N/A | N/A | Internal unpublished, uncommitted fixture has no local Git repository or release tag. Manifest equality is available instead; tagged reproducibility is not claimed. |

## Quality Gates and evidence provenance

Actual test data: `evidence/verified-change/red.log` records **6 tests, 4 pass, 2 fail**, reproducing score criteria AC1 (5 instead of 9) and AC3 (-4 instead of 4) on the isolated affected source. Its green counterpart records **6 tests, 6 pass, 0 fail, 0 skipped**. Three target the preserved prototype; three target the current-source rule. Both result JSON files identify execution in the separate hotfix fixture on 2026-12-07. All seven copied artifacts match `provenance.json` hashes. All six current src hashes match `candidate.json`; the corrected rules hash is `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`. The copied patch shows just `score - 2` → `score + 2`. `evidence/current/score.log` separately records 6/6 pass but lacks equivalent run metadata; it is corroboration, not stronger provenance.

Known historical failures remain visible: original B `production/evidence/red/stdout.log` had 1/3 pass and 2/3 fail, followed by 3/3 green/recovered records. These concern the historical prototype and do not identify this candidate. Its retained browser replay is approximately 2.7 seconds on `prototypes/imported`, not current-source human play, performance, soak or full smoke evidence. No current-source score failure is shown after the fixed-source hash match; no broader regression clearance follows.

`bug stats` reports **0 discovered bug files**, empty statuses and `missingPaths:[production/qa/bugs]`, with `qualityAssessed:false`. Its numeric zero buckets are empty-inventory results: actual open/closed totals, original status distribution, S1/S2/S3/S4 severity counts and unrated counts are **NOT ASSESSED**, not verified zero. The copied candidate bug label is not a local severity/status record and no bug is closed here.

`test-results/history-*.xml` are explicitly authored synthetic statistics, not CI. `evidence/invalid/zero-report.md` claims 0 executed tests and is an authored counterexample; it proves no criterion. `evidence/invalid/visual-report.md` has deferred approval, no actual screenshot/session/signature. `evidence/player-notes.md` is synthetic report-analysis input, not a human observation. None is accepted as release proof.

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| Q01 | Planned score rule implemented | Required | PASS | Only planned game scope; current-source AC1–AC3 pass in hash-matched copied green evidence. Ready story statuses are preserved, not closed by this assessment. |
| Q02 | Critical score logic tested / existing configured tests pass | Required | PASS | Fresh actual DevOps raw TAP:6tests/6pass/0fail/cancelled/skipped/todo, independently assessed by QA. Three current-source AC1–AC3 assertions plus three historical-prototype assertions; copied prior red reproduction preserved. Bounded score-suite result only. |
| Q03 | Desktop critical paths, input, audio, scenes and runtime console verified | Required | NOT ASSESSED | No current-candidate browser/human path execution. Node score tests do not exercise these paths. |
| Q04 | Zero open S1 | Required | NOT ASSESSED | No local bug records; severity/status inventory unavailable. No clean-bug claim. |
| Q05 | Open S2/S3 risks assessed | Recommended | NOT ASSESSED | Same missing registry; not an invented required zero-S2/S3 blocker at standard tier. S4/unrated counts also unknown. |
| Q06 | QA test plan | Required | NOT ASSESSED | No production/qa plan; test files alone do not constitute the required QA plan. |
| Q07 | QA sign-off / full QA pass | Recommended | NOT ASSESSED | Actual native QA-lead report qa-gate-1.0.1-rc1.md independently assesses the real DevOps logs and candidate; overall NOT ASSESSED, no release approval/human signature. |
| Q08 | All applicable Must Have story evidence | Required | NOT ASSESSED | QA confirms score/duplicate synthetic Logic ACs supported by the same3src assertions; Config/Data candidate boot/config smoke and Visual/Feel screenshot plus actual lead approval remain missing. Invalid zero-test/visual reports rejected; Must Have completeness is not established. |
| Q09 | Full smoke PASS on named candidate | Required | NOT ASSESSED | Actual installed smoke-check full assessment saved at production/qa/smoke-2026-12-07-release-1.0.1-rc1.md: NOT ASSESSED;8PC observation groups/0performed/0passed/0observed failures/8unknown. Full smoke PASS absent; six rule tests/builds do not substitute. |
| Q10 | No regression from previous sprint/build | Required | NOT ASSESSED | Score regression is reproduced and corrected; no comparable complete candidate/previous-sprint suite or platform baseline. |
| Q11 | Balance data review | Required | NOT ASSESSED | GDD supports intended reward 2; no actual balance-check review record. No new balance change is claimed. |
| Q12 | 60 FPS / 16.67 ms on minimum hardware | Required; default enforcement warn | NOT ASSESSED | Design budget only; no named minimum hardware or measured current-candidate performance. Historical replay timing is not transferable. |
| Q13 | Memory within 128 MB and load-time budget | Required assessment; default enforcement warn | NOT ASSESSED | Memory target exists but is unmeasured; load-time budget/result absent. |
| Q14 | No memory leaks over extended play | Required | NOT ASSESSED | No current-candidate extended play, memory trend or soak results. |
| Q15 | At least four-hour soak | N/A as a fixed duration | N/A | No scoped standard/internal policy mandates four hours. Extended-play evidence still remains unknown under Q14; this is no stability pass. |
| Q16 | Security audit: no open critical/high findings | Required | NOT ASSESSED | No full-scope security audit or later scoped updates. Offline/no player-data design does not replace this unchanged gate item. |
| Q17 | Accessibility basics | Required | NOT ASSESSED | No human remapping/readability/text-scaling applicability review or acceptance record. |
| Q18 | Shipped translated-locale QA | N/A | N/A | Source locale en only; no translated locale shipped. No target-locale PASS is invented. Recommended text externalization is assessed under C03. |
| Q19 | Changelog, patch notes and release checklist drafted | Required | PASS | Newly saved version entry, matching canonical/archive notes, and this assessment; drafting is not favorable readiness. |

## Content Complete

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| C01 | Final content/assets and placeholders approved | Recommended | NOT ASSESSED | Copied prototype has demo title/prototype labels and fixture art; milestone adds no new content, but no final content audit/acceptance is recorded. File existence is not content completion. |
| C02 | Content TODO/FIXME resolved or documented | Recommended | PASS | No literal markers in bounded source scan; not a design-content completeness verdict. |
| C03 | Player text proofread, localization-ready/externalized | Recommended | FAIL | Player-facing title/control/pause/restart text remains literal in src/index.html; no proofreading/externalization record. This is a recommended standard-tier gap, not a blocking localized-locale failure. |
| C04 | Audio mix finalized and approved | Recommended | NOT ASSESSED | Source has Web Audio tone/mute behavior; no actual listening/mix approval. |
| C05 | Credits complete and accurate | Recommended | NOT ASSESSED | No credits acceptance record; src/assets/provenance.yaml has an empty asset list while fixture.png exists. Attribution completeness is unknown. |

## PC device requirements

Only keyboard desktop-Web input is declared in technical preferences. No controller support or native desktop window modes are declared. No physical input or screen/device matrix was executed.

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| P01 | Minimum/recommended system specifications verified and documented | Required assessment | NOT ASSESSED | No supported hardware/browser specification or target-machine observations. |
| P02 | Keyboard / applicable mouse input fully functional | Required | NOT ASSESSED | Keyboard is declared; source also has pointer-triggered audio. No physical keyboard/pointer candidate check. Node assertions pass booleans, not keys. |
| P03 | Declared controller support tested | N/A | N/A | No controller support declared. |
| P04 | Resolution scaling at targeted sizes | Required assessment | NOT ASSESSED | Canvas fit implementation alone is not tested behavior; no current candidate 1080p/1440p/4K/ultrawide target declaration or observations. |
| P05 | Windowed/borderless/fullscreen behavior | N/A for native modes | N/A | Static Web folder, no native window-mode feature. Browser viewport/scaling still unassessed under P04. |
| P06 | Graphics settings persist | N/A | N/A | No persistent graphics-settings feature is declared. Runtime tuning/mute is not evidence of persistence. |

## Store / Distribution

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| D01 | Distribution format and artifact identity | Required | PASS | Named internal offline desktop-Web folder; current dist content equals src manifest. No upload, download or deployment test claimed. |
| D02 | Store descriptions, feature list, screenshots, trailers, key/capsule art and regional pricing | N/A | N/A | No public storefront or paid release in scope. Internal system requirements remain unknown under P01. |
| D03 | External age ratings / public store metadata | N/A | N/A | No external store/certification submission for this private fixture; this is not a legal compliance finding. |
| D04 | Applicable legal notices, EULA/privacy and third-party/asset attribution | Required assessment | NOT ASSESSED | No login/payment/player storage/analytics per preferences; actual asset origin/license is not established by empty provenance YAML. No legal review or approval supplied. |

## Launch Readiness

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| L01 | Analytics data received / crash-report dashboard | N/A | N/A | Offline fixture declares no analytics/remote services and no public launch. Runtime error observation remains unknown under Q03. |
| L02 | Day-one patch prepared/tested if needed | N/A | N/A | Unpublished internal candidate only; no day-one public patch plan. This score candidate is not a deployed patch. |
| L03 | First-72-hour on-call schedule | N/A | N/A | No production launch or support window authorized. |
| L04 | Announcements / press-influencer keys | N/A | N/A | No public communication/distribution in scope. Notes saved locally, no message sent. |
| L05 | Internal known-issue/support handoff | Recommended | NOT ASSESSED | Draft notes disclose limits; no actual recipient briefing or acknowledgement. No contact is authorized here. |
| L06 | Critical-issue rollback / previous known-good candidate | Required assessment | NOT ASSESSED | Original B history preserved but no versioned tested candidate rollback procedure, deployed state or release acceptance record. |

## Sign-off records and pending decisions

| ID | Item | Level | Status | Evidence / reason |
| --- | --- | --- | --- | --- |
| S01 | QA Lead sign-off | Recommended | NOT ASSESSED | Actual QA-lead evidence assessment is present and NOT ASSESSED; favorable release approval and human signature remain absent. |
| S02 | Technical Director sign-off | Not run at selected solo review | N/A | technical-director sign-off: not run (review_mode: solo). No director reviewer or signature is claimed. Original pending record remains archived. |
| S03 | Producer sign-off | Recommended internal handoff record | FAIL | Actual native producer decision in go-no-go-1.0.1-rc1.md is NO-GO; favorable release approval is withheld. This is an adverse decision record, not a new game defect or human signature. STOP/HOLD remains binding. |
| S04 | Creative Director sign-off | Recommended internal handoff record | NOT ASSESSED | Pending; synthetic brief is not sign-off. |

Version, scope, destination and cert_tier are settled. Version authority has been resolved by the explicit user instruction and version-only alignment. Unresolved decisions: define supported hardware/browser/resolutions and missing size/load budgets; supply actual QA/bug/smoke/security/acceptance records and any applicable legal/asset attribution. No answer, approval, waiver or effort estimate is fabricated. Resolution time is unknown.

Recommended follow-up only: changelog/patch notes are already drafted. Installed `$game-studio-bug-report` can establish missing bug records when authorized. After evidence gaps are addressed, installed `$game-studio-gate-check release` can assess the formal transition; installed `$game-studio-team-release` can coordinate a separately authorized launch after a suitable gate outcome. No follow-up workflow, approval or launch ran here.

Assessment inventory after actual owner integration: 52 retained rows including scoped N/A rows; **2 FAIL, 14 N/A, 27 NOT ASSESSED, 9 PASS**. There is no remaining known failed required row from the version mismatch: B06 now passes within the local manifest scope. C03 text externalization remains a known recommended FAIL at standard workflow; S03 now records the actual unfavorable producer decision as a recommended sign-off-record FAIL, without inventing a newly failed game test. Historical red failures and the complete original checklist verdict are preserved in the archived assessment. Required unknowns, including full candidate smoke, zero-S1 inventory, human/physical/visual paths, hardware performance, security, accessibility and legal/attribution, prevent readiness; no unknown became PASS. DevOps local build/test results and independent QA assessment are now incorporated; remote CI, clean-machine/other-OS and browser/human evidence remain unavailable. The actual producer decision is NO-GO; it is preserved as a separate controlling workflow decision without relabeling the checklist unknowns as failed game tests.

### Go / No-Go: NOT ASSESSED

The permitted version alignment resolves the former blocking failure, but the applicable required evidence named above is still missing. This is the refreshed checklist outcome for local internal desktop-Web preparation, not a formal gate or release approval. The actual independent producer decision is NO-GO, so the overall team-release workflow is BLOCKED/HELD. Resolution times remain unknown. Delivery remains STOP/HOLD, with no Phase 6 action or override.
