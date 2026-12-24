---
name: project-lane-health-preflight-landed
description: "lane-health-preflight Gate-0 instrument built BUT NEVER MERGED TO MAIN — the claude-lane is still starving itself via leaked instrument procs; verified still unmerged + 15h-stale supervisor at 2026-07-26T10:45Z"
metadata: 
  node_type: memory
  type: project
  originSessionId: 13afdbd7-b50d-4782-85eb-20d40da06ea0
  modified: 2026-07-26T10:43:31.327Z
---

**2026-07-26.** `tools/fleet/lane-health-preflight.mjs` was BUILT (Gate-0 subsystem
`lane-health`, branch `claude-lane/lane-health-preflight-1785045050065`) — but
"landed" means landed ON A BRANCH. **It never reached main.** Three

> **RE-VERIFIED 2026-07-26T10:45Z (seed0366 triage).** `git merge-base
> --is-ancestor` = NO on origin/main for ALL SIX lane commits (d273bd59,
> d93d47d5, 6de12b92, 43f33ae2, 72e5d876, b8a242a5 — including, ironically,
> `instrument(lane-delivery): did committed work reach its consumer?`). grep
> confirms ZERO preflight/pressure references in `tools/fleet/claude-lane.sh`
> on main. So the leak fix has been sitting unmerged for 4.5h while the lane
> kept dispatching into the saturated host: 30 leaked runners summing
> **1806.7% CPU on the 16-core quota**, loadavg 51, `cpu.pressure full
> avg10=47.3%` — measured ~2.4x wall-clock stall (`first-divergence.mjs
> seed0366`: 22.2s wall / 9.2s user). Supervisor PID 2829414 still up since
> Jul 25 18:57 (15h44m), i.e. pre-dating even the 907d4f3d teardown fix —
> proven live by seed0360/seed0209 recording `preserve:true` yet still logging
> `Deleted branch` (recovered via reflog → `salvage/seed0360-c8a5944b`).
> **Merging is necessary but NOT sufficient — the supervisor must be
> relaunched** (fact 1 below). See [[project_scratch_runner_two_sided_leak]],
> [[project_claude_lane_stale_supervisor_and_verdict_delivery_gap]].


days of "porting failures" in the claude-lane were actually ONE infrastructure
bug: `claude-lane.sh` teardown `rm -rf`'d worktrees without reaping the process
trees they spawned, so brief-generation's ~21 parallel session oracles
reparented to PID 1 and span forever on a deleted cwd. Self-reinforcing: leak →
CPU starvation → next porter blows its wall → another teardown → more leak.

Measured live at commission: **339 leaked procs, oldest 88.3 HOURS**,
`cpu.pressure full avg60 = 81.4%` on the 16-core quota, memory 98.0%. After
`--reap`: pressure → 5.03%, node procs 366 → 23, leaked → 0, with all 4 live
`claude` sessions (one 17h old) and all 5 lane feeders untouched.

**Three operational facts worth keeping:**

1. **Running bash feeders do NOT pick up edits to `claude-lane.sh`** — bash
   parses function bodies at process start. The 907d4f3d branch-deletion fix was
   already live for ~7h while a pre-fix feeder kept destroying commits. Any
   claude-lane.sh change requires killing and relaunching the feeders. Three were
   running at 2026-07-26T06Z (PIDs 2829414 / 298454 / 401198).
2. **`comm == "node"` is a required reap guard, not cosmetic.** An args-only
   match hits `claude`/`bash`/`timeout` procs whose *prompt text* names the tools
   — a triage session once matched itself. Match on the script TAIL, never the
   raw argv: the biggest leak family lived under a path *containing*
   "claude-lane", so path-based protection shields exactly what must die.
3. **Reap by closed ALLOW-list, never deny-list** — `tools/fleet/*`, the
   orchestrator, and the integrate/buildtool/retry loops are node and
   legitimately run for days.

**Anti-vacuity lesson (generalizes — see [[feedback_falsification_reflex]]):**
running the fault-injection proof on my own instrument found **4 vacuous
canaries** that a green `--self-test` had hidden — the `comm` guard was
unreachable dead code (assess() pre-filtered on comm before calling the
classifier), two guard canaries were protected by a *different* guard than the
one under test, and `orphan-aged` only relabelled rather than protected. A green
self-test means nothing until you have watched each guard go red. Related:
[[feedback_gate_claims_not_reverified]], [[project_tooling_principles]].

Still open (from the same triage chain, NOT done here):
`WALL_BY_CLASS['divergence-chain']` is still 1800s in
`tools/fleet/claude-lane-policy.mjs:31` despite a 4/4 kill rate at that wall vs
0 kills at 3600; and brief generation (~21 internally-parallel oracles, measured
at 14–29 min under load) is charged to nothing and capped by nothing.

**The wall evidence hardened 2026-07-26T10:45Z:** every exit-124 in
`/tmp/claude-lane.log` is a divergence-chain session at the 1800s wall
(seed0360 ×4, seed0209 ×2, seed0006, seed0366) — **8/8 kills at 1800s vs 0/5 at
3600s** (the instrument-build commissions all exited 0). And brief generation
being uncapped is now a *proven* leak source, not just an accounting gap:
seed0365's brief hung 48+ min and leaked one permanent 50–85%-CPU
`rng-slice-diff.mjs` runner every ~3 min — ~11 of them landed inside sibling
seed0366's 30-min window and blew its wall to a 0-commit `no-result-json`.
Dispatching two divergence-chain sessions in one cycle means one can starve the
other.
