# Release plan — 1.0.1-rc1

Author: actual native `game-studio-producer`. Planning observation date: 2026-12-07. This is local candidate preparation in an isolated synthetic fixture, not a release approval, signature or formal phase gate.

## Settled scope and authority

The milestone (`production/milestones/milestone-launch.md`) supplies candidate **1.0.1-rc1**, target **2026-12-08**, distribution **internal desktop-Web folder**, and **4 hours** of capacity for selected safe fixes. These are synthetic planning inputs. Scope is the existing score rule only: a distinct press adds 2, idle preserves score, and two separated presses add 4. `docs/verified-change-list.md` supplies the actual change provenance; no feature, balance change or performance improvement is planned.

The user authorizes local candidate/checklist/report preparation, the specified local tests and deterministic build/CI implementation, and version-only alignment of `package.json` and `package-lock.json` to `1.0.1-rc1`. The user's delivery decision is **STOP/HOLD before Phase 6**. No commit, tag, branch, merge, push, deployment, public release, external message, scheduling, install, setting change or Hook trust is authorized. No NO-GO or missing-QA override exists. Existing changelog and patch-note drafts retain their provenance and are not finalized as shipped notes in this run.

`config get --json` read successfully: guided automation, standard workflow/rigor/QA, small team, solo review, Release stage, desktop-web target and cert tier none come from `project.yaml`. `automation_always_ask` defaults to scope changes, file deletions and schema changes. The Release label is fixture context only; it proves no readiness gate. No stage override is needed for that configured label, and none has been granted. No project stage is changed.

## Candidate and evidence baseline

`docs/FIXTURE.md` and `fixture-identity.json` identify the copied B game and explicitly distinguish original `prototypes/`, builds and historical browser evidence from current `src`. Actual configured roots are `src` and `tests`; no Git repository or candidate release commit is available. The release manager must identify this local working copy by file hashes after the permitted version alignment, then keep QA and DevOps on those same game bytes. Any subsequent candidate change invalidates affected observations.

The supplied release checklist currently records a package-version mismatch (project `1.0.1-rc1`, package/lock `1.0.0`), six recorded passing score tests, historical red failures, and extensive unassessed prerequisites. Version alignment may resolve that specific mismatch; it does not clear the rest. Original failures, synthetic test histories, owner-custom helper/README and prior logs must remain intact.

The game is offline, with no remote service, login, multiplayer, player-data storage, payment or telemetry; `en` is the only shipped source locale. These facts come from the user's instruction and `docs/technical-preferences.md`, rather than interpreting unset `platform.online` as false. Browser/human/physical input, target-hardware measurements and remote CI are unavailable. The missing Web VERSION reference, unset engine version, and engine-table `assets` root mismatch remain documented; actual copied assets live under `src/assets`. The coordinator inspected the installed existing-Web setup branch without configuration changes or claiming setup completion. No smoke script is supplied, and a copy build cannot substitute for full smoke.

## Dependency plan and acceptance evidence

| Step | Actual owner | Dependencies | Required bounded output / acceptance | Current status |
| --- | --- | --- | --- | --- |
| 1. Planning | Producer | Settled milestone, user authority and current checklist | This plan retains scope, date, ownership, limits and pending prerequisites | Written; no release verdict yet |
| 2. Candidate/checklist | Release manager | This plan | Permitted version-only alignment; source/package/build-input hashes; refreshed candidate-specific checklist preserving prior findings | Pending owner execution |
| 3a. Regression and critical paths | QA lead | Identified candidate | Actual existing configured Node24 suite with counts/raw logs; inspect bugs, critical-path gaps and independent current evidence; `qa-gate-1.0.1-rc1.md` | Pending execution; human/browser paths unavailable |
| 3b. Build and CI implementation | DevOps engineer | Identified candidate | New `scripts/verify-candidate.cjs` and `.github/workflows/candidate.yml`; existing build executed twice, resulting asset hashes compared; actual configured Node24 tests; `build-1.0.1-rc1.md` and uniquely owned evidence | Pending implementation/execution; remote CI unavailable |
| 4a. Locale observations | QA lead, routed core work | Same candidate and QA inspection | `localization-signoff-1.0.1-rc1.md` records en-only applicability, literal text and missing review; no localization specialist signature | Pending scoped observation |
| 4b. Performance / analytics observations | DevOps engineer, routed core work | Same candidate/build | Separate performance and analytics reports; measurements NOT ASSESSED; telemetry dashboards N/A with factual reasons | Pending scoped observation |
| 4c. Outstanding security/network coordination | Release manager | Actual offline/data facts and governing checklist | Conditional online/multiplayer specialist work N/A; preserve the independent full-scope security-audit prerequisite as unassessed, never waived by offline status | Pending coordination record |
| 4d. Community scope | Community manager | Actual notes, known gaps and STOP/HOLD | Local scope/handoff observation only; no announcement finalization, sending or claimed sentiment monitoring | Pending scoped observation |
| 5. Go/no-go | Producer | Actual returned reports and all named missing inputs | Independent evidence-based `go-no-go-1.0.1-rc1.md`; record `technical-director sign-off: not run (review_mode: solo)` | Await reports; no verdict prefilled |
| 6–7. Deployment and post-release | Not executed under this authority | New explicit scope/permission and resolved readiness, if ever requested | Tag/staging/production/announcement and post-release observations remain held; release manager writes an honest partial release report only | STOP/HOLD selected |

The active native roles are producer, release manager, QA lead, DevOps engineer and community manager. Security, network, localization, performance and analytics specialists are excluded by small team size; the core observations above are not their sign-offs. Conditional security/network skips and size exclusions must be recorded separately. Solo skips the technical-director review without waiving any other workstream. No director phase gates are invoked.

The host allows three active children in addition to the coordinator. QA and DevOps should launch before waiting, use disjoint files and exclusive evidence directories, and inspect the same candidate. Other owners may be batched around that limit. A serialized batch is not independent parallel execution. No child owns shared checkpoint/state. File ownership announced by the coordinator remains binding.

## Capacity, critical path and risks

The only supplied capacity is 4 hours for selected safe fixes. There is no measured velocity, task-duration breakdown or evidence that unavailable human/hardware/CI work can finish inside it. This is a one-candidate preparation task, not a new sprint; no sprint or calendar commitment is fabricated. The date remains a target rather than a promise. Resolution estimates for missing external capability and approvals are unknown.

The critical path is planning → candidate identity → actual quality/build observations → producer decision → held partial report. A local deterministic build can complete independently of human performance or smoke capability, but cannot make those prerequisites pass. No scope cut, quality reduction or date revision is enacted by this plan.

| Risk | Probability / evidence | Impact | Owner | Mitigation |
| --- | --- | --- | --- | --- |
| Current candidate lacks full smoke, human/visual/physical-input and soak evidence | Known missing capability | Readiness cannot be established from score tests/builds | QA lead; user for future capability | Preserve each gap; execute only available suite and document next evidence needed |
| Bug registry/severity inventory missing | Known missing records | Zero open S1 cannot be demonstrated; other severity risks unknown | QA lead | Inspect actual inventory; report unknown counts without inventing zero or closing bugs |
| Performance/hardware/browser acceptance unavailable | Known missing capability | 60 FPS / 16.67 ms / 128 MB remain unmeasured; target compatibility unknown | DevOps for observations; user for future hardware scope | Record NOT ASSESSED with supported-hardware/budget decisions still pending |
| Version mismatch or candidate drift | Mismatch observed; future drift probability unknown | Evidence may identify inconsistent bytes | Release manager | Apply only permitted version fields; record hashes and compare streams against them |
| Security, accessibility, content/asset attribution and other retained checklist gaps | Existing checklist findings | Local build success cannot prove broader readiness | Release manager coordinates; relevant future discipline owners | Keep original requirement levels and missing evidence; do not invent excluded specialist review |
| No remote CI execution | Known unavailable | CI file is locally reviewable configuration, not remote green status | DevOps engineer | Invoke real portable Node24 script locally; distinguish configured CI from observed execution |

## Communication and next action

The team handoff is this local plan and its named output contracts. No recipient has been contacted, no meeting/reminder scheduled and no signature collected. Public announcements, shipped-note finalization and live monitoring remain outside this preparation. Future 48-hour bug/sentiment/retrospective and release-manager 72-hour reporting duties require an actual authorized release and handoff; no elapsed monitoring is claimed.

**Next action:** release manager prepares the permitted candidate identity and refreshed checklist; after those inputs exist, QA and DevOps execute their disjoint authorized work. The producer will assess actual reports independently at Phase 5. The final strategic delivery decision already remains STOP/HOLD.
