# Configure an existing game

Read the actual project files and the user's settled engine and toolchain choices.
Inspect `project.yaml` when present. Forge reads settings from that file and allowed
personal overrides in `project.local.yaml`; other documents are design context.

When no configuration exists, preview `game-forge config init --project . --dry-run --json`.
Create the schema-only configuration within the authorized scope, then use
`game-forge config set <key> <value> --project .` to record confirmed choices.
Do not infer settings from filenames, overwrite game code, or install a runtime
merely to inspect the project. Attachment and runtime restoration are explicit
operations; review their dry-run changes and preserve unrelated files.
