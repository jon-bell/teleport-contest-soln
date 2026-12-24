---
name: project_level_grid_null_tiles_empty_traps_gap
description: "Replay harness gap — level_tiles=null + traps=[] leaves game.level a plain {} with no levl grid, breaking any terrain-reading port (blocking_terrain/is_waterwall/closed_door)."
metadata: 
  node_type: memory
  type: project
  originSessionId: 5407d7ed-cfab-4c5e-bbbb-de83b833f1e6
---

While porting `lined_up` (mthrowu.c → js/trap.js, WS5 claude-lane), the faithful
port reached 499/500 sweep-green; the last record (#480) errored with
`game.level.at is not a function`.

Root cause (NOT a port defect): the replay bridge only builds a GameMap for a
record's `game.level` when EITHER `level_tiles` is a non-empty array OR `traps`
is non-empty. See `js/mapstate_game_bridge.js`:
- L390: `if (Array.isArray(levelTiles) && levelTiles.length > 0) game.level = new GameMap()`
- L425: `if (Array.isArray(traps) && traps.length > 0) applyTrapsToGame(traps)` (which does `if (!game.level) game.level = new GameMap()`)

When a record has `level_tiles: null` AND `traps: []`, neither fires, so
`game.level` is later created as a **plain `{}`** by the objects/rooms
side-channel seeders (`tools/equiv-test/lib/replay-core.mjs`
seedLevelObjects/seedRooms: `if (!game.level) game.level = {}`). That plain
object has `levelObjects`/`rooms` but **no `.at()` and no terrain grid**.

Consequence: any faithful terrain-reading port that does `game.level.at(x,y).typ`
(the project convention — `is_waterwall` in dokick.js and `closed_door` in
look.js both use `game.level?.at(x,y)`, which ALSO throws when `.at` is missing
since `?.` guards `game.level` being null, not `.at` being absent) will ERROR on
exactly these records. Records that happen to carry ≥1 trap get an all-STONE
GameMap for free and pass by accident.

Fix is HARNESS-side, not porter-side: build an all-STONE GameMap for
`game.level` unconditionally (or whenever a terrain reader is present), e.g.
relax the L425 guard or have the objects/rooms seeders use `new GameMap()`
instead of `{}`. Do NOT paper over it in a port with `if (!game.level.at)` —
that is the anti-cheat-forbidden lazy-init-of-missing-state pattern; letting it
ERROR is the correct instrument signal. Related: [[project_test_move_unreplayable_capture_gap]]
(all-STONE rebuild), [[project_inside_shop_level_tiles_capture_gap]],
[[project_dfeature_at_level_tiles_capture_gap]] (level_tiles=null → all-STONE).

The lined_up port itself is faithful: `lined_up` → `m_lined_up(&youmonst,mtmp)`
→ `linedup(...)`; Upolyd in replay = `game.youmonst.mndx !== game.urole.mnum`
(C you.h:547 `u.umonnum != u.umonster`; const.js's `mtimedone` Upolyd is a
different NetHack version and is NEVER set in replay). rn2(25) hero-concealment
fires iff Upolyd (5/500 records). Ported minimal leaf helpers blocking_terrain +
throws_rocks alongside (linedup/m_carrying already existed in trap.js).

**UPDATE 2026-07-10 (dog_move gate-and-land verification,
[[project_dogloop_vision_reset_replay_gap]]):** this gap's symptom set is
broader than hard `.at is not a function` errors. Classifying the full
`dog_move.jsonl` corpus (500 records) post-recapture: 46 records hit the
plain-`{}` hard error as expected, but a further **12 records diverge
behaviorally instead of erroring** — `rng_result_tape_underrun` (JS calls more
`rn2()`s than the captured tape holds) — and **1 record gets a wrong return
value** (`seed0077-rogue-chargen` rec#78, expected `3` got `1`). All 13 of
these have `level_tiles: null` and DO have a `.at()`-capable `game.level`
(the all-STONE `new GameMap()` fallback, not the plain-`{}` case) — so
`dog_move`'s terrain-dependent candidate-square scan (`mfndpos`-style) runs
against a synthetic all-open floor instead of the real captured room/corridor
layout, giving it a different candidate count than C had, which changes how
many `rn2()`s it calls and/or which candidate it picks. **Do not mistake
these 13 for genuine port bugs** — same root cause as the hard-error case,
just manifesting as silent behavioral drift instead of a crash, which is more
dangerous because a naive divergence-report would name `dog_move.js` as
buggy. Also newly named in this pass: `mgivenname` is not yet in
`STRUCT_FIELDS['struct monst *']` (`tools/generate-auto-trampolines.mjs`) —
2/500 dog_move records error on it, a movemon struct-field gap of the same
class as [[project_mtrack_sidechannel_unmasks_two_dochugw_bugs]]'s
mw/mextra gaps. Composition tool: `tools/equiv-test/dogloop-classify500.mjs`.
