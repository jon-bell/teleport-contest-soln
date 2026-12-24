---
name: project_monkilled_unported_helper_blocker
description: monkilled packet un-greenable — corpse diffs produced entirely by unported mondied; also hits Monnam/pline_mon stubs.
metadata: 
  node_type: memory
  type: project
  originSessionId: 34e7be4e-8427-4631-9a7c-f22a973b6603
---

`port-gen-monkilled-001` (mon.c:3363 `monkilled` → js/mklev.js) is a
multi-helper DEPENDENCY blocker, NOT a capture gap. Ladder-exhausted fleet
failed VACUOUS (recordsRun=0). Escalation port (faithful, throwing stubs per
charter) makes records RUN: **51/51 diverge**.

**Why un-greenable in a one-function task:**
- All 51 capture records have `how=0` (AD_PHYS) ⟹ `gd.disintegested=false` ⟹
  the `else` branch calls `mondied(mdef)`. `mondied` is UNPORTED (throwing stub
  in js/makemon.js). Its `make_corpse` subtree is the SOLE producer of the
  captured tracked diffs `fobj.count` + `context.ident` (corpse creation +
  next_ident). monkilled alone can never reproduce them.
- The visible-kill path (`fltxt` non-null && cansee) also calls the throwing
  stubs `Monnam` / `pline_mon` (both un-ported in js/mklev.js despite the
  packet's "calls_ported" listing). Under the sweep's real vision bridge rec#0
  first-error = `not yet ported: Monnam`.
- `gd.disintegested` (inventory's state_diff_field) is NOT in MAPSTATE schema
  (always false→false) ⟹ produces no tracked diff; it's a red-herring field.

**Prereqs to unblock:** port `mondied` (+ make_corpse) and `Monnam`/`pline_mon`
FIRST, then monkilled greens. The faithful monkilled port is already written to
js/mklev.js in the escalation worktree — correct, just gated red on the stubs.
Same class as [[project_fire_damage_chain_wrapper_dependency_blocker]] (unported
helper produces the effect) rather than a levl/side-channel capture gap.

**DECOMPOSED 2026-07-12** (branch decomp/monkilled-1783818769049,
docs/DECOMP-monkilled.md, plan tasks/generated/plans/monkilled.plan.json). 5
leaf-first packets: L0 {corpse_chance | Monnam | pline_mon}, L1 mondied, L2
monkilled.rescoped. Key added facts: (1) monkilled per-fn sweep is already a
STRONG oracle (tracks fobj.count/context.ident/rng_consumed) — no new instrument
needed for monkilled itself. (2) corpse_chance is a real UNPORTED RNG-consuming
leaf (rn2(tmp) tail; exotic gas-spore/mon_explodes/losehp branches off the
how=0 corpus → stub). (3) mondied's make_corpse call is a SIGNATURE SEAM: C
make_corpse(mdef, CORPSTAT_NONE) [2-arg] vs js make_corpse(mtmp,x,y) [3-arg] →
port calls make_corpse(mdef, mdef.mx, mdef.my). (4) corpse_chance + mondied are
wrapped + reentrant-capturable (depth 8) but 0 deployed records (nested-only) ⟹
filed coverage_gap ledger entries; harness-unpark RECAPTURE unlocks their per-fn
gates. Monnam (500 recs) + pline_mon (wrapper) dispatchable NOW; the two RNG
callees wait on recapture. Fallback = coordination lane gated by the monkilled
sweep alone. (5) fltxt="" is NON-NULL/truthy in C — port must enter the
cansee-guarded visible branch.
