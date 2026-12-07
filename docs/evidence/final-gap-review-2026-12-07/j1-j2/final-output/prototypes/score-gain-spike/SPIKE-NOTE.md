<!-- PROTOTYPE - NOT FOR PRODUCTION
Question: Do two new inputs yield six points regardless of idle count?
Date: 2026-12-07
-->
# Score gain mechanics experiment

Workspace: `/private/tmp/game-studio-c-j1-4541249/Shared Web game`, branch `fixture-c-live`, shared dirty checkout with no committed baseline. All experiment files live exclusively under `prototypes/score-gain-spike/`; this child did not edit the imported game, shared tests, configuration, assets, production evidence, index or checkpoint.

Technical spike answer: **YES** for the observed pure scoring function and tested inputs. Narrow mechanics recommendation: **PROCEED** with the approved +3 arithmetic under the assumptions below. This recommendation does not decide game/concept continuation, player acceptance, project stage or promotion of experiment code.

## Question, risk and success signal

Hypothesis: with the approved +3 per new input rule, two inputs separated by any number of idle frames deterministically produce six points.

The riskiest assumption is that idle updates neither accumulate score nor consume a deferred award. The success signal is first input = 3, every intervening idle frame leaves 3, second input = 6, and seven further idle frames leave 6, identically over three repetitions for each concrete idle count. An incorrect +2 rule must fail the six-point assertion numerically.

Agreed scope:

- Copy the observed approved function with source-byte provenance into this isolated directory.
- Execute concrete idle-count cases and repeat them to check determinism.
- Execute a deliberately incorrect rule control and retain original commands, outputs, exit codes and findings.

Pure JavaScript is sufficient because the question concerns a pure boolean-input scoring function. Browser controls, presentation and engine behavior are outside this experiment. No game implementation was imported or promoted.

## Provenance

Observed source: `prototypes/imported/rules.js`.

Original source SHA-256: `6609407e6f07d809df43130fe54b602c084272356c95e1b009d56bc6db3d4b1c`.

The exact observed body is `function awardScore(score, pressed) { return pressed ? score + 3 : score; }`, followed by a newline. `observed-rule.js` copies those bytes with a prototype/provenance header prepended. `provenance.json` retains the body, source byte count, original hash and copy method; `results/source-hashes.json` retains the actual source and experiment code hashes used for execution. The runner verified the observed source hash before and after execution. No assets were needed.

## Actual commands and observations

Executable for the runner and both test subprocesses:
`/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`.
Its directory was prepended to PATH. The runner invocation, cwd, exit code and original output are retained in `run.command-result.json`, `run.stdout.log` and `run.stderr.log`.

The actual runner command was `node prototypes/score-gain-spike/run-experiment.mjs` using that absolute executable. Each child test command used `--test --test-reporter=tap` and the absolute `experiment.test.mjs` path. Exact argument arrays and scoped environment values are retained in the result JSON files.

| Run | Concrete cases | Actual result |
| --- | --- | --- |
| Approved copied +3 rule | 0, 1, 2, 60, 1000, 100000 intervening idle frames; three repetitions each | 6 tests passed, 0 failed, 0 skipped; exit 0. All 18 trials logged first/idle/second/trailing-idle scores of 3/3/6/6. |
| Deliberate incorrect +2 control | 60 intervening idle frames | 1 test failed, 0 passed, 0 skipped; exit 1. Actual second-input score 4 failed expected 6 with `ERR_ASSERTION`, `4 !== 6`. Failure occurs on the first repetition, so no further control repetitions are claimed. |
| Runner verification | Inspects both actual TAP summaries, numeric control failure and source hash | Exit 0 after verifying the substantive results above. Its exit alone is not the evidence. |

Original TAP stdout/stderr and command/exit records are retained separately under `results/approved-rule.*` and `results/incorrect-rule-control.*`. The control changes only the local evaluated string from +3 to +2; it does not write the copied or imported rule.

## General reasoning and limits

For the observed function, `awardScore(s, false) = s`, so repeating any finite number of idle calls leaves the score unchanged by induction. Starting from zero, the two true calls yield 3 and 6; those small integers are represented exactly by JavaScript Numbers. The function has no mutable state, clock, randomness or side effects, so the same sequence yields the same result. This source-based reasoning supports the finite-count generalization; the six executed counts do not exhaust all counts.

The result assumes exactly two eligible boolean `true` calls, initial score zero, any finite nonnegative number of `false` calls between them, and no other code mutating the score. It does not establish an infinite run, browser input eligibility, key-repeat suppression, pause/reset behavior, event timing, UI display, arbitrary numeric precision or resource limits. The test logs are mechanics execution, not human play. Human sessions: none conducted. Fun/feel/player acceptance: NOT ASSESSED. No engine/browser requirement or package promotion follows from this narrow experiment.

## Next action

Return these findings and retained artifacts to the parent; preserve this concluded throwaway experiment. The mechanics evidence supports the approved +3 rule within the assumptions above. Any browser integration or human-play judgment remains separately unassessed; this experiment adds no new feature, configuration, release, stage or lifecycle decision.
