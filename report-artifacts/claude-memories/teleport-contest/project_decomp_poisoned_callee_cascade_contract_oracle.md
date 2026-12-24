---
name: project_decomp_poisoned_callee_cascade_contract_oracle
description: poisoned DECOMPOSED — callee-cascade contamination blind oracle; contract-partition Gate-0 + leaf-first packets
metadata: 
  node_type: memory
  type: project
  originSessionId: 12f64bf3-74b2-428f-bcbb-3f3985e4d5c8
---

`poisoned` (attrib.c:316) DECOMPOSED 2026-07-21 (branch decomp/poisoned-*, commit 6a46275f).

**Root blocker = WEAK/BLIND ORACLE by callee-cascade contamination** (NOT a port
bug). Five porters failed: sonnet 50/216, opus 105/216 — *different* diverge count
per model = the oracle, not the port, is the blocker (same tell as
[[project_null_front_loaded_corpus_blind_oracle]]). The replay sweep asserts the
FULL 48-key state_after_diff, conflating poisoned's own writes with its callees':
- `display.botl` (92 recs) → losehp/setuhpmax SET_BOTL. The live **js/dokick.js
  losehp is an overfit stub that DROPS SET_BOTL** ([[project_losehp_decomposed_callee_contamination_setbotl]]),
  so ANY faithful poisoned shows botl:MISSING. losehp's contract, not poisoned's.
- `hero.multi`/`context_move` (17) → end_running / turn-boundary artifact.
- `invent.count`/`objs_deleted.count` (3) → done() death subtree, un-isolatable.
poisoned's OWN contract is narrow: hero.uhp/uhpmax (HP arith) + adjattrib stat loss.
Only genuinely-unported callee = the trivial RNG-free leaf **adjuhploss** (11 lines);
**poisontell is ALREADY ported (attrib.js:885) — inventory digest STALE.**

**Fix (instrument):** `tools/poisoned-contract-diff.mjs` — re-partitions the sweep
DIAG (DIAG_ALL_DIVERGENCES=1) BY KEY: asserts contract keys, delegates SET_BOTL/
boundary keys, drops whole done()-death records. FAIL-CLOSED (unknown key=contract).
Registered subsystem `poison` in subsystem-instruments.mjs. `--selftest` = synthetic
RED→GREEN canary (instrument-first-check --subsystem poison → PASS). `--adjuhploss-check`
= formula gate for the leaf. Cross-validated on losehp live DIAG.

**Packets (lane=packet, buildtool-next):** port-adjuhploss-001 (leaf, validate_cmd
--adjuhploss-check) → port-poisoned-002 (reminted from gen-poisoned-001; gate swapped
replay-sweep-green→contract-green; depends_on adjuhploss). poisoned greens INDEPENDENT
of the losehp botl fix because botl is delegated.

LESSONS: (1) a thin dispatcher fn's per-fn sweep is contaminated by callee cascades
(done/losehp/turn-boundary) — build a contract-partition oracle, don't re-port.
Generalizes to any fn calling done()/losehp/adjattrib. (2) Superseded the 2026-07-18
harness-gaps "corpus-thin/vacuous→seed-lane" MISDIAGNOSIS (not thin: 162/216 carry
poisoned's own leaf writes). (3) DIAG_ALL_DIVERGENCES=1 on auto-replay-sweep gives
per-record key:kind pairs on stderr — reusable substrate for any contract-partition
instrument. (4) losehp packet target_js_file=js/cmd.js is WRONG (live in dokick.js).
