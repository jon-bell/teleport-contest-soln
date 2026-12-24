---
name: project_mpickstuff_decomposed_stale_inventory_missing_callee
description: mpickstuff DECOMPOSED — missing-callee cluster hidden by STALE inventory (mpickobj/splitobj marked port_status=live but are throwing stubs) + level_tiles-null blind on ALL 640 records
metadata: 
  node_type: memory
  type: project
  originSessionId: 38a27d49-c441-47ec-a212-f749eb5407e2
---

mpickstuff (mon.c:1834 → js/mklev.js) decomposed 2026-07-18 on branch
decomp/mpickstuff-1784365933429. Five models failed (deepseek 500/500 diverged;
sonnet 58/500, opus 59/500 plateaued at the pickup branch).

**Two stacked levers (both reusable):**

1. **c-function-inventory.json `port_status: live` can be STALE/WRONG.** The
   packet's `calls_ported` listed mpickobj (steal.c) + splitobj (mkobj.c) as
   ported; both are `throw new Error('not yet ported')` stubs in js/. Every
   pickup-branch record (return TRUE) hits them → unportable as-scoped.
   **How to apply:** before dispatching/trusting a packet's calls_ported, grep
   the actual js body of each declared-ported callee for `not yet ported` /
   `throw new Error`. Same class as [[project_dmonsfree_dealloc_monst_throwing_stub_false_green]],
   [[project_meatmetal_decomposed_missing_callee_cluster]],
   [[project_monkilled_decomposed_missing_callee_cluster]].

2. **A nearly-RNG-free caller with a STRONG return+state oracle can still be
   level_tiles-null blind on 100% of records.** All 640 mpickstuff records (and
   all 58 FALSE could_reach_item records) carry `level_tiles: null` → could_reach_item's
   pool guard reads all-STONE (10 pool/lava recs diverge), and mpickstuff's
   `cansee(mx,my)` gate is false so distant_name stays DORMANT — which HIDES the
   need to port it (structural-faithfulness overfit trap). Fix = add fn to
   LEVEL_TILE_FNS + recapture (harness_change), NOT a porter fix. Same class as
   [[project_pri_move_level_tiles_blind_oracle]], [[project_enexto_gpflags_level_tiles_null_blind_oracle]],
   [[project_crawl_destination_level_tiles_null_blind_oracle]].

**Deliverables:** tools/reviewer/mpickstuff-cluster-gate.mjs (monotonic
green_count/4 over splitobj,mpickobj,could_reach_item,mpickstuff; shells out to
auto-replay-sweep so it can't fake-green); 4 sub-packets (port-splitobj,
port-mpickobj leaves; harness LEVEL_TILE_FNS recapture; re-scoped port-mpickstuff
co-porting distant_name, predispatch-gated on the leaves); globby gap-ledger
entries (can_carry/mon_would_take_item — secondary mtmp->minvent obj lacks globby,
NON-BLOCKING since the cluster gate uses the full objects channel). Lane: packet.
Also: `globby not captured` errors were on a SECONDARY obj chain (minvent), not
the arg otmp — check which obj a "field not captured" error names before ledgering.
