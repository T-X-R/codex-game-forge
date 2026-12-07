# Network Programmer synthetic authorship result

Native role: `game-studio-network-programmer`. Native task ID: `/root/j4_network`.

Implemented `src/j4/authority.js` and `tests/j4/authority.test.mjs` for the approved
local authority contract in `design/brief.md` and `evidence/j4/contracts.md`.
This fits authoritative-validation ownership; no role-boundary conflict required
reallocation. The coordinator did not implement this module or its tests.

## Structure and data ownership

One pure `applyMove(state, command, authenticatedPlayer)` function accepts trusted
state `{playerId, position, sequence, ...trustedFields}`, an untrusted command
`{playerId, position, sequence}`, and a trusted authenticated player-ID string.
Position is a scalar number. State has a nonempty string owner ID and a
nonnegative safe-integer sequence as caller preconditions. The authentication
layer supplying the ID is outside this module: passing an ID is not credential
authentication or evidence of an actual secure session.

The accepted path requires the authenticated ID to match both the command and
the state owner, a finite numeric position, and a safe-integer sequence exactly
one greater than the current sequence. Invalid commands return the original
state by identity. Acceptance copies trusted state and selects only position
and sequence from the command. Other command fields cannot replace trusted
state fields. Neither caller-owned input is mutated. At the safe-integer limit,
the module rejects increments rather than losing ordering precision.

This structure and data flow were explained to the coordinator before coding.
It uses the user-approved local fixture API without introducing transport,
physics, gameplay movement constraints, or a new security architecture.
The source doc comment supplies field types, preconditions, rejection/return
semantics, authentication boundary, and a concrete example.

## Executed evidence

Exact command for both retained runs:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node --test tests/j4/authority.test.mjs
```

- `red.stdout`, `red.stderr`, `red.execution.json`: exit **1**, because
  `src/j4/authority.js` did not exist yet. This is an import failure, not a
  behavioral regression reproduction or a runtime pass.
- `green.stdout`, `green.stderr`, `green.execution.json`: exit **0**,
  **10 tests, 10 passed, 0 failed, 0 skipped, 0 cancelled, 0 todo**.
  Node identified itself as v24.22.3 in the retained red output.

Runtime assertions cover valid acceptance/new state and selected-field copying,
spoofed command ownership, authenticated access to another owner's state,
missing authentication, stale/replayed sequence, skipped/fractional/nonnumeric
sequence, nonfinite/nonnumeric position, missing/primitive command, replay after
acceptance, and sequence precision exhaustion. Frozen state and command inputs
verify preservation on the relevant paths.

Raw process stdout and stderr are stored without editing. Each execution JSON
records the absolute executable, exact argument array, actual child-process exit
and signal. The capture wrapper's successful exit is not the test-process exit.
No static or zero-test check is represented as runtime proof. The installed
test-driven-development skill informed the scoped red/green sequence; the user
explicitly excluded a full studio regression.

## Read context and limits

Read the brief/contracts, `AGENTS.md`, `project.yaml`, `package.json`, existing
score test conventions, actual installed network role contract, and packaged
`studio/rules/index.md`, `network-code.md`, and `test-standards.md`. Resolved
the rule index with the required Node executable. Read effective settings with:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node .game-studio/run.cjs config get --json
```

Observed settings: guided automation, minimal workflow/rigor, Web JavaScript,
source root `src`, test root `tests`. The explicitly approved fixture paths and
Node built-in test runner govern this task. Missing technical preferences and
Web version-reference files were not manufactured or repaired.

Packet serialization/version compatibility, reliable/unreliable replication,
prediction/reconciliation/rollback, matchmaking, connection recovery, logging
rate limits, packet byte/field limits, transport authentication/encryption,
RPC rate limits, speed/teleport validation, latency/jitter/loss, bandwidth and
multiplayer integration are **NOT ASSESSED**. There is no packet protocol or
transport in this local function, so no wire-format version, replication rate,
interpolation buffer or bandwidth estimate was invented. The studio's default
150 ms latency target was not exercised or claimed; no RTT/one-way-delay
interpretation can be established from these pure function tests.

No live networking, engine/browser execution, independent security consultation,
human play, production signoff, installs, Hooks, commits, external services or
global configuration changes occurred. Existing score tests and unrelated files
were not edited or executed. Next useful verification is coordinator inspection
of the actual files and raw execution evidence; eventual transport integration
would need its own protocol/security owners and runtime tests.

Changed paths are only `src/j4/authority.js`, `tests/j4/authority.test.mjs`, and
the seven files in `evidence/j4/roles/network/`: this report plus red/green
stdout, stderr and execution JSON. Other actors' edits were preserved.
