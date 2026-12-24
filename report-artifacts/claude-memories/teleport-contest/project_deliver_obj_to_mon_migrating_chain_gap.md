---
name: project_deliver_obj_to_mon_migrating_chain_gap
description: "deliver_obj_to_mon (dokick.c) un-portable — gm.migrating_objs chain (OBJ_MIGRATING/where=5) not captured; only a scalar count placeholder exists. Harness recapture, not a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: 14093b16-ebbe-4739-a1d3-7db12e776fa6
---

deliver_obj_to_mon (nethack-c/src/dokick.c:1853) walks the `gm.migrating_objs`
chain and delivers matching objects to a monster. The port in js/dokick.js is
already present and FAITHFUL to the C (maxobj/DF_RANDOM/DF_ALL, MIGR_TO_SPECIES
filter, orc christen_orc/rn2(2) name-theft, add_to_minv). It is NOT the blocker.

**Capture gap (definitive, 2026-07-09):** across all 90 replay records the
`objects` side-channel carries ONLY floor objects (where=1). ZERO OBJ_MIGRATING
objects (where=5) are captured, yet every record's `migrating_objs.count` > 0.
The bridge slot `migrating_objs.count` (js/mapstate_game_bridge.js:301) is a bare
scalar `bridgeSlot` placeholder — no chain reconstruction. So a faithful port
has nothing to iterate, delivers nothing, and the 15 delivery records (count
N→N-1, all flags=0/cnt=1) diverge as `migrating_objs.count MISSING`. Fleet
ladder (flash→pro→glm) + claude-lane all land the same RED 15/90.

**This is a harness recapture task, not a porter task.** To port it the recorder
must capture the `gm.migrating_objs` chain per record (each otmp's owornmask/
destination-code, migr_species, corpsenm, nobj link, oname, omigr_from_*), and
the bridge/loader must rebuild that chain into game.gm.migrating_objs + move the
count off the placeholder. Same class as [[project_objects_side_channel_capture_gap]]
(g_at/obj_here where=1-only) and [[project_mstatusline_capture_schema_gap]].
Faking green (reading migrating_objs.count and decrementing it) = oracle fraud.
blocker_class: missing_side_channel:migrating_objs_chain(where=5).

**DECOMPOSED 2026-07-09 (branch decomp/deliver_obj_to_mon-1783601021680, 2 commits).**
Instrument built: extended `tools/equiv-test/capture-adequacy-gate.mjs` with a
`gm.migrating_objs` SIDE_CHANNEL using a SUBSET predicate (the `objects` channel KEY
is present so a naive presence-check false-GREENs — require ≥1 where=5 node when
state_before migrating_objs.count>0). Flags all 90 SUSPECT_BLIND (not just the 15).
Registered `SUBSYSTEM_INSTRUMENTS.dokick_capture`; canary pair RED=[deliver_obj_to_mon,
obj_delivery] GREEN=[ship_object,down_gate]; monotonic adequate_fraction 0.625→1.0;
`instrument-first-check --subsystem dokick_capture` PASS. Run: `capture-adequacy-gate.mjs
--fn deliver_obj_to_mon` (RED exit 1 today). Lane: **harness-unpark → packet**. 3 packets:
layer0 harness-...-migrating-chain-capture-001 (recorder emits where=5 chain +migr_species
+oname; bridge computes count from chain — the ONLY real work); layer1 verify-...-001
(re-scopes port→verify_port, ZERO js diff, supersedes port-gen-deliver_obj_to_mon-001;
one possible js fix = obj_extract_self migrating-list unlink); layer2 coverage-002
(OPTIONAL: all 90 records flags=0/cnt=1 ⟹ DF_RANDOM/DF_ALL/orc-rn2(2) branches DEAD,
green sweep would false-attest; fuzz-steering). Plan: tasks/generated/plans/
deliver_obj_to_mon.plan.json. Doc: docs/DECOMP-deliver_obj_to_mon.md. Same family as
migrating_mons/mydogs/billobjs/objs_deleted.count (one compute-from-chain bridge fix).
