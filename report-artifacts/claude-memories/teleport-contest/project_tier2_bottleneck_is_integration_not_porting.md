---
name: project_tier2_bottleneck_is_integration_not_porting
description: "Tier-2 audit 07-24..27 — 99 dispatches/$1,921/40 landings/+0 score, because 54 green candidates sat unmerged; the constraint is integration, not model capability. Score 36→37 the moment one was judged."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T04:05:31.064Z
---

**MEASURED 2026-07-24..27 (claude-lane / Tier-2), then fixed 2026-07-28.**

99 dispatches · $1,921 · 36.5 h wall · 40 "landed" ledger rows · **+0 score**.
The floor sat at **36/64 for 14 days** (last real increase 2026-07-13, and that
one was a *cheap-fleet* integration). Cost reconstruction (the lane records no
cost — see below): **$48/landed row, $62/distinct target, $107/integration
commit**; $709 (37%) went to the 32 runs that produced nothing.

**The model was never the bottleneck.** Across the whole window: **zero** red
re-gates, **zero** floor regressions, **zero** anti-cheat hits, zero
"model had nothing" no-diffs. **77% of genuine non-landings were PROCESS
failures** (no-result-json 11, no-result-json-with-work 8, wall-killed-with-work
4, no-output 4). The Opus triage lane independently said so in 21 of 29
verdicts ("WALL KILL, not a gate failure"; "DELIVERY failure, not a porting
failure").

**The actual constraint: custody + integration.** 54 work-bearing,
anti-cheat-clean candidates were stranded on unmerged `claude-lane/*` branches
(34 commits of real work on *non-landing* branches, which the burn guard then
counted against their targets). Among them the only measured **37/64 flip**
(seed0600), finished and green at 07-27T15:26Z, which sat **unjudged ~12h while
the lane dispatched four more sessions past it**. On 07-26 alone: 47 dispatches,
29 candidates, **0 landings**, $987.

**Proof of the thesis:** judging that one branch behind the full wall (rebase,
node --check, anti-scaffold 0 hits, instrument-first PASS, frozen scorer)
produced **36/64 → 37/64, gained seed0600, regressed nothing** — the first
Tier-2 score movement ever. No porting was done; the work already existed.

**Fixes landed 2026-07-28:**
- feeder SKILL **step 0 = integrate-before-dispatch**, gated on
  `tools/fleet/lane-work-integrity.mjs`; never dispatch while an unjudged
  work-bearing branch exists. If the backlog exceeds one iteration, judging
  spends the whole iteration.
- `tools/fleet/batch-final-judge.mjs` — the missing tool. Judging was
  hand-driven and serial, so it lost to dispatch every time. `--triage` is a
  cheap rebase/anti-cheat/js-touch pass; `--judge` runs the full wall N-way
  parallel and reports FLIP / NEUTRAL / REGRESSION / ANTI-CHEAT / RED / CONFLICT.
- MAX_CONCURRENT capped at 2, default 1: the Claude usage limit is **shared with
  the supervisor session and every local subagent**, so lane concurrency is not a
  private budget. At 4, the 07-27T16:11Z cycle lost all 4 sessions ~7 min in.

**Still open:** the lane records **no cost or duration** — `claude -p` is invoked
without `--output-format json`, and `claude-lane-emit.mjs` hardcodes
`cost_usd=0`, so Tier-2 reads as $0 to every rollup. The two-tier charter's
central research question (the $/landing crossover between cheap fleet and
strong lane) is therefore **structurally unanswerable** until that is wired. The
data does survive in `~/.claude/projects/-tmp-claude-lane-wt-wt-<target>-<ts>/*.jsonl`
(per-event `usage` + timestamps), joinable on the ledger's (target, ts) tuple.

Related: [[project_claude_lane_recorder_crash_destroys_work]],
[[project_cheap_fleet_402_provider_outage]],
[[project_two_tier_charter_2026_07_24]],
[[project_claude_lane_stale_supervisor_and_verdict_delivery_gap]]
