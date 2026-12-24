---
name: project_backlog_novelty_and_stale_floor
description: "The \"54 stranded candidates\" was mostly duplicates+rot — honest count was 17 already-landed / 36 conflicting / 3 integrable. Also: display-timing-floor.json had no regenerator and reverted the floor 37→36 within minutes of a flip."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T04:33:19.870Z
---

**Two corrections measured 2026-07-28, both about trusting a number without
re-deriving it.**

## 1. `commits ahead` overstates a candidate's value

`merge-base..branch` counts commits already on main, because git only drops them
by patch-id during *rebase*. Four candidates reporting 4–5 commits ahead each —
all judged NEUTRAL — collapsed on rebase to **one** genuinely-new commit between
them; seed1100 collapsed to **zero** (its dosearch0 autosearch work was already
in). Re-triaging all 58 claude-lane branches on the honest measure:

| | branches |
|---|---|
| ahead of main | 58 |
| **already landed** (novel=0) | **17** |
| **conflict** with current main | **36** |
| genuinely integrable | **3** (4 novel js commits) |

So the audit's "54 stranded work-bearing candidates" was mostly **duplicates and
rot, not stranded value**. The real stranded value was ONE branch — the seed0600
37/64 flip — and it was worth more than the other 57 combined.
`tools/fleet/batch-final-judge.mjs` now reports `novel`/`jsNovel`, orders
`judgeOrder` by novelty, and returns an `ALREADY-LANDED` verdict before paying
for a scorer run.

**Backlogs rot, confirmed within the hour:** seed0371 and seed0367 rebased
cleanly in batch 1 and CONFLICTED in batch 2 an hour later, because the 12
commits landed in between invalidated them. Candidates are all cut from the same
`origin/main`, so integration must be **serial** — land one, re-judge the next.

## 2. `display-timing-floor.json` had no regenerator

It supplies BOTH `baselinePassing` and the failing-session list the queue turns
into work — and was hand-maintained. Minutes after main hit 37/64, the lane
restarted, `claude-lane-queue.mjs` regenerated from the stale file, and
`baselinePassing` reverted to **36**. That would have (a) accepted a regression
to 36 as "floor held" and (b) kept dispatching ~$20 Opus runs at seed0600, a
session that now passes. **A lagging floor licenses the regression it exists to
prevent and aims the fleet at solved problems.**

Fix: `tools/reviewer/refresh-floor.mjs` (`--from <scorer.json>` reuses a run you
already paid for; `--check` exits 1 on drift). Required on the landing path in
the feeder charter — deliberately NOT in tier1, which is the cheap tier and this
needs a full ~8-minute scorer run.

## 3. Bonus: the lane-health memory gate false-HOLDs on page cache

It held the lane at `memory.current/memory.max = 99.7%` on a healthy host: 66.6 GB
of reclaimable `file` cache (66.4 GB `inactive_file`) vs **617 MB** `anon`,
pressure ~0, oom_kill=0. Our own scorers generate that cache. Now gates on the
working set (anon+slab) plus any recorded oom_kill. **A gate whose false-HOLD
rate rises with throughput is worse than no gate.**

Related: [[project_tier2_bottleneck_is_integration_not_porting]],
[[project_tier2_measured_cost_per_landing]],
[[project_claude_lane_recorder_crash_destroys_work]]
