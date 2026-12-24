---
name: project_doorlock_level_tiles_blind_oracle
description: "doorlock un-greenable — return decided solely by uncaptured levl[x][y] (level_tiles null); DECOMPOSED to harness recapture + leaf packets."
metadata: 
  node_type: memory
  type: project
  originSessionId: c50c1c73-c7b3-41c6-afbd-1f34e1675b19
---

`doorlock` (lock.c:1103) exhausted BOTH porter ladders (fleet VACUOUS
recordsRun=0; sonnet 24/111, opus 25/111 diverged). Root = capture-side BLIND
ORACLE, same class as [[project_boulder_hits_pool_level_tiles_gap]] /
[[project_inside_shop_level_tiles_capture_gap]] /
[[project_altarmask_at_level_tiles_capture_gap]]: `level_tiles: null` on all 111
records + `level_tiles_after: null` + empty `state_after_diff` => oracle sees
`return` ONLY. doorlock's return is a pure function of `levl[x][y].typ`
(SDOOR/DOOR) + `.doormask` — uncaptured, so 24+ records share identical VISIBLE
input (otyp,oclass,dknown) yet split 0/1 return (falsifier). Port is faithful;
records are unwinnable.

**DECOMPOSED (decomp/doorlock branch, 2026-07-11):** gate =
`capture-adequacy-gate --fn doorlock` (RED SUSPECT_BLIND now → ADEQUATE after
recapture). Filed `missing_side_channel:level_tiles` ledger entry; remedy = add
doorlock to LEVEL_TILE_FNS **and** LEVEL_TILE_FNS_AFTER (it WRITES the tile) in
tools/generate-auto-trampolines.mjs, rebuild recorder, recapture. Plan:
tasks/generated/plans/doorlock.plan.json — P0 harness recapture (mandatory) → P3
re-scoped doorlock; obstructed/mb_trapped are conditional leaf callees (1 / ≤N
rare records). Lane = packet. otyp map: 376=SPE_FORCE_BOLT, 417=WAN_STRIKING,
425=WAN_OPENING, 426=WAN_LOCKING. NB: inside_shop/count_level_features already on
LEVEL_TILE_FNS but still null (deployed recorder stale) — batch the recapture.
