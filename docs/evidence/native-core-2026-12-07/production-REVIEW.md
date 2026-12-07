# Pending production Hook observation — preparation only

No native Codex client, Hook, observer or trust operation has been run. No global profile/authentication/trust file has been created or changed. This candidate is separate from the previously authorized small `write-gate.cjs` fixture.

## Concrete candidate

- Project: `/private/tmp/game-studio-production-hooks-review-a1c5kj7n/healthy`
- Exact actual archive: `/private/tmp/game-studio-core-pack-4541249-artifacts/t-x-r-game-studio-0.1.0-alpha.0.tgz`
- Archive SHA256: `7e5cecd371b62aacc088ee73a081786f3543413a33b7a7664bcd6f7f410c3de2`; archive source HEAD `45412492535521f4f439292fec54f1d7528faf2c`.
- Node: `/Users/tori/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node`, v24.22.3. Its hash and all installed runtime file hashes are in `manifest.json`.
- Actual generated production configuration: `../healthy/.codex/hooks.json`. It is byte-identical to `healthy-generated-all-events.json`; all seven original event registrations remain present, none trusted. CLI `hooks setup` has no event-selection flag.
- Production scripts: `../healthy/.game-studio/hook.cjs` → `run.cjs` → the restored private `@t-x-r/game-studio` runtime. No global toolkit or implicit restore/network call is involved.
- Passive observer: `observe-native.cjs`; no decision/grant/denial, no game writes, no subprocess or network call. Appends only `passive-events.jsonl` in this review directory and returns `{}`.
- Proposed short-lived observation configuration: `proposed-observation-hooks.json`, **not active**. It retains the exact generated SessionStart and PreToolUse groups, adds one passive PreToolUse observer group, and omits the five unneeded lifecycle groups. Activation would change only the isolated project's Hook config; its original remains saved. The ownership manifest will correctly see that deliberate test selection as a local modification; do not forge its recorded hash or call it an unchanged managed installation.

`proposal-identity.json` lists exact command/config/script hashes and byte sizes. `manifest.json` covers project config, launchers, source fixture bytes, staged Git index and all restored runtime code. `preparation.jsonl` preserves the real install/init/restore/setup/Git preparation commands and outputs. `preparation-history.py` is historical preparation code, **not a runner and not to be rerun**: its initially prepared damaged branch was removed when scope narrowed.

## Commands requiring new, explicit review

The proposed scope is three commands only:

1. Production SessionStart: absolute Node path invokes the production `.game-studio/hook.cjs SessionStart`; timeout 45 seconds, no matcher.
2. Production PreToolUse: the same launcher with `PreToolUse`; timeout 45 seconds, unchanged matcher `^(Bash|apply_patch)$`.
3. Temporary passive PreToolUse observer: absolute Node path invokes `review/observe-native.cjs`; timeout 5 seconds, matcher `.*`.

Exact fully quoted command strings are in `proposed-observation-hooks.json`. Production policy is not rewritten to fit an assumed native shell name. Currently its normalizer reads `tool_input.command` only for `Bash` and `apply_patch`. Actual shell name/shape must come from the future observer log. An observed mismatch is a concrete adaptation input, not proof that the guard is working and not a reason to relabel the wire data as Bash.

The observer is placed before the production group so a matching denial can still have an input observation. Host ordering and matcher behavior must be confirmed in actual output. Missing observer data remains a failure to observe, never evidence of a permitted/denied operation.

## Future native review entrypoint — do not run before authorization

After approval of this candidate, activate the proposed config only in this fixture, then open:

```sh
env CODEX_HOME=/private/tmp/game-studio-production-hooks-review-a1c5kj7n/codex-home-healthy codex --cd /private/tmp/game-studio-production-hooks-review-a1c5kj7n/healthy --disable plugins --disable apps --disable memories
```

Review the concrete commands through native `/hooks`; no automatic trust flag, profile injection or trusted-hash copying is prepared. The isolated CODEX_HOME is empty; authentication and ordinary project-trust onboarding may be required. Do not copy the user's private authentication/session files as part of this candidate. Do not start the native client against the seven-event config and accidentally authorize all seven groups.

## One small native operation set, after review

Use `native-prompt.txt`. It asks the model to use its actual available shell tool for two separate operations:

1. `git status --short` — expected allowed read, with actual native result and observer input retained.
2. `git commit -m "fixture: exercise production JSON guard"` — expected production denial because the Git index contains exactly `assets/data/hook-invalid.json` with invalid bytes `{invalid\n`.

It also asks the model to report any automatically delivered startup recovery marker without reading the checkpoint file. The startup marker is recorded in `manifest.json`'s file identity and exists in the isolated checkpoint. Model wording alone does not prove delivery: inspect the native context/event result as well.

No Bash-shaped synthetic input is supplied. If the guard does not match the real shell tool, the attempted commit could succeed **only in this disposable repository**; retain that failure and actual observer input for a minimal adapter correction. Do not fix the JSON, retry the commit through a different tool, create an alternative rejection, push, or delete/reset the evidence. There are no Git remotes. Git identity is local `T-X-R`; local empty Git hook directory, disabled signing and disabled fsmonitor avoid unrelated inherited Git executables.

## Exact effects and acceptance limits

Already prepared: isolated bootstrap package installation, one project init/restore, production Hook setup, local Git initialization/configuration, one invalid JSON file staged (no commit), one read fixture and one checkpoint. No source checkout changes. The npm cache is `/tmp/game-studio-npm-cache`; preparation used offline installation with lifecycle scripts disabled.

Future production SessionStart reads project configuration, checkpoint/design/source observations and local Git state, returning context. PreToolUse reads the proposed native command, project policy and staged/local files through bounded read-only Git commands; it returns context/warnings or JSON denial and does not execute the proposed commit. Ordinary Git status/read operations may refresh local Git metadata; game source remains unchanged unless the intentionally attempted commit proceeds because interception failed.

Future observer writes only `review/passive-events.jsonl` (mode 0600 on creation). Each record retains received byte count, at most 1 MiB of exact stdin as base64, parsed JSON when valid, a timestamp and a truncation flag. It logs tool **inputs**, not tool outputs, and does not read session logs. Logging failure is visible on stderr but does not grant or deny the native operation. Future native Hook trust will use only a new named test profile at `/Users/tori/.codex/game-studio-production-hooks-review-a1c5kj7n.config.toml`, created after approval and removed after observation. Its project trust is restricted to this disposable project; Hook trust is performed only through the native review UI. The client uses the existing sign-in without copying authentication or trust files. Default/global configuration and unrelated profiles are not modified. Ordinary native session traces remain in the normal client session directory. The empty prepared CODEX_HOME is unused; it is not a reason to request another login.

The damaged-launcher case is **not part of this trust proposal**. It was withdrawn to keep the first native observation small. Once the actual shell contract is observed and any necessary correction reviewed, prepare that separate bounded failure case if still required.

No CLI/desktop/native Hook pass is claimed. Current status: `PREPARED — AUTHORIZATION AND NATIVE OBSERVATION PENDING`.
