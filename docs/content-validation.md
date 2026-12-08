# Forge content validation

`npm --prefix toolkit run lint:content` validates canonical Skill metadata, role
TOML, packaged resource references and explicit CLI examples. It also reconciles
actual entrypoints with `verification/catalog.yaml`, checking unique names,
canonical targets, categories and readable native specifications.

The catalog describes current Forge content. It has no fixed historical totals,
alias mappings or source-project dependencies. Missing entries and uncatalogued
files remain visible. These static checks return `behaviorVerified: false`;
readable specifications do not prove native host execution or human acceptance.

For an extracted runtime resource tree, use
`npm --prefix toolkit run lint:content -- --root <directory> --bundle-only`.
The runtime bundle does not include the maintainer specification catalog.
