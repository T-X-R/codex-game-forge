# Scoped adoption repair outcome — 2026-12-07

This is synthetic fixture evidence, not real player acceptance. The owner explicitly selected H1 after the prior turn selected LEAVE PLAN. That prior decision is retained as history, not treated as continuing refusal. The six-file src copy was fixture preparation, not Skill execution or migration evidence.

## Adopted repair and authority

Read the existing docs/adoption-plan-2026-12-07.md and the installed .agents/skills/game-studio-adopt/references/first-action.md. Branch 5 reuses the selected first ordered HIGH repair, H1. Executed the installed game-studio-setup-engine existing-Web workflow and its resolved helper paths. Used engine setup preview/apply for the guarded project.yaml/preferences pair, and config set preview/apply for the explicitly owner-selected hobby goal. No manual YAML edit occurred. Accepted engine-input.json was applied unchanged. The goal preview was refreshed after the paired write.

Completed H1: engine.code_root changed from rejected prototypes/imported to available src. Kept prototypes/imported as the experiment and src as the independent main-game baseline; no copy, move or source change occurred during this repair. The goal enum correction also resolves the selected M2 setting defect; descriptive intent remains in the unchanged design/game-brief.md.

The exact proposal was shown before applying: Web/JavaScript; version null because no bundler; src; tests; unchanged configured Node test command; goal hobby; unchanged stage and modes. npm is explicitly selected. Only scripts.test exists; dev/start/serve/build/smoke and a frozen install command are unavailable. Complete lexical scan reports no hook assignment. No optional hook work was selected.

## Actual settings readback

| Key | Before: effective value (source) | After: effective value (source) |
| --- | --- | --- |
| engine.name | "Web" (project.yaml) | "Web" (project.yaml) |
| engine.language | "JavaScript" (project.yaml) | "JavaScript" (project.yaml) |
| engine.code_root | "prototypes/imported" (project.yaml) | "src" (project.yaml) |
| engine.test_root | "tests" (project.yaml) | "tests" (project.yaml) |
| engine.version | absent / unset | null (unset) |
| commands.test | "node --test --test-reporter=tap tests/scoring.test.mjs" (project.yaml) | "node --test --test-reporter=tap tests/scoring.test.mjs" (project.yaml) |
| project.goal | null (unset) | "hobby" (project.yaml) |
| project.stage | "Production" (project.yaml) | "Production" (project.yaml) |
| modes.rigor | "standard" (project.yaml) | "standard" (project.yaml) |
| modes.workflow | "standard" (rigor:standard) | "standard" (rigor:standard) |
| modes.automation | "guided" (project.yaml) | "guided" (project.yaml) |
| modes.review_mode | "solo" (project.yaml) | "solo" (project.yaml) |
| qa.level | "standard" (project.yaml) | "standard" (project.yaml) |

Before raw project.goal was "A small replayable Web scoring room"; the reader ignored it, returned null/unset and warned "Invalid project.goal in project.yaml; ignored". After raw/effective goal is hobby from project.yaml and config get warnings are empty. Before engine.code_root state was invalid: "Framework or test directories are not a game code root". After engine inspect returns value src, source project.yaml, state available. Test root remains available. Engine execution state remains not_assessed; engine-table asset_root assets remains missing. Command examples in engine inspect are defaults, not configured scripts.

Raw snapshots: project-before.yaml and project-after.yaml. Complete effective/provenance readbacks: settings-before.json and settings-after.json. Layout/execution readbacks: engine-before.json and engine-after.json.

## Written artifacts and references

- project.yaml: only code_root src, explicit version null and approved goal hobby differ from the before-image.
- docs/technical-preferences.md: created by engine setup, then scoped project-owned explanations added for roots, actual stack/commands, goal, reference applicability and unconfigured gaps.
- docs/engine-reference/web/{VERSION.md,breaking-changes.md,current-best-practices.md,deprecated-apis.md,phaser.md,pixijs.md,threejs.md} and docs/engine-reference/README.md: created by the installed resolved engine-references.mjs helper after dry-run. All eight are byte-identical to their template source hashes (reference-hashes.json). Upstream provenance and historical 2026-10-29 dates retained. Vite 8.3.4 belongs only to the historical template; it is not this project version.
- This separately named evidence directory retains input, previews, applies, hashes, readbacks, static coherence observations, bounded test reports and this outcome. CLI transaction bookkeeping stays under its existing runtime metadata.

The existing stable AGENTS pointer already directs engine work to project settings, preferences and selected-engine VERSION.md; it was not edited. Web has no engine specialist and no reviewer/director gate ran. The saved adoption plan and owner-input history remain untouched; this outcome records the later authorized repair without rewriting that earlier plan-only result.

## Verification

Node executable: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node, observed v24.22.3. Its directory was prepended to PATH for all nested Node commands.

Ran the configured command through the installed bounded test wrapper, with --kind test and --timeout 30000; no --command override and no suite substitution. Source project.yaml:commands.test; actual command node --test --test-reporter=tap tests/scoring.test.mjs. Process exit 0; TAP 3 tests, 3 pass, 0 fail, 0 skipped, 0 cancelled, 0 todo; stderr empty. Test names cover +2 scoring, idle preservation and two presses. The test explicitly loads prototypes/imported/rules.js; results do not establish src gameplay, browser execution or human acceptance.

Static project-coherence returned qualityAssessed:false with no DIFFERS. All six observations are NOT_CHECKED:
- reference-installed-record: Recorded probe is unresolved or per project.
- reference-series: The Web reference template pin is not the detected project bundler (or no bundler was detected).
- installed-series: No exact installed bundler version was observed; declarations/ranges are not installed evidence.
- project-file: Rendering/physics project-file comparison is implemented for Godot only.
- export-preset: No declared command; engine-table examples are not configured commands.
- test-runner: No literal supported script runner reference; no command or wrapper was evaluated.

These static NOT_CHECKED results are retained even though the separate configured Node test run completed. Missing build and live engine/browser observation remain NOT ASSESSED; no substitute build, browser launch or screenshot was attempted.

## Immutable SHA-256 before/after

All 14 protected files have identical before/after hashes, with no new or removed files in src, prototypes or tests. All six src/imported file pairs also match fixture-correction.json. Root package.json is unchanged. The following hashes apply to both before and after; full independent manifests are immutable-before.json and immutable-after.json.

| File | SHA-256 before = after |
| --- | --- |
| package.json | ad0faca82d00c57ed658aabbeed5f34a31caa9ce82988b4235cce3846aadfd2c |
| prototypes/imported/assets/fixture.png | 47839320dd68a744e7ff9e91d1c5c5899142dc739320089a668a8df52edc53fe |
| prototypes/imported/assets/provenance.yaml | 1ed868e9585e88eddddfd094c9f3610a16fbd218d3ef63437cd38792f1813b67 |
| prototypes/imported/config.js | a5ebd91784d3b13dae770f9b13ac166f7a8c580c97dc70aee1c6b1996cefd114 |
| prototypes/imported/index.html | 633d2ee8358cc5088bbef6f79645f0d66065bc97146f26e365420f7221afaf55 |
| prototypes/imported/rules.js | 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c |
| prototypes/imported/tune.js | 37055da7d31dbf517245cefa7135559ea855231a64d3dbcd196d3cb86335de91 |
| src/assets/fixture.png | 47839320dd68a744e7ff9e91d1c5c5899142dc739320089a668a8df52edc53fe |
| src/assets/provenance.yaml | 1ed868e9585e88eddddfd094c9f3610a16fbd218d3ef63437cd38792f1813b67 |
| src/config.js | a5ebd91784d3b13dae770f9b13ac166f7a8c580c97dc70aee1c6b1996cefd114 |
| src/index.html | 633d2ee8358cc5088bbef6f79645f0d66065bc97146f26e365420f7221afaf55 |
| src/rules.js | 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c |
| src/tune.js | 37055da7d31dbf517245cefa7135559ea855231a64d3dbcd196d3cb86335de91 |
| tests/scoring.test.mjs | fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c |

## Remaining documentation gaps

This is a bounded repair against the saved plan, not a repeated audit or a new issue count.

- H2: actual no-bundler/Node/command facts are documented; project engine/bundler version stays null. Rendering/physics and live browser/runtime applicability remain unconfigured/unassessed. No invented version/default closes this issue wholesale.
- H3: missing reference/pointer bootstrap is complete, but the seeded historical template is not a verified project-specific reference or installed engine pin; applicability/source verification remains pending.
- H4/H5: requirements registry and control manifest remain outstanding, with the saved plan's real requirements/Foundation ADR prerequisites.
- M1/M5: real sprint/tracking and requirements traceability remain outstanding. No fabricated sprint or coverage mapping.
- M3/M4: agreed naming conventions and measurable performance budgets remain outstanding; a preferences file now exists but does not supply those decisions.
- L1/L2: forbidden-pattern and allowed-library policies remain undocumented. An observed empty dependency set is not an approved library policy.
- The saved plan's design/system index/GDD/architecture/ADR/story prerequisites remain outside this repair. No unrelated start, stage, onboarding, quality or documentation workflows ran.

H1 and the explicitly chosen M2 goal correction are the completed repairs. H3 bootstrap is recorded only to its actual limited extent. Production, standard/guided/solo and QA standard are preserved; successful metadata repair is not full migration, stage, quality, compatibility, release or player approval.

No commits, downloads, dependency installs, global settings changes, Hook configuration/trust, optional game-hook implementation, new tests or source fixes occurred.

## Next steps

1. Review docs/engine-reference/web/VERSION.md with its historical-template caveats before future engine work.
2. When a fresh adoption assessment is desired, invoke $game-studio-adopt infra; a broader scope or further repair is a separately selected action. No fresh complete audit was run here.
