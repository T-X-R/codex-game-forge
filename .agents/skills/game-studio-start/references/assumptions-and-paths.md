# Assumptions, saved settings and the path forward

## Phase 4: A reviewable assumptions card

Routes B/C propose stage Concept. For route D, use these bounded onboarding
proposals, not a maturity verdict:

| Evidence | Proposed starting stage |
| --- | --- |
| No engine, or no GDD beyond a concept | Concept |
| At least one GDD and no ADR | Systems Design |
| At least one ADR | Technical Setup |

Show any stage already recorded alongside the proposal and resolve disagreement;
never silently downgrade it or claim file counts passed a gate. A stage is written
only when missing or when the owner accepts that specific change on the card.

Keep a valid explicitly set `modes.rigor` and `project.goal` unless the owner
changes them. Invalid stored values need visible reconciliation, not replacement
as though absent. With no rigor set, propose from the person's actual description:

| Signal | Rigor |
| --- | --- |
| Open world, RPG, sim, sandbox, factions, crafting, economy, MMO, multiplayer, many interacting systems | full |
| Commercial release, Steam, one clear core loop | standard |
| Jam, weekend, prototype, first game, small experiment, just trying | minimal |
| No applicable signal or no idea | minimal |

A rough hint is still a description: “some kind of open-world survival sim” is
full, not minimal just because it came through B. For D with rigor unset, the
source-size heuristic is raw top-level GDD count minus game-concept.md and
systems-index.md when present. Around nine or more proposes standard, unless the
words point to full. Name this denominator and the actual documents; it is an
onboarding suggestion, not permission to raise an existing rigor setting.

With no goal set, infer it without a separate goal questionnaire:

| Signal | Goal |
| --- | --- |
| Game jam, or theme plus deadline | jam |
| Learning, first game, practice, course/class | learn |
| Portfolio, job, showing work | portfolio |
| Selling, Steam, price, commercial, wishlists | sell |
| Early access | early_access |
| Publisher, pitch, funding | publisher |
| Mobile, phone, iOS, Android, app store | mobile |
| A stated purpose outside these rows | other |
| Fun, self/friends, or no signal | hobby |

A selling goal wins a tie, and early_access/publisher take precedence over sell.
Keep any unresolved competing intent visible on the card rather than pretending
it was the user's choice. A goal can be revised there.

Show one concise card:

```text
What I'll set up
  Stage: [proposal / kept value] ([evidence]; existing record if different)
  Rigor: [value] ([their words / document-count reason / already set])
         minimal: short brief, coarse stories, tests optional unless required by the task
         standard: studio mode, fuller design before main code, standard QA evidence
         full: studio mode plus validation builds and evidence throughout
  Goal:  [value] ([their words / guessed / already set])
         jam, learn, hobby, portfolio, sell, early_access, publisher, mobile, other
  $game-studio-project-settings can change these later.
```

Offer Save them / Change something / Don't save unless those exact values already
have explicit save authorization. Do not ask separate rigor or goal questions
before the card. Change something asks what to revise, beginning with a guessed
goal if applicable; show the updated card with “you said” and settle the changed
values before saving. An already-set value can change through this route.
Don't save leaves every setting untouched and keeps proposals only for this run.
A dismissed required save question is neither yes nor a choice of defaults.

### Real writes and prerequisites

Use only available validated operations, with literal shell quoting:

```sh
node .game-studio/run.cjs config set project.stage 'Systems Design' --dry-run --json
node .game-studio/run.cjs config set project.stage 'Systems Design' --json
node .game-studio/run.cjs config set modes.rigor standard --dry-run --json
node .game-studio/run.cjs config set modes.rigor standard --json
node .game-studio/run.cjs config set project.goal sell --dry-run --json
node .game-studio/run.cjs config set project.goal sell --json
node .game-studio/run.cjs config get --json
```

These values are examples: substitute the accepted card, and run only missing
or explicitly changed keys. Preview then apply each accepted write; no extra
permission is needed between these routine operations. `project.stage` also
synchronizes `production/stage.txt`; do not edit the mirror separately. A mirror
conflict stops that write until reconciled. Each setting is its own transaction,
not an atomic three-setting bundle: retain actual partial outcomes and continue
with provisional values where a write fails. Show the failure and the unsaved key.

Read raw stored values and effective provenance back. Report no-op results and
local overrides rather than claiming an effective value changed when shadowed.
Say that rigor supplies six defaults, and show which explicit/legacy/local choices
still win. Never write its six derived settings (`modes.workflow`, `docs.density`,
`qa.level`, `modes.story_granularity`, `modes.review_mode`, `team.size`) or
`production/review-mode.txt` during start.

For a fresh unconfigured tree, saving the accepted card authorizes the minimal
configuration container. Use the installed CLI's bootstrap command:

```sh
game-forge config init --project . --dry-run --json
game-forge config init --project . --json
```

This creates only schema-version configuration, with no inferred stage, rigor,
goal or engine and no runtime/Skill installation. It preserves existing valid
configuration byte for byte. Then save only the accepted settings above, using
`game-forge config set <key> <value> --project .` if no project launcher is installed.
Read back actual values and provenance. Legacy configuration is a migration
requirement: preview `game-forge config migrate --project . --dry-run --json`,
resolve reported unmigrated values, and preserve prior choices before continuing.
Do not hide them with a new configuration or silently attach the toolkit.
If the CLI is unavailable, report the unsaved values and the concrete installation
prerequisite; never claim that file creation or saving occurred. Attachment and
archive restoration remain explicit installation operations, separate from saving
accepted settings. Engine selection remains the setup-engine workflow's concern.

## Phase 5: Collaboration preference

If automation is already deliberately set, report its effective value/source and
continue. Keep a local preference distinct from the shared project setting; do
not turn a personal choice into a team-wide write. Otherwise ask once:

- **Guided (recommended):** agree on goals and consequential decisions, then
  continue ordinary implementation and verification within that scope.
- **Collaborative:** involve the owner at significant steps and show drafts at
  the agreed cadence.
- **Autonomous:** proceed within authorized scope and keep decisions observable;
  stop for unresolved consequential/always-ask choices and host permissions.

Map to guided/collaborative/autonomous. The pick authorizes
`config set modes.automation VALUE` with dry run and readback, unless Phase 4's
save was declined; then retain it only for the run and say it was not saved.
Existing direct instructions take precedence over these defaults. Neither a
persisted mode nor elapsed time supplies a missing creative or publishing choice.

## Phase 6: The path for the chosen rigor

Every Skill remains available at every rigor; rigor changes requirements, not
permission to use a workflow. Show only the applicable path, starting with the
Phase 3 next step. For non-D routes lead with: make a game with prototype, change
it after play in plain words, then grow it into a project. At standard/full,
explain once that studio mode fits a team, a long project or someone who wants
more written design and review.

**Minimal:** the four formal-project steps are setup-engine → brainstorm (brief)
→ create-stories (brief Features; no required epics/sprint plan) → dev-story.
Use the canonical `$game-studio-` prefix for every Skill. If brainstorm was the
chosen first step, put it first. With no engine, put prototype immediately after
brainstorm as the recommended playable step, then setup-engine, create-stories
and dev-story. The lean brainstorm may hand the selected idea to prototype,
which writes the build brief; do not claim that a brief was already authored.
Minimal is the documented floor; its trade is fewer GDDs, so some design problems
are discovered in implementation.

**Standard, studio mode:**

| Stage area | Skills in order (each with `$game-studio-` prefix) |
| --- | --- |
| Concept | setup-engine → brainstorm → prototype → art-bible → map-systems → gate-check |
| Systems Design | design-system for each system → review-all-gdds → gate-check |
| Technical Setup / architecture | create-architecture → architecture-decision for each decision → architecture-review → create-control-manifest → ux-design for accessibility/interaction patterns → test-setup → gate-check |
| Pre-Production | ux-design for HUD/key screens → create-epics → create-stories → sprint-plan → gate-check |
| Production | dev-story |

When no engine is set, move setup-engine after prototype; when brainstorm was
selected first, keep it first. Gate-check advances a stage only with its required
passing evidence and authorization; listing it here is not execution or approval.
**Full:** retain the standard path, add design-review after every GDD, and add
vertical-slice plus playtest-report during Pre-Production.

**D with existing work** (Systems Design or later, or code on disk) replaces the
new-project ladder. Print only applicable steps. If Phase 3 chose a prototype from
existing design, put it first; with a non-Web engine, mention an optional browser
sketch after the detection step, retaining its throwaway status.

- Minimal: project-stage-detect → adopt → setup-engine only if no engine is set.
  If no concept/brief exists, add exactly one source: reverse-document design
  followed by the actual code root when at least ten source files exist; otherwise
  brainstorm. Do not offer brainstorm as a second source with reverse-document.
  Unknown source count cannot choose between these branches: resolve it or say
  the brief-source decision remains open. No GDD/ADR/architecture retrofit ladder.
- Standard/full: project-stage-detect → adopt → setup-engine only if needed →
  design-system retrofit with the actual path → architecture-decision retrofit
  with the actual path → architecture-review → gate-check.

Resolve actual installed Skill names before handing off. For example,
`$game-studio-reverse-document design src/` uses the observed root, never a guessed
src. A role or Skill listed on a roadmap but absent from the installed package
is a dependency, not something that ran.

### Template remote note

If origin is one of the known template identities, explain once that push/PR
would target that repository. Suggest, do not execute:

```sh
git remote rename origin template
git remote add origin <your-repository-url>
```

If `template` already exists, describe the actual conflict rather than recommending
a rename that will fail. After a successful rename no second `remote add template`
is needed. The retained upstream UPGRADING.md Git merge recipes are historical,
not Codex runtime upgrade instructions; use the installed toolkit's upgrade/restore
documentation. This workflow neither changes remotes nor fetches, commits or pushes.

## Phase 7: Accepted handoff

An orientation-only request ends with the one specific next Skill and supplied
arguments. Otherwise offer the first step once and continue the chosen authorized
workflow. A yes now starts that workflow; it does not force the user to type it
again. A different first step follows the same rule. Preserve unknown prerequisites
and the exact saved/unsaved settings on an interrupted run. COMPLETE describes
onboarding, not a build, human play acceptance, or a completed stage review.
