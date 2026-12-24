---
name: project_get_cost_of_shop_item_nochrg_stale_capture
description: "get_cost_of_shop_item (shk.c) ported faithfully in js/shk.js; 119/255 green, 136/255 RED from stale nochrg (int*) out-param capture, not a port bug"
metadata: 
  node_type: memory
  type: project
  originSessionId: 104cc516-1765-405e-bd65-6d51c2c19ea4
---

Ported `get_cost_of_shop_item` (nethack-c/src/shk.c:2809) into js/shk.js as a
Claude-lane escalation (fleet ladder exhausted vacuous, 0 records run —
export was simply missing). Full C control flow ported line-for-line: the
`*u.ushops` short-circuit, `obj != uball && obj != uchain`, the
`get_obj_location`/`in_rooms`/`shop_keeper`/`inside_shop`/`inhishop` guard
chain, the `OBJ_CONTAINED` container-chain walk, `carried()` inlined as
`top.where === OBJ_INVENT` (matches obj.h:332 macro), and `Has_contents` +
`contained_cost`. Unported helpers (`get_cost`, `get_pricing_units`,
`get_obj_location`) stubbed locally per charter; `in_rooms`/`shop_keeper`
reuse the file's EXISTING local stubs (already relied on by `sellobj`,
`add_damage`, `block_entry`, `pay_for_damage` — same file, same convention:
`*in_rooms(x,y,SHOPBASE)` ⟶ `shops.length>0 ? shops[0] : -1`).

Sweep: 255 records, 136 diverged — ALL 136 are the IDENTICAL error
`stale_capture_pre_wave6: nochrg fields present in STRUCT_FIELDS but not in
this record`. Root cause: the `nochrg` (`int *`) out-param was captured in
two incompatible formats across the corpus's generations — 119 records carry
`nochrg_value` (Wave-6 scalar-out-param format), 136 carry only `nochrg_ptr`
(pre-Wave-6 opaque-pointer capture). `applyPlan`/`reconstructFlat`
(js/struct_reconstructor.js) throws BEFORE the JS function is even invoked
for the ptr-only records — this is 100% a harness/capture-format gap, not a
logic bug: confirmed via `DIAG_ALL_DIVERGENCES=1`, all 136 divergences share
the exact same error string, and the C function's own logic is immune to
this (C does `*nochrg = -1;` unconditionally as its first statement, so the
INCOMING value of `*nochrg` is provably irrelevant to output — only the
capture/replay plumbing cares).

Same class as [[project_find_drawbridge_coordxy_ptr_capture_gap]] and
[[project_fruit_from_name_highest_fid_ptr_capture_gap]] (STALE_ARG_CAPTURE,
capture-adequacy-gate). Fix is a recorder recapture that normalizes `int *`
out-param capture to always emit `_value`, not a js/shk.js change — this
function is NOT a target for further local porting effort; route to
harness-unpark / recapture instead.

**RE-DECOMPOSED 2026-07-11** (branch decomp/get_cost_of_shop_item-1783770731934,
5 commits, tree clean; the earlier decomp branch was never merged so this rebuilt
it off origin/main — VERIFIED live: `capture-adequacy-gate --fn get_cost_of_shop_item`
RED/exit1, `instrument-first-check --subsystem shk` PASS/exit0, `--stale-args`=23-fn
class, selvar canary regression clean). Same diagnosis as prior note. The
capture-adequacy-gate was BLIND to this class (its two halves inspect GLOBAL
side-channel reads, not arg-capture format) and wrongly reported ADEQUATE — the
false-GREEN that sent 5 models at an unwinnable packet. Extended the gate with a
third verdict **STALE_ARG_CAPTURE** (`--fn get_cost_of_shop_item` now RED/exit1,
flips GREEN on recapture; synthetic rot-proof flip self-test; `--stale-args`
corpus survey found **23 fns** in the class). Registered Gate-0 subsystem `shk`
(instrument-first-check --subsystem shk PASS). Filed gap-ledger entries
(reason `stale_arg_capture:<arg>`) + new class note. Also proved this fn is a
**genuine leaf**: all 255 records return cost==0, so get_cost/get_pricing_units
stay STUBBED. Plan: `harness-get_cost_of_shop_item-recapture` (no deps, fixes
whole class in one pass) → `port-get_cost_of_shop_item-002` (cheap-fleet packet,
depends_on recapture). Lane = harness-unpark then packet. Doc:
docs/DECOMP-get_cost_of_shop_item.md.
