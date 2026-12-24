---
name: project_nhl_init_lua_state_rn2_3_2_lever
description: "EVERY fresh C lua state (nhl_init) burns rn2(3)+rn2(2) via nhlib.lua's top-level shuffle(align) — a cross-session divergence class, not a one-session bug"
metadata: 
  node_type: memory
  type: project
  originSessionId: e0489184-862e-4732-8668-235a3bcac922
  modified: 2026-07-27T15:27:29.527Z
---

Landed 2026-07-27 (claude-lane seed0372 chain, commit `port(questpgr): com_pager_core's
nhl_init pays nhlib.lua shuffle(align)`).

**The lever.** `nhl_init()` (nhlua.c:2511) unconditionally ends by loading `nhlib.lua`,
whose module body runs `align = {"law","neutral","chaos"}; shuffle(align)` (nhlib.lua:24-25).
shuffle is Fisher-Yates `for i = #list, 2, -1`, and the nhlib.lua:5-15 `math.random`
shim routes to `nh.rn2`. So **every fresh lua state costs exactly `rn2(3)` then `rn2(2)`
on the core RNG**, and the C tape labels them
`@ random src=nhlib.lua:8 parent=shuffle(nhlib.lua:19)`.

**Why it's a class, not a bug.** Fresh states are created in many places:
`com_pager_core()` (questpgr.c:487 — every quest/common text delivery, INCLUDING a
lookup that fails and again for qt_pager's "common" fallback), the level loaders,
`get_lua_version()` (nhlua.c:2576), and the `display_file`/dispfile help paths.
`js/nhlib.js` already exports `nhlib_load_toplevel_rng()` for exactly this draw
(js/fastforward.js:200 uses it for newgame's `com_pager("legacy")`) — the porting
error is *forgetting to call it at a new lua-state site*, and it presents as an
RNG divergence at a `@random src=nhlib.lua:8` leaf.

**Known remaining sites with the draw still missing (verified by reading the code,
NOT yet fixed):**
- `js/mcastu.js:88-92` — its local `com_pager()` for `angel_cuss`/`demon_cuss` models
  only `rn2(nelems)` and its comment explicitly (and wrongly) asserts
  "nhl_init/loadlua ... consume no game RNG". The nhl_init pair must precede it.
- seed2200 step 109 / seed0777 — `js/cmd.js:4721` already names the blocker as
  "a lua state creation running nhlib.lua's shuffle(align)" in the `dohelp`/
  `dispfile_help` path. Same root; the comment predates this diagnosis.

**Do not repeat the falsified claim** that the questpgr/com_pager path is "RNG-free" —
that header comment in js/questpgr.js was wrong and was the seed0372 + seed0370 root.

Related: [[project_two_tier_charter_2026_07_24.md]], [[feedback_structural_faithfulness_gate]].
