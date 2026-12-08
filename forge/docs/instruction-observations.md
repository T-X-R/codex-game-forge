# Instruction observations

Use `instruction skill --skill <name>` for native Skill metadata, headings,
authorization phrases and handoffs. Use `instruction agents --role <name>` or
`instruction agents --skill <name>` for native role metadata, delegation markers
and distinctive-word overlap. Omit selectors to inspect all public targets.

Names are concrete installed folder/role stems. Inspect `readFiles`, `filesRead`,
`unassessed` and `complete`: complete describes read coverage, not correct
instructions or observed execution. Missing targets and malformed files remain
explicit. `qualityAssessed` and `behaviorVerified` remain false.

Marker counts and shared vocabulary require judgment before declaring routing
or semantic defects. These commands read instructions as data and never execute
a quoted command or grant permissions. Use doctor for installed-file diagnostics;
file presence does not establish native host loading or compliance.
