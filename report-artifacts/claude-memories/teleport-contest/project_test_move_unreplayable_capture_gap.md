---
name: project_test_move_unreplayable_capture_gap
description: test_move (and terrain-dependent hack.c movement fns) are unreplayable — capture schema lacks level_tiles + youmonst.data; sweep rebuilds an all-STONE map.
metadata: 
  node_type: memory
  type: project
  originSessionId: 401557aa-6876-411b-a4f9-021851773fa5
---

Packet `port-gen-test_move-001` (hack.c:973 test_move → js/cmd.js) is a
capture-schema STOP, not a porting problem. Escalated to local Opus after the
DeepSeek/GLM fleet failed it 3× (last class INTEGRATION: sweep divergence).

**Why it can't go green (2026-07-08):** test_move's return is decided almost
entirely by `levl[x][y].typ` (terrain) and `gy.youmonst.data` (hero monster
data). Neither is in the capture schema:
- `level_tiles` is `null` in all 500 records → `applyMapstateToGame` leaves an
  all-STONE `game.level` (STONE=0 < POOL=16 ⇒ `IS_OBSTRUCTED` true everywhere).
- `youmonst.data` / Passes_walls / context.run / uwep are never restored either
  (mapstate_schema.js has no slot for them).

A faithful port therefore diverges on **486/500** records. The 14 that match are
only the out-of-bounds (`!isok`) records that return FALSE terrain-independently.
334 records have C-return=TRUE on an isok-valid tile that MUST be accessible
terrain the capture didn't record. Concrete: args{ux65,uy12,dx0,dy1} C=1, JS
sees target typ=STONE and errors on `gy.youmonst.data`.

**blocker_class = missing_side_channel:level_tiles** (primary) +
state_not_captured:youmonst.data. Fix is a harness/recorder job (capture a
level_tiles snapshot + youmonst.data side-channel for hack.c movement fns),
then regenerate captures — see [[project_getbones_level_transition_2026_06_09]]
class of level-state gaps. Generalizes to any levl-reading packet the auto
gen-port-tasks predicts as replayable_records_pct:100 (that predictor doesn't
know a fn reads terrain). The faithful port is written & exports test_move; it
is the RED artifact, not a fix.

**Confirmed generalization (2026-07-08):** `selection_filter_mapchar` (selvar.c:247 →
js/sp_lev.js) is the same gap — `level_tiles: null` on all 5 records, fleet ladder
exhausted 3×. Detect this class in one command via
[[project_identical_args_falsifier_uncaptured_state]] instead of re-deriving it per packet.
