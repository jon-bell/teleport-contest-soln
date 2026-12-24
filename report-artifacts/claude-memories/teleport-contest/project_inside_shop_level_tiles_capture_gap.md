---
name: project_inside_shop_level_tiles_capture_gap
description: "inside_shop (shk.c:567) un-portable — reads levl[x][y].roomno/.edge, level_tiles null in all 28 records; 6 genuine reds unwinnable, 22 greens vacuous. Recorder gap, not a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: fb846597-d2af-4f9d-a5be-34dd2aa9e85a
---

`inside_shop(x,y)` (shk.c:567) escalated to claude-lane after the cheap fleet
ladder exhausted (flash→pro→glm, last class RED_DIVERGED 6/28). Root = the same
**level_tiles capture gap** class as [[project_dfeature_at_level_tiles_capture_gap]]
and [[project_test_move_unreplayable_capture_gap]].

The fn is a pure function of `levl[x][y].roomno` and `levl[x][y].edge` (plus
`IS_SHOP(rno-ROOMOFFSET)`). ALL 28 capture records have `level_tiles: null` and
`rooms: none`. So no port can reconstruct the per-cell roomno/edge:
- The 6 diverging records are exactly the ones where C returns a real shop roomno
  (rec#2=3, #5=10, #8=8, #15=3, #21=3, #26=9) — **unwinnable**, the data was
  never captured.
- The other 22 return `0` (NO_ROOM) and pass **vacuously** (default/STONE cell →
  roomno 0 → NO_ROOM).

I landed the C-faithful port in `js/shk.js` anyway (mirrors C exactly: `game.level.at(x,y)`,
`rno = loc.roomno|0`, `if (rno<ROOMOFFSET || loc.edge || !IS_SHOP(rno-ROOMOFFSET)) rno=NO_ROOM`).
It plainly derefs (no defensive `?.`, per charter — errors on missing tile), so it
diverges **8/28** (6 genuine gap + 2 null-tile throws) vs mklev.js's defensive
6/28. Note: a duplicate `inside_shop` already lives in `js/mklev.js:1973`; the
sweep's fixture prefers shk.js.

**Verdict: STOPPED, blocker_class = missing_side_channel:level_tiles.** Not a
porter task — needs recorder recapture of the level_tiles side channel (or a
per-cell roomno/edge side-channel) for shk.c shop cells. Feed to harness-unpark.

**UPDATE 2026-07-09 (WS12 decomposer, branch decomp/inside_shop, commits
3ee053dd+40f756d9):** re-diagnosed sharper — TWO layered gaps, not one.
(1) STALE: inside_shop entered LEVEL_TILE_FNS at V14 (e2526893) but the deployed
capture was regenerated at V12 (bf3f6394), 56min earlier → level_tiles null in
all 28; a plain recapture populates roomno. (2) FIELD-MISSING: the per-cell
snapshot (harness/capture.c struct tile_entry / snapshot_level_tiles /
emit_level_tiles_json) carries typ/flags/lit/roomno but NOT `edge` — a separate
Bitfield(edge,1) in struct rm (rm.h:156), NOT part of the flags word. inside_shop
reads .edge, so even a fresh recapture stays blind. js/mapstate_game_bridge.js
(~400) also omits loc.edge. Filed: gap-ledger `inside_shop`
(body_field_not_captured:levl.edge) + SP1 harness task
`harness-unpark:inside_shop-edge-recapture` (add edge to tile snapshot + JS bridge
+ recapture) + SP2 blocked packet + docs/DECOMP-inside_shop.md. **NEW GUARD:**
`capture-adequacy-gate.mjs` is now FIELD-AWARE — it stays RED
(body_field_not_captured:levl.edge) after a roomno-only recapture and flips GREEN
only once edge is emitted, closing the false-GREEN re-dispatch trap that re-burned
the fleet on [[project_dfeature_at_level_tiles_capture_gap]]. Generalizes to
selection_from_mkroom (same .edge gap).
