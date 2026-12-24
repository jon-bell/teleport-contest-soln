---
name: project_mon_break_armor_decomposed_blind_oracle_coverage_observability
description: "mon_break_armor exhausted 5 models = BLIND ORACLE (coverage+observability), not a hard port; adequacy instrument + harness-unpark, not another attempt"
metadata: 
  node_type: memory
  type: project
  originSessionId: ce53b05f-ff36-44c3-8f88-2d331b8ec8a1
---

`mon_break_armor` (worn.c:1168) exhausted the full ladder (deepseek-flash/pro/glm + sonnet/opus). Root blocker = **WEAK/BLIND ORACLE (coverage + observability gap)**, NOT a hard port and NOT a pure missing-callee cluster.

**Tell:** the per-fn sweep is state-blind for this `void` side-effect-only fn. All 185 capture records are no-ops — 172/185 monsters wear nothing (`mon_misc_worn_check==0`); 13/185 carry `0x20000000` which is NOT a breakable-armor/saddle bit and `mon_minvent==""`; 0 rng, 0 state_after_diff, 0 usteed. The effect is monster-minvent object removal (`m_lose_armor`/`m_useup`) + window messages + steed `rnl(3)` — none land in the hero-scalar `state_after_diff` the sweep reads. A faithful port AND an empty stub both sweep green. Cross-model divergence spread was the tell: deepseek 185/185 (broken over-mutating port) vs opus/sonnet 2/185 (near-faithful hitting throwing `can_ride`/`instapetrify` stubs). Neither validated the target behavior.

**Lever:** for a `void`/side-effect fn that sweeps green on ~100% of records, build a corpus-adequacy instrument (`tools/equiv-test/mon-break-armor-oracle-adequacy.mjs`, monotonic adequate_fraction, RED 0/185 now, GREEN canary) + route to **harness-unpark** for coverage steering (newcham mon.c:5473 / were_change were.c:129 with armored/saddled monsters) + a monster-minvent/message side-channel — NOT another porter attempt. Whole cluster is capture-poor (`can_ride`/`instapetrify`/`m_lose_armor` all 0 records) ⇒ lane=coordination/capture-blocked; leaves + re-scoped keystone (`port-gen-mon_break_armor-002`, HELD behind adequacy gate) mint post-recapture. Confirms prior harness-unpark-0718b "NO_GLOBAL_WRITE / weak-oracle lane" verdict but completes it (instrument + decomposition). Branch `decomp/mon_break_armor-*`, commit 1b2dfc11, doc `docs/DECOMP-mon_break_armor.md`. Sibling of [[project_merged_decomposed_doubly_blind_objptr_oracle]] and [[project_dfeature_at_charptr_return_blind_oracle]] (void/return-blind class).
