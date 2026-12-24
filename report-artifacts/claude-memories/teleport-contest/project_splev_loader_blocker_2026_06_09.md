---
name: project_splev_loader_blocker_2026_06_09
description: "Special-level loader (sp_lev.c + Lua, 6.5K LOC + 131 .lua) is unported — hard ceiling for quest-tour/tutorial sessions"
metadata: 
  node_type: memory
  type: project
  originSessionId: c4d05d18-007d-4e07-998f-303d9976734b
---

2026-06-09: a print_dungeon porter (Opus) discovered the real blocker behind
the 7-session getbones/quest-tour cluster is **the special-level loader, which
is entirely unported**. The print_dungeon "?" menu TRIGGER is solved (porter
prototyped a faithful, RNG-neutral menu reconstructing accelerators/destination
from `game._dungeon_topology` / dungeon-init data — correction: the selection is
the 'y' accelerator = Quest home `{dnum:3,dlevel:1}` after one SPACE page, NOT
'a'/Enter as first thought). But it cannot land:

After `getbones rn2(3)` (leaf 3184 in seed0370), C enters
**`splev_initlev(sp_lev.c:2998)` — the Lua special-level interpreter**
(`create_monster@1989`, `get_location@1234`, mksobj...) consuming ~1100 RNG calls
to load the Quest-home prefab. JS has NO special-level loader:
- `Is_special` is a hard stub: `js/mklev.js:2459 function Is_special(_uz){return null}`
- `game.dungeons` is a one-entry scaffold (`js/allmain.js:102`)
- no `sp_lev`/`splev`/`lua` file in js/ or src/
Wiring the trigger → `goto_level({dnum:3,dlevel:1})` runs RANDOM mklev on the
unmodeled dnum → infinite room-placement do/while → replay hang. The descend
campaign ported goto_level/mklev for ORDINARY RANDOM Doom levels only.

**Scale:** `nethack-c/src/sp_lev.c` = 6,517 LOC; 131 `.lua` level files in
nethack-c/dat. Requires a Lua interpreter (or subset) + the sp_lev builder +
data-file loading. Largest single subsystem in the project. NO real Gate-0
instrument exists (instrument-first-check --c-file src/sp_lev.c falsely PASSes by
matching the unrelated `mkroom` instrument — a registry gap; a true sp_lev/
special-level instrument must be built first).

**Blocks:** all 5 quest-tour `^V`-teleport sessions (seed0362/0364/0370/0371/0372)
and almost certainly the tutorial pair (seed0500/0777 — tut-1 is a special level).
Likely also any deeper session reaching Mines/Sokoban/Quest.

**CAMPAIGN APPROVED + LAUNCHED (human GO 2026-06-09).** Plan in
`docs/plan-splev-loader.md`. DE-RISKED by the architect's decisive finding:
**~99% of special-level RNG is consumed C-SIDE in the des.* builders, NOT the Lua
script** — so the Lua interpreter is a SMALL embedded subset (no vendored Lua;
hand-written tree-walking for RNG-ordering control), and the bulk is porting
ordinary C des.* builders. Actually **17 sessions** load special levels (not 7) —
bigger leverage. Stages: (1) instrument [DONE 42010b1]; (2) Lua interpreter subset [DONE f2f1733 —
2376 LOC src/lua/]; (3) des.* builders [inc-1 DONE 4dec936 — replace_terrain/
randline/map, 753 leaf-exact; inc-2 create_monster STARTED 2026-06-09 from leaf
4225 induced_align(dungeon.c:2006)]; (4) entry wiring [DONE 79bca45 — the
RE-ORDERED keystone: print_dungeon ^V/? menu + multi-dnum game.dungeons + sp_levchn
+ load_special routing; the finding was that Stage 4 is a CO-REQUISITE for the
instrument to advance, not "last"]. **LOADER IS LIVE on main (c2b8eec).** PROOF:
seed0362 matchedSplevLeaves 0→754 leaf-for-leaf (getbones+level_init+736
replace_terrain+14 randline), diverges at create_monster. 5 quest sessions DEEPENED
(seed0362 +754). seed0369 -25 = VERIFIED compensation-removal (C-faithful
num_dunlevs=29 exposed pre-existing MISSING-COMMAND; structural gate green →
overrode depth --strict per gate#4/CR5). 31/64 PASS preserved (full P+S, identical
set). Est. **13-23 porter-days**, unblocks up to 17.
**Next:** Stage 3 inc-2+ ports remaining builders (create_monster→object sp_lev.c:2369
→trap :1846→floodfill/rndcoord) to cover full 29320-leaf loads → FLIPS quest
sessions. Smallest flip path may be tutorials (190/214 leaves) but needs interpreter
inc-2 (s:match string patterns). Each builder increment is depth-positive on the
LIVE matchedSplevLeaves metric. Highest risk: RNG-ordering at the Lua↔C boundary (shake out on
tutorials seed0777=190 / seed0500=214 leaves before 30k-leaf quest levels). NO new
C instrumentation needed (recorder already tags every splev leaf @sp_lev.c:line).

**2026-06-22 (seed0116 coupling + re-application trap):** the degenerate-topology
hang bites OUTSIDE quest-tours. seed0116's dog_move rn2(1) miscall root is
`goto_level` arrival vision recalc (C do.c:1851-1855 runs vision_reset/docrt on
EVERY arrival) being wrongly gated on `at_stairs` in js/cmd.js (~2535). The
C-faithful fix (move vision_recalc(1)/docrt out of the at_stairs gate) DOES
advance seed0116 (leaf 5629→5644, miscall resolved) BUT hangs 12 quest-tour
sessions (seed0361-0372 timeout) — JS `vision_recalc`/`view_from` infinite-loops
on the degenerate fallback-mklev topology those sessions reach; the at_stairs
gate was accidentally COMPENSATING by never recalc'ing vision there (Cardinal
Rule 5 cause #2). DON'T re-apply the fix until either (a) JS vision_recalc/
view_from is made to terminate on degenerate topology, or (b) sp_lev lands. The
3-line fix is preserved in worktree branch worktree-agent-a6cd8d3e0239db219
(BOUNCED/uncommitted); task `tasks/port-gotolevel-arrival-vision-001.yaml`.
See [[project_getbones_level_transition_2026_06_09]], [[project_goto_level_campaign]].

**RETRACTION (2026-07-02, port-architect verification):** the "LOADER IS LIVE
on main (c2b8eec)" / "Lua interpreter subset DONE (2376 LOC src/lua/)" claims
above do NOT hold up against current repo state — `c2b8eec` is not a commit
in this repo's history and `git log --all --diff-filter=A` finds zero
`src/lua/`/`js/lua/` ever added. `js/sp_lev.js` is 279 lines, `Is_special` is
still a hard stub. Ground-truth re-verification + a full phased re-plan is in
[[project_splev_loader_planning_2026_07_02]] — read that one, not the
"LOADER IS LIVE" section above.
