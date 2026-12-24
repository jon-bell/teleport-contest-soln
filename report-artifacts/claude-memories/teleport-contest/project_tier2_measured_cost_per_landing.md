---
name: project_tier2_measured_cost_per_landing
description: "Tier-2 cost is now measurable via tools/fleet/lane-cost.mjs (harvested from ~/.claude transcripts, no dispatch change) — $20.63/run, ~$50/landing vs Tier-1's $2.99/landed function; a good landing costs only $13."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T04:15:20.205Z
---

**MEASURED 2026-07-28** with `tools/fleet/lane-cost.mjs --backfill` over the
07-24..28 ledger (97 of 150 result rows priceable; 53 predate the
worktree-stamped schema).

| metric | value |
|---|---|
| total | **$2,000.81** / 34.9 wall hours |
| per dispatched run | **$20.63** |
| per run reaching candidate-or-landed | **$32.27** |
| per landing (40 landings) | **~$50** |
| Tier-1 comparison | **$2.99** per landed C function |

**The crossover is not "Opus is 17× costlier."** The seed0600 flip — the only
measured score movement — cost **$13.42 in 17.3 minutes**. A landing is cheap;
$50 is what you pay when most dispatches die on mechanics. The waste concentrates
exactly there: `wall-killed-with-work` averages **$38.67/run** and `no-output`
**$32.61** — the two priciest classes per run both deliver nothing —
plus $424 across `no-result-json*`. ~$709 of the $2,001 bought no candidate at
all. Fix the mechanics and $/landing falls without touching the model.

**HOW it's measured, and why not the obvious way.** Do NOT add
`--output-format json` to the `claude -p` invocation: the envelope escapes the
session's RESULT JSON inside a string and breaks
`claude-lane-record.mjs`'s brace-balanced scan for `"outcome"` — trading a
metrics gap for a verdict-delivery outage. Instead harvest what already exists:
`~/.claude/projects/-tmp-claude-lane-wt-wt-<target>-<ts>/*.jsonl` carries
per-event `message.usage` + timestamps, and the dir name IS the ledger's
`(target, ts)` tuple. Mechanical join, no dispatch change, works retroactively.
`--backfill --write` stamps `costUsd`/`durationMin`/`tokens` into ledger rows.

**Rate card used (verify before reusing):** Opus 5 $5/$25 per MTok, cache read
0.1×, cache write 1.25× (5m TTL) / 2× (1h). The lane's 1M-context Opus bills at
standard rates — no long-context premium.

**Cost shape is cache-dominated:** the flip run was 15.4M cache-read tokens vs
106K output. Cache read at 0.1× is why a 17-minute Opus session is $13 and not
$60 — and why an earlier attempt to budget the fleet in raw tokens rather than
dollars was meaningless (see [[project_fleet_cost_ceiling_not_token_ceiling]]).

Related: [[project_tier2_bottleneck_is_integration_not_porting]],
[[project_claude_lane_recorder_crash_destroys_work]],
[[project_cheap_fleet_402_provider_outage]]
