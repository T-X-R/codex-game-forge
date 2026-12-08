# Contributing to Codex Game Forge

Propose focused improvements with observable acceptance criteria. Keep current
product behavior, automated verification and native host/human acceptance separate.
Preserve required copyright and third-party license notices.

Use Node.js 24–26. Install dependencies with
`npm --prefix toolkit ci --ignore-scripts`. Canonical implementation is under
`toolkit/src`, workflows under `.agents/skills`, roles under `.codex/agents`, and
shared resources under `forge`. Do not edit generated build outputs.

Run affected checks during development. After integration, run:

```sh
npm --prefix toolkit run build
npm --prefix toolkit run typecheck
npm --prefix toolkit run lint:content
npm --prefix toolkit run test
npm --prefix toolkit run test:pack
```

`test:browser` requires an installed Chromium-family browser. Run engine/browser
checks when their executable behavior changes, and record actual versions and
limits. A skipped or unavailable check is never a pass.

New workflows and roles need valid native metadata and a current specification
linked from `verification/catalog.yaml`. Validate their commands and resource
references outside the maintainer checkout. Static inspection does not establish
that Codex loaded or executed a workflow or role.

Preserve game files, unrelated configuration and credentials. Verify dry runs,
conflicts, failure recovery and actual installed-package behavior when affected.
Do not add dependencies, host services or publication steps without task scope.
PR descriptions should explain the problem, resulting behavior, checks and limits.

Keep internal task plans, local execution records, session state, environment
files, caches and generated test/build outputs out of contributions. Commit
source, reusable templates, test fixtures, workflow specifications and public
documentation. Sanitized environment examples may be committed as `.env.example`,
`.env.sample` or `.env.template`.
