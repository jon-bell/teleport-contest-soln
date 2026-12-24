---
name: project_movemon_decomposed_glue_over_fnptr_wrong_lane_blind_oracle
description: movemon per-fn packet DECOMPOSED — WRONG-LANE + blind oracle; RNG-free glue over fn-ptr iter dispatch whose leaf has 0 captures; redirect to already-green coordination instrument
metadata: 
  node_type: memory
  type: project
  originSessionId: b0285a59-2b5f-47d4-97da-414e2b33a852
---

`port-gen-movemon-001` (movemon, mon.c:1313) exhausted 5 models (deepseek-pro/glm/opus/sonnet).
Root: NOT a port bug — **WRONG-LANE + WEAK/BLIND ORACLE**. movemon is RNG-free glue
(`rng_calls_count:0`) over `iter_mons_safe(movemon_singlemon)`; its observable state
(somebody_can_move/vision_full_recalc/utotype) and ALL RNG live in the `movemon_singlemon`
callee subtree, whose capture file is EMPTY (0 records — **function-pointer indirection
escaped the `--wrap` recorder**). The isolated per-fn replay oracle checks only return + 3
scalars and FEEDS the recorded RNG tape, so it's blind to the monster-move interleave. Tell:
two faithful attempts (deepseek-pro, opus) plateau at the **identical 166/500** = structural
oracle ceiling, not code.

**Lever (decomposer pattern):** an auto-minted per-fn packet for *RNG-free glue over an
iter_*/fn-ptr dispatcher whose dispatched callee has 0 captures* is MIS_SCOPED. Do NOT
re-attempt and do NOT file a schema gap-ledger entry (fn-ptr 0-capture is a COVERAGE gap the
`harness-infra-gaps.json` charter explicitly excludes; capturing it wouldn't help). Redirect
to the COORDINATION lane. Here the correct instrument ALREADY existed + canary-green:
`movemon-pass`/`movemon-interleave` (tools/movemon-pass-diff.mjs, matchedMovemonPasses;
seed8000 16/16, seed2500 24/24, seed0016 64/64 leaf-for-leaf), realized via
`ff_movemon_one_pass()` in js/fastforward.js. Subsystem already decomposed:
`port-movemon-integration-packet0..3` + open banked-loop keystone
`port-gen-l2-movemon-interleave-banked-001` (js/allmain.js moveloop_core, seed5500
BANKED-EXIT-EARLY@turn49 51/60).

**How to apply:** retire the per-fn packet (status: mis_scoped + superseded_by), mint a
routable `type: wire_integration` redirect packet whose validate_cmd = the structural
instruments green. Recommend a `gen-port-tasks.mjs` guard for this class. See
docs/DECOMP-movemon.md. Sibling class to [[project_null_front_loaded_corpus_blind_oracle]]
(identical diverge-count across model ladder ⇒ check oracle first).
