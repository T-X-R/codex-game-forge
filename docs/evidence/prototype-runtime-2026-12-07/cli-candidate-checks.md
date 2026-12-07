# Targeted command wiring candidate

Only tests/fixture changes; no product/shared/build/catalog edits. Shared canonical dist is used through a private dist symlink after root reported its build available.

- New toolkit/test/prototype-runtime-cli.test.mjs: 5 actual CLI cases; read-only self-check, two-run budget and missing native evidence, frozen growth seed/log/stop/trace preview plus unavailable execution JSON/process status and refused acceptance, capture flag validation, repeated vendor addons/served limitations/no-network and stale-plan guards. No external network or actual browser runs; served mode avoids npm discovery dependency. No skips.
- Existing prototype-self-check.test.mjs narrow delta: new regression asserts exit 5 is preserved when main run crashes alongside static not_assessed, and when only a response replay crashes while main run is exit 0. Existing deterministic Node subprocess fixture gains a response-only crash mode.
- Same test file resolves fixture with fileURLToPath(new URL(..., import.meta.url)), fixing the root-cwd failure without changing product behavior.

## Actual results

Node 24: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node

1. Private toolkit cwd: `node --test test/prototype-runtime-cli.test.mjs` — 5 passed.
2. Private toolkit cwd: `node --test --test-name-pattern='retains actual crash exit codes' test/prototype-self-check.test.mjs` — 1 matched new regression passed.
3. Shared repo ROOT cwd: `node --test /private/tmp/game-studio-runtime-cli-jmq6p2qj/toolkit/test/prototype-self-check.test.mjs` — all 8 passed after fixture-path correction. This verifies the requested root-cwd regression against canonical dist; no shared files changed.

An initial private file-writing command used the wrong relative path and did not create the new test; its unmatched filtered invocation is not counted as evidence. Corrected paths produced the runs above. No full suite/native matrix was run.

## Bounded product finding

Original self-check return selected static not_assessed before play exit 5/124/130, and discarded failing response capture status. Root independently fixed canonical code by preserving explicit capture failures first. The new regression verifies the two concrete exit-5 scenarios; no product code is in this patch.
