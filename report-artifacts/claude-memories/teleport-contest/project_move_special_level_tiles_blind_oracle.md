---
name: project_move_special_level_tiles_blind_oracle
description: "move_special (priest.c) un-greenable — root cause is level_tiles-null blind oracle in mfndpos, NOT the eshk/mextra bridge the fleet's 5/5 reclassification blamed."
metadata: 
  node_type: memory
  type: project
  originSessionId: 69112cee-c1f0-4697-9016-22a3a7031b99
---

`move_special` (nethack-c/src/priest.c:41, target js/priest.js) is
un-greenable against all 5 current captures (all diverge on `__return__`,
exp=1 got=0). The fleet's 2026-07-10 reclassification note blamed an
"eshk/mextra bridge reconstruction gap or unported shk branch" — that is
WRONG. Verified by instrumented replay (loaded each record's `state_before`
+ side-channels via `buildHelpers`/`loadGameFromMapstate` and called the
real `mfndpos` from js/mklev.js directly):

- `mtmp.mextra.eshk.following` parses correctly (`parseMextra` in
  js/struct_reconstructor.js, tag `S:...`) — confirmed 0 for every record,
  matching the C args.
- The real blocker: every record's `level_tiles` field is `null`. With no
  real tile grid, `game.level.at(x,y)` (js/mklev.js mfndpos, mon.c-derived)
  falls back to the all-STONE default, so `IS_OBSTRUCTED(STONE)` is true for
  every neighbor and mfndpos's candidate loop `continue`s on all of them —
  `real_cnt` comes back **0**. With cnt=0 both of move_special's candidate
  loops (isshk-uondoor drop check, and pick_move) never execute, `nix`/`niy`
  never move off `omx`/`omy`, so JS always returns 0 — while C (with a real
  level, isshk at home in his own shop, room rtype=14/SHOPBASE at the
  monster's own coordinates per the `rooms` side-channel) evidently finds
  ≥5 valid IS_ROOM candidates (rng_consumed has 5 rn2(++chcnt) results in
  every record) and returns 1.
- `game.level.rooms` (`seedRoomsFromCapture`) DOES carry the real room
  rectangles (confirmed: room `{rtype:14, lx:69,hx:77,ly:15,hy:18}` exactly
  contains the shk's `(mx,my)=(70,15)`) but that only gives room
  membership, not a walkable-tile grid — it can't repair mfndpos's own
  candidate enumeration, which needs real `levl[][].typ` to decide
  ACCESSIBLE/OBSTRUCTED per neighbor. Faking that from the room rect would
  be inventing state IS_ROOM/OBSTRUCTED absent from the captured C typ
  array — a structural-faithfulness violation, not a real fix.

**The existing js/priest.js move_special implementation is already
C-faithful** (calls the real `mfndpos` + `IS_ROOM`, correctly threads
`mextra.eshk.following`, matches the C control flow line-for-line including
the ispriest avoid-retry goto). No further js/priest.js edit can green this
packet — the fix is a harness/capture-schema one: populate `level_tiles`
for the priest.c/shk_move call site, same as the other entries in this
project's "level_tiles null blind oracle" class
([[project_doorlock_level_tiles_blind_oracle]],
[[project_altarmask_at_level_tiles_capture_gap]],
[[project_inside_shop_level_tiles_capture_gap]],
[[project_dfeature_at_level_tiles_capture_gap]],
[[project_boulder_hits_pool_level_tiles_gap]]).

**How to apply:** if move_special resurfaces on the packet pool, don't
re-chase eshk/mextra — check `record.level_tiles` first. Route the actual
fix through harness-unpark (recapture with level_tiles populated at this
call site), not another porter/escalation attempt on js/priest.js.

**DECOMPOSED 2026-07-12** (branch decomp/move_special-*, commit 00cff6a9). The
instrument + handoff now exist so the fix is mechanical:
- `tools/equiv-test/move-special-capture-adequacy.mjs` — dedicated RED→GREEN
  gate, proven monotonic (RED on the null-tile corpus, GREEN once populated).
- gap-ledger `tasks/generated/harness-infra-gaps.json` fn=move_special,
  reason `missing_side_channel:level_tiles`. Exact fix: add `'move_special'`
  to `LEVEL_TILE_FNS` in tools/generate-auto-trampolines.mjs (BEFORE-only,
  sibling of the already-registered `mfndpos`; NOT LEVEL_TILE_FNS_AFTER),
  rebuild recorder, recapture.
- `tasks/generated/port-move_special.reverify.yaml` — 2-node
  harness-then-verify DAG supersedes the mis-scoped auto packet; verify node
  expects ZERO js/ edits. Lane = harness-then-verify, not packet-porter.
Next action is purely harness-unpark execution; do NOT rebuild these.
