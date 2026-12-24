---
name: project_lua_nhstate_stubs_001_stale_gate_vs_real_wiring
description: port-lua-nhstate-stubs-001 is STALE/un-greenable — its stub edits already landed; the Phase-1 gate contradicts the landed Phase-2 real-handler wiring
metadata: 
  node_type: memory
  type: project
  originSessionId: 328c43a9-62ba-44eb-9b4b-0bc90d1f5f60
---

**Packet `port-lua-nhstate-stubs-001` (js/lua/nh_state.js) is STALE — RETIRE it.** 5 claude-lane
attempts burned. Root diagnosis (2026-07-17):

- The packet asks to complete des/selection stub lists + add nh.* helper stubs. **Those edits
  already landed on main** (verified: `git diff main -- js/lua/nh_state.js` is empty; the "missing"
  names stair/exclusion/gas_cloud/portal/random_corridors, selection area/fillrect/line/rect/room,
  and all 14 nh.* stubs are present). Adding them again is a no-op → why the cheap fleet spun.

- The gate `tools/lua-tut1-validate.mjs` is a **PHASE-1 gate that Phase-2 obsoleted.** Its
  `TUT1_EXPECTED_RANGES = [100,100,5,4,3,2,100,100,100,100,50,21,21,31,31,100]` analytical model
  (commit 385055c9, 2026-07-03) assumes des.* are **pure record-only stubs that draw ZERO RNG**.
  The generic real-handler dispatch loop (`des.<name> → SPLEV.lspo_<name>` when exported; commit
  fd4852a9, 2026-07-08, five days later) makes des.level_init/map/monster/object/trap do real
  level-building that (a) requires `game.level` initialized (else `lspo_level_flags` throws
  `reading 'flags' of undefined` at tut line 3) and (b) draws its own RNG diverging from the
  stub-only model.

- **Proof both directions:** neuter the wiring loop + des.object/des.monster real overrides
  (pure stubs) → gate GREEN, exact 16-draw model. Init `game.level = new GameMap()` + keep real
  handlers → e2e no-throw but a long divergent RNG sequence (rn2(2) from splev_initlev SOLIDFILL
  lit=BOOL_RANDOM, then map/monster/object draws) → gate RED on sequence mismatch.

- **No honest in-scope fix exists.** Making the gate green by editing nh_state.js would require
  reverting the C-faithful real-handler dispatch back to stubs = Cardinal Rule 5 violation +
  regresses the whole sp_lev Lua-loader campaign (Phase 2/3, quest loaders) that DEPENDS on real
  des.*→lspo_* firing. Per-file/tut special-casing is anti-scaffold-forbidden.

**Named fix (out of this packet's scope):** update/retire the Phase-1 gate. Either recompute its
expected ranges against the real handlers with `game.level` initialized (mirror C's
clear_level_structures), or make the validation state factory use an explicitly record-only des
table for RNG-model validation — a loader design decision, not a build-tool port. Related:
[[project_splev_loader_quest_campaign]], [[project_lua_loader_campaign]],
[[project_phase3_complete_makelevel_wiring]].
