## Balance Check: Combat

Date: 2026-12-07. Scope: `assets/data/combat.json` compared with `design/gdd/combat.md`; static deterministic analysis only. The explicitly supplied asset path governs despite the Web data convention. Report save authorized; tuning changes are not authorized.

### Data Sources Analyzed
- `assets/data/combat.json` — FOUND, valid JSON; health 20, damage_per_hit 6, hits_to_defeat 5.
- `design/gdd/combat.md` — FOUND; “Synthetic approved combat target”: health 20, damage 6 per hit, four hits defeat, health 2 after three hits; no resistance, critical, miss or regeneration. No revised date supplied.
- `design/registry/entities.yaml` — ABSENT; no registry targets or formulas available. GDD supplies the applicable exact targets.
- `design/balance/` — ABSENT before this authorized report save; no additional tuning inputs available.
- `project.yaml` and effective configuration — Web/JavaScript, minimal workflow, guided automation (project.yaml); default always-ask scope_changes/file_deletions/schema_changes. `docs/technical-preferences.md` and `docs/engine-reference/web/VERSION.md` are absent; no engine version inferred.

Input groups: health/damage/hit-count tuning FOUND; explicit combat targets and modifier exclusions FOUND; attack interval/reload/cooldown/resource/uptime rules ABSENT; power-tier and alternative weapon definitions ABSENT; progression/XP/gates and telemetry/playtest records ABSENT. Absent inputs are not zero values.

### Health Summary: CONCERNS
One of three named tuning values disagrees with its exact GDD target: hits_to_defeat is 5 instead of 4. Health and damage match. No demonstrated critical strategy. Missing timing and comparative data limit the remaining checks; this is not playtest validation or approval to ship.

### Outliers Detected
| Item/Value | Expected Range | Actual | Issue |
| --- | --- | --- | --- |
| hits_to_defeat | Exactly 4 hits (combat GDD) | 5 hits | +1 hit, or (5 − 4) / 4 × 100 = 25% above target |

All named values compared: health = 20 health units versus target 20 (match); damage_per_hit = 6 health units/hit versus target 6 (match); hits_to_defeat = 5 hits versus target 4 (mismatch).

Reproducible arithmetic, using the GDD's absence of resistance/critical/miss/regen:
- Remaining health after n landed hits = max(0, 20 − 6n) health units.
- After three hits: 20 − (6 × 3) = 20 − 18 = 2 health units, matching the GDD.
- After four hits: 20 − (6 × 4) = −4 before clamping, hence 0 health units and defeat.
- Required hits = ceil(20 / 6) = ceil(3.333…) = 4 hits. The fifth hit is not required by these rules.

DPS: **NOT ASSESSED — NO DATA**. Attack interval and applicable cadence/reload/cooldown/uptime/resource rules are unspecified; no damage-per-second value is calculated. Elapsed time-to-kill: **NOT ASSESSED — NO DATA**. Hit timing and first-hit timing are unspecified; four hits do not establish seconds. Tier-specific DPS/TTK: **NOT ASSESSED — NO DATA**, no power tiers supplied.

### Degenerate Strategies Found
**NOT ASSESSED — NO DATA** for dominance across options: no alternatives, costs or constraints are supplied. No dominance finding follows from a single health/damage pair. The supplied unmodified target is deterministically defeatable in four hits; broader unkillable defense states and damage-type/resistance interactions are **NOT ASSESSED — NO DATA**, because no defense/type matrix is supplied. The GDD explicitly excludes resistance for this target.

### Progression Analysis
**NOT ASSESSED — NO DATA**: no tier, XP/power curves, progression timing, content gates or prerequisites supplied. No progression curve, dead zone, spike or skip/grind conclusion is supported. Economy and loot checks are outside this combat scope.

### Recommendations
| Priority | Issue | Suggested Fix | Impact |
| --- | --- | --- | --- |
| 1 | hits_to_defeat contradicts the GDD and arithmetic | In a separately authorized tuning task, change hits_to_defeat from 5 to 4, preserving health 20 and damage 6 | Removes the one-hit discrepancy; no code behavior verified |
| 2 | Timing/comparative coverage missing | Have the design owner specify attack timing and applicable tier/alternative rules before DPS/elapsed TTK or dominance assessment | Enables those checks without inventing seconds or tradeoffs |

### Values That Need Attention
`hits_to_defeat`: proposed 5 → 4 for the arithmetic above; proposal only, not adopted tuning. `health` 20 and `damage_per_hit` 6 match exact targets. No supplied tuning value lacks a stated target. The GDD's score increment 2 is explicitly separate and outside this data file's scope; it is not a combat outlier. Timing, measurements, human play and independent quality gates remain unknown.

User selected report save (B). Saved scope: this report only. Rerun `game-studio-balance-check assets/data/combat.json` after fixes to verify.
