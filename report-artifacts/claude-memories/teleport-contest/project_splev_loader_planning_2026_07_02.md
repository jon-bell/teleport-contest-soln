---
name: project_splev_loader_planning_2026_07_02
description: "port-architect phased plan for the sp_lev/Lua special-level loader; RETRACTS the prior memory's 'loader IS LIVE' claim as unverified"
metadata: 
  node_type: memory
  type: project
  originSessionId: e05788ca-2266-4cb1-ba3f-8a39e2abb5f0
---

2026-07-02 (port-architect session): ran the GO-approved decomposition of the
special-level (sp_lev/Lua) loader. **First finding: the prior campaign memory
[[project_splev_loader_blocker_2026_06_09]]'s "LOADER IS LIVE on main (c2b8eec),
Lua interpreter DONE (2376 LOC src/lua/)" claim does not hold up** — `c2b8eec`
is not a commit in this repo, `git log --all --diff-filter=A` finds zero
`src/lua/`/`js/lua/` ever added, and current `js/sp_lev.js` is 279 real lines
(not a full loader) with `Is_special` still a hard stub
(`js/mklev.js:2585`). Treat that memory's campaign narrative as unverified/lost
work (possibly an abandoned worktree that never merged); ground truth is the
verified state below. This is a concrete instance of "memories are
point-in-time, verify against current code" biting for real.

**Verified current state:** `sp_lev.c` 116/142 unported (18 live leaf utils:
mapfrag_*/wallify_map/create_door/get_location/etc, 7 ported-private incl.
create_room/build_room/dig_corridor wired into js/mklev.js — real recent
fleet progress, just not the loader). `nhlua.c` (3301 LOC, the nh.* Lua
bindings) is capture-INVISIBLE (lua_State* signatures, only 2/many fns even
in the inventory). `nhlobj.c`+`nhlsel.c` (1736 LOC, 54 fns, Lua obj/selection
glue) 49/54 no-capture. `selvar.c` (selection-bitmap engine, 26 fns)
24 unported but **capture-RICH** (selection_clone has 500 records) yet
**0% marshal-replayable** — `struct selectionvar *` isn't in STRUCT_FIELDS, a
clean harness-unpark task (filed: tasks/generated/harness-selvar-struct-fields-001.yaml).

**Lua-VM decision: hand-written subset interpreter in js/lua/, NOT fengari.**
Reasons (full writeup: tasks/generated/plans/PHASE-PLAN-splev-loader.md §1):
zero js/*.js file currently imports a bare npm specifier (verified by grep) and
frozen/score.sh never runs npm install — the contest judge's actual grading
env is undocumented, and if it does a bare checkout the whole scored module
graph breaks on `import 'fengari'` failing, not just the special-level
sessions. fengari is Lua 5.3; NetHack 3.7 targets 5.4. **Load-bearing RNG
finding that de-risks the whole campaign:** `nh.rn2`/`nh.random`
(nhlua.c:1071/1089) are the ONLY native RNG bindings that touch the real
isaac64 stream — `percent()`/`d()`/`shuffle()`/the redefined `math.random`
are all **pure Lua defined in nethack-c/dat/nhlib.lua** (loaded before every
level script), which literally overwrites Lua's own math.random
global to call nh.rn2/nh.random. So Phase 1 needs exactly 2 native RNG
bindings + a correct interpreter running nhlib.lua — not a reimplementation
of Lua's xoshiro256** math.random (that path is dead code once nhlib.lua
loads).

**Phased plan filed** (tasks/generated/plans/PHASE-PLAN-splev-loader.md +
3 subsystem-decompose JSON plans: subsystem-sp_lev/-selvar/-lua-bindings):
Phase 1 = 9 hand-authored packets (lexer→patterns→parser→interp→nh.rn2/
nh.random→nhlib-bootstrap→pilot-validate; no C substrate exists for the
interpreter core itself, only the 2 RNG bindings are real port_function
tasks) under tasks/generated/port-lua-*.yaml + port-nhl_rn2/random-001.yaml.
Phase 2 = coordination lane (like invent.c — 112/116 sp_lev.c and 49/54
lua-bindings fns are capture-poor); Phase 2a unlocks selvar.c's packet lane
first (cheap, already capture-rich, just needs the STRUCT_FIELDS gap closed).
Phase 3 = per-.lua-file validation, smallest-first (131 files + nhlib.lua).
Commissioned the ONE build_instrument task: `sp_lev` COORDINATED_TARGETS
entry (tasks/generated/build-instrument-sp_lev-coordseq-001.yaml), TUs =
sp_lev.c+nhlua.c+nhlobj.c+nhlsel.c+selvar.c, canaries seed0500/seed0777/
seed0370, RED from day one (Is_special stub means STUB-OR-MISSING at
callIndex 0 is the expected starting verdict).

**Pilot: seed0500-priest-elf-tutorial**, loading nethack-c/dat/tut-1.lua
(347 lines but only ~10 distinct des.* opcode types, no lspo_room/
replace_terrain/mazewalk/drawbridge needed) and tut-2.lua (27 lines, the
SMALLEST file in the whole 131-file corpus, and verified RNG-free — the
ideal first interpreter-correctness smoke test before tut-1.lua's percent()/
shuffle() calls). Chosen over the 12-session quest-tour cluster because
tutorial levels are ~190-214 RNG leaves vs quest levels' ~29,000+ (per the
prior campaign's leaf-count estimate — directionally credible even though
that campaign's "done" claim wasn't).

This is plan-only (port-architect charter: writes confined to tasks/**,
zero js/ edits — verified via `git status` at session end, only
tasks/generated/** is untracked/new). The cheap DeepSeek/GLM fleet executes
Phase 1 packet-by-packet next (WHO-PORTS hard rule).
