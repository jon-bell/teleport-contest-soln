---
name: project_capture_adequacy_gate_levl_class
description: "221 capture-backed fns read globals the capture never populates (levl 188, svr.rooms 32, gc.coder 23); 123 unported = live 5-attempt burn risks. capture-adequacy-gate.mjs is the pre-dispatch hold gate."
metadata: 
  node_type: memory
  type: project
  originSessionId: cea0dbe6-226f-419f-afdc-5a90567a3214
---

`selection_filter_mapchar` burned all 5 porter models (flash→pro→glm→sonnet→opus, 5/5
records each) with **zero port bugs**. It reads `levl[x][y].typ/.lit`; the capture has
`level_tiles: null`; the replay harness rebuilds an all-STONE map; every record asks for
`typ=25` (ROOM). No deterministic port could ever pass. Built
`tools/equiv-test/capture-adequacy-gate.mjs` (Gate-0 subsystem `selvar`), 2026-07-08.

**Run before dispatching ANY capture-replay packet:**
```
node tools/equiv-test/capture-adequacy-gate.mjs --fn <name>   # exit 1 => PARK, don't spend an attempt
node tools/equiv-test/capture-adequacy-gate.mjs --all         # the class census
```

**The class (measured):** 221 capture-backed fns read an unpopulated side-channel —
`levl`→`level_tiles` (188; channel EXISTS, populated in **0 of 2188** capture files, gated
on the 5-member opt-in allow-list `LEVEL_TILE_FNS` in `tools/generate-auto-trampolines.mjs`),
`svr.rooms`→`rooms` (32), `gc.coder`→**no channel** (23). **123 are unported** → each is a
live packet that will burn up to 5 model attempts. Fix for the levl class is cheap: add to
`LEVEL_TILE_FNS`, rebuild, recapture. Zero STRUCT_FIELDS/wsv-V7 cascade.

**Why:** `tools/c-function-inventory.json`'s `globals_read` extractor **cannot see
array-subscripted globals** (`levl[x][y]`). It records `globals_read: ["cg.zeroNhRect"]` for
`selection_filter_mapchar`. Every consumer trusting it inherits the blindness — including the
harness-unpark blocker analysis (WS6b/WS6e) that unparked this packet and its sibling
`selection_from_mkroom` as "100% replayable". The gate reads the C body directly, so it is
immune; it is the compensating control until the extractor is fixed.

**How to apply:** (1) Never escalate a capture-blind packet up the model ladder — it is not a
hard port. Wire the gate into `tools/fleet/claude-lane-select.mjs` + `retry-wave.mjs` beside
the WS11 strength-gate hold. (2) `capture-determinism-check.mjs` (the dynamic
[[project_identical_args_falsifier_uncaptured_state]] falsifier) is necessary but **not
sufficient**: it projects over `rec.args` only, so it under-reports on low-variety captures
AND would stay RED forever after a correct recapture (side-channels are top-level record
fields, not args). The new gate fuses a STATIC C-body read-check with a side-channel-aware
dynamic projection, so it actually flips RED→GREEN. (3) Any new instrument's self-test must
prove it *flips*, not just that it reds the known-bad — else a permanently-red gate registers
green. (4) A packet's `calls_unported` can be flatly WRONG (all 3 of this one's were live);
a charter-obeying porter would have stubbed 3 working functions.

Same root as [[project_test_move_unreplayable_capture_gap]] (level_tiles null ⇒ all-STONE
sweep map), now generalized + mechanized. See `docs/DECOMP-selection_filter_mapchar.md`.
