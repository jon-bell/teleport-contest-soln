---
name: project_seed4200_death_savelife_paging_wiring
description: "seed4200 death-savelife gate GREEN — fix was allmain.js paging/occupation wiring, NOT js/mhitu.js death port (already done)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2453c567-1bbb-4067-ae7b-701d9d5d08ea
---

seed4200 (`port-done-savelife-4200-001`, claude-lane escalation) landed GREEN
(matchedDeaths=1, canary PASS, leaf 16089→16362). The death path (`done`/
`savelife`/`do_death_sequence`/"Die?" loop) was **already ported** in js/end.js +
cmd.js rhack wiring — the packet's `js/mhitu.js` target was stale. The real
blockers were two `js/allmain.js` wiring bugs upstream of the death event:

1. **`_studyStopMsg` never reset** → "You stop studying." suppressed on every
   study after the first. mhitu.js `stop_occupation()` is EMIT-ONLY (deferred
   clear, RNG reasons); the guard is meant to be per-turn but leaked across
   studies. Fix: reset `g._studyStopMsg=false` ONCE per study (before the learn
   driver `while` loop, not per-iteration — per-iteration re-armed it on the 2nd
   deferred driver turn → duplicate msg after the knockback), and guard
   `stop_occupation_learn`'s pline with the same flag so mhitu(attack) /
   allmain(proximity) emit exactly once (mirrors C: one stop_occupation()
   prints+clears, the other no-ops).

2. **`_topl_merge_result` DEFINED BUT NEVER WIRED IN** (js/display.js:2189). The
   moveloop merge (`g._resultMessage = g._resultMessage + '  ' + g._pending_message`,
   allmain.js:~1082) concatenated command-result + movemon plines with a bare `+`,
   so `_topl_joins_src` stayed keyed to the movemon-only sub-line → an overflowing
   merged topline showed UNPAGED (missing --More-- pages). Fix: use
   `_topl_merge_result(a,b)` (rebases join offsets). This is the general
   paging-engine fix, not a seed4200 hack.

**Blast-radius reasoning that made the shared-merge change safe:** an unpaged
overflow ALWAYS mismatches C (C pages every >71-col topline + consumes the
extra --More-- keys), so any currently-PASSING session's merged toplines must
already fit ≤71 → the rebase is a no-op for them, and only adds correct paging
to already-failing turns. Verified: stash-compare on seed0002/0006/0500/2500
gave IDENTICAL first-divergence leaves with/without fix; seed8000/0300/0016/
0116/2600/0014/0077 stayed NODIV. Full 64-floor is the wave-supervisor's gate.

Generalizes: the "combat/result topline shows unpaged before an event" symptom
and the "joins_src keyed to a sub-line" falsifier point at the merge site. When
a paging desync cascades a keystroke offset (EXTRA-MORE @key N), check
`_topl_joins_src === _pending_message` at the flush; if false, a bare-`+` merge
dropped the joins. See [[project_debug_plname_flip_chain]] for the score track,
[[feedback_structural_faithfulness_gate]].
