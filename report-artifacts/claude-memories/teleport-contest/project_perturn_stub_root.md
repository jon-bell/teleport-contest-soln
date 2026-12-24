---
name: project_perturn_stub_root
description: The dominant board root is fastforward.js stubbing unported per-turn/pet logic with rn2(1)/rn2(12) placeholders; replace stubs with real ported functions
metadata: 
  node_type: memory
  type: project
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

As of 2026-05-22 (HEAD 555189b, 4/64), most of the first-divergence board is
ONE class of bug: `js/fastforward.js` (the per-turn replay engine) fires
PLACEHOLDER RNG calls — `rn2(1)` (no-op) or `rn2(12)` (extra mcalcmove) —
where C runs real per-turn / monster / pet logic. The differential oracle
then reports the divergence @ whatever C function was really running
(distfleeck rn2(5), obj_resists rn2(100), next_ident rnd(2), gethungry
rn2(20), exercise rn2(19)), but the JS side is just a stub.

The fix pattern that worked in the 3-wave campaign (+1341 sequential depth
across 17 sessions, 0 regressions): replace each stub with the real ported
function, C-faithfully, watching for whole-board regressions.
- context.move=0 before first moveloop_core (allmain.c:101) — stop the turn-1
  spurious mcalcmove rn2(12).
- Port the real do_attack body so per-turn combat fires correct RNG.
- mongen_order: qsort only first SPECIAL_PM, not NUMMONS (seed0700 +1012).
- Pet dog_goal/dogfood inventory scan -> real distfleeck + obj_resists.

**Still depth-only — 0 PASS flips.** Deep sessions (2000-3700 RNG calls)
advance their frontier but no LAST divergence cleared. To get a 5th PASS,
drive ONE session (seed0700 is the biggest mover) all the way to its end
rather than widening. Residual stubs: next_ident rn2(12) (7 sessions),
dog_goal rn2(1) (3), u_init_race rn2(1) (2). See [[project_bugboard_state]].

**Update 2026-05-22:** [[reference_stub_finder]] is the leverage tool for
this root — groups divergences by `(jsArg, cFn)`, surfaces shared JS sites
across groups, dispatches one porter on the *stub* (not one per @function).
First proof: cmd.js:1354 unconditionally set `context.move=1` after every
movement key, overriding the `=0` that `domove` sets on blocked moves;
blocked moves accumulated extra `fmon_dochug_dispatch` fires (and their
rn2(5) from distfleeck). One-line removal -> +5 sessions (seed0700 +94 on
top of W2B's +1012), 0 regressions (commit 0380c18). The workflow is:
scan -> pick top stub (especially one appearing across multiple groups) ->
dispatch sonnet porter with the focused stub-keyed prompt -> independently
re-gate -> land.
