---
name: project_mlevel_tele_trap_decomposed_missing_callee_cluster
description: mlevel_tele_trap DECOMPOSED — missing-callee cluster (teleport_pet gate + migrate_to_level mover throwing stubs); strong oracle; new teleport_migration Gate-0 cluster-gate + leaf-first packet chain
metadata: 
  node_type: memory
  type: project
  originSessionId: f4a433fc-e892-4bce-8987-51566a4cade0
---

mlevel_tele_trap (teleport.c:2005) — 5 porter models diverged 411/412 with NO
port bug. Root class = **MISSING CALLEE CLUSTER**: `teleport_pet` (entry gate,
unported) + `migrate_to_level` (mover, throwing stub js/dog.js:480) reached on
~every record ⇒ every faithful port threw before scoring. Deeper chain:
migrate_to_level→{mon_leave, relmon(js/dog.js:481/482 stubs)}, relmon→mon_leaving_level.

**Oracle is STRONG, not blind** — the sweep's state_after_diff carries
`fmon.count` + `migrating_mons.count` (= relmon's real effect: mon off fmon list
→ migrating_mons) + int return (0/3) + rng seq. NO recapture/gap-ledger needed.
Corpus: 417 rec, 412 return Moved(3), only 12 consume RNG; NO leash/worm/steed →
m_unleash/get_mleash/count_wsegs/wormgone/remove_worm/seemimic stay stubbed.

**Delivered (branch decomp/mlevel_tele_trap-*, commit 1b099d94), lane=packet:**
- `tools/equiv-test/mlevel-tele-migration-gate.mjs` — leaf-first cluster
  green_count view over per-fn sweep; `--validate` self-checks green canaries
  (clamp_hole_destination hi-conf + seetrap) vs red control (mlevel_tele_trap).
- `SUBSYSTEM_INSTRUMENTS.teleport_migration` (additive) → instrument-first-check PASS.
- packets: L0 port-random_teleport_level (7 rec, RNG, indep — parallel), L1
  port-relmon (75, co-port mon_leaving_level), L2 port-migrate_to_level (21,
  co-port mon_leave, dep relmon), L3 port-mlevel_tele_trap re-scoped (411,
  co-port teleport_pet, dep L0+L2). Gate: `mlevel-tele-migration-gate.mjs --json`
  require green_count==3 before re-dispatching L3.

**Generalizable lever (reusable technique):** capture-RICH missing-callee cluster
⇒ don't just decompose callee-first — also register a *leaf-first green_count
cluster-gate wrapping the existing per-fn sweep* as a SUBSYSTEM_INSTRUMENTS
entry. It satisfies Gate-0, gives the wave-supervisor a monotonic frontier
ready-set, and needs NO new oracle (the sweep is already strong). Same family as
[[project_meatmetal_decomposed_missing_callee_cluster]],
[[project_dmonsfree_dealloc_monst_throwing_stub_false_green]]. No-capture helpers
(teleport_pet/mon_leave/mon_leaving_level) stay routable by co-porting them inside
their capture-having caller's packet (caller's sweep = their only oracle).
