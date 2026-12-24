# Tier and model evidence

No single trustworthy campaign-wide “packages dispatched / landed / rejected / no-change” denominator exists across all eras. This file reports the exact recoverable units and marks the rest unknown. The most comparable model evidence is the controlled same-packet bake-off; the November dispatch log is an operational record with pre-guard attempts and shared package continuations.

## Recoverable outcome counts

| Tier/model | Dispatch evidence | Landed / productive evidence | Rejected evidence | No-change evidence | Interpretation |
|---|---|---|---|---|---|
| DeepSeek Flash/Pro | Campaign total unknown; June instrument 4/model, October session sample in source | June each 2/4 instrument acceptance; October Flash +68,420 screens | June each 0/2 research-spec accepted | Unknown | Pro October 19 packets only, +73,086; ~83 min/packet. Model subject mentions are not package totals |
| GLM-5.2/5.3/Turbo | Campaign total unknown; June 4 trials, October 30-packet GLM-5.3 comparison | June 2/4 accepted; GLM-5.3 22/30 positive, +84,091 screens | GLM Turbo regressed 29 sessions | Unknown | GLM-5.2 ~51k screens is rounded source report. Authoring sometimes timed out after 2 h with no scenarios |
| Claude Opus | 166 event=result rows (contains candidates and final outcomes); full dispatch total unknown | 43 event=result landed rows; 218 landed rows in all record types | 6 event=result not-landed rows | No reliable exclusive no-change total | Candidates, final judges, notes and repeated target records overlap; no denominator for success rate |
| Claude Sonnet | 19 event=result rows including smoke fixtures; 30-packet controlled porter sample | 2 event=result landed rows; controlled 24/30 positive (not landings) | No campaign-wide rejected total recovered | No campaign-wide no-change total recovered | September 5 pipeline 49 ports/13 waves; September 901–910 100 dispatch slots |
| Claude Fable label | No explicit Fable-model dispatch rows established | Unknown | Quota exhaustion killed concurrent agents | Not applicable | Memory names Fable limit; do not infer a distinct model-quality experiment from quota wording |
| Codex | 982 wrapper attempts / 61 stems; 243 surviving launch logs | 37 exposed stems have explicit landing receipts | 3 stems co-mentioned with rejection | 20 stems co-mentioned with no-change | Mixed-model exposure; actual causal outcomes not joined to individual runs |
| Gemini Hydrogen | 126 wrapper attempts / 69 stems | 56 exposed stems have explicit landing receipts | 2 stems co-mentioned with rejection | 32 stems co-mentioned with no-change | 2/3 initial long package trials filter-blocked; labels follow wrapper model |
| Gemini Neon | 9 wrapper attempts / 9 stems | 0 explicit landing receipts in frozen log | 0 rejection co-mentions | 0 no-change co-mentions | New Phase II work still running or outcomes recorded elsewhere; zero is not failure |
| Local claude-lane (overlaps Opus/Sonnet) | 1,015 mixed historical records; 2,741 explicitly tagged reachable commits | Formal result rows 46 landed including one model-unspecified | 6 not-landed result rows | no-output/no-result-json distinct from no-change | This row is a lane and overlaps the Claude model rows; it must not be added to them |

The Codex/Gemini rejection and no-change columns above are **co-mentions**, not certified per-tier decisions: a line can discuss more than one package, and a package can switch tier. Landing receipts are exact package/hash syntax, but exposure joins give shared credit to every model that attempted that stem. They do not establish which model wrote the landed change. `data/package_explicit_landings.csv` has 181 distinct package/hash events over 127 stems; `data/package_status.csv` preserves every join and source line.

The frozen November package corpus has 194 directories: 174 RESULT.md, 153 BRIEF.md and 143 gate.out. Across all 194, the last explicit PACKAGE marker is COMPLETE on 87, PARTIAL on 68 and unspecified on 39. These include later Phase II/tooling packages, not just C gameplay files. Markers are self-reports, not independent closure certificates. Some reports carry many continuations; their session, branch-side and mutant totals are cumulative snapshots and must not be summed.

The pool mixes C function packages, Mac-fix rounds, session authors, Phase II work and research/admin tasks, including this evidence task. Only 101 briefs explicitly use the C-function-package header; 41 have no retained brief. See data/package_kinds.csv and tier_package_kinds.csv for this scope split. None of the whole-pool numbers is an exclusive C-porting-only total.

## Why raw dispatch counts overstate work

Codex: 982 wrapper-attempt lines across 61 stems; 695 have usage ≥85%, 282 below 85%, five NA. The wrapper logs before refusing or launching. Its current code also permits a temporary user-defined ceiling override, so usage≥85 does not by itself prove refusal on every historical attempt. The surviving 243 `codex-N.log` files each identify gpt-6.1-sol; 238 have a final reported-token total, summing **127,919,827 CLI-reported tokens**. This subtotal does not distinguish input, output and cache, is not an invoice, and may omit running/pruned/overwritten runs. It is not comparable to Claude cache-token fields.

Gemini: 126 Hydrogen and nine Neon wrapper attempts, matching 135 retained agy launch-log artifacts in aggregate. Artifacts alone do not establish successful model completion. Hydrogen began with engrave (six commits), dokick and steal continuations; memory reports two of three blocked by Gemini filters. Neon becomes default November 29. Source data pins attempts to explicit model IDs; package RESULT filenames alone do not identify the author.

Exact case: the log repeats “continuation dispatched” at usage=85 on a five-minute cadence. These are launcher attempts; the subsequent guard decides whether an agent runs. We did not query any usage service, authenticate, or use credentials to reconstruct this.

## Controlled model evidence

| Experiment / model | Sample / positives or acceptance | Measured result | Cost/time and limitations |
|---|---|---|---|
| June 20 DeepSeek Flash | 4 trials; 2/2 mechanical, 0/2 research-spec | 2/4 accepted | $0.0079 per accepted; corrected checker invalidated initial 3/4 claim |
| June 20 DeepSeek Pro | 4; 2/2 mechanical, 0/2 research-spec | 2/4 accepted | $0.0334 per accepted; hard task not improved |
| June 20 GLM-5.2 | 4; 2/2 mechanical, 0/2 research-spec | 2/4 accepted | $0.064 per accepted |
| Oct 13 Sonnet 5.5 | 30; 24 positive | +89,659 stacked pool screens | Median 2.7 min/packet |
| Oct 13 Codex gpt-6-astra high | 30; 25 positive | +79,201 | Median Codex 5.4 min/packet; placeholder scope refusal explained one gap |
| Oct 13 Codex gpt-6.1-sol high | 30; 25 positive | +80,563 | Same packets/base/pool; default moved to Sol |
| Oct 13 Codex Astra xhigh | 30; 25 positive | +80,623 | No demonstrated practical superiority over Sol |
| Oct 13 Haiku 5.5 | 30; 12 positive | ~68% of Sonnet screens at ~26% cost in generator bake-off | Haiku→Sonnet did not save overall cost vs Sonnet-only in source comparison |
| Oct 15 GLM-5.3 | 30; 22 positive | +84,091 (~94% of Sonnet) ~26 min/packet | Best non-Claude model in this experiment; not universal capability ranking |
| Oct 15 DeepSeek Flash | Source same-packet bake-off | +68,420 | ~$7–10 total, source estimate |
| Oct 15 DeepSeek Pro | 19 returned packets | +73,086 | ~83 min/packet, ~$2/packet; incomplete vs 30-packet competitors |
| Oct 15 GLM-5.2 / Turbo | Same bake-off source | ~51k for 5.2; Turbo regressed 29 sessions | Rounded number / negative result; avoid invented precise deltas |

Scores are local 500-session pool screens, not held-out judge points. “Positive” means a measured improvement, not necessarily merged. The sample and task mix bound all model conclusions. Source: [memory/codex-porter-matches-sonnet.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-porter-matches-sonnet.md) and [repo/docs/instrument-fitness/M6-bakeoff-decision.md](/home/researcher/teleport-contest/docs/instrument-fitness/M6-bakeoff-decision.md).

## Claude historical lane receipts

`claude-lane-ledger.jsonl` has 1,015 JSON rows: 186 event=result, 29 verdict, one initializer and 799 ad-hoc notes without an event key. It contains smoke fixtures and repeats candidate/final-judge outcomes. In formal result rows, Opus has 83 candidates, 43 landed, 14 no-result-json, nine no-result-json-with-work, six not-landed, four wall-killed-with-work, two no-output and five stop outcomes. Sonnet has 11 candidates, two landed, two stop-converged, two no-output, one no-result-json and one stop-falsified. The latter includes a canary smoke test. These rows cannot be interpreted as distinct dispatch totals.

100 rows contain token receipts. Deduplicating identical (model,target,tokens,costUsd,durationMin) tuples leaves 94 observed resource receipts: Opus 79, Sonnet 15. Opus telemetry cost subtotal $1,692.5489 and 1,835.3 agent-min; Sonnet $241.1488 and 193.4 agent-min. These are recorded API-style cost estimates, **not subscription charges or full campaign spend**. Deduplicated source-line sets and separate input/output/cache token fields are in data/claude_lane_resource_receipts.json. Large cache-read totals represent repeated cached context, not distinct text produced.

## Commit tags are supporting labels, not model utilization

| Subject pattern | Matching reachable commits | First / last timestamp |
|---|---|---|
| claude-lane | 2741 | 2026-07-07 23:13:02 +0000 / 2026-10-25 02:05:27 +0000 |
| fleet | 48 | 2026-07-03 14:05:45 +0000 / 2026-07-12 07:20:18 +0000 |
| DeepSeek | 20 | 2026-06-20 17:28:30 +0000 / 2026-09-06 02:46:18 +0000 |
| GLM | 20 | 2026-06-20 19:32:46 +0000 / 2026-07-21 20:24:22 +0000 |
| Codex | 1 | 2026-11-26 02:15:18 +0000 / 2026-11-26 02:15:18 +0000 |
| Gemini | 2 | 2026-11-02 05:13:59 +0000 / 2026-11-02 05:13:59 +0000 |
| Sonnet | 106 | 2026-05-05 01:24:20 +0000 / 2026-07-19 12:24:36 +0000 |
| Opus | 26 | 2026-05-05 12:07:04 +0000 / 2026-10-27 10:04:29 +0000 |
| Fable | 0 |  /  |

The 2,741 claude-lane tags span July 7–October 25. Only one subject names Codex and two name Gemini, despite extensive documented use; absence of model names is not absence of work. The 19,135-commit HEAD history also includes inherited skeleton, merges, tooling and documentation. Authors are usually researcher/Jonathan Bell/teleport-bot, not reliable model labels. `--all` finds 31,097 unique commits in the Phase I repository; outcome/tag tables intentionally use the supplied HEAD command and exclude unmerged branch work.

## Typical failure modes by tier

- DeepSeek/GLM: poor research-spec instrumentation, insufficient/vacuous captures, fabricated state and wrong scope; raising cheap model size did not repair the anchor task. GLM authoring can time out without scenarios.
- Opus: coupled paths and structural routing produce productive work, but expensive repeats, stale diagnoses, quota exhaustion and self-asserted green gates still occur.
- Sonnet: high productive packet rate in matched experiments; first-divergence packet routing, no-caller helpers and compensating fixes required supervisor review.
- Codex: placeholder target treated as hard scope, slower median, quota-attempt churn, stale/no-witness returns and partial package closure. Billing/pacing holds are availability events, not capability failures.
- Gemini Hydrogen: long-run content-filter interruption, including zero-commit returns; packages often need continuation on another tier.
- Gemini Neon: only early Phase II evidence in this snapshot; no controlled quality estimate.
- Fable: observed quota-limit wording on Claude tasks; no evidence to separate a distinct model-specific porting efficacy rate.

Evidence: [mine/ledger/DISPATCH.log](/home/researcher/mine/ledger/DISPATCH.log); [mine/ledger/bin/codex-go.sh](/home/researcher/mine/ledger/bin/codex-go.sh); [mine/ledger/bin/agy-go.sh](/home/researcher/mine/ledger/bin/agy-go.sh); [memory/antigravity-gemini-tier.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/antigravity-gemini-tier.md); [memory/claude-rate-limit-farm-to-codex-gemini.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/claude-rate-limit-farm-to-codex-gemini.md). See data/tier_package_exposure.csv, launcher_artifacts.csv, package_status.csv, dispatch_events.csv, claude_lane_model_outcomes.csv.
