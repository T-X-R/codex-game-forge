# Planned content, file candidates and input availability

These commands return observations, not game quality or release verdicts:

```sh
node .game-studio/run.cjs content registry --json
node .game-studio/run.cjs content found --files --json
node .game-studio/run.cjs content band 3 10 --json
node .game-studio/run.cjs content gap --input production/content-counts.tsv --json
node .game-studio/run.cjs inputs check design/gdd 'src/**/*.ts' --json
```

`content registry` counts named entities/items and reports deprecated/status,
duplicate-name and source-section facts from the existing registry parser. Missing
or unreadable coverage is unknown, not zero. `content found` scans the configured
engine's real roots; `--engine` explicitly selects another supported scan. Its
six categories and optional per-file rows are approximate file inventories.
Inspect `complete` before using totals; `observedFound` is a lower bound when
some files could not be read. One file can define many entities or only editor UI.

`content band FOUND SPECIFIED` uses exact integer boundaries and a truncated
one-decimal percentage. A zero specified denominator has no band or percentage.
`content gap` reads TSV columns system, type, specified, found in order, retaining
excluded-row reasons. Use `--input -` for explicitly piped UTF-8 input without
writing a report. Counts are decimal strings for exact arithmetic. Row `netGap`
is signed specified-minus-found; row `gap` is nonnegative shortfall. Total `gap`
is the signed net sum, while `unbuilt` adds positive shortfalls so surplus in one
system cannot conceal another's missing content. Neither statistic sets priority.

`inputs check` observes supplied literal paths, directories and simple glob
patterns. Quote globs so the toolkit receives the declared pattern. `--from FILE`
or `--from -` appends a spec list after positional inputs, skipping list comments
and blank lines. Order and duplicates remain visible. FOUND means observed
non-whitespace bytes, EMPTY means existing empty/whitespace content, and ABSENT
means the target is missing. UNASSESSED retains unreadable or unsafe scope.
Known positive content can be FOUND with incomplete coverage and unknown match
count; read `complete`, `observedMatches` and the actual input denominator.

All paths stay in the selected project; symlinks are not followed. These commands
do not execute the observed files or return their contents. Complete observations
use exit 0 even when a declared input is absent; that is not approval to proceed
without required inputs. Incomplete/no-data observations use exit 3; invalid
registry layout or no scan roots uses exit 4. A gap table with some valid rows
can return exit 0 while listing excluded rows. The invoking workflow owns the
semantic assessment and must retain those limitations. Explicit text inputs are
bounded to 8 MiB and must be valid UTF-8.
