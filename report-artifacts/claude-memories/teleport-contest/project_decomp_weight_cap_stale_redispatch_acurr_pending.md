---
name: project_decomp_weight_cap_stale_redispatch_acurr_pending
description: "weight_cap re-dispatch (2026-07-20) is a STALE RE-MINT — prior decomp on main is complete; blocker is fleet execution of the pending acurr gauntlets packet, not a missing decomp"
metadata: 
  node_type: memory
  type: project
  originSessionId: 3f95e9d2-64f1-4645-8afd-d14aeab857de
---

**weight_cap re-dispatch = STALE RE-MINT (verified 2026-07-20).** The decomposer was
re-routed to `weight_cap` on the SAME exhaustion history the prior decomp
(commit 0d7a9839, already on main) fully handled. Re-verifying against main found the
diagnosis unchanged and every artifact live — no new decomposition was needed.

- **Root (still correct):** `weight_cap` is faithful in `js/weight.js:116`. The single
  seed0360 record diverges `exp=1000 got=650` because callee `acurr(u,A_STR)`
  (`js/attrib.js:91`) omits the C gauntlets-of-power special case (attrib.c:1206 →
  STR19(25)=125). INCOMPLETE CALLEE, porter-fixable — `worn.uarmg.otyp=161` is captured.
- **Instrument (live, green-capable):** `node tools/weight-encumbrance-diff.mjs --fn weight_cap`
  → `RED(porter-fixable:acurr) #0(exp=1000 got=650 STR-BOOST-CAPTURED)`, exit 1. Flips
  GREEN once acurr lands. Second gate `auto-replay-sweep.mjs --filter weight_cap` = same.
- **Packet (pending):** `tasks/generated/port-acurr-gauntlets-strboost.yaml`
  (`priority: high`, target `acurr` in js/attrib.js) routes cleanly. **js/attrib.js:86-91
  still says "not ported" → the fleet never consumed it.**

**The blocker is fleet EXECUTION, not decomposition.** Correct lever = make the
orchestrator dispatch the already-scoped high-priority acurr packet; do NOT re-decompose
weight_cap again. Same failure mode as [[project_decomp_redispatch_stale_selectable_packet]]
(get_cost_of_shop_item) and the zap-resist stale re-mint — re-dispatch on an unchanged
exhausted marker without re-verifying main.

**Why:** decomposers must re-verify main before minting; an exhausted marker that is
already decomposed + instrumented + packetized just needs the packet run.
**How to apply:** on any `weight_cap` (or similar) re-dispatch, first `git log` the fn's
prior decomp commit + run its instrument; if RED-with-pending-packet and the fix hasn't
landed in js/, STOP — it's a stale re-mint, escalate packet dispatch instead.
Also retired the superseded `port-fix-weight_cap-001.yaml` (WS6g placeholder mis-scoped
at weight_cap itself). See [[index_decomposed_diagnoses]].
