<!-- PROTOTYPE - NOT FOR PRODUCTION
Question: Do two new inputs yield six points regardless of idle count?
Date: 2026-12-07
-->
# Score gain experiment

Status: concluded. This isolated pure-JavaScript experiment tests the hypothesis that two new inputs separated by any finite number of idle frames yield six points under the observed approved +3 rule.

Findings: 6 concrete idle-count tests passed, each with three identical repetitions; the deliberate +2 control produced 4 instead of 6 and failed its numeric assertion. Technical answer: YES. See [SPIKE-NOTE.md](SPIKE-NOTE.md) for provenance, original command/results, limitations and the narrow mechanics recommendation.

From the game root, the actual experiment command was:

```sh
export PATH=/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:$PATH
/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node prototypes/score-gain-spike/run-experiment.mjs
```

The runner creates `results/` exclusively and refuses to overwrite retained evidence. The original run is preserved; to repeat a case without writing evidence, run the test directly using the command arguments retained in `results/*.command-result.json`. No dependency installation, browser, engine, game-module import or package promotion is involved.
