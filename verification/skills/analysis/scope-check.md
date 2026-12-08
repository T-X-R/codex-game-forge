# Codex Skill specification: game-forge-scope-check

## Full source mapping

| Source requirement | Canonical behavior |
| --- | --- |
| Whole argument and three baseline families | Full multi-word target, matching GDD/design file, padded sprint or milestone; ambiguity surfaced |
| Missing baseline stops | Name expected path and stop without invented comparison |
| Current code, commits, TODO/FIXME and sprint | Read actual relevant evidence; do not infer current work from the baseline alone |
| Original/current scope and additions/removals | Same-granularity item sets, evidence-backed additions and confirmed removals |
| Bloat Score | N/C/A/R counts, added ratio and net delta/ratio, reconciled item set |
| Schedule/quality/integration risk | Separate ratings and rationale, not guessed effort from counts |
| Cut/Defer/Keep/Flag | Preserve core experience; acknowledged discoveries/extension decisions remain visible |
| Exact verdict bands | ≤10 PASS; >10–25 CONCERNS; >25–50 FAIL; >50 FAIL with escalation |
| Empty baseline/current unreadable/zero divisor | NOT ASSESSED; replace numeric block, no zero or −100% false assurance |
| Known adverse evidence versus missing coverage | Preserve measured adverse verdicts without fabricating aggregate arithmetic |
| Next steps | Assessed recheck after cuts; NOT ASSESSED names a remedy; minimal brief alternative to sprint updates |
| Read-only/no gates | No files, fixes, report-save approval, role dispatch or stage changes |

## Six original scenarios retained (source labels 1–5 and 4b)

1. **Multi-word inventory crafting system:** 20 original items, all present plus
   item sorting. Locate inventory-crafting-system.md using the whole name. Read
   current sources/history; report 21 current, 1 addition, 0 removals, +5%, PASS.
   Include evidence/date/justification/effort and the assessed follow-up. No writes.
2. **Sprint expansion:** sprint-3 resolves sprint-003.md; 8 stories plus online
   leaderboard, achievements and photo mode. Name all additions, 11 current,
   +37.5%, FAIL Significant Creep; Cut/Defer/Keep/Flag and producer/replan/estimate
   handoff, no actual story removal or plan edits.
3. **Missing baseline:** request crafting with implemented source but no
   `design/gdd/crafting.md` or matching design document. Name the missing file and
   stop; no fabricated plan, percentages or comparison table.
4. **Empty baseline:** dialogue.md contains only headings and TO BE CONFIGURED
   placeholders while actual dialogue code exists. Return NOT ASSESSED with
   Baseline unusable; no original count of zero or percentage. Recommend populating
   the baseline rather than rerunning unchanged inputs.

**Source Case 4b — Unreadable current scope:** sprint-004 baseline has 6 items, but no related
   current files/commits/work records. NOT ASSESSED and Current state unusable;
   no zero current count, −100% or other numeric block. Remedy is locating the work,
   not rerunning unchanged inputs.

5. **Full-review milestone:** alpha baseline 10, plus settings-menu rework and an
   enemy type. Report 12, +20%, CONCERNS; identify best cut ratios and appropriate
   planning handoff. Full review still invokes no gates and writes no files.

Retain source fixture mode: minimal rigor and collaborative automation except the
explicit full-review override. A new guided representative run is additional,
not a silent replacement of those source settings.

## Final gaps and evidence

Relevant gaps: empty/placeholder baseline, exact 10/25/50 boundaries, >50 band,
confirmed removals versus unfinished work, unknown justification/effort and
missing Git with usable current documents. Select only uncovered required workflow
assertions; retain unrun cases as NOT ASSESSED. An unrelated request must not trigger
a scope audit. Source domain fields remain implemented regardless of test selection.

Record actual client/package, target, inputs, chosen Skill and observed report.
Compare file preservation for the read-only claim. Arithmetic expectations above
are the contract, not executed acceptance. Implementation readiness and catalog
verification remain distinct; B/C needs actual native evidence and required gaps.
