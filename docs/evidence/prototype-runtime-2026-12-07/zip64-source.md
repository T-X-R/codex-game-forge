# ZIP64 correction candidate

Apply `zip64.patch` to the current canonical tree (module plus existing targeted test adjustment), and add:
- toolkit/test/itch-zip64.test.mjs
- toolkit/test/itch-zip64-parity.mjs (optional independent-reader probe, outside default *.test.mjs selection)

Final full candidates are also at toolkit/src/itch-zip.ts and toolkit/test/itch-zip.test.mjs. The remainder of this private toolkit is a verification mirror, not an integration patch. No shared files, generated resources, dispatch or docs were edited.

## Confirmed source behavior

The actual retained helper is `.claude/scripts/itch-zip.sh`; no separate one-shot-itch.py was found. Lines103-107 create `zipfile.ZipFile(output, "w", zipfile.ZIP_DEFLATED)` and write each build file. That constructor defaults `allowZip64=True` (confirmed in Python's current official docs and local signature). Consequently ZIP32-only refusal was a functionality reduction, not an acceptance gap. The retained source platform counts/byte thresholds remain advisory.

Primary references:
- https://docs.python.org/3/library/zipfile.html#zipfile.ZipFile
- https://pkware.cachefly.net/webdocs/casestudies/APPNOTE.TXT — ZIP64 end record and locator, sections4.3.14/4.3.15; field sentinels4.4.1.4; ZIP64 extra field0x0001, section4.5.3.

## Implementation

- Exact 32-bit field overflows now use 0xffffffff and ordered 64-bit extra values; local ZIP64 size fields contain both uncompressed/compressed sizes, while central extras include only sentinel-designated sizes/offsets in their defined order. ZIP64 required-version fields are45.
- The encoder writes ZIP64 EOCD plus locator when entry count reaches65535, central sizes/offsets reach32-bit sentinel, or an entry uses ZIP64. It preserves full 64-bit values using BigInt LE writes and retains appropriate legacy fields/sentinels.
- Independent readback resolves ZIP64 EOCD/locator and local/central extras, validates versions/disks/record sizes/count consistency/offsets, and checks every decompressed file against CRC and SHA256. Malformed or truncated metadata is rejected. Duplicate tracking now uses a Set instead of quadratic scans so the source-supported entry boundary remains practical.
- Smaller ordinary ZIPs continue using the existing ZIP32 layout. Readback adds format:'ZIP32'|'ZIP64'. The tool observation describes ZIP32/ZIP64.
- `zip32Boundary` was replaced by `zipInputBounds`; only the old unit test imported it. `zipEntryHeaders` and `zipEndRecords` expose deterministic metadata construction for focused >32-bit field tests without gigantic payload allocations; they are not new CLI commands.
- Source inventory collection, all-file preservation, source thresholds, preview/expect-plan guards, binary transaction/backup and actual-disk readback remain unchanged.

## Limits honestly retained

This is ZIP64 format support, not a new streaming/archive transaction architecture. The existing whole-buffer encoder, synchronous deflate and base64/JSON transaction remain subject to the host's memory, Buffer and string capacities; the format change does not establish multi-GiB payload throughput. Values outside JavaScript's exact integer range and UTF-8 filenames exceeding the ZIP 16-bit name-length field are explicit boundaries. No source-advisory threshold causes refusal. No >4GiB data file was created or read during verification, as instructed.

The old sparse4GiB test asserted the now-invalid product rejection and would attempt a large actual read after this correction. It was replaced with a focused capacity test proving the same numeric sizes/count are accepted by input validation, and new metadata tests verify full64-bit fields without allocating huge contents. This is a changed intended behavior, not skipped failure evidence.

## Evidence

- Private TypeScript noEmit PASS.
- 13 relevant tests PASS, 0 failed/skipped: nine existing/current ZIP behaviors plus four ZIP64 boundary/record/extra-field cases. Ordinary binary/Unicode/hidden-file exports, reviewed replacement/backup and conflicts remain covered. Corruption checks cover locator signature/disk/offset, end size/version/count/central offset/length, missing ZIP64 end record, integers beyond exact addressing, local and central extra IDs/lengths/size/offset agreement.
- Actual 65,535-entry ZIP64 artifact:5,744,974 bytes. Independent Python zipfile validates all expected names, every empty payload and CRC; native reads actual disk archive and also verifies every entry. Source-default allowZip64=True is recorded.
- Independent Python also reads a small valid ZIP64 archive exercising all local/central size/offset extras. This catches shared encoder/reader mistakes beyond the entry-count-only EOCD branch.
- Final independent report: `/var/folders/9c/15n4n4352453j0stxgkrlkkr0000gn/T/studio-zip64-parity-FFEtVP/report.json` (boundary.zip and extra-fields.zip beside it). Earlier count-only successful probe retained at `/var/folders/9c/15n4n4352453j0stxgkrlkkr0000gn/T/studio-zip64-parity-801jcm/report.json`.
- No shared build, full regression, package lifecycle, browser/engine or >4GiB host run was added.

## Root-owned follow-through

Update ZIP32-only wording in `studio/docs/prototype-io.md:64`, `.agents/skills/game-studio-prototype/references/runtime.md:73`, and `references/one-shot-4-change.md:165`. Retain existing memory/transaction limitations, but remove claims that ZIP64 fields or65535 entries themselves are unsupported. Integrate from the patch to preserve any concurrent canonical changes.
