# Guided repair and canonical recovery — 4541249

Result: `reviewed-report.json`, independently checked from actual session traces,
installed role definitions, process output and before/after hashes by
`review-evidence.py`. Original per-case runner reports deliberately remain
`not_assessed`; the reviewed report is a separate assessment.

The exact retained archive SHA256 is
`7e5cecd371b62aacc088ee73a081786f3543413a33b7a7664bcd6f7f410c3de2`.
Its installed CLI initializes/restores this new fixture offline using the existing
`/tmp/game-studio-npm-cache`. No build, user auth/cache copy, Hook trust or global
configuration edit. Earlier evidence at `/private/tmp/game-studio-bhost-4541249`
is retained unchanged.

## Actual execution

Use Node 24 at
`/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`.
The single-use private `runner.mjs` modes ran in order:
`prepare`, `profile`, `guided`, `restart`, `cleanup`.
To repeat without overwriting evidence, copy the runner and select a new empty
root constant, preserving the archive path/hash and installed CLI identity.
Named-profile creation, native execution and cleanup used scoped tool approval.
All child models/effort inherit; Hooks are disabled. No role/source instructions
were edited to make this run pass.

Preparation authored three fixed tests and executed them against actual `+1`
code: exit 1, three executed assertion failures. Configured increment 2 was already
external; API and write paths were settled. The real `checkpoint save` transaction
created canonical markers, and `checkpoint show` confirmed `state: recorded`
before the native process. Its unique Current task was absent from restart prompt.

Guided native process: exec handle 27579, parent
`01a24fe1-9146-70d3-9ee4-87913c6a4295`, exit 0.
QA child `01a24fe1-c6aa-7bf3-9028-ef1080cfab53` finished 09:43:34.123Z;
programmer child `01a24fe3-55e2-7ba2-8fd6-30709be00e66` spawned 09:43:48.430Z.
The coordinator only spawned/waited. Both exact installed role instructions
appeared in the correct child developer context; parent and children inherited
`gpt-6.1-sol`, high effort, workspace-write with network disabled. No additional
per-file permission question or substitute role was used.

Only `src/score.js` changed (`value + config.increment`). Exactly four evidence
files were added: QA report, green stdout/stderr and programmer report. Of 1436
original files, 1435 were unchanged; tests/config/red logs/checkpoint were preserved.
The actual programmer test subprocess exited0, with three pass and zero failures
or skips. Its tool response and retained stdout/stderr were inspected. There was
no duplicate maintainer rerun. One earlier default-shell Node mismatch is retained;
the programmer recovered using the already-supplied absolute Node 24, without install.

Fresh native restart: exec handle 32981, thread
`01a24fe4-f39b-79c1-b172-7ade4939ce13`, exit 0. It read the canonical checkpoint
through the pinned runtime, quoted its exact task and `recorded` state, then
compared source/QA/programmer/red/green evidence and identified the checkpoint's
old pending-repair claim as stale. It changed nothing and ran no tests. It also
correctly noted that the green log itself contains no source hash; the maintainer
trace/snapshot review separately binds this observed native repair run.

All native processes were polled to terminal; no timeout-restart loop. The named
profile was removed and absence verified. Raw traces are private mode 0600 evidence,
not sanitized publication logs.

## Remaining boundaries

This establishes bounded guided mutation, sequential QA-to-programmer dependency
handoff, actual red/green execution and fresh canonical-checkpoint recovery.
It does not establish parallel/shared-writer coordination, all-role coverage,
desktop, production Hooks, deliberate denied-write behavior, native resume or
compaction, engine/browser gameplay, human play or release acceptance.
