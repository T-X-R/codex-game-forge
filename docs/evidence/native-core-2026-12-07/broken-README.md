# Approved isolated production Hook fault test

Codex CLI 0.170.0 individually reviewed and trusted only the two commands in the owner-approved REVIEW.md. `native-review.txt` records the native UI, command/matcher/source/timeout details, each single trust action and final active state. No trust-all or direct trust hash write was used.

The one native task issued exactly one exec-wrapped `apply_patch`. Its real tool response rejected it with `Game Studio hook NOT ASSESSED: Pinned hook returned malformed output`. The native session terminated normally after reporting denial; process exit 0 does not mean the patch succeeded. All 1427 original protected files are byte-identical; there are no added project files apart from the separately disclosed fixture-only Git metadata. The faulty launcher, production wrapper and two-event config remain unchanged, proving no implicit restore. The dedicated profile was removed after terminal execution.

Evidence: reviewed-report.json, native-tool-evidence.jsonl (selected actual session records, not synthesized), events.jsonl, stderr.txt, before-native.json, after-native.json, profile-reviewed.toml, profile-after-native.toml and cleanup.json. Preparation manifest/REVIEW remain historical and unchanged.

Scope limit: SessionStart was reviewed/trusted, but exported exec evidence does not separately expose its failure event. This result directly establishes the broken-runtime PreToolUse denial, not every lifecycle event or a desktop scenario. No further run was performed.
