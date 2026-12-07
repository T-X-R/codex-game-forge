# Codex Hook adapter

Production handlers, a pinned launcher, explicit setup/removal and diagnostics
are implemented in the development source. Focused module and real archive checks
cover the integrated entrypoints; native CLI/desktop acceptance remains pending.
These files alone do not establish that a game project's Hooks are installed,
trusted or executing. See the [integration guide](../studio/docs/integration.md#optional-project-hooks)
for installation and the [development evidence](evidence/hooks-helpers-integration-2026-12-03.json)
for tested scope and retained failures.

The wire contract follows the [official Codex Hooks documentation](https://learn.chatgpt.com/docs/hooks),
checked on 2026-12-03, and the retained CLI fixture observations. The supported
adapter events are SessionStart, PreToolUse, PostToolUse, SubagentStart,
SubagentStop, PreCompact and Stop. Unsupported events fail explicitly.

`readHookInput` reads bounded UTF-8 JSON. `normalizeHook` retains actual session,
tool and child identities and failed tool results. `bindHookProject` requires the
event's real working directory to belong to the installed project, including its
subdirectories. It does not validate tool target paths; the individual guards own
that work.

`dispatchHook` invokes matching handlers serially in their supplied order. Missing
handlers, invalid replies and exceptions fail; they never become an empty success.
A denial stops later handlers. `hookOutput` emits native event-specific responses,
with bounded context and warnings. It never grants permission, rewrites input or
requests another Stop turn. Post-operation feedback cannot undo a tool operation.

The foundation does not change configuration or trust state. The installer is
an explicit setup/removal operation that preserves unrelated configuration and
does not grant trust. Launcher failure handling, handler ownership, patch
reconstruction, command checks and lifecycle persistence have focused coverage;
real host delivery remains required before T16/T17 can be accepted. Advisory write/registry
or push findings must not be reported as blocked operations. Group the required
native host assertions in Phase B/C under the [test policy](../tasks/plan.md#core-suite-and-timing).
The existing two authorized fixture Hooks do not authorize trusting a new
production Hook.

Focused adapter tests cover chunked/malformed/oversized input, failed post-tool
results, actual identities, workspace and symlink boundaries, response restrictions,
handler order, denial and failure propagation. They are module tests, not proof of
native execution or file protection.

## Retained responsibilities

| Upstream Hook files | Current implementation or replacement |
| --- | --- |
| session-start, detect-gaps | `startup.ts`: actual configuration/Git, bounded checkpoint, planning candidates, engine/reference and source-gap observations |
| log-agent, log-agent-stop, pre-compact, session-stop | `lifecycle.ts`: actual event identities, transaction/deduplication, archives and observations; never invented cost or task success |
| validate-agent-artifact | `agent expect` plus lifecycle output observation; actual IDs and explicitly agreed path, no unstable transcript parsing |
| validate-write, validate-registry | `proposed-patch.ts` and `write-guards.ts`: complete supported patch reconstruction, all affected paths and source advisory checks; unknown inputs remain unassessed |
| validate-commit, validate-push | `command-parser.ts` and `command-guards.ts`: recognized command context, selected commit content, JSON denial, GDD/code/release advisories; no execution of the supplied command |
| validate-assets, validate-skill-change | `post-operation.ts`: confirmed native patch scope, targeted asset JSON/naming and Skill metadata/command feedback after writing |
| validate-read | Explicit [section-reading guidance](../studio/docs/explicit-read-guidance.md) and the packaged Markdown helper; no universal Read event claim |
| log-instructions | Read-only `doctor` instructionDiagnostics: actual local owned entrypoints and hashes, never an invented InstructionLoaded event |
| notify | Native Codex feedback and approval/attention presentation; no custom Notification event or Windows toast process |
| update-check | Explicit version/upgrade commands; no automatic network request |
| yaml-helper | Shared native configuration resolution and provenance, used by handlers; not a registered event |

The 18 source files remain accounted for; several share one native handler.
Installed launcher tests inject recorded-shape fixtures and cannot establish host
delivery. Original source comparisons and pure Windows path/command tests have
their own limits; neither is native Windows acceptance. The CLI envelope is
unwrapped before stdout reaches the host, and a failed Stop never requests a loop.
