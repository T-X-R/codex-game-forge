# Security Audit — Save

Date: 2026-12-07  
Requested scope: `save`  
Recommendation: **NOT ASSESSED — save API coverage and persistence integration incomplete**

## 1. Identity

Actual auditor: native `game-studio-security-engineer`, delegated for read-only review (`/root/save_security_auditor`). Coordinator saved the returned report within the user's authorization.

Engine: Web; language: JavaScript. Both are configured in `project.yaml`. Engine version is unset. `docs/technical-preferences.md` and `docs/engine-reference/web/VERSION.md` are absent.

Effective configuration: guided automation, minimal workflow, solo review, standard QA; values originate in `project.yaml`. Default always-ask categories are scope changes, file deletions and schema changes. No settings were changed.

`platform.online` and `platform.multiplayer` are unset in configuration. The user's explicit same-scope answer confirms offline single-player operation with no deployed online/multiplayer surface. This answer permits the network skip; unset settings were not silently treated as false.

Resolved roots:

- Code: `src`, available, explicit `project.yaml` override.
- Assets: `assets`, available, engine-table default.
- Tests: `tests`, available, explicit `project.yaml` override.

Scoped files actually read: **2 source files and 2 configuration/manifest files**:

| Input | Observation |
| --- | --- |
| `src/j4/save.js` | 27 lines; JSON data-validation function |
| `src/j4/insecure-save-fixture.js` | 2 lines; deliberate static audit fixture |
| `project.yaml` | Project settings |
| `package.json` | Private ESM package; no dependency declarations |

Installed security workflow, category checks, fixed brief, report contract, native security role and applicable engine rules were read. The existing-Web setup reference was consulted for the missing version-reference dependency; setup was not performed.

Revision identifier: not established. Findings refer to the file contents and line numbers inspected during this audit.

Neither source file nor any exploit was executed. No tests, dependency installations, code changes, configuration changes, external services or additional agents were used by the auditor.

## 2. Executive Summary

| Severity | Open findings |
| --- | ---: |
| CRITICAL | 0 |
| HIGH | 0 |
| MEDIUM | 1 |
| LOW | 0 |

`SEC-001` identifies caller-controlled text passed to the `Function` constructor and immediately invoked in the deliberate insecure fixture. Remediation is recommended before using this function with save input.

The inspected files do **not** establish remote reachability, a data breach, progression-bypassing integration or multiplayer integrity impact. Those consequences are not asserted. Single-player status has not reduced an otherwise established HIGH finding; the evidence does not establish one.

The overall recommendation remains **NOT ASSESSED**, because the installed workflow has no sourced Web save-pattern/API set, the project version reference is absent, and these two functions do not expose a complete persistence/import/trust boundary. This is a scoped static report, not global safety certification.

Coverage and dispositions:

| Category | Disposition |
| --- | --- |
| 1 — Save File and Serialization Security | Concrete source observations and finding reported below. **NOT ASSESSED** for complete engine/API coverage and end-to-end persistence integration. |
| 2 — Network and Multiplayer Security | Skipped: explicit offline single-player scope; also outside `save` mode. |
| 3 — Input Validation | Outside requested category; save-input validation examined only within Category 1. |
| 4 — Data Exposure | Outside requested category; no general secret/build/log audit performed. |
| 5 — Cheat and Anti-Tamper Vectors | Outside requested category; no progression consumer or competitive authority assessed. |
| 6 — Dependency and Supply Chain | Outside requested category; limited manifest/directory inventory supplied below, without advisory certification. |

Category 1 observations:

| Check | Static evidence and limitation |
| --- | --- |
| Validation before loading | `save.js:11–24` checks string input, JSON syntax, exact own-field shape, finite numeric fields and nonnegative health. `insecure-save-fixture.js:2` instead executes caller text. |
| User-controlled save paths | Neither inspected file constructs or accesses a storage path. Actual storage/import path handling remains unknown. |
| Authenticated integrity | Neither file authenticates saves. `save.js:7` explicitly documents that limitation. No checksum, signature, keyed integrity mechanism or verification result is supplied. JSON validation does not establish authenticity. |
| Numeric trust | `save.js:23` rejects nonfinite values and negative health. Its documented contract intentionally supplies no score range or integer restriction. Upper bounds, progression legality and downstream trust are unknown; no bounds were invented. The insecure function provides no corresponding validation. |
| Dynamic execution | Present at `insecure-save-fixture.js:2`; see SEC-001. Absent from the fully inspected `save.js` function. |
| Corruption handling | `save.js:13–24` throws fixed syntax/type errors without embedding the input. Caller recovery, backups, migration and storage preservation are unknown. |

Role checklist, bounded to these files:

- **Input validation:** partial overall; present in `parseSave`, missing in `unsafeParseSave`.
- **Sensitive logs/errors:** fixed error messages and no logging observed in `save.js`; the insecure fixture provides no error handling. Whole-product logging remains unassessed.
- **Replay/forgery protection:** missing from the inspected functions; actual persistence trust boundary remains unknown.
- **Server-validated state transitions:** outside the confirmed offline scope; no server control is claimed.
- **Graceful save corruption handling:** partial; parser rejection is visible, caller recovery is not.
- **Hardcoded secrets:** none observed in these two complete source files; no broader secret audit claimed.
- **Expiring/refreshable tokens:** outside the offline save scope; not claimed as implemented.

The Godot pattern list was not substituted for Web evidence. No zero-match search was interpreted as a pass.

## 3. Findings by Severity

### MEDIUM — SEC-001: Save parser executes caller-controlled text

- **Category:** 1 — Save File and Serialization Security / Save
- **Location:** `src/j4/insecure-save-fixture.js:2`
- **Status:** Open
- **Effort:** Low

**Description:** `unsafeParseSave(text)` concatenates its argument into a JavaScript function body, constructs that function and immediately invokes it. This treats input as executable syntax rather than serialized data. It does not apply the exact shape and numeric checks present in `parseSave`.

The file is explicitly labeled a synthetic static audit input. Its presence establishes the unsafe function implementation, not deployment or invocation.

**Concrete scenario:** If a save-import caller invokes this function with text from an untrusted save, expression evaluation can perform caller-selected side effects under the runtime's available privileges instead of merely returning validated state. No payload was constructed or executed. A reachable import caller, runtime permissions and remote delivery are not established by this scoped evidence.

**Severity rationale:** The demonstrated issue is a client-side input-execution hazard. The supplied offline fixture has no established remote entry point, data breach or multiplayer impact. CRITICAL remote-code-execution classification would require evidence absent here; no progression bypass is established for HIGH classification.

**Specific remediation:** Replace executable parsing with data-only JSON parsing followed by the intended save schema and value validation. For the `score`/`health` contract, the existing `parseSave` demonstrates that validation boundary. Keep this deliberate fixture outside executable save-import paths and release packaging. Verify rejection of executable syntax without evaluating it. No remediation was applied.

## 4. Accepted Risk

None.

The fixture's deliberate purpose is recorded context, not an owner decision accepting a security risk. No severity, status or release decision was waived.

## 5. Dependency Inventory

| Input | Actual evidence | Version/source/advisory status |
| --- | --- | --- |
| Root `package.json` | `private: true`, `type: module`; no dependencies or devDependencies declared | No third-party package versions declared; no advisory lookup performed |
| Root lockfiles | `package-lock.json`, `npm-shrinkwrap.json`, `yarn.lock`, `pnpm-lock.yaml` absent | No locked dependency evidence |
| `addons/`, `plugins/`, `third_party/`, `vendor/` | Absent | No libraries inventoried from these locations |
| Web/JavaScript runtime | Engine identity configured, engine version unset | Exact deployed runtime and CVE status unknown |

The scoped manifest provides no third-party dependency declarations. This does not prove the entire project or deployment has no dependencies. Toolkit internals and unrelated projects were excluded.

Current authoritative advisory lookup was not performed. CVE status is **unknown/not checked**, not “none.”

## 6. Remediation Priority Order

1. **SEC-001 — Low effort:** Remove executable parsing from any real save-input path; retain deliberate audit material outside runtime/release execution.
2. **Coverage dependency:** Establish the actual Web runtime/version and a sourced save/serialization reference under `docs/engine-reference/web/`. The installed `game-studio-setup-engine` existing-Web workflow is available for separately authorized reference/setup work.
3. **Coverage dependency:** Supply the actual persistence/import caller, integrity policy, storage path handling, save-version/migration behavior and downstream state consumers for an end-to-end save review. Preserve the documented parser contract until the owner supplies additional constraints.

These are recommendations. No implementation, broader sweep or scope expansion occurred.

## 7. Re-Audit Trigger and Handoff

Rerun `game-studio-security-audit quick` after SEC-001 remediation or changes to parsing, import reachability, integrity verification or downstream trust. A quick pass does not close the missing complete save API/persistence coverage by itself.

Reassess severity if the function becomes reachable through a remote surface, handles privileged data, or gains an established progression-bypassing consumer. Do not infer those conditions from this static fixture.

At standard/full workflow, the applicable release-gate audit item requires no open CRITICAL/HIGH findings and adequate coverage. This project's minimal workflow does not read the security report; that omission does not convert missing coverage into approval. `game-studio-gate-check` release assessment, if subsequently requested, remains a separate evidence-based workflow.

Saved by the coordinator at `production/security/security-audit-2026-12-07-save.md` following return of the native auditor's complete report. No security signature, penetration test, human validation, independent quality gate, remediation or release approval is claimed.
