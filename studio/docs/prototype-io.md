# Prototype import, references and ZIP delivery

Run through the pinned project launcher, `node .game-studio/run.cjs`.

## Bring in original bytes

`prototype inspect <source> [name] --json` classifies a single HTML file, game
directory, engine export or existing Web project. `prototype import <source>
[name] --dry-run --json` previews the selected destination, every file hash/size,
omissions and files over 50 MiB. Apply without `--dry-run` within the agreed scope.
The source stays unchanged. A single page becomes index.html; game files go to
prototypes/name, engine exports to references/name. Web projects with package.json
use the setup-engine adoption route. The importer keeps hidden files and nested
dist assets, excluding only .git, node_modules and the reported OS metadata files.
Unsafe entries are refused, not silently dropped.

Game copy and tracked .gitattributes preservation use one recoverable transaction.
The result proposes Git arguments but creates no commit/tag or Git repository.
Reuse existing authorization for that consequential baseline action. Commit only
the intended imported paths and attributes, then run `prototype verify <name>
<source> --json`: it checks raw blobs in baseline/name against the source bytes.
Nested/global attributes and filters can change Git storage; verify actual blobs.
Never move an existing tag or repair the original to make a comparison pass.

`prototype record <name> <source> --dry-run --json` previews missing provenance
and door records after checking copied bytes; existing source/user records stay
intact. Apply within scope. These records do not manufacture origin licences,
baseline commits or play observations. Add actual observed findings separately.

`prototype baseline-capture <name> --start 'Enter' --play 'ArrowRight:1 wait:1'
--json` uses four fresh temporary copies/profiles: first screen, after start, then
10 and 30 seconds of play. Supply actual controls, not these example defaults.
`--check` reuses recorded inputs and compares new observations to the baseline;
later checks require a new `--output`. Missing browser/data stays unassessed.
The general `capture` command also accepts `--stop-steps` for fixed-step stopping.
Observed screen hashes and logs do not establish human play or visual quality.

## Preserve supplied references

`references save <local-image> ... --dry-run --json` previews byte-preserving
copies and deduplication in references/. Apply without `--dry-run`. Missing inputs
are reported individually; other readable images may still be saved. Inspect
items/outcome even when the command exits nonzero. No available image means no
references directory is created. Existing files are never replaced.

For attachment labels or an explicitly declared image media type, `--input FILE`
reads a UTF-8 JSON array of paths or `{path, source, mediaType}` objects. A label
without a real local path stays unassessed. The helper never reads private session
logs, guesses attachment IDs or downloads URLs. Signature/media-type observations
are not decoding or visual acceptance. Preserve actual take/avoid notes separately.

## Export a real ZIP

`package zip <build-folder> --output game-web.zip --dry-run --json` builds and
validates archive bytes in memory. Apply with the returned `--expect-plan` hash;
this concurrency check needs no extra prompt when export is already authorized.
The top-level index.html and all regular build files, including dotfiles, remain
in the ZIP. Old output is transactionally backed up before explicit replacement.
The actual written archive is read back with entry, CRC32 and content hash checks.

The reported 1000-file, 500000000-byte unpacked and 200000000-byte single-file
thresholds are retained source observations, not current platform certification.
Exceeding them does not automatically reject export. The implementation uses
Node's ZIP32/ZIP64 encoder and in-memory transactions: ZIP64 fields support large
entry counts, sizes and offsets without truncation. Actual multi-GiB payloads are
not established by format tests; host Buffer/string/memory capacities remain
practical limits. Unsafe names and integers outside exact addressing are refused.
No Python/system zip is required at runtime. No upload or publication is performed.
