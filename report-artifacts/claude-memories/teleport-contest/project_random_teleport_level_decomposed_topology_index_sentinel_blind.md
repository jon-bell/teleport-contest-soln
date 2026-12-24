---
name: project_random_teleport_level_decomposed_topology_index_sentinel_blind
description: random_teleport_level DECOMPOSED — NEW blind-oracle sub-class topology_index_uncaptured + invalid_dungeon_return_sentinel; generic capture-adequacy-gate FALSE-GREENS it
metadata: 
  node_type: memory
  type: project
  originSessionId: 60fa070a-4281-4178-ba58-9ab8b8243874
---

`random_teleport_level` (teleport.c:2189) — 5-model exhaustion (opus 6/7, sonnet
5/7 diverged) was a READ-SIDE blind oracle, NOT a port bug. Decomposed on branch
decomp/random_teleport_level-* (2026-07-18).

**Lever / new sub-class:** a captured scalar index (`dungeon.dnum`) into an
UNCAPTURED, per-record fuzz-mutated topology table (`svd.dungeons[dnum]`
depth_start/num_dunlevs). `cur_depth = depth(&u.uz) = depth_start+dlevel-1` is the
return AND steers `nlev>=cur_depth`; state_before carries only {dnum,dlevel} so JS
depth() (js/hacklib.js, depth_start||1) mismatches C on every record. Plus 4/7
records index an uninitialised fuzz dungeon → C returned the sentinel **-1** (a
dungeon level is always ≥1) — unreproducible. Signature: **return<=0 / a captured
derived `depth.val`<=0**, or a captured `depth.val` that disagrees with the fixed
JS topology while no topology row is in state_before.

**Why prior instruments missed it:** the generic `capture-adequacy-gate.mjs`
FALSE-GREENS this — its static half only knows levl[][]/rooms/coder side-channels,
its dynamic (determinism) half can't fire because the fn is no-args and the
varying inputs (dnum,dlevel) ARE captured (no colliding pair). Meta follow-up:
fold the topology-index/out-of-domain-sentinel check into the generic gate.

**Deliverables:** `tools/equiv-test/rtl-topology-adequacy.mjs` (Gate-0, RED 7/7
now, self-test canary GREEN, standalone not registry) · harness-unpark leaf
`harness-random_teleport_level-recapture.yaml` (capture_dungeon_row side-channel +
u.uevent.invoked scalar + quarantine depth.val<=0) · held port packet
`port-gen-random_teleport_level-002.yaml` (depends_on recapture, gate-green-gated;
wiring: use mklev.js:528 single_level_branch NOT trap.js:677 stub) · corrected
harness-infra-gaps.json entry (was mis-routed NO_GLOBAL_WRITE/string_return; real
reason=weak-oracle:depth_sentinel_topology_uncaptured) · docs/DECOMP-random_teleport_level.md.

Related: [[project_null_front_loaded_corpus_blind_oracle]] · [[project_capture_adequacy_gate_levl_class]] · [[feedback_instruments_for_everything_goal]]. Contract+lane-coverage audits: my packets clean (pre-existing 3 FINDs unrelated).
