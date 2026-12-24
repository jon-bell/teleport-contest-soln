---
name: project_inside_shop_level_tiles_edge_blind_oracle
description: inside_shop 5-model fail = level_tiles TILE-SCHEMA missing .edge column (not the LEVEL_TILE_FNS presence fix); recapture adds edge to struct tile_entry
metadata: 
  node_type: memory
  type: project
  originSessionId: 0f359292-daa5-4c92-9451-b3456c69ce31
---

DECOMPOSED 2026-07-18 (branch decomp/inside_shop-1784355463893). `inside_shop`
(shk.c:567) exhausted both porter ladders (deepseek-flash→pro→glm, sonnet→opus =
5 models, residue clustered 6/28, 142/323 — the fixed-subset blind-oracle tell).

**Root blocker = WEAK/BLIND ORACLE, body_field_not_captured:edge.** inside_shop
reads `levl[x][y].edge` (struct rm bitfield, rm.h:156) to force NO_ROOM on shop
*boundary* cells. roomno + rooms[].rtype (IS_SHOP) ARE captured; edge is the SOLE
blind input. So interior (edge=0→roomno) vs boundary (edge=1→NO_ROOM) cells are
indistinguishable → un-winnable port.

**KEY DISTINCTION from [[project_crawl_destination_level_tiles_null_blind_oracle]]
/ [[project_pri_move_level_tiles_blind_oracle]] / [[project_enexto_gpflags_level_tiles_null_blind_oracle]]:**
those needed the fn ADDED to LEVEL_TILE_FNS so the channel is PRESENT. inside_shop
is ALREADY in LEVEL_TILE_FNS and the capture HAS level_tiles — the tile SCHEMA
itself is one column short. `struct tile_entry` (harness/capture.c:1062) +
snapshot_level_tiles (3817) + emit_level_tiles_json (3835) hardcode
{x,y,typ,flags,lit,roomno}, no edge. **Lever: if a LEVEL_TILE_FNS fn still fails
after it's in the set, check whether it reads a tile field OUTSIDE the 6-tuple
(edge, seenv, horizontalwall, etc.) — that's a schema-widening recapture, not a
port.**

**Deliverables (committed):** canary `tools/equiv-test/level-tiles-edge-canary.mjs`
(RED now: 0/176957 tiles carry edge; GREEN after recapture) — generalizes to the
whole edge-reading class via --fn. Gap-ledger entry (held). Recapture packet
`harness-inside_shop-edge-recapture.yaml` (4 edit sites: 3 in capture.c + loc.edge
in js/mapstate_game_bridge.js:582). Rescoped leaf `port-inside_shop-rescoped-002.yaml`
gated by canary GREEN. Lane = packet (genuine leaf, no callees). Adding edge is
additive (new key) → NO wsv-V7 arg-struct cascade.

**Next:** run harness-unpark on the recapture (batch the whole edge-reading
LEVEL_TILE_FNS class), confirm canary GREEN, dispatch rescoped packet to cheap fleet.
