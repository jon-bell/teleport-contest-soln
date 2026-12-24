---
name: make-corpse-refire-bug
description: "seed0003/seed0006 turn-3 divergence root-caused to js/mklev.js make_corpse() missing mkcorpstat's conditional start_corpse_timeout re-fire; also documents a first-divergence.mjs mislabeling bug"
metadata: 
  node_type: memory
  type: project
  originSessionId: e426a7e0-3c78-4356-b1e5-ce58cc97863d
---

Root cause (verified by temporary instrumentation, reverted, `git status --short js/`
clean after): `js/mklev.js`'s `make_corpse(mtmp, x, y)` (~line 3248, the function
`js/uhitm.js` xkilled calls on a hero melee kill) calls `mksobj(CORPSE, true, false)`,
which does a THROWAWAY random-species pick (`undead_to_corpse(rndmonnum())`) and
correctly fires `start_corpse_timeout` once for it (a no-op if the pick lands on
lizard/lichen). `make_corpse` then overrides `otmp.corpsenm` to the REAL dead
monster's species but never re-checks/re-fires `start_corpse_timeout`. C's
`mkcorpstat()` (mon.c default_1 → mkcorpstat, mkobj.c:2068-2115) DOES conditionally
re-fire: `if (gz.zombify || special_corpse(old_corpsenm) || special_corpse(new
corpsenm)) start_corpse_timeout(otmp);`. The sibling function `mkcorpstat()` in
js/mklev.js (line ~2616) already has this re-fire logic correctly ported — it's
just missing from `make_corpse`, which reimplements a simplified/incomplete copy
instead of delegating to `mkcorpstat` (which is what C's own default_1 branch
does). Whenever the throwaway pick lands on lizard/lichen/troll/rider (or the
real species does, or zombify is set), C consumes an extra
rn2(1000)/rn2(4)/rne(4)/rn2(2)/rnz(10) chain that JS skips — first-divergence
leaf jumps straight to the next monster's distfleeck call.

Confirmed for seed0003 (leaf 2018) and seed0006 (leaf 2522): both sessions'
throwaway pick independently lands on mndx=158 (PM_LICHEN) at turn 3 — same
underlying weighted-reservoir table (dungeon-level-1/hero-level-1 band always
offers candidates 12,13,59,70,88,116,158,239,322 with weights 3,1,1,2,1,3,4,1,5).
One fix (add the missing re-fire to `make_corpse`, or make it delegate to
`mkcorpstat`) should flip both. Specs written: tasks/generated/keystone-spec-seed0003.md,
tasks/generated/keystone-spec-seed0006.md.

**Tool bug found along the way:** `tools/first-divergence.mjs`'s "CORRECTED"
site-label logic mislabels this exact leaf as `mkobj_erosions(mkobj.c:220)`
instead of `start_corpse_timeout(mkobj.c:1414)`. This is wrong —
`mkobj_erosions`'s only rn2 call is gated by `may_generate_eroded()`, which is
unconditionally FALSE for CORPSE objects (FOOD_CLASS isn't in
`erosion_matters()`'s TRUE set). The tool's "correction" of the original
recorder mislabel over-corrected into a different wrong label. This also
produced a spurious "HERO-POSITION-CASCADE" root-class verdict for seed0003
(built on the wrong site attribution) — cross-checked against
`tools/hero-trajectory-diff.mjs` directly: the flagged hero-position blip
self-resolves one step later (a multi-square-run sampling artifact, consistent
with [[project_cascade_localize_deep_cascade_method]]'s warning that per-turn
hero-diff can mis-pin the root). **Do not trust first-divergence.mjs's site
correction for calls near mkobj_erosions/start_corpse_timeout until that tool
is fixed** — this is an unfiled lever-1 (instrument) bug, not yet corrected in
the tool itself.

**Method note:** when a recorder/tool site-label looks suspicious, the fastest
conclusive check is temporary `console.error` instrumentation directly in the
suspect js/ functions (add, run the raw replay via `node -e "...gameFromSession..."
--input-type=module`, capture stderr, then `git checkout --` to revert). This
resolved in ~10 minutes what static reasoning alone could not, because it
directly answered "does this code path even execute, and with what values"
rather than inferring from RNG-value coincidences (matching argument sequences
across 9 calls do NOT prove the same logical code path executed — two different
call sites can hit the same shared table-driven function and draw identical
values from the shared deterministic RNG stream).
