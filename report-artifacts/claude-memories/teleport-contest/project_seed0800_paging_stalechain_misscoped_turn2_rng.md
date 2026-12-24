---
name: project_seed0800_paging_stalechain_misscoped_turn2_rng
description: "port-tty-paging-stalechain-0800-002 is MIS-SCOPED — step-74 MORE is a downstream symptom of a turn-2 RNG divergence, not a display.js paging carry-over; sibling gate also unsatisfiable"
metadata: 
  node_type: memory
  type: project
  originSessionId: adecaee9-f0c2-4992-aa03-92916322062d
---

**Packet `port-tty-paging-stalechain-0800-002` (js/display.js, seed0800) is MIS-SCOPED. Do NOT port it in display.js.** Verified 2026-07-19 (claude-lane escalation, ladder-exhausted n=5).

**Why the core objective is wrong:** The packet claims JS raised an EXTRA MORE at keystroke 75 because it carried "You hear a door open. The kitten picks up a gold piece" forward as a stale pending-join from an earlier C turn. **This is false.** Grep of the ENTIRE seed0800 C recording: `picks up a gold` appears in **0 frames**; C's kitten interactions are only "swap places"; C's door-opens are at steps 100 & 148, nowhere near 74. C's steps 68–75 are a calm wizard **wish** sequence ("For what do you wish? … gray dragon scale mail" → W → "You cannot wear armor over a cloak" → ^W → "For what do you wish?"). The JS door/kitten messages are JS-only events — JS's game state has diverged and its world has a kitten grabbing gold while C's hero is wishing.

**The real first divergence is RNG at turn 2** (`firstValueDivergence.leaf=2449`, contestSeqStep 98): C `rn2(13)=11` at `rnd_otyp_by_namedesc(objnam.c:3520)` (resolving the wish) vs JS `rn2(5)=0` at `js/monmove.js:108` (movemon). Per Cardinal Rules 2 & 3 the meaningful bug is this turn-2 RNG mismatch in the wish-resolution / monster-move path (objnam.js / monmove.js), NOT display.js. Suppressing the JS pager in display.js would mask a real gameplay divergence = oracle-fitting (forbidden). matchedKeystrokes reaches 74 only because input consume-as-command-vs-MORE stayed nominally aligned until JS's divergent event first forced a paging decision at step 75.

**The sibling gate is independently unsatisfiable from display.js.** validate_cmd requires `seed0600 matchedKeystrokes >= 199`, but base is **198** and seed0600's step-199 blocker is a gameplay content divergence (C "The little dog picks up a gold piece--More--" vs JS "…drops a gold piece. You wake up.") rooted in monmove/distfleeck (RNG diverges leaf 4867 turn 98). The depends_on packet `port-tty-paging-petwait-more-0600-001` was **rescoped to js/monmove.js and is still OPEN** (commits a7f5e6e9, 9f76ec3c: "root = hero sleep-timer/MORE ordering at step 199, NOT distfleeck"). No display.js edit lifts seed0600 to 199.

**Lever for supervisor/fleet:** retire/re-mint this packet against the turn-2 RNG divergence (objnam.js wish-resolution vs monmove ordering), not display.js paging. Same shape as [[feedback_parallel_subsystem_collision]] mis-scope pattern and the seed0600 rescope. Fix the seed0600 monmove blocker first (unblocks the sibling floor), then re-diagnose seed0800's turn-2 wish/movemon ordering. Related: [[project_seed4200_final_keystroke_zhitm_spell_resist]] (another "final-keystroke paging" packet whose real blocker was upstream).
