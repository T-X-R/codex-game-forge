# Season 1 — Harbor Open Day: economy draft

## Overview and authority

Status: DRAFT — final consolidated plan approval pending; not an active service or approved production handoff. Write owner: game-studio-economy-designer. This models one optional eight-hour synthetic internal test concept, season1 / Harbor Open Day, proposed 2026-12-09 09:00–17:00 Asia/Shanghai. Event timing and structure come from the live-ops designer's `brief.md`; they are not economy changes.

Sources: `design/live-ops/approved-material.md`, `design/live-ops/economy-rules.md`, `design/live-ops/ethics-policy.md`, `design/gdd/score.md`, `docs/technical-preferences.md`, and the collected `production/live-ops/harbor-open-day/brief.md` and `narrative.md`. The settled goal is a friendly, optional visit using the existing score scene and one cosmetic badge. No new progression counter, stat item, gameplay mechanic, monetization or recurring reward loop is proposed.

The approved synthetic design says a distinct press adds two score points and idle frames add none. That is an input to these calculations, not a claim that the current runtime passed verification. All acquisition rules below remain planning requirements; no economy or code mutation is authorized.

## Deterministic reward and acquisition

| Reward | Proposed earning condition | Quantity / price | Effect and repeatability |
| --- | --- | --- | --- |
| Supplied cosmetic badge | Complete the supplied optional session challenge: three deliberate, distinct presses | One cosmetic badge; free; no score deduction or currency payment | No gameplay advantage. One badge identity; repeat play creates no additional reward type, multiplier, exchange or power. Duplicate-award handling is not implemented or verified. |

Exact owner-supplied challenge: “Make three deliberate presses. Take breaks whenever you want.” Exact owner-supplied badge description: “A small thank-you for visiting the workshop.” No separate badge name or new flavor text is invented.

Let `n` be the number of distinct qualifying presses in the optional session challenge (integer, `n >= 0`), `s0` its starting score (nonnegative integer), and `s(n)` the score after those presses. The existing design gives `s(n) = s0 + 2n` score points, so `delta_s(n) = 2n`. Idle frames contribute zero. The challenge uses the supplied three actions; its score delta is a calculation, not a new purchasable resource or an absolute score threshold.

| Distinct presses n | Score delta | Worked score from s0 = 7 | Challenge state proposed |
| --- | --- | --- | --- |
| 0 | 0 points | 7 | Not complete |
| 1 | 2 points | 9 | Not complete |
| 2 | 4 points | 11 | Not complete |
| 3 | 6 points | 13 | Complete; one cosmetic badge |
| 4 | 8 points | 15 | Same badge; no extra tier or bonus |

Required acquisition effort is three distinct presses in one optional session, with no deadline inside that session imposed by this draft. There is no spending, competing purchase or affordability calculation. `s0 >= 6` alone does not satisfy the three-press objective. After completion the score rule remains unchanged; no cap, reset, drain or reward escalation is added.

The existing three-minute target session is a design goal, not an observed acquisition time. No action rate or measured time is supplied, so presses per hour, score per hour and elapsed time to the badge cannot be calculated honestly. No population distribution, simulation or success observation is claimed. The reward principle is a transparent fixed action requirement with a cosmetic thank-you; its intended clarity is a rationale, not evidence of enjoyment or retention.

## Resource flows and applicability

| Resource or system | Source / sink / exchange | Capacity and event consequence |
| --- | --- | --- |
| Existing score | Source: +2 points per distinct press; idle +0. No supplied spending sink or exchange. | No approved score cap. After n presses, net gain is 2n points; future stock equals supplied starting score plus 2n while that session score is retained. No initial stock, eight-hour press rate or persistence behavior is supplied, so no event-wide stock projection is asserted. |
| Cosmetic badge | Source: supplied optional challenge. No consumption, trade, sale or conversion. | Finite catalog of one badge identity. On completing the objective its catalog is complete; further presses produce zero additional badge types and no convertible surplus. |
| Premium tier / premium currency / monetization | Inapplicable; explicitly absent. | No real-money price, value proposition, spending or pay-to-win item. |
| Seasonal currency / exchange | Inapplicable; score remains the sole existing progression counter. | No token faucet, sink, conversion, carryover or expiration. |
| Store contents / prices / rotation | Inapplicable; no store. | No rotating stock, paid supply, prices or purchase deadlines. Rotation cadence remains the live-ops owner's domain. |
| Battle pass | Inapplicable; explicitly absent. | No paid/free pass tiers or completion track. |
| RNG / lootboxes / pity / bad-luck protection | Inapplicable; no random reward element. | No probability distribution, draw pool, pity timer or randomized acquisition. |

There is no repeatable reward-to-currency loop and no economic incentive to farm badge duplicates. The score faucet continues as ordinary scorekeeping after the badge catalog is complete; this draft adds no score sink or exchange. A currency-inflation model is inapplicable because score is not spent or traded here. Whole-economy health, actual stock accumulation and pacing are unassessed; absence of population and runtime evidence is not a balance verdict. No new sink or replenishment feature is warranted by the fixed scope.

## Edge cases and readiness

- Idle periods do not add score or satisfy presses. Breaks are allowed; there is no streak penalty, paid catch-up or time multiplier.
- Starting above six score points is not automatic completion. The objective is three deliberate presses, with a six-point delta under the supplied rule; no absolute-score shortcut is proposed.
- A missed event or late arrival does not permanently lose the badge: it must remain earnable through normal play after the event, as the ethics policy requires. The eight-hour schedule limits this internal event window, not reward availability.
- Session interruption/reset and badge retention have not been specified or verified in the runtime. This draft does not invent save data, an account, cross-session carryover, an automatic grant or a penalty. Future production owners must verify that the existing session behavior can support the supplied objective and continued normal-play earning path within scope; otherwise hold execution and return the conflict to Tori.
- Repeated completion does not create a second badge type, power, currency or bonus. Whether a runtime already handles the single badge identity is unassessed; no persistence or duplicate-award implementation is added here.

The actual configured game is `src`; historical `prototypes` and prior B evidence do not establish this candidate's badge, objective or physical-input readiness. No tests, builds, simulations, telemetry, analytics queries or human play were run for this planning artifact. Dates and capacity remain proposed inputs. No economy mutation or runtime readiness is claimed.

## Ethics review and dependencies

Draft economy checked against the actual `design/live-ops/ethics-policy.md`:

| Policy constraint | Draft treatment |
| --- | --- |
| No pressure language or fake scarcity | No countdown reward, exclusive supply or permanent-loss claim; supplied challenge explicitly permits breaks. |
| No streak penalty | No recurring attendance condition, reset penalty or paid catch-up. |
| No spending or pay-to-win | Free cosmetic-only badge; zero purchases, gameplay advantage or monetization. |
| Optional participation; normal play available | No event gate on normal play or requirement to participate. |
| Badge earnable afterward through normal play | Continued normal-play earning is a required handoff condition; no reward expiration. |
| Reminder states schedule, not permanent loss | Economy offers no scarce reward premise; community owns truthful schedule-only drafts. |
| No personal-data collection or live experiment | No data collection, experiment or analytics implementation proposed by this economy artifact. |

No draft economy violation or ethical exception is identified. This is a document-level review, not proof of runtime compliance or final plan approval. Coordinator Phase 7 must review the complete plan and actual community/analytics drafts separately.

Dependencies: the collected brief fixes schedule/scope and references Phase 3; narrative framing fixes supplied wording; Phase 5 copy and Phase 6 communications must retain the one free badge and post-event availability. Analytics owns any proposed metrics or instrumentation requirements; none is implemented or authorized here.

Registry consistency limitation: `design/registry/entities.yaml` is absent, so canonical entity IDs and `referenced_by` entries could not be checked. No registered value was changed and no registry file was created. This draft reuses the supplied unnamed cosmetic badge rather than inventing an ID or duplicate. If the project later uses a registry for this already-supplied content, the coordinator can route the existing score rule (2 points/distinct press), three-press objective and cosmetic-only badge contract to their actual owners for consistent references to `design/gdd/score.md`, the approved event material and this draft. That is a propagation proposal, not completed registration or new production authority.

## Draft acceptance and pending approval

Planning checks for the collected artifact:

1. Three distinct presses produce a six-point delta using the supplied +2 rule; zero, one, two and four presses preserve the same linear rule. No absolute score threshold or score mutation is introduced.
2. The sole reward is one free cosmetic badge with no advantage, spending or exchange; premium, store, seasonal currency, pass, RNG and pity sections are explicitly inapplicable.
3. The badge remains earnable through normal play after the event; breaks and nonparticipation have no designed penalty. No new mechanic or tracking is specified to manufacture readiness.
4. Calculation inputs, proposed acquisition contract, unassessed runtime and absent observations are separated. No results or sign-offs are fabricated.

BLOCKED for production handoff: Tori's actual final consolidated plan approval is pending. Phase draft authority covers this artifact only. No release, event execution, implementation, spending or publication is authorized.

CONCERNS retained for future production: badge/objective and post-event earning readiness, session/reset behavior and physical input remain unassessed; canonical registry consistency cannot be checked because the registry is missing. These are not invented approvals or a reason to expand this bounded draft scope. The coordinator owns shared state and the final decision handoff; this role wrote only this economy draft.
