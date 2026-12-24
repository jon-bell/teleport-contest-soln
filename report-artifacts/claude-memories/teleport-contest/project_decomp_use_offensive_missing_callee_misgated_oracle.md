---
name: project_decomp_use_offensive_missing_callee_misgated_oracle
description: use_offensive DECOMPOSED — MISSING_CALLEE_CLUSTER (capture-poor) + mis-gated on un-greenable per-fn replay-sweep; fix=muse-dispatch coordination oracle + callee-readiness gate
metadata: 
  node_type: memory
  type: project
  originSessionId: 904563a3-3450-4d6a-84cf-5f42ac4c02d8
---

`use_offensive` (muse.c:1823-2033) DECOMPOSED 2026-07-21 (branch decomp/use_offensive-…, commit b7f4bbad).

**Class: MISSING_CALLEE_CLUSTER (capture-poor) + MIS-GATED ORACLE.** Pure switch-dispatcher over gm.m.has_offense; every case delegates all RNG + effect to a callee (mzapwand+buzz/buzz_force_miss wands; mplayhorn horns; mbhit→mbhitm/bhito bolt; m_throw potions; mreadmsg+m_useup+drop_boulder_on_* scr_earth; lightdamage camera). Captured records (seed3100-wizard-polyself, 3 distinct) have RNG tapes 4/10/19 long but use_offensive's own direct RNG is 0-1 rn1() — the rest is callee-owned. 9/14 callees unported (buzz_force_miss, mbhit, mbhitm, bhito, mreadmsg, mplayhorn, drop_boulder_on_*, m_throw-not-in-inventory).

**Why 5 models failed = MIS-GATE, not hard port.** Exhausted packet gated on per-fn replay-sweep (`replay-sweep-green`) which demands use_offensive-alone reproduce the callee tape → 9/9 RED regardless of port quality (deepseek 9/9 = structural signature). The per-fn sweep is UN-GREENABLE for a delegating dispatcher.

**Fix (all committed, WS-I gates green):**
- RE-SCOPE port-use_offensive.yaml → EXISTING passing muse-dispatch command-replay oracle (`command-replay-green`), same as sibling find_offensive + family use_defensive/use_misc baselines. LANE=coordination (keystone-porter --subsystem muse-dispatch). Parked in lane-coverage-allowlist.json.
- New `tools/equiv-test/use_offensive-callee-readiness.mjs`: monotonic ready/total gate (5/14 today, BLOCKED_ON_CALLEES exit 3 → GREEN exit 0). Mechanizes "attemptable yet?".
- `build-instrument-muse-use_offensive-canary-001.yaml`: extend muse-dispatch canary set with use_offensive-red-corpus + confirm --direct-fn scopes RNG through-callee.
- harness-infra-gaps: use_offensive weak-oracle + 8 callee coverage_gaps (buzz/bhito/drop_boulder_* jsonl are 0-record).

**Callees already owned** by mthrowu decomp (m_throw, mbhit tree — see [[project_decomp_thrwmu_missing_callee_capture_poor_coordination]]) and music-dispatch (mplayhorn — see [[project_decomp_do_play_instrument_missing_callee_coordination]]). Don't re-mint them.

**DON'T:** re-dispatch use_offensive as a replay-sweep packet; re-decompose; re-mint callee packets. Same pattern as [[project_decomp_stackobj_missing_callee_merged_downstream]] (downstream, mis-gated) and [[project_decomp_hmon_pure_wrapper_missing_callee_hmon_hitmon]] (pure wrapper).
