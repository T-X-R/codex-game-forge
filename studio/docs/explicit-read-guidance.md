# Read large documents by section

This is explicit guidance for Codex CLI and Desktop. It does not intercept arbitrary shell reads or prove that an instruction was loaded.

For documents under `design/`, `docs/architecture/` and `production/session-state/`, inspect file size before a whole-file read. Read `features.read_guard` and `features.read_guard_kb` from the project's actual effective settings. The retained studio defaults are on and 40 KiB when unset; an invalid value needs an explicit fallback explanation. The guidance applies when enabled and the file exceeds that byte threshold. A read already bounded by lines or sections does not need another gate. Images, PDFs and notebooks require their appropriate reader rather than a text-section rule.

Resolve `studio/scripts/md-section.mjs` with `game-forge resource path studio/scripts/md-section.mjs --project <root> --json`. Use the returned absolute path with Node: `node <resolved-helper> --project <root> list <relative-document>`. Its Markdown heading inventory omits fenced examples and reports the section line bounds. Read the section needed with `node <resolved-helper> --project <root> extract <relative-document> <heading>` or an actual bounded file-read tool. When headings are absent, read a few hundred lines at a time. Display at most 40 headings before selecting a section; request the remaining headings only if needed.

When the task requires the complete document, state why and read it in bounded ranges. This preserves the source's context-management purpose without claiming a native whole-file read blocker. Filesize and configured threshold are observations, not proof of token usage or content quality.

Instruction availability and instruction loading are separate. An explicit diagnostic may report that AGENTS.md, installed Skills and role files exist, identify their hashes and show which resource paths resolve. It must not turn those filesystem observations into a claim that Codex loaded or followed every instruction. Native output, approval prompts and attention indicators remain the notification mechanism; no Windows-only background notification process is installed.
