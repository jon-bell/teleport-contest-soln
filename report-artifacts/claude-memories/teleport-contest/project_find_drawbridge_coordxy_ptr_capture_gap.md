---
name: project_find_drawbridge_coordxy_ptr_capture_gap
description: "find_drawbridge port faithful/green on 23 records; 18 RED = coordxy* args captured as _ptr identity not _value (stale_capture_pre_wave6, marshaller throws pre-call)."
metadata: 
  node_type: memory
  type: project
  originSessionId: a887f0a3-50f2-449f-803c-88a0f333740e
---

`find_drawbridge` (dbridge.c:179 → js/dokick.js) LANDED faithful, but is a
**capture gap**, not a portable packet. Fleet burned all 3 rungs on it
(RED_DIVERGED 18/41); WS5 Opus lane confirmed it is un-greenable by porting.

- Port is trivial & correct: `coordxy *x,*y` are `{value}` boxes (picking_lock
  convention in [[project_add_to_container_cobj_chain_mergable_gap]] family);
  read `game.level.at(x.value,y.value).typ` + `is_drawbridge_wall`, mutate
  `x.value/y.value` on DB_DIR switch. All 23 replayable records green (all
  return FALSE, empty state_after_diff).
- The 18 RED records carry only `x_ptr:1 / y_ptr:2` (raw canonical pointer
  identity, <RAW_ADDRESS_THRESHOLD) — NO `x_value`. `reconstructFlat`
  (STRUCT_FIELDS['coordxy *']=['value']) finds no `x_value`, returns
  `{__stale:true}`, and `applyPlan` THROWS `stale_capture_pre_wave6` **before
  the JS fn is ever called**. So no port can green them; touching the
  marshaller or reading `_ptr` is oracle fraud.
- Root: the recorder captured these 18 call-sites' `coordxy*` args as opaque
  `_ptr` identity instead of dereferencing to `_value`. Fix = harness recapture
  (deref coordxy* output params to `<name>_value`), then the 18 flip for free.
- blocker_class: `stale_capture_pre_wave6` / coordxy*-not-dereferenced. Same
  class as [[project_capture_adequacy_gate_levl_class]] pointer gaps.
