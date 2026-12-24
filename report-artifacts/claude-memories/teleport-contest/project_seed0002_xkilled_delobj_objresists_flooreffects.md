---
name: project_seed0002_xkilled_delobj_objresists_flooreffects
description: seed0002 leaf-6717 fix = xkilled kill-drop disposal missing delobj obj_resists rn2(100) + flooreffects wiring; async xkilled is sweep-blind
metadata: 
  node_type: memory
  type: project
  originSessionId: 4698c3b7-33b8-4040-b272-18d96a45298a
---

Claude-lane seed0002 divergence-chain, first landed fix (2026-07-25).

**Divergence:** leaf 6717 (step 116, "You kill the lichen!"). C draws
`rn2(100)=40 @obj_resists(zap.c:1469)` between mkobj and corpse_chance; JS
skipped it and went straight to corpse_chance rn2(2).

**Root:** `js/uhitm.js` xkilled's kill-drop disposal (C mon.c:3581-3601) had
NO-OP comment branches for the two `delobj(otmp)` cases (FOOD-discard and
small-monster-big-object). C `delobj → delobj_core(,FALSE) → obj_resists(otmp,
0,0)` [invent.c:1445] fires rn2(100). Lichen (MZ_SMALL) dropped heavy armor
(owt=200) → big-object branch → delobj → the missing rn2(100). Fix: inline
`obj_resists(otmp,0,0)` in both discard branches (delobj is an unported throwing
stub; only its RNG gate matters — extract/free is RNG-neutral for a never-placed
OBJ_FREE obj). Also wired the place branch to the already-ported
`js/cmd.js` `flooreffects` (the flagged `WIRE_PENDING: port-gen-flooreffects-001`
call site). Result: sequential RNG 6716→6955, floor held 36/64, sweeps clean
(obj_resists 500/0, flooreffects 156/0).

**GROUND-TRUTH METHOD that cracked it:** the session file's own per-step
`steps[N].rng[]` array carries the C caller-tagged call list
(e.g. `rn2(100)=40 @ obj_resists(zap.c:1469)` then `rn2(2) @ corpse_chance`).
Dumping `steps[116].rng` gave the exact C call order — faster than rng-slice-diff
value-alignment, which FALSE-matched a potion-vs-armor object across the mkobj
leaves and sent me chasing a wrong "potion on hot ground" hypothesis for ~15min.
When a divergence is inside one keystroke, read `steps[N].rng[]` FIRST.

**FLEET-FEEDBACK (Tier-1 lever):** xkilled is `async_not_replayable` → the
capture-replay sweep SKIPS it, so no cheap gate could have caught this drop-RNG
gap. Levers: (a) a lint/scan for xkilled-style disposal branches that comment
"delobj"/"delobj_core" but don't call obj_resists; (b) making async kill-fns
replayable in the sweep. See [[project_two_tier_charter_2026_07_24.md]].

**Next divergence (for re-dispatch):** now at leaf 6955 / turn 123, a DOWNSTREAM
scroll-reading + paging divergence at step 128 ("The scroll disintegrates--More--";
C=MORE join vs JS=COMMAND). Distinct subsystem — needs its own Gate-0, not the
turn-phase-order instrument. Keystrokes desync there (C step 140 vs JS 118).
