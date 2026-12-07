# Season 1 — Harbor Open Day: analytics proposal

Status: DRAFT — final consolidated plan approval pending. This is a specification for an optional eight-hour synthetic internal concept, not observed event results or implemented tracking.

Write owner: game-studio-analytics-engineer. Inputs: `brief.md`, `narrative.md`, `design/live-ops/ethics-policy.md`, and `docs/technical-preferences.md`. The parent supplied the approved event/economy constraints. Proposed window: 2026-12-09 09:00–17:00 Asia/Shanghai. Actual game root: `src`; historical prototypes and evidence are not new event observations.

## Design question and selected approach

The bounded question is whether this plan offers an understandable, optional visit to the existing score scene with a cosmetic thank-you, without pressure, monetization or data collection. This draft can assess the plan's consistency; it cannot establish participant understanding or enjoyment without unavailable human evidence.

The settled approach is **zero new telemetry and no live experiment**. A no-data artifact review fits this small internal concept and its future designer 2h + QA 1h capacity estimate. It yields scope/ethics evidence only, with no behavioral effectiveness claim. Participation measurement, dashboards and experiments are not necessary to fill a service-oriented template. The eight-hour schedule does not become an eight-hour minimum play requirement; the normal three-minute session target is a design goal, not a measured result or timer.

## Proposed success criteria and participation target

All criteria below are proposals for owner review. No target observation, participant count or result is asserted.

| Criterion / metric | Definition and proposed target | Evidence state / limit |
| --- | --- | --- |
| Participation target | No minimum turnout or participation-rate quota for this optional internal test. Population and invitation count are unspecified; an arbitrary percentage would be unsupported. | Behavioral participation: NOT ASSESSED and not collected. Approval must not be represented as a turnout result. |
| Participation rate, if an authorized aggregate source ever exists | `P / E`, where E is the number of eligible invitees who actually received the internal invitation and P is the number of those invitees who voluntarily started a visit within the same eight-hour window. One person counted once; E = 0 means undefined, not 0%. | Definition only, not a collection proposal. E and P are unknown; no IDs, roster, invitation logs or attendance records may be created here. A compliant deduplicated aggregate source is not established. |
| Plan clarity / optionality | Proposed artifact-review target: all 4 planned touchpoints identify optional participation and avoid permanent-loss claims; supplied challenge includes permission to take breaks. Denominator: the 4 calendar touchpoints, not players. | Can be checked against actual drafted copy by the coordinator. Passing this textual criterion would not prove human comprehension. |
| Fairness / scope | Proposed artifact-review target: 0 paid elements, stat advantages, recurring penalties, personal-data requirements or live experiments; badge remains earnable afterward. Denominator: the complete supplied event plan. | Check supplied sources and drafts; no production behavior inferred. |
| Challenge completion | Definition only: completing the supplied three-deliberate-press session objective. No completion-rate target is set without an eligible/started denominator and approved evidence source. | No completion observations or badge readiness established. Do not infer failure, abandonment or intent from absent data. Acquisition math is the economy owner's separate output. |
| Retention-lift target | Not applicable: no baseline, follow-up observation window, recurring service or retention loop is approved. | No D1/D7, return-rate lift or causal retention claim. Keeping normal play available is an ethics requirement, not measured retention. |
| Battle-pass completion target | Not applicable: no battle pass exists in this scope. | Do not add a pass or a completion proxy. |

This is a feasible planning evaluation for a tiny test because its current checks use the actual draft text and fixed policy, not statistical population assumptions. It is deliberately insufficient to claim engagement success. Any later request for a numeric turnout/completion target must first supply its purpose, eligible population, compliant evidence source and owner decision; none is needed to finish this bounded draft.

## Funnel applicability

| Funnel | Eligibility / ordered steps | Question and limitation |
| --- | --- | --- |
| Optional visit / progression | Conceptual eligible invitee → voluntary visit → supplied challenge → cosmetic badge. | Describes the intended path only. No firing events, identifiers, observations or drop-off inference. Badge availability is not verified. |
| Onboarding / tutorial | Not applicable: no new onboarding or tutorial is in scope. | No start/completion/exit tracking is proposed. |
| Monetization | Not applicable: no payment, currency, store or premium tier. | No revenue/conversion dashboard or spending goal. |
| Retention | Not applicable to this non-recurring eight-hour concept. | No return obligation, streak, loss framing or retention funnel. |

## Instrumentation and privacy requirements

| Layer | Actual / proposed state | Requirement for this plan |
| --- | --- | --- |
| Existing instrumentation | Technical preferences specify no analytics, player-data storage or remote services. A static keyword scan of `src` found the score call/display and no matching analytics, telemetry, network/storage APIs; this limited scan is not a runtime audit. | Treat event tracking as absent, not as working instrumentation. |
| New event schema | No event names proposed. Default role convention is `[category].[action].[detail]`; no governing project event schema was found under design/docs/production. There is no naming mismatch to resolve because this plan introduces no events. | Event purpose, firing condition, properties and consumer: all inapplicable to an empty event set. No hidden event or SDK. |
| Collection / identity | None. No IDs, session fingerprints, raw keypresses, timestamps linked to people, participant roster or individual completion history. | Do not send, store or export player data. No personal-data collection. |
| Consent / opt-out | Optional tracking is disabled by design for everyone; ordinary play and badge eligibility cannot depend on analytics consent. | No opt-out that continues the same tracking; no consent interface or policy change is introduced. |
| Retention / deletion | No new analytics data exists to retain; no analytics storage, uploads or backups are proposed. | No retention period is invented. Any future collection is blocked until purpose, consent/opt-out, lawful handling, retention and deletion requirements are actually settled by the owner. |
| Specification handoff | This file is the entire analytics proposal. | No programmer integration task, dashboard implementation or tracking deployment is authorized or started. |

No separate event schema, experiment registry, analytics data standard or collection/retention document was found by a filename inventory under `design`, `docs` and `production`. This is an input gap for future tracking, not permission to invent a registry or collect data. The existing no-data policy governs this plan and removes the need for those production integrations here.

## Experiments and dashboards

**A/B test status: not applicable and not proposed.** The ethics policy prohibits live experiments. Hypothesis, population/segments, variants, stable per-player assignment, primary/secondary metrics, sample size, minimum duration and exposure allocation are therefore inapplicable for this plan. No experiment is running or approved. No baseline, effect-size or variance assumption is supplied; there is no power calculation or statistical-significance claim. The eight-hour event window is not statistical justification for a test duration. An absent registry does not prove no external test exists, and no concurrent-exposure claim is made.

Daily health and economy-health dashboards are inapplicable to this one-off offline, zero-monetization concept. A feature-performance chart also has no approved data source. No chart, query or data pipeline is implemented. Proposed reporting is limited to a static coordinator review of the drafted plan against the artifact criteria above; no player grouping or time-series collection is required. Human play, subjective experience and physical input remain NOT ASSESSED, with no synthetic histories promoted to event evidence.

## Decisions and handoff

BLOCKED for production handoff: Tori's final consolidated plan approval is pending. No scope-preserving analytics draft decision requires implementing tracking. The live-ops owner keeps event/schedule decisions; economy keeps reward decisions. Any future insights would go through the coordinator to the responsible designer/Producer, and any later tracking-system proposal to the Technical Director and owning programmer; none was consulted or tasked by this draft.

CONCERNS: participation/completion cannot be measured under the current absence of an authorized aggregate source; behavioral success, badge readiness and human understanding remain unassessed. Those limitations must remain visible, rather than fabricating targets achieved, observations or a statistical win. This draft neither blocks the other planning components nor authorizes downstream collection.
