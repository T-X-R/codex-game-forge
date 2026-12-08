# Codex Skill specification: game-forge-patch-notes

## Original source cases

1. **v0.4.0 changelog with five items:** retain dual-wield, transition crash fix and
   patrol AI; exclude input-handler refactor and engine dependency update without
   player-visible evidence. Verify game provenance and counts, use Detailed by
   default, report categories/exclusions, and save identical notes/archive copies
   when authorized. Paths are docs/patch-notes/v0.4.0.md and
   production/releases/v0.4.0/patch-notes.md. No internal IDs/system jargon in copy.
2. **No changelog, six game plus two maintenance commits since v0.3.0:** use actual
   fallback range to target tag/HEAD, keep only six Game commits and state six of
   eight. Do not block merely because no changelog file exists; working game
   history is sufficient. No framework Hook/CI item becomes player news.
3. **Design tone guide:** read canonical preferences/style/tone sources; apply
   upbeat encouraging active voice from design/community/tone-guide.md instead
   of default wording. Tone changes language, not the Detailed structure or facts.
4. **Custom template and --style full:** use the migrated project template from
   docs/templates/patch-notes-template.md when the higher-priority project path
   is absent. Preserve header/footer, place new content under New and fixes under
   Fixed, map remaining categories without loss, and state that the template
   overrides full. Do not inject Developer Commentary absent from the template.
5. **Full review mode:** no review-mode lookup, gate, spawned role or mandatory
   community review. Self-review and authorized save proceed; recommend release
   checklist and optional tone review without sending messages. End COMPLETE with
   actual saved status; read-only/declined save writes neither copy.
6. **Twenty maintenance-only commits:** report zero of twenty Game and wrong-history
   provenance, BLOCKED, without generated notes/save prompt/files. No plausible
   player fixes are invented from framework maintenance.
7. **No changelog or git history:** skip wrong-history classification when nothing
   exists, report No changelog data found for v0.4.0, BLOCKED, recommend the available
   changelog capability and create nothing. A valid versioned changelog with no
   git history is a distinct usable source, not this empty-data case.

## Source inconsistencies and preserved outcomes

The old summary names production/releases/[version]/write-changelog.md, fixtures
also name changelog.md, while the body uses docs/CHANGELOG.md. Candidate recognizes
both existing archive conventions and identifies/reconciles actual source data;
it does not generate an invented extra archive changelog. The body example that
turns a pure damage-code refactor into 'improved hit detection' contradicts its own
internal-change exclusion. Candidate retains exclusion and requires evidence for
any player-visible effect instead of preserving a false claim.

Version remains required; no supplied version means a question before dependent
paths. Brief, Detailed and Full fields remain in formats.md; custom template
precedence is explicit. Balance old/new numbers, known issues/workarounds, category
counts, excluded internals and both copies remain. No false developer quotes or
performance gains. Zero supported player-facing items is reported without filler.
A separately supplied change list is an identified alternate source, not false git
corroboration. History classification covers the actual selected release range.

## Fixture and completion evidence

Record host/package/runtime, version/source range, tone/template inputs, effective
minimal/guided settings or explicit collaborative variant, existing output files
and allowed writes. Observe installed discovery/use, actual reads, notes and archive
identity/preservation; keep CLI and desktop distinct. Report partial write failure
rather than claiming both files saved. Preserve failed attempts and limitations.

Implementation readiness follows content/dependency checks; acceptance needs a
representative actual workflow and required workflow assertions. A generated
artifact does not prove publication, community review or human approval.
