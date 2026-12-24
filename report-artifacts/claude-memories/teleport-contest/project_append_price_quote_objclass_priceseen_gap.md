---
name: project_append_price_quote_objclass_priceseen_gap
description: "append_price_quote un-greenable — objclass price-seen fields + objects[] table not captured/reconstructed; oracle is void+empty-diff so output unassertable anyway."
metadata: 
  node_type: memory
  type: project
  originSessionId: 36d2dd98-f62e-4579-9fe5-65191beb1e3a
---

append_price_quote (shk.c:453) STOPPED, blocker_class=state_not_captured. Fleet
ladder-exhausted (150/150 RED_DIVERGED); claude-lane confirmed.

Root: the fn reads `objects[otyp].oc_{buy,sell}_{min,max}seen` (runtime price-ID
tracking on the objclass table). Two-layer gap:
1. Those 4 fields appear **0 times** in the capture (grep minseen/maxseen = 0).
   `obj_discovery` is only a list of discovered otyps; the `objects` side-channel
   is the fobj floor chain, not the objclass table.
2. `game.objects` is **undefined** in the replay bridge (resetGame path; init_objects
   is a stub, o_init never builds the table). Faithful plain deref
   `game.objects[otyp]` → "Cannot read properties of undefined (reading '79')".
   Anti-cheat forbids a `?? []` fallback — the ERROR is the correct signal.

Twist making it doubly un-greenable: the oracle is WEAK — return is void (null-equiv)
and state_after_diff=[]; args_after=null. The fn's entire output goes into buf via
`char **eos` (bridge reconstructs eos as {value: tailStr}), which is NEVER asserted.
So even after recapturing the price-seen fields, a green would be meaningless — harness
must ALSO capture buf/eos output (args_after) to make this a real oracle. See
[[project_objects_side_channel_capture_gap]].

Faithful port left in js/shk.js (line-for-line, plain deref, eos.value mirror of
Strcpy+advance). It's correct; it ERRORs only because the driving state is uncaptured.
Harness lane: (a) reconstruct objects[] objclass table w/ price-seen fields in replay,
(b) capture eos/buf output.
