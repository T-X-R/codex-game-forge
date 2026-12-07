# Desktop role discovery diagnostic — 2026-12-07

Read-only diagnostic for chat 01a24fdf-a192-7b10-bc47-770721292522. No repository changes, no new chats, no model requests, no hooks, no persistent trust or config writes. All temporary probe processes exited. Global config hash unchanged.

## Result

Primary reproducible prerequisite gap: the fixture project layer is untrusted. Same bundled binary, cwd and model expose the configured role selector once that exact project is trusted in process-local config. This is not a Desktop native role acceptance PASS and does not prove the existing loaded chat refreshes its roles.

- Desktop updater reports 26.1201.41126, build 33981, prod, up_to_date for its configured updater.
- Actual bundled CLI: /Applications/ChatGPT.app/Contents/Resources/codex-cli/CodexCLI.app/Contents/MacOS/codex, 0.174.0-alpha.17.
- Exact chat session_meta: created 2026-12-07T09:39:47.138Z, originator Codex Desktop. Existing turn_context uses multi_agent_version v2 / gpt-6.1-sol. Role files were installed after chat creation.
- Fixture cwd: /Users/tori/Documents/Codex/2026-12-07/game-studio-desktop-acceptance. 49 regular role files; no project config.toml; no Git project marker in ancestors; no exact project trust entry.
- Baseline config/read: fixture .codex layer disabledReason requests trust for exact fixture path. Baseline debug prompt-input exposes fork_turns, message, model, reasoning_effort, task_name, no agent_type.
- Effective temporary trust: -c 'projects={"/Users/tori/Documents/Codex/2026-12-07/game-studio-desktop-acceptance"={trust_level="trusted"}}'. config/read reports disabledReason null; prompt-input exposes agent_type and all 49 studio roles including game-studio-qa-tester.
- The first dotted, quoted key override was ineffective and is retained as an invalid control. Do not count it as evidence that trust makes no difference.

Both probes used --disable codex_hooks and -m gpt-6.1-sol. config/read used public app-server stdio with initialize and config/read only, never thread/start or turn/start. Captured full prompt bodies were removed after extracting schema fields/counts and hashes; sanitized evidence remains in prompt-comparison.json, config-read-summary.json, config-read-inline-summary.json and prompt-inline-summary.json.

## Source mechanism / excluded claims

Official subagents documentation states agents.enabled defaults true; absent project config.toml alone is not a missing implementation. Exact-version config loader creates an empty layer for existing .codex even without config.toml. Disabled layers are excluded from role discovery. The V2 tool spec exposes agent_type when resolved agent_roles is nonempty. Thus no package role-file correction or new agents.enabled setting is established by this result.

Runtime refresh clones the existing config and updates selected fields, not agent_roles. The old chat was created before installation, so even after trust a normal follow-up does not establish role rediscovery. Installed-file presence, generic task naming, and CLI prompt rendering are not native Desktop role dispatch evidence.

## Minimal next step

Obtain narrowly scoped authorization for the normal Desktop project-trust action for this fixture (current authorization does not include persistent global config changes). Then reconstruct/reload the same workspace session through a supported Desktop flow and inspect actual agent_type before a single explicitly typed QA delegation. Record the child agent_role=game-studio-qa-tester and actual role instruction application. A fresh model call without role selector is not an acceptable fallback. No need to alter toolkit roles or enable agents globally.

## Official sources (exact version unless documentation)

- https://learn.chatgpt.com/docs/agent-configuration/subagents
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/config/src/loader/mod.rs#L1910 (empty project layer); #L1078 / #L1582 (exact project trust lookup)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/config/src/state.rs#L819 (enabled layers only)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/agent-roles/src/loader.rs#L21 (role discovery per enabled layer)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/tools/spec_plan.rs#L1401 (expose_agent_type)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/tools/handlers/multi_agents_spec.rs#L119 (V2 field omission)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/core/src/config/runtime_refresh.rs#L146 (snapshot refresh boundary)
- https://github.com/openai/codex/blob/rust-v0.174.0-alpha.17/codex-rs/app-server-protocol/schema/json/v2/ConfigReadParams.json (public read-only probe contract)
