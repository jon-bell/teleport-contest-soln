---
name: project_mm_dispatch_predicates_capture_blind
description: "mfndpos mm_aggression/mm_displacement/worm_cross non-zero branches are capture-blind in the mfndpos corpus; gate already green; fix = harness (seed discriminating pairs + wseg), not a mklev.js edit"
metadata: 
  node_type: memory
  type: project
  originSessionId: 27e5773e-c470-4a55-a7ef-fb4e1d972e93
---

Packet **port-mm-dispatch-001** (claude-lane escalation, 2026-07-16) asked to
replace mfndpos's simplified ALLOW_M/displacement/worm conjuncts in js/mklev.js
with faithful ports of `mm_aggression`, `mm_displacement` (C: mon.c:2414/2437,
NOT monmove.c as the packet said), and `worm_cross` (worm.c:898). Premise: the
replay now seeds `game.fmon` (seedFmonFromCapture, fields x,y,mnum,m_lev,mtame,
mtrapped,wormno,mhp) so these are "fully capture-oracled" and 3/40 residuals need them.

**Verdict: gate already GREEN on base (HEAD 1fb44063), and the predicates' non-zero
branches are CAPTURE-BLIND.** The validate gate (`auto-replay-sweep --filter mfndpos`
diverged<=25 + lspo self-test) exits 0 unmodified: diverged=0 over 500 records / 443
branch classes with fmon fully seeded. Scanned all 500 records:
- 0 attacker displacer-beasts (PM_DISPLACER_BEAST=39) → `mm_displacement`'s
  `is_displacer(pa)` gate false for every record → returns 0 always.
- 0 purple-worm attackers (115/113), 0 shrieker defenders (163) → `mm_aggression`
  purple-worm branch never fires.
- 0 attacker/defender wormno!=0 → `count_wsegs`/`worm_cross` segment logic never
  reached; and wseg/wtails chains are NOT captured at all.

So the always-0 simplification (landed earlier by 52f7d7f2) is observationally
equivalent to a faithful port on the entire corpus — the oracle cannot distinguish
them. A transcribed port would be unverifiable code on blind branches, risking the
green gate for zero measurable gain. Also seedFmonFromCapture gives defenders only
`mnum` (no `.data`); permonst is derivable via `permonstTemplate(mnum)`, but the
discriminating pairs simply aren't in the corpus.

**The real deliverable is a HARNESS change** (matches the many `[[...blind_oracle...]]`
entries): seed monster pairs that trigger the predicates (purple-worm+shrieker;
displacer-beast attacker; zombie_maker attacker + zombifiable defender) and capture
worm-segment chains (wtails/wseg) so `count_wsegs`/`worm_cross` become computable —
THEN the faithful port is verifiable. Left js/mklev.js unedited; reported GREEN.
Related: [[project_merged_struct_obj_ptrptr_pointee_not_captured]],
[[project_mselftouch_mw_weapon_capture_gap]], [[feedback_instruments_for_everything_goal]].
