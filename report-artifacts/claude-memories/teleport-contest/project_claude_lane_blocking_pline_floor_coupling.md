---
name: project_claude_lane_blocking_pline_floor_coupling
description: "claude-lane (opus) drive of blocking-pline: 2 iterations both floor-regressed (-1 seed0314) via shared-movemon coupling; seed4200's REAL frontier is display-timing@281 not the 636 page-lag; the tty-paging frontier needs a floor-safe coupling instrument, NOT incremental claude -p porting"
metadata: 
  node_type: memory
  type: project
  originSessionId: 750818fd-d28d-4eff-8f82-7ea91d761238
---

**2026-07-23, user /loop: "drive keystones to completion, claude -p as needed" (WS5
greenlit). Drove blocking-pline via local `claude -p opus` porters, propose-only,
gated behind the full floor. VERDICT: incremental claude -p porting is the WRONG
tool for the tty-paging/display-timing frontier — 2/2 iterations floor-regressed.**

**What happened (both propose-only worktrees off origin/main, deterministically
re-gated; NOTHING landed):**
- v1: fixed the seed4200 combat page-lag (matchedBotlFrames 46→49) faithfully
  (async spine + combat_pline_page + mdamageu SET_BOTL), anti-scaffold clean, RNG
  parity on seed4200. BUT full floor = 35/64 (baseline main = 36): **regressed
  seed0314** — its fastforward.js movemon changes were NOT RNG-neutral (JS
  rn2(12)@fastforward.js:258 vs C rn2(5)@distfleeck, leaf 2252). REJECTED.
- v2: fixed the v1 RNG bug (a MISSING await on fmon_dochug_dispatch → fmon_mcalcmove's
  rn2 fired before the dochug pass; added await, no logic change). seed0314 RNG
  RESTORED (2539/2539). BUT full floor STILL 35/64: seed0314 now breaks on SCREENS
  (20/21) — a single MAP-GLYPH frame @step16 (JS `<` vs C `f`): the async movemon
  conversion is RNG-neutral but perturbs the DRAW ORDER of one intermediate frame.
  REJECTED. Diffs saved: scratchpad/port-v2-blocking-pline.diff (533 lines) — real
  RNG-neutral-async + page-lag progress for the eventual async-movemon keystone.

**THE STRATEGIC FINDINGS (why the frontier resists porting):**
1. **blocking-pline (636 page-lag) is NOT seed4200's frontier.** The SCORER's first
   SCREEN divergence is **step 281**: C shows getobj "What do you want to read?"
   (prompt frame), JS shows "You begin to memorize the runes.--More--" (result
   frame). My botl-schedule instrument measured a DOWNSTREAM symptom (636); per
   Cardinal Rule 3, 281 is the real frontier. So fixing the page-lag could NEVER
   flip seed4200.
2. **281 is NOT input-consumption either** — input-consumption-diff seed4200 =
   868/868 keystrokes CLEAN, no desync. JS and C consume the same keys but render a
   DIFFERENT FRAME at the boundary (prompt vs result). It's DISPLAY-TIMING/paging —
   the SAME tty-paging family as 636. seed4200 is display-timing-blocked THROUGHOUT
   (281→636→…), a multi-frame keystone, not a single fix.
3. **The async display-timing conversion COUPLES to the shared movemon spine** →
   fixing the combat paging perturbs OTHER passing sessions' RNG (v1) then render
   (v2). Holding the floor requires the async change to be BOTH RNG- AND
   render-neutral across all 64 — the deep coupling that also stopped the cheap fleet.
4. Ranking all 29 failing sessions by closeness: the high-RNG ones (seed4200 100%,
   seed2200 99.9%, seed5500/0600/0003 95%+) are ALL the tty-paging/display-timing
   family with many screen diffs; the rest (quest-tours seed036x/037x) diverge EARLY
   (RNG <20%). NO tractable single-port flip exists.

**RECOMMENDATION (the project's own doctrine — out-instrument, don't out-port):**
the tty-paging/display-timing keystone is a COORDINATED-ARCHITECTURE problem (like
umovement), NOT incremental porting. The missing lever is a FLOOR-SAFE progress
instrument for the async display-timing conversion — one giving a monotonic
forward-progress metric that also proves render+RNG neutrality on the movemon spine
across all 64 (so a porter advances the paging without breaking other sessions'
frames). Build THAT (supervisor lever-1), then the port is gateable. Until then,
more claude -p single-session ports keep hitting the floor. STOPPED the loop for a
strategy decision. Related: [[project_blocking_pline_botl_schedule_instrument]]
(the instrument — correct for its downstream signal, wrong target for the flip),
[[project_umovement_keystone]] (coordinated-work precedent),
[[project_seed4200_botl_page_lag_blocking_pline_keystone]].
