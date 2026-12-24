---
name: project_decomp_use_whip_level_tiles_fmon_blind_oracle
description: "use_whip decomp — level_tiles-null + fmon-projection blind oracle (not a hard port); capture fix + bullwhip cmd-replay Gate-0; don't re-dispatch against old capture"
metadata: 
  node_type: memory
  type: project
  originSessionId: e72d2c29-64c1-47e6-ad10-d6d99815ca6d
---

use_whip (apply.c:2956 → js/cmd.js) failed the full 5-model ladder because the
capture is BLIND, not because the port is hard. Decomposed 2026-07-21 on branch
decomp/use_whip-*; see docs/DECOMP-use_whip.md.

Root: all 95 records are horizontal flicks (u.dz==0) and read levl[rx][ry].typ at
the top splash check (apply.c:3016), but `level_tiles:null` on all 95 → all-STONE
fake → the level_tiles-null crash (deepseek 95/95 diverged). Compounded by a
message-blind sweep: 93/95 records return ECMD_TIME(1) with empty state_after_diff
→ auto-replay-sweep cannot distinguish Snap/air/whipattack. The only 2 whipattack
records (rec 26 rng=[0,1], rec 85 rng=[1]) read MON_WEP/M_AP_TYPE/mundetected,
which the fmon PROJECTION omits (fields already in STRUCT_FIELDS['struct monst *'];
gap is the projection list, not the schema). force_attack (uhitm.c:433, the only
callee the 95 records reach) has 0 captures → coordination-lane, not a per-fn packet.

Fix (leaf-first, all committed, no js/): harness-use_whip-capture-001 (add
use_whip→LEVEL_TILE_FNS + fmon mw/m_ap_type/mundetected projection, recapture) +
build-instrument-use_whip-bullwhip-cmdreplay-001 (message-inclusive Gate-0 via
apply-dispatch command-replay --dispatch a --target-otyp 82 = BULLWHIP; sweep is
NECESSARY-not-sufficient) → port-use_whip-002 gated by BOTH, depends_on the two.

**Don't re-dispatch use_whip against the old capture** — repeats the 5 failures.
Lane = coordination (command-replay). Generalizes: [[project_pri_move_level_tiles_blind_oracle]],
[[project_mm_dispatch_predicates_capture_blind]] (fmon projection omits struct fields
already in STRUCT_FIELDS — check the PROJECTION, not just the schema).
