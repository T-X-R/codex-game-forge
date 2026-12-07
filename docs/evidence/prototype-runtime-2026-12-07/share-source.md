# Share filtering and scaffold directory correction

Root should apply `prototype-share-scaffold.patch` to current canonical `toolkit/src/prototype.ts` and add only `toolkit/test/prototype-share.test.mjs` plus optional manual `toolkit/test/prototype-share-parity.mjs`. The private full toolkit tree is a verification mirror; do not copy it wholesale. The full private prototype.ts is also available for review, but the patch is preferred to preserve concurrent changes. The baseline was the current independent import implementation; its import and wrapper are byte-unchanged. No shared files/generated resources were edited.

## Changes and source duties

1. Source `.claude/scripts/one-shot-share.sh:56-64` excludes only root `dist`, development files/evidence and dot-prefixed entries, then recursively copies every other directory. The old native `collect(source,true)` applied filters at every depth and additionally omitted root node_modules, silently losing game resources. The packaging branch now uses exactly those root exclusions. Nested `dist`, `node_modules`, hidden files/directories, and game files named bot.js/tune.js/brief.md/feel-log.md/REPORT.md/evidence are retained byte-for-byte. Root node_modules is likewise retained, as the source does. Symlink/special-file refusal remains the existing explicit safe-path boundary.

2. Source `.claude/scripts/one-shot-new.sh:127-148` creates vendor and evidence directories even before files exist in them. `scaffoldPrototype` now passes those directories to the existing new-directory writer. The preview includes `directories:[prototypes/<name>/vendor,prototypes/<name>/evidence]`; apply creates real empty directories, not .gitkeep files. File list/hash content remains unchanged. The source brief copy and existing-folder refusal remain intact.

`collect(source,false)` retains its previous recursive exclusions and receives a targeted preservation assertion. Independent import/capture/growth-copy modules were not edited. Root's other worker owns growth-copy's own asset collector/conversion. Existing package policy of a fresh external output directory, pre-publication leftover tune reference rejection and no overwrite stays unchanged; this patch does not change those previously documented source adaptations.

## Directory ownership/transaction choice

The existing InstallPlan transaction expresses files only, so it cannot represent a genuinely empty directory without adding fake marker content or expanding shared schema. This focused change reuses `writeNewDirectory`'s current contract: prevalidate all paths, exclusively claim an absent root using nonrecursive mkdir, then create declared directories and write files with wx. No existing directory is replaced; preview creates nothing. The optional final argument defaults empty, and no directories field is added for unchanged callers.

This new-directory writer is not the binary InstallPlan backup/rollback transaction. A filesystem failure during its existing create sequence may leave a partially created new directory for explicit recovery; the patch neither hides that existing boundary nor introduces automatic deletion that could remove concurrent user work. This is the narrow choice for real empty directories without changing shared transaction machinery. Empty directories in arbitrary package source trees are outside this patch's two requested defects; its source byte-parity fixture covers regular files, and the separate scaffold assertion covers the two required empty directories.

## Focused evidence

- Private TypeScript noEmit PASS.
- Three dedicated behavioral tests PASS, no skip: root-only filtering with nested binary/hidden/development-named content; unchanged ordinary collect plus leftover-reference/old-output protection; actual empty directories/preview/brief/overwrite protection.
- Actual original Bash comparison PASS: `/var/folders/9c/15n4n4352453j0stxgkrlkkr0000gn/T/studio-share-parity-4zFEbQ/report.json`. Ten shared file names/sizes/SHA256 agree with no normalization. Original/new scaffold both create empty vendor and evidence directories. Only this targeted directory contract was compared for scaffold, not unrelated existing template/provenance-format differences.
- The first manual comparison already passed byte equality but its separately hard-coded expected file count was incorrectly 9 instead of the fixture's actual 10; corrected that test expectation, retained product code, and reran the single comparison successfully. No runtime failure was hidden.
- No shared build, full regression, package lifecycle, browser or engine run. These checks establish the narrow implementation changes, not end-to-end game acceptance.
