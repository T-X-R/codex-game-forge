# Changelog

## 1.0.1-rc1 — Internal candidate draft

### Internal Changelog: 1.0.1-rc1

Date: 2026-12-07. Scope: Harbor Relay synthetic private desktop-Web candidate; unpublished. Covered sprints: unavailable; no sprint records supplied. This draft records an implemented local candidate change, not a shipped fix, bug closure or release approval.

Provenance: the explicit owner-provided actual change list in `docs/verified-change-list.md`, corroborated by `evidence/verified-change/`. No local Git repository/history is available (`git status` reports “not a git repository”); there is no local tag/range to classify. Commits used / locally available: 0 / 0; the intended release-range commit total and first/last identifiers are unavailable. No unrelated history was used. The copied hotfix fixture baseline `cbf7e19f6986dc53de644b6f0468afba8ad7bce0` is provenance from another isolated fixture, not a commit or release tag in this workspace.

#### New Features
None supported.

#### Improvements
None supported.

#### Bug Fixes
- Score: `src/rules.js` restores `awardScore` from subtracting 2 to adding exactly 2 for a new Space press. Idle frames preserve the supplied score; two separated presses now yield 4 instead of -4 from zero. This restores the approved fixture rule, rather than adding a feature or changing balance. Source reference: `design/gdd/score.md`; acceptance context: `production/epics/score/story-001-score.md`. Owner-provided attribution: Tori. Copied candidate label: `BUG-0001-local-score-add2`; no local bug closure or fix commit is asserted.
- Verification for that same fix: copied `red.log` records 4/6 passing and 2/6 failing on the affected source; copied `green.log` records 6/6 passing, 0 failed and 0 skipped (3 original-prototype tests and 3 current-source tests). `green-result.json` identifies the hotfix fixture run, not a new execution here. All seven copied evidence artifacts match `provenance.json` hashes, and current `src/rules.js` matches the tested candidate SHA-256 `73efa08ffa3a72e4088ba4a3ae7dbc6a5f2515fe96481ba54dfe948c52a5d78c`. Other source files match the copied candidate manifest. These tests establish score logic only.

#### Balance Changes
None. The -2 → +2 correction belongs to Bug Fixes; approved reward remains 2.

#### Technical Debt / Refactoring
None supported. Framework maintenance is excluded from this game changelog.

#### Miscellaneous
None supported.

#### Known Issues
- Human keyboard/visual acceptance, extended play/soak, performance budgets and remote CI are not assessed for this candidate. QA/release approvals remain pending. There is no local bug registry from which to infer a clean bug list or severity counts. No workaround or resolution ETA is established.
- Synthetic authored histories and the original B prototype/browser records are retained context, not evidence that this candidate passed release acceptance.

#### Metrics
- Supported actual changes: 1 bug fix; 0 features, improvements, balance changes, refactors or miscellaneous changes.
- Commits: unavailable as release metrics; 0 mined from 0 locally available commits. Commits without task reference: unavailable, not a verified zero.
- Files changed: 1; lines added: 1; lines removed: 1. Basis: the single copied `evidence/verified-change/candidate.patch` relative to its isolated hotfix baseline; these are patch statistics, not local Git release-range statistics. No framework files counted.
- No fix commit, merge, tag, deployment, publication or player notification is claimed.

### What is New in 1.0.1-rc1

Internal test candidate draft; unpublished.

#### New Features
None in this candidate.

#### Improvements
None in this candidate.

#### Bug Fixes
- Score: in this internal test candidate, a new Space press adds 2 points instead of subtracting 2. Two separated presses add 4 points instead of subtracting 4; idle frames leave the score unchanged.

#### Balance Changes
None; the score fix restores the intended reward.

#### Known Issues
- Desktop keyboard behavior, visuals and extended play have not been checked for this candidate. Performance and release acceptance remain unassessed.

## 0.9.0 — Historical synthetic baseline
- Existing score prototype. Preserve this entry.
