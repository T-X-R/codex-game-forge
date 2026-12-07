# Capture replay contract completion — private candidate

Three-file patch: narrow `toolkit/src/capture.ts` delta against canonical snapshot after self-check/growth integration, plus new focused test and protocol fixture. No other shared modules, command handlers, docs, generated files or source inputs changed. Root owns CLI/docs integration.

## API additions / CLI proposal

Existing capturePrototype options remain compatible. New options:

| API | Suggested CLI | Contract |
|---|---|---|
| press?: string | --press KEY | Requires quietFromStep. One event.code, click:x,y or click:text=Words. Driver presses at quiet step, then no further input. |
| capSeconds?: number | --cap-seconds N | Positive finite simulation duration; driver cap query. Unset uses existing driver 600 seconds. This does not replace the wall-clock process timeout. |
| audioSeconds?: number | --audio-seconds N | Nonnegative integer; 0 disables offline render. Driver limit is 120 seconds; both requestedAudioSeconds and effective audioSeconds are recorded, with warning if clipped. For audio>0 virtual-time-budget is 60000 rather than 500, preserving the source wait behavior. Real timeout remains separately bounded. |
| profile?: string | --profile PATH | Explicit project-local directory only; safePath rejects traversal/symlinks, existing non-directory rejects, all ancestor/descendant overlap with source and evidence rejects. Default remains unique temporary profile removed at completion. Explicit profile retained; no global/personal browser profile discovery. |
| size?: string | --size WxH | Default1280x720. Same dimensions validation as pageShot: positive integer 1–16384 pixels per axis. Passed as actual --window-size. |
| cold?: boolean | --cold | Emits cold-player screenshot/change/stopped-working observations only. Detailed state/trace/console rows are withheld from return and saved report; no browser.log is saved in this mode. |
| previous?: string | --previous PNG | Only with cold. Safe project-relative previous screenshot. Missing previous means first. Compare original PNG bytes with current actual screenshot for first/no/yes. Unavailable replay/shot means not_assessed and stoppedWorking:null. |

All new options are validated before side effects. Dry-run returns resolved settings/warnings without executing processes or creating profile/evidence directories. Existing findBrowser/read-only discovery remains; unavailable executable is explicit NOT ASSESSED. Public CLI must still not expose browserArgs; it is an internal test prefix.

Return metadata now records all replay selections also during dry-run, including bot/log distinction (bot => log:null), requested/effective audio and explicit profile choice. coldObservation is null for ordinary capture or {changed,stoppedWorking,reason} for cold. Actual exit5/124/130 remains independent of whether a screenshot was obtainable. Offline audio rows measure generated buffers; they are not human listening or audio-element playback acceptance.

## Retained one-shot-run.sh duties

- source23–26 /166: quiet+single press query, stop/trace unchanged.
- source27 /169: independent bot simulation cap.
- source29–32 /171–177: offline audio query and longer virtual budget; driver itself limits120s and reports measured audio/none/media/failed.
- source33 /172,182: explicit retained browser profile, otherwise fresh isolated profile.
- source38 /182: actual viewport dimensions.
- source188–205: cold shot/change/stopped-working/not-assessed view. Native evidence files also withhold internal-state rows rather than hiding only the terminal display. Changes compare PNG bytes, not a quality verdict.
- source133–135: served import-map games explicitly unassessed by this file-page replay; use actual served workflow separately.
- source142: evidence is not copied into temporary game; original game bytes remain untouched.
- counted uncaught rows are treated as observed errors, not silently successful capture/cold status.

The existing driver is reused unchanged. No new browser framework, copied script runner, network operation, profile migration or automatic installation. Kept-profile reuse alone does not prove game persistence: reload/save behavior and file-origin semantics need actual host evidence. Source helpers' original measurement rows stay available in normal capture; raw logs are preserved in normal mode.

## Actual focused results

Node24: /Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node

- `node node_modules/typescript/bin/tsc -p tsconfig.capture.json`: passed; private tsconfig includes capture plus the actual self-check and grow-replay dependencies to check affected TypeScript contracts.
- `node --test test/capture-options.test.mjs`: 5 passed, no skips. Actual Node subprocess protocol fixture asserts driver query/process arguments, audio wait, profile reuse/default removal, dry-run no writes, path/parameter refusal, PNG first/same/different, hidden-state withholding, unavailable/crash/counted-error distinctions and served refusal.
- Fixture outputs valid PNG containers and synthetic driver rows. This verifies process/observation plumbing only, NOT actual Chromium, human play, audio playback or save persistence.
- No old self-check suite, full package lifecycle, real browser/network or broad matrix rerun.

## Remaining acceptance

CLI flags/help/schema and Skill consumer examples belong to root integration. Real browser kept-profile/save behavior, offline audio measurements, viewport rendering and cold-player observations remain B/C. Do not label these as tested just because the protocol fixture passed. This patch closes the identified implementation contracts, not all project A-READY or final source/host acceptance.
