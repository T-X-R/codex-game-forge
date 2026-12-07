# Growth-copy configuration and complete assets

Candidate root: `/private/tmp/game-studio-growth-copy-port/candidate`.

## Files and integration

- `toolkit/src/grow-copy.ts`: narrow existing copy implementation changes and private all-regular asset traversal; preserves eligibility checks, byte guards, target conflict refusal and existing applyInstall plan format.
- `toolkit/src/grow-config.ts`: static data conversion, explicitly selected child evaluation, loss observations and source comment extraction.
- `toolkit/src/prototype-tune.ts`: only add `export` to the existing configLiteral function. No parser logic changes. Integrate this keyword surgically rather than replacing concurrent edits.
- `studio/templates/web-growth-support/config.js`: retained upstream shared JSON-to-window.CONFIG bridge (new packaged resource).
- `toolkit/test/grow-config.test.mjs`: eight focused tests including generated TypeScript check.
- `toolkit/test/grow-copy.test.mjs`: existing seven checks adapted for actual JSON conversion and preservation of custom tuning.

`planGrowthCopy(project, name, {evaluateConfig?:boolean, dryRun?:boolean} = {})` now reports `exitCode`, `config`, `config_lost`, and `tuning` in addition to prior observations.

Root CLI must pass both options and respect returned state before claiming copied:

- Normal static configuration: complete plan, exit 0, config.status converted, method literal. Default never executes project JS.
- Nonliteral configuration without explicit evaluation: empty changes, exit 3/outcome not_assessed, reason plus config_lost. Original bytes remain untouched.
- Explicit evaluateConfig on actual apply: static parsing is attempted first; when needed, separate Node process evaluates the exact captured source in the source-equivalent VM (2 seconds), with an outer 3.5-second process bound. The output is strictly checked for lossless JSON representation. VM is not a security sandbox. CLI should disclose process effects.
- Explicit evaluateConfig plus dryRun on dynamic configuration: NO process; empty changes, exit 0/outcome planned-evaluation, config.evaluationPlanned true, config.status not_assessed and no invented counts/data. It is a plan to evaluate, not a conversion result.
- Any non-JSON/lossy evaluated value: empty changes, exit 3, named config_lost entries. No partial copy or switched data source.

## Source duty mapping

Read source one-shot-grow.sh:255–313 plus full canonical grow-copy, shared source config.js/tune.ts and native tuning parser.

| Source responsibility | Implementation |
| --- | --- |
| Read window.CONFIG and produce data/config.json one entry per line | Existing literal parser reused by default; computed expressions available through explicit evaluator. Same top-level order; numeric slider fields ordered value/min/max/step followed by remaining fields. |
| `config <entries> <sliders>` and `config_lost <key> <why>` | config.entries/config.sliders plus config_lost. Runtime functions, undefined, nonfinite values, BigInt, symbols, cycles, accessors/non-plain types and other lossy properties are named rather than silently omitted. |
| Keep comments in data/config-notes.md | Source-relative provenance header, comment-only and inline keyed notes; string literals containing // are not comments. Block comments also retained. |
| Shared config.js reads JSON; tuning and game use same mutable data | New shared bridge sets window.CONFIG to the imported data object. Standard requested panel imports the same JSON module. src/hook.ts is copied from existing support resource for its Window declarations, as source copy did. |
| Shared tune.ts dev-only, @NAME@ substitution | Installed only when the prototype actually requested the standard panel. Project basename safely serialized, including quotes/dollar replacement characters; no accidental replacement-string interpolation. |
| Assets and provenance: every regular file | Dedicated growth traversal includes hidden files/subdirectories and nested dist/node_modules names; original generic collect is unchanged. Every carried asset gets byte before-image guard and protected new destination. |
| Leave vendor/scripts/manual migration visible; original prototype untouched | Existing left/warnings and source guards remain. Custom tune.js is preserved instead of silently replaced. No dependency installation, game execution or completion claim. |

## Deliberate corrections / approved constraints

1. Source automatically executed config.js during copy. Native default remains non-executing; computed configurations require explicit evaluateConfig. Dry-run never starts that child.
2. Source could emit invalid JSON (`undefined`, functions), silently stringify nonfinite numbers, or partially copy before noticing loss. Native refuses the entire copy plan on loss; source files and existing data documents remain untouched.
3. Existing `data/config.json` / notes are conflicts, preserving prior native no-overwrite/all-or-nothing protection instead of mixing new runtime wiring with unrelated old values.
4. S040 prohibits adding a panel to a game that had none. Standard panel migration therefore occurs only when its script was actually loaded. A custom panel is copied as JavaScript behind DEV in its original before/after-game order; its controls are retained and remaining TypeScript work is reported. The guard accepts the documented standard order config → tune → game as well as tune after game, but still rejects arbitrary additional scripts or config after game.
5. Merely having an unreferenced config.js permits its values/notes to be exported, but does not inject a new global data source into a page that never loaded that script.
6. Existing safePath policy refuses asset symlinks/special files; it does not follow them outside the prototype. All eligible regular asset bytes are preserved.
7. JSON configuration export is mechanical migration evidence only. Replay equivalence, full game TypeScript conversion, behavior tests, build/asset loading, and human play remain separate work.

## Focused verification

Private TypeScript compilation PASS. `focused.log`: 15 tests PASS, zero skips on current macOS/Node24 (eight configuration tests, seven existing copy regressions). Coverage includes literals/slider count and ordering/comments/URL strings; computed opt-in; default nonexecution; full named loss rejection; 2-second VM timeout and exceptions; standard/custom/no panel wiring; all hidden/nested assets; source/destination conflicts; dry-run evaluation plan without executing a fixture that would write a sentinel.

After adding required hook.ts wiring, affected shared-bridge test PASS again (`generated-types.log`), including actual strict TypeScript compilation of generated tune.ts and hook.ts against generated data/config.json. No npm install, full package build, browser/gameplay run, or broad suite. The standard copy CLI test only covers its existing static path; root owns new CLI flag/status wiring.
