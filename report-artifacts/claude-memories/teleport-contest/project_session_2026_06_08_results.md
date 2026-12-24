---
name: session-2026-06-08-results
description: "Session 2026-06-08 results — 31/64 PASS, seed1150 flipped, multiple improvements"
metadata:
  type: project
  originSessionId: current
---

Session ended at 31/64 PASS (up from 30/64). Key advances:

**New PASS: seed1150-caveman-explore-move** (39/39 screens, 3061/3061 RNG)
Fixes that flipped seed1150:
1. `_floor_food_xname` in domove: "You see here a food ration." at steps 7+17
2. Corridor color downgrade (S_litcorr → S_corr when out of sight): steps 27-29
3. Dofire mid-command More sequence (sling→club→per-turn→Slasher→direction): steps 35-37
4. `inputQueueLength()` fix to check terminal._inputQueue (real key store in session replay)

**Other improvements committed:**
- `_floor_armor_xname` + `_floor_tool_xname` in domove: jackboots, chest naming (seed0430 8→10/24 screens)
- Dowhatis flush_screen(0) after instruction More and y/n: cursor loop timing (seed2200 90→91/218 screens, step 41 now matches)
- Wiz_level_tele cursor positioning (seed0116 28→30/106 screens)
- Knight's pony saddle: create saddle object in pony minvent + saddled prefix in Monnam_dm (seed2500 now shows "The saddled pony misses...")
- Dowhatis y/n → "Pick..." flush fix

**Blocked sessions:**
- seed2200 (RNG 100%, 91/218 screens): 116 remaining diffs mostly cursor-mode autodescribe mismatch. Root = wrong cursor position in cursor loop after first dowhatis round-trip.
- seed0116 (97% RNG, 30/106 screens): move_special(priest.c:85) RNG gap=194. shk_move/pri_move stub returns early; cannot consume move_special RNG without full port.
- seed0430 (89% RNG, 10/24 screens): dog_move mfndpos count mismatch + loot command not implemented.
- seed2500 (94% RNG, 5/44 screens): obj_resists/distfleeck divergence at 3359; --More-- from pony double-attack not firing.

**Key findings:**
- inputQueueLength() must check terminal._inputQueue (game.nhDisplay.terminal._inputQueue), not input.js's _inputQueue (which is always empty in session replay)
- "saddled" prefix in x_monnam fires when misc_worn_check & W_SADDLE, not just when usteed
- move_special is called inside shk_move/pri_move - calling it unconditionally on every shk/priest turn produces WORSE results (regressed seed0116 from 97% to 89% RNG)
- Dog_move mfndpos count discrepancy: JS finds more equidistant positions than C, causing extra rn2(++chcnt) calls

**Why:** Progress toward 100% autonomous operation and higher PASS rate.
