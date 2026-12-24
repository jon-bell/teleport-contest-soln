---
name: project_boulder_hits_pool_level_tiles_gap
description: "boulder_hits_pool un-portable — is_pool_or_lava gate reads levl[x][y] but all 9 records have level_tiles=null (traps/rooms captured → game.level={} no .at)"
metadata: 
  node_type: memory
  type: project
  originSessionId: bc572920-9a62-4165-bc8e-3dc5e5e4f5cc
---

do.c:49 `boulder_hits_pool(otmp, rx, ry, pushing)` port is FAITHFUL but
un-replayable. Live path is: otmp.otyp==BOULDER(475) → `is_pool_or_lava(rx,ry)`
→ (all 9 records) FALSE → return FALSE (return=0, rng=[], state_diff=[] for all).
The entire pool/lava fill+splash arm is dead code in the corpus.

BLOCKER (`missing_side_channel:level_tiles`): all 9 capture records carry
`level_tiles: null` while `traps` + `rooms` ARE captured. Per
`tools/equiv-test/lib/replay-core.mjs:605-617` (a KNOWN, documented gap) the
bridge then builds `game.level = {}` — a bare object, NOT a GameMap — so
`game.level.at` is undefined. The ported `is_pool_or_lava` (js/look.js) does
`game.level?.at(x,y)` → TypeError "game.level?.at is not a function". Sweep:
8/9 diverged, first_divergence rec#1 kind=ERROR. (rec#0 happens not to throw.)

Would go GREEN once the tile grid exists: an all-STONE fallback map (STONE not
POOL/MOAT/WATER/LAVAPOOL/LAVAWALL) makes is_pool_or_lava return FALSE → FALSE.
Fix is HARNESS-side: capture level_tiles for these records, OR make the bridge
build an all-STONE GameMap (with `.at`) when level_tiles is null but rooms/traps
present. NOT a porter fix — adding a `.at` fallback in js/ is a forbidden
defensive-fallback (anti-cheat).

Same class as [[project_inside_shop_level_tiles_capture_gap]],
[[project_dfeature_at_level_tiles_capture_gap]],
[[project_test_move_unreplayable_capture_gap]].

DECOMP DONE 2026-07-10 (branch decomp/boulder_hits_pool-<ts>, commit f61f5a2c).
5 model attempts exhausted (flash/pro/glm/sonnet/opus); deepseek-pro even LANDED
green on a thin 2-record corpus then flip-flopped to 8/9 ERROR at 9 records =
textbook blind oracle. Main now export_missing. Classified WEAK/BLIND ORACLE
(capture-side), NOT porter-fixable. Deliverables committed:
- 2 ledger entries in tasks/generated/harness-infra-gaps.json:
  missing_side_channel:level_tiles (add boulder_hits_pool to LEVEL_TILE_FNS +
  LEVEL_TILE_FNS_AFTER — it WRITES levl at do.c:74-77) + coverage_gap.
- tools/equiv-test/boulder-pool-oracle-adequacy.mjs — RED→GREEN gate: GATE A
  level_tiles populated, GATE B fill-arm exercised (0/9 reach is_pool_or_lava
  TRUE → rn2(10)/d() never consumed → sweep blind to ~103/107 LOC even post-recapture).
- gate task + leaf plan; port packet re-scoped depends_on the gate.
KEY META: tools/equiv-test/capture-adequacy-gate.mjs --fn boulder_hits_pool
ALREADY RED-flagged this pre-dispatch; the 5 wasted attempts never honored it →
wire that gate into the dispatch path. Lane = packet, gated on harness-unpark
recapture of level_tiles.

UPDATE 2026-07-10: the `game.level = {}` plain-object fallback (lines
605-617 referenced above) is FIXED — see [[project_gamemap_bridge_plainobj_fix]]
(harness/gamemap-bridge@4c50598c). `seedLevelObjectsFromCapture`/
`seedRoomsFromCapture` now build `new GameMap()` instead of `{}`. Verified:
with the opus candidate cmd.js applied, boulder_hits_pool's sweep goes
8/9 diverged → 0/9 (all-STONE all-clean, exactly the "would go GREEN"
prediction above). This resolves the `.at is not a function` TypeError
half of the blocker WITHOUT needing a level_tiles recapture — the
Gate-B "fill-arm exercised" coverage gap (rn2(10)/d() never consumed since
is_pool_or_lava is FALSE on an all-STONE map) is separate and still open,
but the packet is no longer blind-oracle-BLOCKED on the plain-object crash.
