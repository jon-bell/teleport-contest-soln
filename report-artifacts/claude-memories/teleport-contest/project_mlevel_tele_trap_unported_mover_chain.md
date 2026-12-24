---
name: project_mlevel_tele_trap_unported_mover_chain
description: mlevel_tele_trap DECOMPOSED (packet lane) — MISSING CALLEE CLUSTER monmigrate mover chain; migrate_to_level 21-rec sweep = adequate oracle; leaf-first packets + plan landed on branch decomp/mlevel_tele_trap
metadata: 
  node_type: memory
  type: project
  originSessionId: 1e15aace-cd12-4ecb-8a50-fb95caf5eb6e
---

**mlevel_tele_trap (teleport.c:2005) — UN-GREENABLE from js/teleport.js alone.**
Sibling of [[project_mtele_trap_unported_mover_subsystem_blocker]] (monster mover family).

WS5 claude-lane escalation 2026-07-13 (fleet ladder VACUOUS recordsRun=0 ×3).
I wrote the faithful port + honest throw-stubs → export now exists, sweep runs
412/412 (no longer vacuous), all 412 RED at first unported call.

Corpus paths (412 rec): ttyp 14=TRAPDOOR(315), 17=MAGIC_PORTAL(77), 13=HOLE(14),
16=LEVEL_TELEP(6). return: 410=Trap_Moved_Mon(3) reach migrate_to_level; 2=Finished(0)
(LEVEL_TELEP early-return via random_teleport_level→cur_depth). In_endgame FALSE for
all (MAGIC_PORTAL 77 draw NO rng → rn2(7) never fires). force_it=0 always.

Blocker chain (all UNPORTED, on hot paths):
- **teleport_pet** — first throw, ALL 412 rec (trivial: returns TRUE non-steed/non-leashed).
- **migrate_to_level** = LOAD-BEARING BLOCKER. js/dog.js:480 is a **throw-stub**, NOT
  ported — but packet inventory `calls_ported` wrongly listed it "migrate_to_level (js/dog.js)"
  (ported-detection saw the export exists, missed that its body throws). Hot path 410/412 rec.
  assertStateAfterDiff requires ONLY `fmon.count`(-1, 410 rec) + `migrating_mons.count`(+1, 409),
  which ONLY migrate_to_level produces → cannot green without porting it (different file =
  forbidden; itself a deep mover).
- clamp_hole_destination (329 HOLE/TRAPDOOR rec), random_teleport_level (6 rec, needs
  dungeon table not captured), seetrap (161 in_sight rec).
- ledger_no/depth/get_level uncomputable: captures carry only dungeon.dnum/dlevel, NOT the
  svd.dungeons[] ledger_start/depth_start table.

Lever for fleet: this class unblocks only after the **mover subsystem** (teleport_pet +
migrate_to_level real port in js/dog.js) lands — same dependency as mtele_trap. Fix the
packet-gen ported-detection to treat throw-stub exports as UNPORTED (would have flagged this
packet mis-scoped before dispatch). See [[project_random_teleport_level_decomposed_blockers]].

**DECOMPOSED 2026-07-13** (branch decomp/mlevel_tele_trap, docs/DECOMP-mlevel_tele_trap.md).
Root re-classed **MISSING CALLEE CLUSTER**, lane=**PACKET** (NOT blind-oracle, unlike sibling
[[project_mtele_trap_unported_mover_subsystem_blocker]]). KEY PROOF: migrate_to_level has its
OWN 21-rec capture asserting fmon.count-1 + migrating_mons.count+1 with EMPTY rng → wrong port
can't fake-green → oracle ADEQUATE, no new instrument needed; the per-fn capture-replay sweep
IS the Gate-0 ground truth (validated live-RED 21/21). Mover chain is capture-RICH: relmon(48,
the fmon→destList splicer, dest mydogs-or-migrating), clamp_hole_destination(335), seetrap(9),
migrate_to_level(21). Thin capture-poor: mon_leave(0)/m_unleash(0)/teleport_pet(0, returns TRUE
×412) = transitive. Leaf-first packets: port-{relmon,teleport_pet,migrate_to_level,
monmigrate-thin-helpers}.yaml + re-scoped port-mlevel_tele_trap-002.yaml (calls_ported CORRECTED
— migrate_to_level→UNPORTED). Plan tasks/generated/plans/mlevel_tele_trap.plan.json. Registered
COORDINATED_TARGETS.monmigrate (honest RED-staging; Gate-0 --subsystem still FAIL = correct, no
earned green). Gap-ledger: random_teleport_level needs svd.dungeons[] ledger table (blocks
LEVEL_TELEP tail ~6/412). Expect ~406-410/412 green from mover chain alone. **migrate_to_level
green unblocks BOTH this AND mtele_trap** (shared subsystem). First dispatch: port-gen-relmon-001.
