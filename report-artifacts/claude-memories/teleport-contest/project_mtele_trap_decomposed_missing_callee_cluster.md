---
name: project_mtele_trap_decomposed_missing_callee_cluster
description: mtele_trap DECOMPOSED — MISSING CALLEE CLUSTER masked by STALE INVENTORY (rloc/goodpos/onscary/noteleport_level all falsely port_status=live but are throwing/lying stubs); STRONG rng oracle; new teleport_relocate Gate-0 cluster-gate + leaf-first packets
metadata: 
  node_type: memory
  type: project
  originSessionId: bea8821e-41cc-41a4-abe8-3b8b1c5ff353
---

mtele_trap (teleport.c:1962) — 5 porter models failed with NO port bug in the
target fn. Root class = **MISSING CALLEE CLUSTER masked by STALE INVENTORY**.
mtele_trap is RNG-free but its dominant branch (359/389 records) is
`rloc(mtmp,RLOC_NONE)`, a THROWING stub (js/makemon.js:3050) that
c-function-inventory.json falsely reports port_status=live. rloc's RNG-loop
iteration count is decided by `rloc_pos_ok`(unported,no-js) → `goodpos`(LYING
`return true` stub js/trap.js:709, no RNG, C rng=1) → `onscary`(throwing stub
js/makemon.js:3019) — ALL falsely inventory-"live". Gates: noteleport_level
(throwing stub js/makemon.js:3030) + teleport_pet (unported). mvault_tele reached
by 0 records → stays stubbed. Branch mix: trap_once=0, isok(teledest)→rloc_to_core
(already ported)=30, else→rloc=359. Oracle STRONG (355/389 carry rloc's full
rng_consumed) — NOT blind.

**Why the 5 models failed exactly:** sonnet/opus 380/380 (stubbed callees
faithfully → threw); deepseek-pro/glm 1/380 (inline-approximated rloc's RNG loop,
matched 379/380 but can't reproduce last record because lying goodpos makes
rloc_pos_ok always-accept → wrong rn2/rnd count).

**Delivered (branch decomp/mtele_trap-*, commit ae961525, lane=packet):**
- `tools/equiv-test/mtele-relocate-gate.mjs` — leaf-first green_count cluster gate
  over per-fn sweep (NO new oracle). Self-validates: green canaries isok+rloc_to
  clean + red control mtele_trap red → verdict PASS. `--cluster` = green_count/4
  frontier + ready_next. Registered SUBSYSTEM_INSTRUMENTS.teleport_relocate;
  instrument-first-check PASS.
- packets: L0 port-onscary(500,new) ∥ port-noteleport_level(67,reconciled);
  L0-infra harness-fmon-identity-goodpos(recapture goodpos, fixture purged 0717
  by dedup exit-2 worm-segment m_at blind); L1 port-goodpos(reconciled from
  PHANTOM records_total:500→0 HELD+allowlisted); L2 port-mtele_trap-002 rescoped
  (co-port rloc+rloc_pos_ok+teleport_pet, mvault_tele stubbed, blocked_until
  cluster green_count>=3).

**Generalizable levers (reusable):**
1. **STALE-INVENTORY false-live is the hidden blocker** — before trusting a
   `calls_ported`/port_status=live callee, grep its js body for `not yet ported`
   throw OR a `return true`/`return 0` LYING stub. Here 4 callees were falsely
   live. Same family as [[project_mpickstuff_decomposed_stale_inventory_missing_callee]],
   [[project_dmonsfree_dealloc_monst_throwing_stub_false_green]],
   [[project_mlevel_tele_trap_decomposed_missing_callee_cluster]] (sibling, same
   teleport_pet gate).
2. **PHANTOM capture packet** — a records_total:N packet whose captures/<fn>.jsonl
   doesn't exist (fixture purged) is an un-passable landmine; reconcile to
   records_total:0 + HELD + allowlist, and file the harness recapture.
3. **DUP-EXPORT hazard** — a stub in the wrong module (makemon.js/trap.js) vs the
   gen-predicted target (teleport.js): porting the real body to the target while
   leaving the stub = two exports, sweep resolves the stub → false RED. Every
   leaf packet needs a wiring_contract demanding exactly one export.
4. Capture-RICH missing-callee cluster ⇒ register a leaf-first green_count
   cluster-gate wrapping the existing per-fn sweep (satisfies Gate-0, monotonic
   frontier, no new oracle); co-port no-capture helpers (rloc/rloc_pos_ok/
   teleport_pet) inside their capture-having caller's packet.
