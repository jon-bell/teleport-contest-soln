---
name: project_pri_move_level_tiles_blind_oracle
description: "pri_move (priest.c) un-greenable — same level_tiles-null blind oracle as move_special, but pri_move itself isn't in LEVEL_TILE_FNS yet."
metadata: 
  node_type: memory
  type: project
  originSessionId: f1a273ea-b8b3-4540-a07b-13e47cf4b5d5
---

`pri_move` (nethack-c/src/priest.c:176, target js/priest.js) is un-greenable
against all 44 current captures via a js/priest.js edit: 35/44 diverge on
`__return__` (exp=1 got=0), the other 9 already match. This is the SAME root
cause as [[project_move_special_level_tiles_blind_oracle]], one call-frame up.

Verified by direct arithmetic on the capture set (not just inspection):
computed `ggx/ggy` from each record's `priest_mextra` (EPRI shrpos) +
`rn1(3,-1)` via the recorded `rng_consumed`, compared to `omx/omy`
(`priest_mx/my`). Every one of the 9 return=0 records has `ggx==omx &&
ggy==omy` in 7/9 cases (the C-side early-return shortcut at priest.c:56-57,
needs no terrain) or already returns 0 in both worlds; every one of the 35
diverging records has `ggx!=omx || ggy!=omy`, i.e. C actually walked the
priest toward the shrine and JS didn't move it. `pri_move`'s own js/priest.js
implementation (`move_special` call included) is already C-faithful — the
existing `js/priest.js` move_special is the same one the move_special memory
already verified correct. All 44 records carry `level_tiles: null`.

**Root cause: `pri_move` is not in `LEVEL_TILE_FNS`** in
`tools/generate-auto-trampolines.mjs` (move_special and mfndpos already are,
per the 2026-07-12 decomp — see the sibling memory — but that only populates
level_tiles when move_special/mfndpos are captured directly via their OWN
--wrap trampoline; pri_move's capture is a separate intra-priest.c call and
needs its own `capture_emit_level_tiles_before()` call). Fix is mechanical,
same pattern as the existing entries: add `'pri_move'` to `LEVEL_TILE_FNS`
(before-only reader, mirrors the `move_special` comment already there),
rebuild the recorder, recapture pri_move.jsonl.

**Do NOT** fake this in js/priest.js by deriving IS_ROOM from the `rooms`
side-channel rectangles — the sibling memory already established that's a
structural-faithfulness violation (inventing levl[][].typ data the capture
never recorded). This is a harness-unpark task, not a porter task.

**How to apply:** if `pri_move` resurfaces on the packet pool (fleet or
escalation), don't re-diagnose — check `record.level_tiles` first, confirm
it's still `null`, and route through harness-unpark (add to LEVEL_TILE_FNS +
rebuild + recapture) rather than spending another porting attempt on
js/priest.js.
