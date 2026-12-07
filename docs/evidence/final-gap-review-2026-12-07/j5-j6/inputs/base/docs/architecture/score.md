# Approved synthetic architecture
Keep the existing plain awardScore global in src/rules.js consumed by src/index.html. Test it through a fresh isolated node:vm context. No module-format/bundler rewrite. Preserve original prototypes and unrelated assets.
