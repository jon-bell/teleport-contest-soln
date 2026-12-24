---
name: project_friday_13th_datetime_capture_gap
description: "friday_13th 1/85 RED is a datetime capture gap (NETHACK_FIXED_DATETIME/getlt struct tm never captured), not a port bug; port is faithful, STOPPED not portable."
metadata: 
  node_type: memory
  type: project
  originSessionId: 965bd01a-eebf-4b90-8baa-b983d6cb059c
---

friday_13th (calendar.c:214 → js/allmain.js) escalated to claude-lane after fleet
ladder exhausted (flash→pro→glm), class RED_DIVERGED 1/85. **Verdict: unwinnable-by-port
capture gap — the port is already faithful; STOPPED, not a porter task.**

Evidence (the [[project_identical_args_falsifier_uncaptured_state]] pattern, textbook case):
- All 85 capture records are no-args (`args:null`), `rng_consumed:[]`.
- Return distribution: **84 → 0, exactly 1 → 1** (rec#5 = `seed0013-rogue-friday13-combat`).
- The ONLY input separating rec#5 is the date (getlt()'s struct tm). **Zero records carry
  `NETHACK_FIXED_DATETIME` or any datetime field**; grep for it across all 85 = 0 hits.
- Replay bridge (`tools/equiv-test/lib/replay-core.mjs` loadGameFromMapstate) never sets
  `game.env`, so js `fixedDatetimeTm()` returns null → friday_13th returns false for ALL
  85 → 84 match, rec#5 (expects 1) diverges.
- js/allmain.js friday_13th is a faithful line-for-line port: `tm_wday===5 && tm_mday===13`.

Why fleet failed 3x and why I did NOT edit: the only ways to flip rec#5 green are (a) read
a capture-record field to fit that one record = oracle fraud (anti-scaffold-check rejects),
or (b) invent datetime state. Both forbidden. The port needs no change.

**Lever (harness, not porter):** recorder must capture getlt()'s returned struct tm
(tm_wday/tm_mday/tm_year/tm_yday/tm_hour/tm_min/tm_sec) as a per-record side-channel — OR
capture the process `NETHACK_FIXED_DATETIME` env — and the replay bridge must restore
`game.env.NETHACK_FIXED_DATETIME` (or install a getlt tape). blocker_class:
`state_not_captured:NETHACK_FIXED_DATETIME`. Same shape as the other blind-oracle capture
gaps ([[project_inside_shop_level_tiles_capture_gap]], [[project_shk_move_eshk_capture_gap]]).
Candidate for capture-adequacy-gate extension: a no-args fn whose returns vary with args==null
is provably blind ([[project_capture_adequacy_gate_levl_class]]).
