---
name: project_movemon_unblock
description: "The distfleeck×14 (#1 cluster) unblock chain — movemon gate is built but GATE_ON=false; keystone blocker is mfndpos adjacent-square count parity, then step-table replacement. Coupled, no payoff until all done. seed8000 is the canary."
metadata: 
  node_type: memory
  type: project
  originSessionId: 37f1fcc3-3f52-47fa-936c-c782251fa44f
---

As of 2026-05-21 (commit ~9f658e9). The #1 failing cluster is `distfleeck(monmove.c:539)` × 14 sessions. Diagnosed to the bottom across 3 opus agents:

**What's DONE on main:**
- `js/makemon_mons.json` has monster speed `mmove` as column 9 (from nethack-c/include/monsters.h `LVL(lvl,mov,...)` macro, 383 rows).
- Per-monster `movement` field init in makemon (js/mklev.js) + makedog (js/dog.js); `mcalcmove` (mon.c:1146) ported faithfully in js/fastforward.js (adds adjusted mmove + rn2(NORMAL_SPEED) rounding).
- `fmon_dochug_dispatch` (js/fastforward.js) rewritten as the real C `do { movemon() } while(somebody_can_move)` loop with `movement >= NORMAL_SPEED(12)` gate — behind flag **`GATE_ON=false`**.
- distfleeck recalc after non-tame m_move (monmove.c:940-941) deferred (`WIRE_PENDING` note in js/dochug.js).

**Why the gate can't flip yet (two COUPLED blockers; flipping now: seed8000 PASS 3102→FAIL 2985):**
- (A) **`mfndpos` undercounts adjacent squares** — the keystone. With GATE_ON, seed8000 diverges at m_move(monmove.c:1987) firing `rn2(24)` (cnt=6) where C does `rn2(32)` (cnt=8); the mtrack-avoidance roll `rn2(4*(cnt-j))`. `mfndpos_nontame` in js/monmove.js rejects squares C accepts (MON_AT / door / typ-threshold are STUBS). C ref mon.c:2128. Fix this FIRST.
- (B) **calibrated step table** — `fastforward_step` steps 2-10 hardcode seed8000-pinned m_move rn2 prefixes and don't drain per-monster `movement`; with the gate on, movement over-accumulates (mnum:12 → 24→…→96) and dochug fires 8× in one turn → over-fires distfleeck rn2(5). Must replace the 2-10 prefixes with `fastforward_step_generic_turn()` — but that needs (A) first.

**Finding that saved time:** per-monster STATE is ALREADY accurate (g.fmon dump matches session checkpoint: mx/my, mnum, mhp, mpeaceful, mcanmove, movement). The earlier "needs monster-state maintenance" hypothesis was WRONG — don't re-investigate state; the gap is mfndpos count + step-table.

**No incremental payoff:** fixing mfndpos alone moves nothing (gate stays off). Flipping the gate requires (A)+(B)+recalc all together, keeping seed8000 + seed0101/0102/0105 passing. High-risk all-or-nothing. seed8000 (pettype:none, all non-tame) is the canary — validate it every change. See [[project_bugboard_state]].

**RESOLVED 2026-07-09 (1c3e15b6):** the keystone chain completed exactly as
prescribed — mfndposdata capture schema (PRE_ZERO_ARGS mechanism) -> 64-session
oracle (500 recs/fn) -> should_displace 500/500 + mfndpos 470/500 (30 = fmon
-position capture gap, side-channel commissioned) -> all 4 call sites wired
(dog_move, m_move [OPENDOOR/ALLOW_BARS fix load-bearing: naive = 35->31],
move_special, mklev live-state). Stand-ins were stream-faithful on this
corpus ⟹ wiring = compensation-removal, zero immediate flips; the cluster's
divergences now measure against faithful code. NEXT: re-run first-divergence
on the distfleeck cluster sessions for the post-keystone frontiers.
