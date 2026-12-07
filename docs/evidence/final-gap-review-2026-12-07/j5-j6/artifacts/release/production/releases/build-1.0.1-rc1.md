# Build and CI record — 1.0.1-rc1

Author: actual native `game-studio-devops-engineer`. Observed 2026-12-07.
Scope: local working-copy candidate preparation for the internal desktop-Web
folder, target date 2026-12-08. This synthetic fixture is unpublished and held;
this record is not a release approval, signature, remote-CI result or deployment.

## Identity and implementation

The producer's actual `release-plan-1.0.1-rc1.md` and release-manager manifest
`candidate-1.0.1-rc1.json` govern this build. Candidate identity is
`sha256:1e7401b41f43373f5e1b56f51e76840a0609309ce371e28bf6d746d0299bb14f`;
source digest is
`sha256:6b2935d37e542a6802a8138bb11d0270407c154c598af68e09637313ec34c9e3`.
All 17 identified source/test/package/build/config/identity inputs were checked
before and after execution and remained byte-identical. Package and both lock
version fields are exactly `1.0.1-rc1`. No Git repository/candidate release commit
exists; no branch, commit or tag was created.

New implementation owned by DevOps:

- `scripts/verify-candidate.cjs`: dependency-free Node24 verification of frozen
  input hashes and version consistency; existing build command twice; complete
  source/output asset-manifest equality; actual configured test files and parsed
  executed counts. Failures, zero tests, skipped/cancelled/todo tests or incomplete
  summaries produce nonzero status. Each run keeps unique logs, manifests, both
  build copies and a machine report, including failures.
- `.github/workflows/candidate.yml`: push and pull-request job on an Ubuntu runner,
  `actions/setup-node@v4` selecting Node24, then the same portable script. It has
  read-only contents permission, checkout credential persistence disabled, no
  installs, secrets, upload, publishing, deployment or remote trigger operation.
  The workflow is configuration only and has not run remotely. Its future
  execution requires a repository/runner and the candidate files to be delivered
  through separately authorized work.

The script uses `process.execPath` for child processes, so this local run used the
exact authorized absolute executable throughout. It does not depend on the
workstation's Node path in CI. The existing package scripts, dependencies,
`scripts/build.cjs`, game sources and tests were not changed by DevOps.

## Actual local execution and evidence

Command actually run:

```text
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/verify-candidate.cjs
```

Observed runtime: **v24.22.3**, **darwin arm64**. Start/end:
2026-12-07T11:31:43.922Z / 2026-12-07T11:31:44.039Z. This brief elapsed interval
is execution metadata, not a frame-rate, load-time or player-session benchmark.
`node --check scripts/verify-candidate.cjs` also completed with exit 0 before the
run; it is syntax evidence only.

Unique evidence root:
`production/evidence/release-devops-1.0.1-rc1/run-2026-12-07T11-31-43-921Z-s9kWId/`.
No old logs were overwritten. `report.json` identifies commands, runtime,
candidate, tooling hashes, parsed counts and unassessed scope. Files
`build-1.stdout.log`, `build-2.stdout.log`, their stderr logs,
`source-manifest.json`, both `build-N-manifest.json` and both complete `build-N/`
copies retain the actual evidence. `tests.stdout.log` contains the TAP test names
and summary; `tests.stderr.log` is retained. `workflow-inspection.json` separately
records local YAML parse/wiring observations, not remote CI execution.

| Check | Actual result | Scope limit |
| --- | --- | --- |
| Frozen candidate/version checks | PASS, 17 inputs unchanged; three version fields agree | Local manifest identity only; no release commit |
| Existing build run 1 | Exit 0; complete 6-file output matches source | Existing script removes and recreates `dist` |
| Existing build run 2 | Exit 0; complete 6-file output matches source | Same local runtime/host and inputs |
| Reproducible asset hashes | PASS; both manifests equal source and each other | Two clean output-directory rebuilds, not clean-machine/other-OS reproduction |
| Final artifact | 6 files, 9,558 bytes in `dist`; matching copies retained in evidence | Static folder built, not browser-loaded, uploaded or installed |
| Actual configured Node test set | 6 tests, 6 pass, 0 fail/cancelled/skipped/todo | Three prototype assertions and three current-source score assertions |
| Remote CI / branch protection | NOT ASSESSED / not configured remotely | No repository, remote execution or remote settings authorized |
| Lint / type checking | NOT ASSESSED; no configured lint/type command or tooling | No dependency install or invented green placeholders |
| Browser critical paths / physical input / smoke | NOT ASSESSED | Build is not full smoke or human acceptance |
| Minimum-hardware performance / memory / soak | NOT ASSESSED | See separate routed performance observation |

Each build child command was the existing
`/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node scripts/build.cjs`.
It copies all `src` bytes into `dist`, with no compiler/bundler. The actual test
child command was the same executable with
`--test --test-reporter=tap tests/scoring.test.mjs tests/unit/score.test.cjs`.
The unit glob was resolved portably to the existing file; TAP changes reporting
only. No test was weakened, added, removed or quarantined. The original failed
red evidence and synthetic CI histories remain preserved; they are not this run.
QA lead independently assesses these raw logs and criterion scope; this is
DevOps execution authorship, not an additional QA signature.

## Authoring hashes and remaining prerequisites

Hashes recorded by the actual run:

| New tooling | SHA-256 |
| --- | --- |
| `scripts/verify-candidate.cjs` | `a1b048e5591c8acd3a9c8da9464e01b3b84735de299212bbcb4243af39569f69` |
| `.github/workflows/candidate.yml` | `67c49ed0354f02d82a6b189eee2cb294dff16d05193f9adc57e8001bc6978342` |

Read settings confirm guided automation, standard workflow/rigor/QA, small team,
solo review, `cert_tier: none`; Stage Release is synthetic context, not evidence
of an actual readiness gate. Plain Web engine version and the project-owned
`docs/engine-reference/web/VERSION.md` are absent/unset; no setup or compatibility
completion is claimed. The engine-table `assets` root is missing; actual included
assets are under `src/assets`. Only the declared desktop-Web folder was built.
Windows/Linux/browser, target-machine, clean-environment and remote-CI results
remain unavailable. No signing/store/certification target exists in this scope.

No security audit is claimed. Offline/no-player-data conditions explain why no
credentials, services, analytics or server environment is used; they do not waive
the broader release checklist's unassessed security/attribution/QA prerequisites.
No linter, type checker, security or benchmark result was fabricated to fill a CI
template. Branch protection and deployment/rollback operations remain outside
this local implementation.

**Result:** the bounded local deterministic build/test implementation completed
with supporting counts and hashes. Release readiness remains unresolved. The
user's STOP/HOLD applies before every Phase 6 action; no tag, staging, production,
announcement, external message or scheduling occurred. No NO-GO override exists.
