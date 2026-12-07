# Toolkit archive releases

Codex Game Forge is maintained in `T-X-R/codex-game-forge`; the maintainer's
commit identity is Tori. Preserve the upstream MIT notice and attribution.
Distribution is GitHub source plus an npm-format installation archive. The
`@t-x-r/game-studio` package name is an archive identity, not a claim of npm
account ownership. Keep `private: true`; npm registry publication is outside
the agreed scope.

This guide prepares a reviewable release. It does not authorize publication,
declare the current checkout accepted, or change the package version. Use the
[task plan](../tasks/plan.md#10-verification-and-release-criteria) to distinguish
implementation readiness, integrated core results and remaining live coverage.

This repository currently publishes source only. Retained release evidence refers
to earlier implementation snapshots; do not imply those releases exist here.

## Prepare the candidate

1. Choose a new, unique toolkit version when preparing the actual release. Update
   `toolkit/package.json`, its lockfile and the release-facing examples together.
   Do not replace the published `0.1.0-alpha.0` archive with different bytes or
   reuse an existing version. Upgrade deliberately rejects a different archive
   under an already recorded version. The upstream version sequence is separate.
2. Complete the required Phase B/C checks for the proposed support claims. Reuse
   valid evidence and name unavailable paths. A configured CI matrix, earlier
   commit's results or a protocol fixture is not a current platform pass. Record
   Node/OS/client/engine versions and the actual evidence commit for each claim.
3. Update the Unreleased notes and compatibility statement. Commit the reviewed
   source changes, then record the full `git rev-parse HEAD` value. Prepare from a
   clean checkout of that commit; generated build output is not edited manually.
4. With Node.js 24–26, produce the archive outside the checkout:

   ```sh
   npm --prefix toolkit ci --ignore-scripts
   npm --prefix toolkit run build
   npm pack ./toolkit --ignore-scripts --pack-destination /absolute/path/to/release-output --json
   ```

   Retain the pack result. Inspect the resulting archive's package version,
   executable and bundled resources against this source commit. The configured file allowlist is
   `dist`, `resources`, `LICENSE` and the package README; npm also includes package
   metadata. `.claude`, personal state,
   credentials and generated games must not enter it. Use the actual packed
   artifact for required install/restore/template checks, not only a source CLI.
5. Generate the checksum for that exact final `.tgz` using Node's built-in crypto:

   ```sh
   node --input-type=module -e 'import {readFileSync,writeFileSync} from "node:fs"; import {basename} from "node:path"; import {createHash} from "node:crypto"; const p=process.argv[1]; const h=createHash("sha256").update(readFileSync(p)).digest("hex"); writeFileSync(p+".sha256",h+"  "+basename(p)+"\n");' /absolute/path/to/release-output/ARCHIVE.tgz
   ```

   Replace `ARCHIVE.tgz` with the filename returned by npm. Any later source,
   version or archive change invalidates this candidate's byte identity; update
   the affected evidence and checksum before delivery.

## Release notes and publication

Prepare release notes containing:

- Toolkit version, full source commit and matching intended Git tag.
- Archive filename and SHA-256, plus the downloadable `.sha256` file.
- Changes since the previous toolkit release, migration/upgrade instructions and
  preserved upstream attribution.
- Supported paths with the client/platform versions actually exercised, linked
  evidence, and explicit unassessed or unsupported paths. Keep desktop, native
  hooks, engine execution and human play separate from static/protocol checks.
- Install commands using `npm install -g --ignore-scripts <archive>` and the
  [existing-project/restore instructions](../README.md#existing-project-or-repository-template).

When publication is authorized for this reviewed candidate, create a GitHub
release in `T-X-R/codex-game-forge`, pin its tag to the recorded source commit,
and attach the exact reviewed `.tgz` and `.tgz.sha256` files. Review the draft
before publishing. Do not let a moving branch select a different release commit.
Do not run `npm publish` or overwrite an existing version's assets.

After authorized publication, verify the downloaded asset's checksum and the
public clean-install/template journey required by T28. Record those results as
post-publication evidence; preparation alone cannot establish them. This manual
procedure does not require a release workflow with elevated CI permissions.

## Verify a downloaded archive

Download both the archive and its `.sha256` file from the same GitHub release.
Print the downloaded archive's SHA-256 with:

```sh
node --input-type=module -e 'import {readFileSync} from "node:fs"; import {createHash} from "node:crypto"; console.log(createHash("sha256").update(readFileSync(process.argv[1])).digest("hex"));' /absolute/path/to/ARCHIVE.tgz
```

Compare all 64 hexadecimal characters with the digest in the release's checksum
file. Install only when they match, using `--ignore-scripts`. A checksum verifies
byte identity with that published digest; it is not a signature or a claim that
every platform and workflow has been accepted.
