---
name: project_decomp_do_play_instrument_missing_callee_coordination
description: do_play_instrument (music.c) DECOMPOSED — missing-callee cluster + capture-poor → coordination lane; do NOT re-mint as replay-sweep packet
metadata: 
  node_type: memory
  type: project
  originSessionId: e65c2cee-68b4-4f1b-a538-6a560f4e4461
---

`do_play_instrument` (music.c:758) DECOMPOSED 2026-07-20 on branch
decomp/do_play_instrument-*. 5 models exhausted the lone-fn packet, ALL
recordsRun=0 — two stacked blockers:
1. **MISSING CALLEE CLUSTER**: 55/64 records consume RNG via `do_improvisation`
   subtree (inventory falsely says rng_calls_count:0 — RNG is via callees). A lone
   port stubs do_improvisation → can't replay the dominant path. Un-portable alone.
2. **Sweep crash masked the signal**: js/music.js never existed → auto-replay-sweep
   THROWS `Cannot find module` instead of clean export_missing RED (that's why every
   recordsRun=0). command-replay-oracle handles it gracefully (__missing_export__).

Capture-POOR: decompose = 14 unported / 13 no-capture; gen-port-tasks emits 1,
skips 13 no_records → **COORDINATION lane** (same as invent/save_restore).

**Fix (committed):** COORDINATED_TARGETS[music] (14-fn leaf-first, canary seed0002
drummer) + build-instrument-music-coord-001 commission + subsystem-music.plan.json
+ gap-ledger do_play_instrument=coordination-rescoped-not-schema-fixable +
docs/DECOMP-do_play_instrument.md.

**Proven red→green oracle** (RED 0/64 today, monotonic 0→64 as leaves land):
`command-replay-oracle.mjs --records .../do_play_instrument-red-corpus.jsonl --direct-fn do_play_instrument`.
**Vehicle:** `keystone-porter --subsystem music` (NOT packet-porter/replay-sweep — that
reproduces the 5-model trap). Prereq C files (7): dbridge/detect/dig/insight/mon/pray/trap.c.
Related: [[index_decomposed_diagnoses]], [[project_extract_nobj_ptrptr_blind_oracle_decomposed]].
