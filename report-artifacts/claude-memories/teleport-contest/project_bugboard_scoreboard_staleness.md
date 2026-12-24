---
name: project_bugboard_scoreboard_staleness
description: "Bug board accumulates phantom blockers — entries for now-passing sessions never retired; meta PR#1 (2026-06-02) proposes a reconciliation gate. +7d follow-up due ~2026-06-09."
metadata: 
  node_type: memory
  type: project
  originSessionId: e2270725-7266-4b41-8e9d-600cc3ada1c1
---

Daily meta cadence 2026-06-02 found the bug board accumulates **phantom
blockers**: a `bugboard:*` entry is filed on divergence but nothing retires it
when the owning session flips to PASS. At 18/64 scored, all 7 sessions with a
landed `PASS#` commit in the prior 7d were still listed as active blockers
(seed0001→safe_teleds, 0070→gethungry, 1050→m_move, 1337→corpse_chance,
1500→obj_resists, 1800→getrumor, 1900→zapyourself).

**Root cause (structural):** `oracle:last-run` stores only aggregate
`passing`/`failing` COUNTS — no per-session set exists in Redis — so no
reconciliation job *can* know which entries to retire. `tools/redis-freshness.mjs`
checks only entry AGE (stale≥7d/critical≥21d), never the passing-set mismatch.

**Why:** phantom entries waste porter/allocator capacity and treat a passing
session's recorded first-divergence as live — a quiet Cardinal-Rule-3 violation.

**How to apply:** Proposal `policy-2026-06-02-bugboard-scoreboard-reconciliation`
(PR#1, branch `meta/bugboard-scoreboard-reconciliation`) → docs/GATES.md gate
spec + triage SKILL.md hard rule, rollout:direct. Fix needs harness to emit
`oracle:last-run.passing_sessions` (or `scoreboard:passing` SET) + an additive
read-only `--gate`. **+7d follow-up due ~2026-06-09:** check phantom-entry count
→ 0 after the harness schema lands. Related: [[feedback_redis_single_source_of_truth]]
(this is intra-Redis: bugboard must reconcile with the scored oracle:last-run).
Also-noted-but-not-proposed: cross-role bandit dormant (all arms total_runs=0,
ORCH_CROSS_ROLE_BANDIT unset in grind runs) [[project_auto_allocation_bandit]];
mutator campaign idle since ~2026-05-01 (bandit:global total_execs=0)
[[project_parallel_fuzz_engine]].

**2026-06-05 orchestrator update — a SECOND stale artifact (local, not Redis):**
`tools/depth-baseline.json` per-session `diverged_step` is also stale — it
labels NOW-PASSING sessions as RNG-diverging. Confirmed: it claimed
seed1337/seed0200/seed1300 diverge, but fresh `tools/first-divergence.mjs` +
`bash frozen/score.sh` show all three RNG-complete and PASS. So **never pick the
"closest-to-pass" target from depth-baseline.json** — re-derive gaps from a fresh
`score.sh sessions` run. The aggregate count (26/64 @ 4ff9288) is correct and
matches oracle:last-run; only the per-session detail (both Redis bugboard AND
depth-baseline) is stale. Recommend harness re-ratchet depth-baseline against
current HEAD. See [[project_count_prefix_quest_cluster]] for the lever this fresh
re-grounding surfaced.
