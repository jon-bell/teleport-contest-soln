---
name: project-convertibility-metric-and-ceiling
description: "\"Diverging function\" != actionable; convertibility 37.3%->67% via bridge slots + level_tiles; hard ceiling 95.6% because 9 oracles are constant over all reachable inputs"
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-10T02:25:20.641Z
---

`auto-replay-sweep` reporting N diverging functions does NOT mean N porter
tasks. `tools/equiv-test/convertibility-report.mjs` (built 2026-08-10) splits
them into what a porter can act on vs what no port can fix, and that fraction is
the fidelity number worth tracking. Run it against a sweep JSON.

**Baseline 37.3% -> 67.0% (138/206)** via two real fixes:

1. **6 read-back-only assertion slots.** `bridgeSlot` in
   js/mapstate_game_bridge.js returns the value the CAPTURE wrote and never
   inspects the game, so any record asserting `fmon.count` / `stairs.count` /
   `objs_deleted.count` was UNPASSABLE. Now they walk live chains (model:
   `fobjCountSlot`). Note the slot interface is `{read, write}` — `apply` breaks
   all 1062 functions with "slot.write is not a function".
2. **level_tiles for 13 `levl[][]` readers** + **obj-chain fields 20-22**
   (globby/on_ice/unpaid, append-only in BOTH capture.c encoders + JS
   `OBJ_CHAIN_FIELD_ORDER`). `lookaround` 15/15 clean, `weight` 40/0 clean.

**THE CEILING IS 95.6%, and it is not a tooling limit.** 9 oracles are
BLIND_INTRINSIC: many distinct INPUTS, one output. `in_rooms` has **394 distinct
arg tuples and exactly ONE return**; also is_quest_artifact (200), Shk_Your
(126), onscary (101). They are constant over every reachable game state, so no
capture work can make them discriminate — they need property-based /
synthesized-input testing.

**CORPUS VOLUME IS NOT THE LEVER — measured twice.** 825 stratified AFL entries
reached 1 of 11 levl-blocked functions; 825 AFL + all 64 sessions flipped **0 of
28** blind ones (in_rooms took 500 fresh records and stayed at 1 class). The
residue is command-driven deep-game code needing CRAFTED seeds.

**Crafted seeds are blocked on a structural gap:** `afl_apply_header_options()`
lives in the AFL binary, so the RECORDER never parses the IR header and a seed's
`playmode:debug` + chargen pinning are dropped. `OPTIONS=name:wizard` is
necessary (debug mode is gated on plname == WIZARD_NAME) and moves the banner,
but the wish still does not fire. Verify any fix by asserting a
`wiz_wish`/`readobjnam` RECORD, not by a clean replay.

**Why:** every downstream "N functions failing" number overstates breakage —
27% of them were simply unported stubs, and whole classes were unfixable by any
porter.

**How to apply:** never dispatch from the raw diverging count. Run the
convertibility report; dispatch only CONVERTIBLE. `tools/equiv-test/captures/`
IS TRACKED (I twice claimed it was gitignored — it is not). Related:
[[project-oracle-blindness-is-the-test-bottleneck]],
[[project-intra-tu-m4-source-rename-unlocks-capture]].
