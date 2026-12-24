---
name: project_parallel_fuzz_engine
description: The parallel-porter + fuzz approach (validated 2026-05-31). Worktree-isolated porters clustered by independent ROOT FILE land concurrent fixes with zero collision. Fuzzer works but current signal is chargen-dominated (steering gap).
metadata: 
  node_type: memory
  type: project
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

Validated end-to-end on 2026-05-31 (huge autonomous orchestrator run, 9/64→10/64
plus broad depth gains).

**Track 1 — parallel porters (the productive engine):**
- Dispatch N porters via Agent `isolation:"worktree"`, each on a divergence root
  in a DISTINCT FILE (cluster by file, not @function — see [[feedback_parallel_subsystem_collision]]).
- Each investigates→fixes-if-GENUINE→validates BOTH gates IN its worktree→reports
  its `git diff`. Orchestrator applies clean disjoint diffs to main, re-gates the
  COMBINED result (depth --strict + full P+S), commits, pushes.
- ~50-65% land; clean OFFSET/coupled BOUNCES are valuable — they auto-surface
  refined next-focus + coupled clusters (e.g. trap-dispatch, mattacku/hitmu,
  find_roll_to_hit). Worktree branches are recoverable since commits are pushed.
- Landed this way: corpse_chance, ROWNO, corpse-color, ~14 commands (seed1337
  PASS#10), inventory/oclass, XP-on-kill, object-shuffle, dragon-scale wish,
  dosounds, autosearch, trap-dispatch, mksobj(+1284), combat AD_PHYS/ELEC
  (seed0300 RNG-complete), mkclass. All dual-gated, zero regressions.

**Track 2 — fuzzer:** `tools/fuzzing-pool/run.mjs --duration N --persist` runs
8-core AFL + mutator.so + bandit (corpus generates fine: 401K execs, 12591
entries, mutator bandit learns). Fixed a divergence-scan `E2BIG` (commit
2ac0043 — chunk shard argv). BUT the scan found 11334/12591 diverge dominated
by CHARGEN (trquan/u_init_misc/newpw, u_init.c) — the fuzzer mutates the
chargen/OPTIONS prefix, so signal is chargen-space, not gameplay-space. This is
instrument-breadth (JS chargen fragile for role/race combos outside the 64), NOT
leaderboard-direct (public 64 pass chargen). **Steering gap:** seed the fuzzer
from POST-chargen IR states (or have the mutator preserve the chargen prefix and
mutate gameplay steps) to get gameplay-divergence signal. See `orchestrator:fuzz-scan`.

**Verdict:** parallel porters = the leaderboard+breadth engine (use the public
divergence map: rank failing sessions by seq/total, split same-fn-wrong-arg
GENUINE vs diff-fn OFFSET). Fuzz needs steering work to add gameplay signal.
The dominant remaining leaderboard blocker is the coupled per-turn/moveloop/input
keystone (see [[project_bugboard_state]]) — serial single-owner work.
