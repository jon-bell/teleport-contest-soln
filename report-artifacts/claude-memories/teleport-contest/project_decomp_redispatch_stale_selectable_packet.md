---
name: project_decomp_redispatch_stale_selectable_packet
description: "A second decomposer re-dispatch on an already-decomposed target usually means a superseded packet was left selectable — fix is git-rm, not more decomposition"
metadata: 
  node_type: memory
  type: project
  originSessionId: bedc85d0-22c5-4e18-bb95-c47b4479462c
---

get_cost_of_shop_item (shk.c) was re-dispatched to the decomposer lane a 2nd time
though its (a)–(d) decomposition was already complete & merged to main (STALE_ARG_CAPTURE
diagnosis: `int *nochrg` out-param captured opaque in 136/255 pre-Wave-6 records → marshaller
throws before the JS fn runs; ZERO port bug; shk Gate-0 registry entry
`tools/lib/subsystem-instruments.mjs`, doc `docs/DECOMP-get_cost_of_shop_item.md`).

Root cause of the re-dispatch was NOT missing work. The recapture had LANDED
(captures now 104/104 `nochrg_value`, 0 `nochrg_ptr`; `capture-adequacy-gate --fn
get_cost_of_shop_item` GREEN), so the ready `-002` packet was unblocked — but the
superseded exhausted `-001` (`port-get_cost_of_shop_item.yaml`) was left ON DISK &
SELECTABLE with its OLD gates `[tier1, replay-sweep-green]` (no capture-adequacy-green,
no recapture depends_on). `buildtool-next` kept re-picking the exhausted `-001` → re-routed
to decomposer. Fix = `git rm` the `-001` (commit 4d4e64a8). Reinforces [[feedback_retire_is_git_rm_not_header]].

**Why:** decomposition output that leaves the OLD packet selectable creates an infinite
re-dispatch loop; the new `-NNN` packet never reaches the fleet.
**How to apply:** when re-dispatched to decompose an already-decomposed target, FIRST
check whether the recapture/instrument already landed (gate GREEN) and whether the old
packet was retired. If gate is GREEN and fn is still `export_missing`, the remaining
action is a cheap-fleet dispatch of the `-NNN` packet + `git rm` of the stale `-001` —
NOT another decomposition pass.
