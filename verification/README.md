# Forge workflow verification

`catalog.yaml` maps current Skills and roles to their canonical entrypoints,
categories and native specifications. The catalog describes implemented content;
it does not declare that a host or model executed every scenario.

Specifications define input fixtures, expected outcomes and failure/preservation
cases. Run cases appropriate to a changed behavior or support claim. Keep static
instruction review, actual host execution and human play acceptance distinct.
Use disposable projects and actual observations; missing inputs or unavailable
roles/engines are NOT ASSESSED, never implicit passes.

Maintain tests of deterministic CLI behavior in `toolkit/test/`. New content needs
metadata/reference validation and a specification; installed-package journeys
verify resource access and runtime behavior outside the maintainer checkout.
