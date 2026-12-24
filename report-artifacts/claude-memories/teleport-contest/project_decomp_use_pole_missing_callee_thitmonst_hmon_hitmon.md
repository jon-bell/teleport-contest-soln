---
name: project_decomp_use_pole_missing_callee_thitmonst_hmon_hitmon
description: "use_pole decomp — MISSING_CALLEE_CLUSTER (thitmonst->hmon->hmon_hitmon) + weak oracle (65/66 vacuous FAIL); held, don't re-dispatch"
metadata: 
  node_type: memory
  type: project
  originSessionId: 96b11f67-0a0d-4859-a133-0b3826ccd5f6
---

`use_pole` (apply.c polearm) exhausted 5 models. Decomposed 2026-07-21
(branch decomp/use_pole-*, commit b8f2d6ca). See docs/DECOMP-use_pole.md.

**Root = MISSING_CALLEE_CLUSTER.** Chain: use_pole → thitmonst (dothrow.c) →
hmon (live wrapper) → **hmon_hitmon (uhitm.c, UNPORTED, the damage apex)**.
Capture corpus: 66 records, ALL autohit=1 (getpos path never captured). 65/66
are vacuous FAIL-path (ret ECMD_FAIL, 0 rng, 0 state-diff → a `return ECMD_FAIL`
stub greens them). The ONE discriminating record (call_index 0): ret ECMD_TIME,
rng **[5,4,2,15]** (15=rnd(20) dieroll in thitmonst; [5,4,2]=damage dice in
hmon_hitmon), hero.uhunger→898. That record is callee-gated → packet is
UNSATISFIABLE by a single-fn port (glm: 1/66 diverged; deepseek: export_missing).

**NOT a schema-visibility gap** — the prior rescope-lane VACUOUS/state_not_captured
entry mis-framed it. The empty state_after_diff on the 65 FAIL records is
FAITHFUL (fn returns early before the gb.bhitpos write). Do NOT schema-widen for
transient writes (harness-unpark 0718b already found them transient/corpus-inert).

**Instrument: no new tool.** The two hard axes are already green: strike RNG →
`combat-diff.mjs --subsystem combat` (PASS canary); attack_checks(185)/
overexertion(32) → per-fn capture-replay sweep. Decomposer contribution is
capture-side: coverage_gap ledger entries (thitmonst + calc_pole_range /
find_poleable_mon / snickersnee_used_dist_attk, all 0 captures) + a
discriminating-capture request for use_pole (varied FAIL + boulder/statue/freehit
+ ≥1 autohit=0) to close the residual weak oracle.

**Lane/DAG.** Layer0 packet-lane NOW: port-gen-attack_checks-001,
port-gen-overexertion-001. Layer1: port-gen-hmon_hitmon-001 (dispatcher-registry,
68 rec). Layer2 coordination: port-thitmonst.yaml (NEW, plan_subsystem →
port-architect, gated combat-diff). Layer4: port-use_pole.yaml re-scoped in
place — **held: true, no_more_porter_attempts, depends_on those 4,
blocked_until combat-diff green, autohit=1-only scope**. DON'T re-dispatch
use_pole as a fresh porter attempt until deps land. Related: [[project_decomp_hmon_pure_wrapper_missing_callee_hmon_hitmon]].
