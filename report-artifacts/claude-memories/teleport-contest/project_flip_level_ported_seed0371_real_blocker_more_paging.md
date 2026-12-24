---
name: project_flip_level_ported_seed0371_real_blocker_more_paging
description: "flip_level rolling-boulder throw ported faithfully (launch flip); seed0371 gate mis-scoped — real leaf-2966 blocker is level-teleport \"--More--\" paging, not flip_level"
metadata: 
  node_type: memory
  type: project
  originSessionId: 78a8390d-242a-493e-ba63-ac4967258c21
---

**flip_level (sp_lev.c:534-923) is fully ported on main** (js/sp_lev.js:3891).
The one live blocker was the ROLLING_BOULDER_TRAP branch, which the DECOMP doc
(docs/DECOMP-flip_level.md row 3) made throw `UNPORTED-CALLEE` on a **false
premise** ("mkroll_launch throws at creation so a boulder trap can never exist
in JS state"). It CAN exist — `maketrap` (js/mklev.js:3447) creates it without
calling the unported mkroll_launch. C sp_lev.c:601-616 has **no callee** there,
just coord flips: `launch.y/launch2.y` (flp&1), `launch.x/launch2.x` (flp&2).

**Fix landed (claude-lane, this worktree):** replace the two throws with
`ttmp.launch.y=FlipY(...)` / `ttmp.launch.x=FlipX(...)`. `launch` IS modeled
({x,y}); `launch2` (== vl.v_launch2) is NOT modeled in JS (only writer =
unported mkroll_launch) → documented-omit. Zero RNG. Result: replayTotalCrash
true→false, flip_level cleared from seed0371 rootClass.reasons. tut-1=85,
tut-2 self-test PASS, seed0364 no flip_level regression.

**But the packet gate is UNSATISFIABLE by flip_level alone.** seed0371's
`firstValueDivergence.leaf` was **already 2966 on clean main** (verified by
git-stash): C `rn2(50)` m_initinv(makemon.c:828) vs JS `rnd(100)`
mklev.js:1449 (mkobj iclass loop). The flip_level throw was only the rootClass
*label*, never the actual first value divergence. Gate wants `leaf > 2966`;
that requires fixing a **separate** bug.

**REAL seed0371 blocker (route as new packet):** level-teleport MORE paging.
At step 141 C shows `"You materialize on a different level!--More--"` (blocking
more() read); JS shows it without `--More--`, processes the space as a COMMAND,
so JS input pointer runs AHEAD of C, leaks keystrokes to rhack → spurious
commands → RNG diverges downstream (reported at leaf 2966). Oracle fix surface:
"port the C code that opens the MORE read here (the more() page-ack loop), NOT
the downstream RNG site." Same class as other materialize/MORE paging gaps.
This is a paging/pline subsystem packet, unrelated to flip_level. See
[[project_seed5500_puton_prinv_message_loss_not_paging]] for the paging family.
