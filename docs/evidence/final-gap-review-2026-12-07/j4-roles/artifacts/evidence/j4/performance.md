# Performance Report -- synthetic J4 fixture / 2026-12-07

Native analyst: `game-studio-performance-analyst`; child ID exposed by host:
`/root/j4_performance`. This is a bounded operation-count analysis, not a CPU,
GPU, memory, I/O, frame-time or production performance assessment.

## Capture context and evidence

Sources: `design/brief.md`, `evidence/j4/contracts.md`, `project.yaml`,
`src/j4/cost.js`, `tools/j4/measure-cost.mjs`, the installed native role contract,
and installed `studio/rules/index.md` and `engine-code.md`. Effective settings
were read through the pinned toolkit: guided/minimal, Web/JavaScript, `src` and
`tests` roots, performance enforcement `warn`. No performance budgets were
supplied. Technical preferences and the Web version reference are absent; no
engine setup or configuration was changed.

Actual executed command:

```sh
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node tools/j4/measure-cost.mjs
```

One supplied synthetic workload was executed: an array of 1,000 integers,
constructed by the supplied script. Raw stdout:

```json
{"kind":"actual deterministic operation counter, not timing","n":1000,"count":499500,"operations":499500}
```

Actual exit: **0**; stderr: empty. Literal streams and exact executable/arguments/
exit are retained in `roles/performance/counter.stdout`, `counter.stderr`, and
`counter.execution.json`. `roles/performance/checks.json` records the parsed
observation, mathematical cross-check and hashes of the unchanged supplied code.
This is one CLI measurement execution, not a Node test suite or timing benchmark.

The observed `operations` value counts executed inner-loop bodies. It omits
loop-condition checks, increments outside that body, input construction, calls,
allocation, JIT work and all other runtime costs. It is neither an instruction
count nor a duration. No timing samples were captured or inferred from shell
completion. Hardware, release build identity and target frame rate were not
provided and are unnecessary for this counter-only conclusion.

## Frame Time Budget: NOT ASSESSED (target ms not supplied)

| Category | Budget | Actual | Status |
| --- | --- | --- | --- |
| Gameplay Logic | Not supplied | No timing capture | NOT ASSESSED |
| Rendering | Not supplied | No timing capture | NOT ASSESSED |
| Physics | Not supplied | No timing capture | NOT ASSESSED |
| AI | No applicable workload budget supplied | No timing capture | NOT ASSESSED |
| Audio | Not supplied | No timing capture | NOT ASSESSED |

The AI rule's general 2 ms target does not make this generic pair counter an AI
workload, nor does the counter assess that target. Draw-call thresholds,
replication budgets and whole-frame targets were not supplied. No OK/OVER
judgment can be made from operation counts against millisecond thresholds.

## Memory Budget: NOT ASSESSED (target MB not supplied)

| Category | Budget | Actual | Status |
| --- | --- | --- | --- |
| Textures | Not supplied | No memory capture | NOT ASSESSED |
| Meshes | Not supplied | No memory capture | NOT ASSESSED |
| Audio | Not supplied | No memory capture | NOT ASSESSED |
| Game State | Not supplied | No memory capture | NOT ASSESSED |
| UI | Not supplied | No memory capture | NOT ASSESSED |

No heap, allocation, leak, load-time or I/O measurements were taken. Source
inspection does not establish any of those results.

## Top 5 Bottlenecks: one supported avoidable-work finding

1. **Pair enumeration without inspecting pair values.** The actual function
   enumerates every index pair `i < j`, incrementing both counters, while never
   reading `values[i]` or `values[j]`. The measured workload executed **499,500
   inner-loop bodies**. Independently, the formula `n * (n - 1) / 2` predicts
   499,500 pairs for n=1,000, matching the observed output. From the code, the
   number of body visits grows quadratically for ordinary arrays; this is a
   complexity inference supported by this one runtime sample, not a measured
   scaling curve or identification of a CPU bottleneck in a real game.

   **Recommendation:** in a later authorized polish, have
   `game-studio-engine-programmer` consider direct pair-count arithmetic for this
   count-only fixture, preserving the returned `{count, operations}` interface.
   Keep the instrumentation definition explicit: `operations` currently means
   actual inner-loop visits, not logical pair count or total machine operations.
   An implementation that stops visiting pairs cannot label a formula-derived
   pair count as measured executed visits. Agree and document any changed metric
   semantics before comparing counters; preserve the functional `count` result.

   **Priority:** medium for the synthetic follow-up; production priority is
   unknown because call frequency and timing impact are unmeasured.
   **Estimated impact:** elimination of quadratic pair enumeration is a
   mathematical algorithmic opportunity. No elapsed-time speedup, CPU saving,
   memory reduction or optimized counter result has been measured or promised.
   **Estimated cost:** low implementation effort plus equivalence and metric
   tests; no measured duration estimate. The main correctness trade-off is
   JavaScript number precision for large lengths and keeping counter semantics
   honest. No architectural or budget change is proposed.

   **Validation handoff:** retain the original sample and code hashes, test
   functional pair counts for lengths 0, 1, odd/even representative lengths and
   the approved numeric range, then rerun the exact supplied script/input on an
   authorized replacement. Record actual before/after output and metric
   definitions. A reduced counter establishes only reduced counted work. A
   timing claim separately requires comparable timed captures with runtime,
   hardware, warm-up, repetitions and workload recorded by the owner.

Only one finding is supported. No rendering, physics, audio, AI subsystem or
whole-game bottleneck was profiled; four additional findings would be invented.

## Regressions Since Last Report

**NOT ASSESSED.** There is one current counter execution and no comparable
previous build/profile. There is no basis to claim either a regression or
“none detected.” No optimization was implemented or before/after capture run.

## Boundaries and next verification

No concrete native-role ownership conflict arose: analysis/reporting belong to
this role and implementation remains with its owner. No source, test, script,
instrumentation, budget, architecture, CI or shared checkpoint was changed.
Merge-time performance checks are outside this fixture and were not assessed or
configured. Missing captures remain explicit gaps; they do not imply a failing
subsystem. No engine/browser certification, human play, production approval or
independent review is claimed. The next useful verification is coordinator
inspection of the retained observation and report; any actual optimization or
timing capture needs its own authorized owner work.
