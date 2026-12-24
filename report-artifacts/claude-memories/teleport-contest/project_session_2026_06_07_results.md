---
name: session-2026-06-07-results
description: "Results from 2026-06-07 session — 30/64 PASS maintained, seed1150 RNG-complete, seed2200 screens improved"
metadata: 
  node_type: memory
  type: project
  originSessionId: 601cba5a-36ed-4ff4-9696-86dd4cac2234
---

Session ended at 30/64 PASS (no new flips). Key advances:

**Committed:**
1. `learnwand discover_object exercise(A_WIS,TRUE)`: weffects RAY disclose path → seed0116 leaf 6081→6303 (+222). g.knownWandTypes Set tracks discovered wand types.
2. `do_mapping_js + terrain_glyph export`: seffect_magic_mapping now calls do_mapping_js setting seenv=SVALL + terrain_glyph on all cells. seed2200 screens 10→90/218.
3. `dowhatis`: MENU_WIN_COL 39→40, engrave getlin cursor +1, dowhatis_from_screen pagination (More loop for 'Please move cursor...'), flush_screen(0) before cursor loop, do_screen_desc for cursor picks.
4. `dofire sling+rock ammo + mid-command per-turn`: is_ammo/ammo_and_launcher/u_init.js AMMO_OTYPS for rocks/flints; _oc_skill_of_ammo returns -P_SLING; P_BASIC sling + caveman class bonus = multishot=2; faithful_moveloop_turn() call in doswapweapon path. **seed1150 is now RNG-COMPLETE (3061/3061)** at 25/39 screens.

**seed1150 remaining screens (25/39, needs 39/39):**
- Steps 6, 17: "You see here a food ration." — hero starts on food ration; JS `_resultMessage` timing is 1 step late vs C's "before nhgetch" capture. Adding food detection breaks seed0200 (hidden game-state divergence revealed).
- Steps 35-36: MORE-MISSING-IN-JS from dofire mid-command per-turn. C paginates pet-drop plines between doswapweapon dismiss and getdir, JS runs per-turn without intermediate Mores.
- Step 37: "In what direction?" vs "Slasher drops something." — dofire step 37 is C's y/n+getdir showing prompt before nhgetch, JS shows per-turn message.
- Steps 27+: map rendering '#' corridor showing CLR_WHITE instead of NO_COLOR. Likely newsym cansee=FALSE using stale remembered_glyph={d,CLR_WHITE} after pet moves.

**seed0200 hidden divergence:** cram ration (265) at hero's step-15 position in JS, goblin corpse in C. Adding food "see here" detection reveals this pre-existing state diff. Root cause unclear.

**seed2200 screen architecture**: C records screens AFTER key processing (nhgetch captures post-key state). JS captures BEFORE (pre-hook). For mid-command sequences (dowhatis cursor loop, y/n functions), messages appear 0-1 steps off.

**Next targets:**
- seed1150 screen fixes: (a) implement look_here "You see here" at CORRECT step by triggering it from moveloop BEFORE flush_screen instead of via _resultMessage, (b) dofire mid-command More pagination, (c) map rendering newsym cansee fix.
- seed2200: screen architecture changes needed for full PASS.
- seed0116: move_special for priest/shopkeeper (gap=194, 7 RNG calls total).

**Why:** To maintain progress toward 100% autonomous operation.
