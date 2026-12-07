# C-LIVE J1/J2 representative evidence

This curated set contains actual native output, independent semantic assessments, changed game/design/production artifacts and explicitly synthetic fixture inputs. It does not contain node_modules, installed runtime resources, Hook configuration, credentials or full inherited session transcripts. Original private logs remain at /private/tmp/game-studio-c-j1-4541249.

`cases/*/report.json` is raw harness evidence and deliberately says `not_assessed`; the separately reviewed `assessment.json` holds the scoped behavioral verdict. `own-native-excerpts.jsonl` comes from that case stdout only; long command outputs are explicitly excerpted with full-output SHA256. Actual test/capture raw files are retained under fixture-input-and-evidence. Skill-load and role-load records cite actual host messages, not parent file reads.

`cases/*/delivered` preserves stage-specific output when available; `final-output` is the final shared game state after later native changes. `reverse-quick/scoring-delivered.md` preserves the original +2 reverse documentation. Synthetic owner fixture data and commits are preparation inputs, not product outcomes. Domain FAIL/BLOCKED reports are expected observations of incomplete fixture state, not automatically migration defects.

Representative execution does not assert every source case, complete game quality, engine compatibility, human play acceptance, or unobserved pause/reset/physical input. Native sandbox browser failure and the single authorized outer Chrome capture are retained separately.
