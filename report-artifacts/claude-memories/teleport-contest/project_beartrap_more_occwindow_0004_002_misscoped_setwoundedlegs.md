---
name: project_beartrap_more_occwindow_0004_002_misscoped_setwoundedlegs
description: "beartrap-more-occwindow-0004-002 MIS-SCOPED — display.js paging already correct; real fix = set_wounded_legs encumber_msg pline (trap.js + weight.js), NOT display.js"
metadata: 
  node_type: memory
  type: project
  originSessionId: 20b4c914-2e58-4ae4-9e90-b4f0e8176a72
---

Packet `port-beartrap-more-occwindow-0004-002` (seed0004, step-28 MISSING `--More--`
after "A bear trap closes on your foot!") is **mis-scoped**. Target was js/display.js
(+allmain.js wiring); the real fix is NOT there.

**Root (proven, 2026-07-17):** The C `--More--` is plain within-turn width paging.
Turn 20 emits TWO plines: (1) trap.c:1512 "A bear trap closes on your foot!" then
(2) do.c:2471 `set_wounded_legs → encumber_msg()` "Your movements are slowed slightly
because of your load." Combined 32+2+56=90 > 71 reserve → C's update_topl pages #1
(consuming the recorded SPACE). JS emits ONLY pline #1, so no join → no split → the
SPACE leaks to the command loop ("Unknown command ' '.").

**display.js is already correct.** Probe: temporarily making js/trap.js
`_set_wounded_legs` emit the encumber pline → display.js's existing
`_topl_record_join`/`_topl_split_for_more` machinery pages it correctly; the full
validate_cmd goes GREEN (step-28 MORE resolved, leaf stays 4037). No display.js edit
needed. Next divergence becomes a NEW downstream blocker: dispatch-chain hero-position
drift at turn 21 (c ux77,uy17 vs js ux76,uy18) — a separate packet.

**Faithful fix spans js/trap.js + js/weight.js (both out of this packet's scope):**
- js/trap.js `_set_wounded_legs` (stub at ~L1689): port do.c:2451 faithfully —
  `if (!Wounded_legs) ATEMP(A_DEX)--; set_itimeout(&HWounded_legs, timex);
  EWounded_legs |= side; encumber_msg();` (caller at ~L1744 must `await`).
- js/weight.js `weight_cap` (L164): currently hardcodes `woundedLeft/Right=false`;
  must read `EWounded_legs & LEFT/RIGHT_SIDE` and subtract WT_WOUNDEDLEG_REDUCT, else
  near_capacity never crosses 0→1 and encumber_msg no-ops.
- encumber_msg already exists (js/do_wear.js:1397, RNG-neutral case-1 branch).

Do NOT hardcode the pline unconditionally (oracle-fitting — a bear trap that doesn't
tip the capacity boundary must NOT print it). RE-MINT the packet targeting trap.js +
weight.js. Related: [[project_hero_run_fastbank_diff_gate_unsatisfiable]] (same seed0004,
different link).

**RESOLVED 2026-07-17 PM:** port-beartrap-woundedlegs-0004-003 LANDED (06d8ad75,
7th claude-rung, ladder-exhausted sonnet, full wall GREEN: pass-set-identical
36/64, anti-scaffold 0 hits). set_wounded_legs/weight_cap/encumber_msg now real
in js/trap.js+js/weight.js; step-28 MORE pages, leaf 4037 holds. seed0004
frontier is now **step 46 / turn 31 dispatch-chain hero drift** (JS hero at
(77,17) vs C (77,16), dy=+1, keystrokesMatched 29) — the chain-scoreboard mint
cadence owns the next link.
