---
name: project_calc_capacity_invent_chain_capture_gap
description: "calc_capacity 2/23 RED RESOLVED-BY-INSTRUMENT — was a youmonst/Upolyd replay-bridge blind spot, NOT the invent chain (that memory was stale). Port faithful in js/weight.js."
metadata: 
  node_type: memory
  type: project
  originSessionId: 7c45b61c-f041-4a4b-b3a9-aac65f50f793
---

calc_capacity (hack.c → js/weight.js, packet port-gen-calc_capacity-001), fleet+
claude-lane exhausted 5 models @ RED_DIVERGED 2/23. **RESOLVED 2026-07-09
(branch decomp/calc_capacity-1783627977927, commits 7f3c8bc0 + a47c599e).**

**The old "empty invent chain" diagnosis is STALE/OVERTURNED.** The `invent`
object-chain side-channel HAS since been captured; the `ws6g` bridge fix
(`applyInventToGame` in js/mapstate_game_bridge.js) rebuilds `game.invent`, so
`inv_weight` walks a real inventory and 21/23 pass on real carried weight.

**Real residual root = BLIND-ORACLE bridge gap on the Upolyd path.** The 2
diverging records are 21/22 (seed3100-wizard-polyself, youmonst.mndx=219 — the
only polymorphed-hero records). `weight_cap()`'s Upolyd carrcap-rescale branch
reads `game.youmonst.data` (mlet/msize/cwt/mflags2) and gates on `Upolyd(u)` =
`u.mtimedone!=0`. But `seedYoumonstFromCapture` (tools/equiv-test/lib/replay-core.mjs)
seeded ONLY `game.youmonst.mndx` — never youmonst.data, never u.mtimedone. So the
rescale never fired in replay → wc=625 (base) instead of 107 (polyform) →
calc_capacity returned UNENCUMBERED(0) vs C's 2. **Port in js/weight.js is FAITHFUL.**
Bonus: the packet's target_js_file (js/cmd.js) was WRONG — the whole encumbrance
family already lives+passes in js/weight.js; all 5 failed candidates wrote cmd.js.

**Fix (tools/** only, NO js/, NO recapture):** in seedYoumonstFromCapture set
`game.youmonst.data = game.mons[mndx]` from a shared identity-stable permonst
array (permonstTemplate over makemon_mons.json), seed `game.mons` from the same
array (so is_edible's `youdata === g.mons[PM_FIRE_ELEMENTAL]` identity holds AND
g.mons reads don't throw), and infer `u.mtimedone` from `mndx != state_before
role.mnum`. Full-sweep canary (90016 rec): 0 regressions, +3 fixed (calc_capacity
2→0, exercise 11→0, maybe_unhide_at 1→0); is_edible's latent g.mons throw resolved.

**Method lesson:** a per-fn "green" can be oracle-blind — is_edible/exercise
"passed" only because youmonst.data was undefined and their whole branch was
skipped. Setting youmonst.data universally un-blinded the whole
polyform/eat/attack reader class. When a capture memory says "chain empty /
recapture needed," RE-VERIFY against the live bridge FIRST — side-channels get
added and the diagnosis goes stale. Same falsifier as
[[project_identical_args_falsifier_uncaptured_state]].
