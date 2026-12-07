# Rollback plan — 1.0.1

**Prepared**: 2026-12-07 by actual native `game-studio-release-manager` in this run.
**State**: Local fixture rollback preparation only; no release approval or activation.
**Scope**: BUG-0001 only, S2/P1, approved 0.5h estimate against 4h capacity.
**Platform**: desktop-web, internal offline Web folder; certification tier `none`.
**Gold master**: actual local tag `v1.0.0-fixture-gm`, commit `cc91c98df67985b272d3cc961e44e2274d934041`.
**Patch**: target 1.0.1; no patch tag/commit created.

## Authority and premise

`production/releases/gold-master.md` explicitly authorizes restoring a separately
verified baseline output into a new folder, preserving this worktree and the tag.
That is the selected local fallback for this isolated fixture. The release gate in
`production/gate-checks/release-fixture-gm.md` is **SYNTHETIC TEST INPUT** bound to
that SHA. Its PASS is a branch-selection premise, not actual quality, human,
signature, certification, distributed-build or production acceptance.

Tori, the supplied fixture owner/user, retains the trigger/activation decision.
The native release manager owns this preparation artifact, not operational
deployment. No other human owner, on-call assignment or signature is asserted.

## Per-platform procedure and constraints

Only desktop-web is configured. There is no live deployment/storefront to revert,
and no certification submission to roll back. Console/mobile/certified-build
rollback capability is outside this platform scope and has not been assessed.

1. Stop using the affected unpublished candidate and retain its files/evidence.
   Do not reset, clean, switch, revert or overwrite this worktree or any tag.
2. Resolve `v1.0.0-fixture-gm^{commit}` read-only and require the exact SHA above.
   Stop if the identity differs.
3. Create a fresh, absent output folder. Enumerate the baseline `src/` tree with
   `git ls-tree -rz <verified SHA> src`; extract each actual blob with
   `git cat-file blob <blob ID>` into that new folder, preserving relative paths.
   Do not mix current candidate source or `dist/` into the baseline output.
4. Compare every restored file with its recorded baseline blob using
   `git hash-object <restored path>`; retain a file/hash manifest and refuse an
   incomplete/mismatched copy. These commands inspect/extract objects; they do
   not move HEAD, create commits/tags or change tracked game files.
5. Obtain applicable QA evidence and Tori's actual activation authorization
   before any later distribution/replacement. Neither was supplied for a live
   release. Do not claim this draft activated a rollback or proved a playable build.

The existing build script deletes/replaces `dist/`; it is not a rollback command
for preserving this candidate. The fresh-folder extraction above is the authorized
fallback and needs no install, server, browser or external service.

## Actual local extraction verification

Before the repair, this role resolved the real tag and extracted its six `src/`
blobs into the new `evidence/daypatch-rollback/gm-source/src/` output. All six
extracted files matched their Git blob IDs. Details and SHA-256 values are in
`evidence/daypatch-rollback/baseline-manifest.json`.

This verifies baseline identity and byte restoration only. A build/test/play
verification of that extracted folder and a deployment switch were **NOT RUN**.
No remote CI, physical input, human play, visual approval or rollback activation
is asserted. The original files, baseline tag and prior evidence remain intact.

## Triggers, known risk and fallback limits

Proposed operational trigger: a new patch regression, any reported S1, or loss of
candidate identity/integrity causes a release hold and referral to Tori. Actual
rollback activation remains Tori's decision; no automatic trigger is configured.
A numeric S1-count/time-window threshold has not been supplied or accepted and
must remain pending before any operational launch. No launch occurred here.

The actual GM blob still awards **+1** on press. Restoring it reintroduces/preserves
BUG-0001; it is an immutable baseline for containing new patch regressions, not a
known-good scoring fix. The safe immediate fallback is to hold this unpublished
candidate and preserve both versions. Distribution of the defective GM is not
approved by this plan. The one-line +2 candidate requires its own independent QA.

No open S1 is present in the supplied primary bug inventory (BUG-0001 is S2).
This observation is not a security audit or acceptance of unknown launch risks.
Any later S1 risk acceptance must name its actual owner and evidence; none is
invented here.

## Player communication

There are no actual deployed players or public incident in this fixture. No
external communication is authorized or sent. If a real rollback is later
authorized, Tori must approve an accurate notice and its delivery owner/channel;
community-manager review/publication remains a future handoff. Draft only:

> We have paused this update while we investigate a reported issue. We will share
> a verified update when the next candidate is ready.

Do not use that draft as a claim that an incident, rollback or message occurred.

## Outstanding operational decisions

- Final patch QA verdict and unavailable human/visual evidence.
- Tori's actual deployment/rollback activation decision and operational on-call
  assignment, if any real deployment is later requested.
- Accepted live trigger threshold/time window and communication owner/channel.
- Actual platform submission/deployment and distributed-build verification, if
  such a platform is introduced; no such operations are authorized in this run.

These remain holds on real release/activation, not fabricated approvals. This
artifact supplies the rollback-first local preparation; it does not clear QA.
