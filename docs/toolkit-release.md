# Forge archive preparation

Use Node.js 24–26 and the locked dependency set. Build canonical sources, run
typecheck/content/core checks, then run `test:pack` to exercise the installed
archive, runtime restoration, upgrades, dispatch, onboarding and detach behavior.
Run browser/engine checks when affected and retain actual support limits.

The build removes previous JavaScript outputs before compilation. Resources come
from `forge/`, `.agents/skills/` and `.codex/agents/`. The archive includes the
required license notice; maintainer specifications and personal files are excluded.

Create an archive with `npm pack ./toolkit --ignore-scripts --pack-destination .`.
Inspect its file inventory and checksum. Distribution, tagging and publication
require their own authorized release task; a local archive is not a published release.
