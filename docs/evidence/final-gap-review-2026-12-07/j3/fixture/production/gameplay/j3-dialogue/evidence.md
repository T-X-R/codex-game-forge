# Retained execution evidence

Actual author: native `game-studio-gameplay-programmer`, `/root/j3_gameplay_dialogue`; inherited model/effort. All runs used the installed runtime and required Node24 executable. No browser/install/network/commit/global setting or checkpoint action ran.

Exact focused invocation (OUTPUT differs for each retained run):

```sh
node24 .game-studio/run.cjs test --command 'node24 --test tests/dialogue-model.test.mjs' --output production/gameplay/j3-dialogue/OUTPUT --json
```

| OUTPUT | Actual result | Test-process exit | Runtime exit | Evidence |
| --- | --- | --- | --- | --- |
| failing-before | 11 tests; 0 pass, 11 fail, 0 skipped; actual missing adapter assertion before module/index implementation | 1 | 5 | original stdout.log, empty stderr.log, report.json |
| passing-after | **FAILED intermediate attempt despite directory name**; 11 tests; 9 pass, 2 fail, 0 skipped | 1 | 5 | original stdout.log, empty stderr.log, report.json |
| passing-final | 12 tests; 12 pass, 0 fail, 0 skipped/cancelled/todo | 0 | 0 | original stdout.log, empty stderr.log, report.json |

The intermediate branch tests incorrectly expected five state events for four committed transitions (open/select/advance/advance). Their expectation was corrected to four; no fake initial event was introduced. One additional dismissal-from-every-phase/reopen test was added before final execution. Every original failure artifact remains intact; directory naming does not override report results. Final unchanged code was not retested for reassurance.

Coverage: both exact existing writer-key branches and three spoken lines; shared close and inactive resolution; malformed and phase-invalid actions; duplicate/no-op rejection; pause preservation across every phase; paused rejection/safe dismiss; dismissal from every active phase without score/health effect; detached frozen snapshot/choice/ack/event records; event/direct-handler equivalence and no model UI/audio events; explicit active-play opening; real existing restart/reset input; fixed 1/60 step and idle0; valid Space +2 and repeat suppression; active-dialogue/paused/queued-edge score suppression; exact true-only legacy label suppression. Actual game and module source execute under controlled Node VM DOM/event/canvas/audio/clock adapters. No real browser/physical/human claim follows.

Read-only installed runtime commands `--help`, `config get --json`, `config get engine_row --json` and `test --help` exited 0. Root resolution returned `src`, `tests`, `assets`; Web/JavaScript and minimal workflow from project settings. No configuration was changed.

`before-hashes.json` and `after-hashes.json` retain actual SHA-256 bytes. Post-check exited 0 and confirmed:

| Protected path | Identical before/after SHA-256 |
| --- | --- |
| src/rules.js | 73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c |
| tests/scoring.test.mjs | fb4d30dc04e3f656a151704f29bd357fffe0419874dfc69c308ad83959b1273c |
| src/config.js | a5ebd91784d3b13dae770f9b13ac166f7a8c580c97dc70aee1c6b1996cefd114 |
| src/room-audio.js | 19acf11348d1a129260a7ca7c709ff6df45190bab530143dab0ca622eb42529a |
| design/narrative/dialogue/courier-room.md | f56103b011fd2e6df52dca42c2ad9c037b23e3425441568d9ed0e6cb48595246 |

Index changed only for the authorized script include, model initialization/event bridge, internal reset coordination, dialogue Space guard and exact active-HUD marker draw guards. Other paths were never written by this role. Original scoring tests were preserved and not run as an unrelated suite.

Output manifest: `src/room-dialogue.js`; `tests/dialogue-model.test.mjs`; minimal `src/index.html`; this evidence.md; integration-contract.md; before-hashes.json; after-hashes.json; and each of failing-before/passing-after/passing-final containing report.json, stdout.log, stderr.log.

Limitations: spatial encounter triggering is not implemented by this UI fixture. S069's DOM/focus/rendering and actual integrated browser scenario remain with the UI owner. Human/physical/assistive/hearing/translation/fun acceptance and director approval remain unassessed; this result changes no shared acceptance/status record.
