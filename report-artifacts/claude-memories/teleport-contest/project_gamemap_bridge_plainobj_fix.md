---
name: gamemap-bridge-plainobj-fix
description: "replay-core.mjs's game.level plain-object fallback (in seedLevelObjectsFromCapture/seedRoomsFromCapture) fixed to build a real GameMap; landed harness/gamemap-bridge@4c50598c"
metadata: 
  node_type: memory
  type: project
  originSessionId: de01331e-0ab0-46ea-8863-f0b9107ccf39
---

Fixed the same bridge-gap class as [[project_dog_goal_umovement_repro]]'s
vision_reset fix (3fbb2d21), but at the source instead of the call site.

`tools/equiv-test/lib/replay-core.mjs`'s `seedLevelObjectsFromCapture`
(objects side-channel) and `seedRoomsFromCapture` (rooms side-channel) each
built `game.level = {}` — a plain object — when no `level_tiles`/`traps`
snapshot had already materialized a real `GameMap` (js/game.js) via
`applyMapstateToGame`. Any downstream reader expecting `.at()` (vision_reset,
is_pool_or_lava, etc.) then threw `"game.level?.at is not a function"`. This
was the SAME root cause already named in
[[project_boulder_hits_pool_level_tiles_gap]] and the "46+12+1" dog_move
dogloop-classify500 buckets.

Fix: both seeders now do `if (!game.level || typeof game.level.at !== 'function') game.level = new GameMap();`
— guarded so an existing real level is never clobbered — mirroring
`applyTrapsToGame`'s existing convention in `js/mapstate_game_bridge.js`
(which was already correct). Functions with NO level-related channel at all
still leave `game.level` undefined by design (unchanged behavior).

**Why:** the plain-object fallback was a harness/instrument bug, not a
porter bug — it made the replay bridge itself non-faithful to how live
gameplay builds `game.level`, producing false divergences (and false
`.at is not a function` crashes) on any captured record whose only
level-adjacent channel was "objects" or "rooms" without a tile snapshot.

**Result (full-corpus auto-replay-sweep, 710 swept fns / 107586 records,
zero regressions):** `functions_clean` 520→527, `total_records_diverged`
21252→19974. Full flips to 0-diverged: `add_room` (490→0), `is_db_wall`
(42→0), `is_drawbridge_wall` (30→0), `is_waterwall` (136→0), `newsym`
(120→0), `pooleffects` (60→0), `see_monsters` (64→0), `occupied` (298→3).
`boulder_hits_pool` (opus candidate applied for verification only, not
landed by this fix) 9/9 diverged → 0/9 — unblocks that packet's own
landing decision. `dog_move` (dogloop-classify500, 500 records): CLEAN
137→178; the "level.at not a function" bucket (46) fully resolved (41 go
clean, 5 reveal a genuine return-mismatch that was previously masked by
the hard error — expected, the instrument now surfaces real signal instead
of erroring out).

**How to apply:** if a new capture-side-channel seeder in replay-core.mjs
(or elsewhere) ever needs to materialize `game.level` from scratch, it MUST
build `new GameMap()`, never a plain `{}` — check for this pattern
(`game.level = {}` / `game.level == null ... = {}`) whenever adding a new
seeder. `git ls-remote` confirms harness/gamemap-bridge@4c50598c is pushed;
this is propose-only (lever 1, harness-only), not integrated into main and
does NOT include the boulder_hits_pool port itself.
