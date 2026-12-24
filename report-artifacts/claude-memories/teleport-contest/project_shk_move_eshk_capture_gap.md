---
name: project_shk_move_eshk_capture_gap
description: "shk_move un-portable — mextra/eshk sub-struct not captured; strict monst Proxy throws on .mextra before any branch. Harness recapture (eshk side-channel), never a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: fd9276c9-674b-4931-a863-462db34c6257
---

**WS12 DECOMPOSED 2026-07-09 (branch decomp/shk_move-1783614777471, commits 540d38d7/fd0037be/920bfe62).**
Confirmed the diagnosis empirically (`auto-replay-sweep --filter shk_move` = 21/21 `__error__`
`field 'mextra' was not captured`). NEW finding: `capture-adequacy-gate.mjs` FALSE-GREENED this
packet ("clear to port") — its SIDE_CHANNELS only saw GLOBAL side-channels, blind to a captured
ARG struct's nested sub-struct (mextra). That false-green is WHY 5 models burned attempts. FIX
(committed, additive): added an arg-keyed `ARG_SUBSTRUCTS` check — flags `ESHK(<argName>)`/
`<argName>->mextra` only on a captured `struct monst *` arg (so coord-arg internal-lookup readers
costly_spot/block_entry are NOT flagged; is_fshk IS, correctly). Monotonic: flips GREEN when
STRUCT_FIELDS['struct monst *'] gains 'mextra'. Pre-dispatch guard for the fleet:
`capture-adequacy-gate --fn shk_move` must be GREEN before any retry. Ledger retyped shk_move/
after_shk_move weak-oracle→body_field_not_captured:mextra, added is_fshk. Plan =
harness-shk-eshk-capture-001 (unblocker) → port-shk_move-002 (NEAR-LEAF: all reached callees on
the 21 return-0 recs already live; rile_shk/msg helpers not reached, stubbed) + after_shk_move/
is_fshk leaves. See docs/DECOMP-shk_move.md + tasks/generated/plans/shk-move-decomp.plan.json.

`shk.c:4880 shk_move` (packet port-gen-shk_move-001, Tier L) is **un-portable
against the current captures** — a CAPTURE SCHEMA GAP, not a porter task. The
cheap fleet ladder (flash→pro→glm) burned all 3 rungs (RED_DIVERGED 50/50); the
WS5 claude-lane escalation confirmed the gap and did NOT edit js/shk.js.

**Root:** `ESHK(shkp)` = `shkp.mextra.eshk` (js/const.js:2858). `mextra` is NOT
in `STRUCT_FIELDS['struct monst *']` (js/struct_reconstructor.js), so the strict
reconstructed-monst Proxy throws `field 'mextra' was not captured` the instant
shk_move calls `inhishop(shkp)` → ESHK — before any control-flow branch. The
`?.` in ESHK does not save it: optional chaining guards a null receiver, not a
throwing Proxy get-trap.

**Why no porter can fix it:** shk_move's entire control flow branches on the
`eshk` sub-struct — `following`, `customer`, `billct`, `robbed`, `debit`,
`shk.{x,y}` (goto target), `shd.{x,y}` (shop door), plus `inhishop`'s
`shoproom`/`shoplevel`. NONE are captured; there is no `shkp_mextra_*` /
`shkp_eshk_*` side-channel (only the flat monst scalars + minvent). All 21
records return 0 / consume 0 RNG / empty state_after_diff (in-shop stay-put
cases), so a constant `return 0` would fake-pass the corpus but is a constant
stub = oracle fraud (and unfaithful: other inputs fire mattacku / rn2(9)).

**Fix = HARNESS RECAPTURE (harness-unpark), not a porter:** add an `eshk`
side-channel to the monst capture (analogous to the `minvent`/`mtrack`
encoders in harness/capture.c) carrying following/customer/billct/robbed/debit/
shk.x/shk.y/shd.x/shd.y/shoproom/shoplevel, plus a matching reconstructMonst
branch that hangs `fields.mextra = { eshk: {...} }`. Same class as
[[project_mstatusline_capture_schema_gap]], [[project_dfeature_at_level_tiles_capture_gap]],
[[project_deliver_obj_to_mon_migrating_chain_gap]]. Faking eshk = fraud.

NB: js/shk.js on main ALREADY has a partially-written shk_move (line 544) with
anti-cheat-violating defensive fallbacks (`eshkp && eshkp.following`,
`eshkp.shk_x ?? eshkp.shk?.x ?? 0`) — it still throws at ESHK/.mextra, so those
fallbacks never execute. That body should be treated as scaffolding, not a port.
