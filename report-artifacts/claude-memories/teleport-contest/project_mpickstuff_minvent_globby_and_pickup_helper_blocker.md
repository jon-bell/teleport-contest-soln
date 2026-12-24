---
name: project_mpickstuff_minvent_globby_and_pickup_helper_blocker
description: "mpickstuff port faithful (441/500 green, 0 value mismatches); RED = minvent-chain OBJ_CHAIN_FIELD_ORDER lacks globby + unported obj_extract_self/mpickobj for the 5 TRUE pickups."
metadata: 
  node_type: memory
  type: project
  originSessionId: cff3b094-626a-4822-83ac-771438010a2c
---

**DECOMPOSED 2026-07-12** (branch decomp/mpickstuff-1783826702621, commit
40eea644). Built the Gate-0 probe `tools/equiv-test/minvent-chain-field-adequacy.mjs`
(RED now: OBJ_CHAIN_FIELD_ORDER missing globby+cobj / 60 at-risk; proven to flip
GREEN when both added). NEW finding vs prior note: it's globby **AND cobj** —
obj_weight reads globby (dogmove.js:230, throws first) then cobj (dogmove.js:236,
next throw once globby added); widen BOTH at once or the wall just moves. Filed
harness-infra-gaps fn=mpickstuff (obj_chain_node_encoding_subset). Emitted 3
leaf-first packets: port-obj_extract_self + port-mpickobj (both stubs, both have
captures) then port-mpickstuff-002 (gated on both + adequacy GREEN, carries the
faithful body for transcription). Lane=PACKET. capture-adequacy-gate.mjs falsely
reports GREEN (blind to transitive minvent-chain reads) — that false clear is why
the packet was dispatched 5×. Note: obj_extract_self C=mkobj.c:2560,
mpickobj C=steal.c:618 (NOT dokick/mon as packet's calls_ported claimed).

WS5/claude-lane escalation of `port-gen-mpickstuff-001` (js/mklev.js). Port is
**C-faithful line-for-line** and lands: 441/500 replay records GREEN with **zero
return/state mismatches**. All 59 divergences are DOWNSTREAM, not port bugs:

1. **58 recs — minvent obj-chain capture-schema gap (globby).** Faithful
   `can_carry(mtmp,otmp)` (dogmove.js) → `curr_mon_load(mtmp)` walks
   `mtmp.minvent` → `obj_weight(minventObj)` reads `.globby`. But minvent chain
   nodes are decoded by `OBJ_CHAIN_FIELD_ORDER` in js/struct_reconstructor.js
   (a **16-field subset**: o_id,otyp,quan,oclass,spe,where,corpsenm,oartifact,
   timed,dknown,owornmask,no_charge,bypass,cknown,age,owt) — it OMITS `globby`
   (and other obj_weight fields), even though STRUCT_FIELDS['struct obj *'] DOES
   list globby. So the strict proxy self-reports `field 'globby' was not
   captured`. FIX = harness-unpark: widen the `mtmp_minvent` compact encoding
   (harness/capture.c capture_mon_minvent render + OBJ_CHAIN_FIELD_ORDER) to
   carry globby + the rest of obj_weight's reads. NOT a porter fix.

2. **1 rec (+ TRUE-pickup path) — unported pickup-mutation helpers.** The 5 TRUE
   records (indices 168,235,259,260,261; state_after_diff = fobj.count drop)
   need `obj_extract_self` (remove from floor) + `mpickobj` (add to minvent) —
   both throwing stubs in js/mklev.js. Two separate porter packets; port them
   first, then mpickstuff's TRUE path greens.

Corpus facts: 495 FALSE / 5 TRUE; **0 records consume RNG** (rn2(25) shop branch
never fires → `in_rooms` stub returning [] is behaviorally faithful here). Floor
objects ARE seeded (all 500 carry the `objects` side-channel →
seedLevelObjectsFromCapture → game.level.levelObjects[x][y]). Helpers already
local in mklev.js: can_touch_safely, distant_name(stub), Monnam(stub),
pline_mon(stub), is_mines_prize, is_soko_prize, splitobj, newsym, doname(stub),
mpickobj(stub), obj_extract_self(stub). Imported for the port: could_reach_item,
can_carry (dogmove), mon_would_take_item (monmove), check_gear_next_turn
(makemon), inhishop (shk). Related: [[project_test_move_unreplayable_capture_gap]]
[[project_capture_adequacy_gate_levl_class]] [[project_monkilled_unported_helper_blocker]].
