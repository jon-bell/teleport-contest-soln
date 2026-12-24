---
name: read-quaff-dispatcher-needs-seed-coverage
description: "The doread/dodrink dispatcher registry rows (seffect_*/peffect_*) CANNOT be harvested from the current 64-session corpus — reads/quaffs hit spellbooks/fountains, not per-item effects. Needs targeted seed-lane sessions. Also: grep capture availability BEFORE dispatching a full-corpus harvest."
metadata: 
  node_type: memory
  type: project
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

**2026-07-20 finding.** After landing the registry-fill multi-dispatcher
generalization (05554d83, opens read 'r' = 14 + quaff 'q' = 16 harvestable
seffect_*/peffect_* handlers), I dispatched a harvest agent to fill those rows.
**Result: NULL — 0 dispatcher-shape records harvestable from the 64-session
corpus.** The corpus's doread/dodrink calls dispatch to spellbook-study /
fountain-quaff / cancelled paths, NEVER to the per-item seffects()/peffects()
effect fan (verified: seed0501 reads spellbooks, seed1900/seed2200/seed5500
quaff fountains / read spellbooks — all `ret=1/2/0`, none reach the otyp effect
switch).

**So the read/quaff registry vein is BLOCKED on SEED COVERAGE, not on tooling.**
The registry-fill tool + census are done (durable); to fill the rows the seed
lane must generate sessions that actually READ SCROLLS WITH EFFECTS (identify,
teleport, remove-curse, ...) and QUAFF POTIONS WITH EFFECTS (healing, gain-level,
...). Until then, `registry-fill --dispatcher r/q --scan` correctly shows
harvestable-not-fillable. This is the honest supply ceiling for that lever.

**Process lesson (over-scoped dispatch).** The harvest agent ran ~3h doing a
full 64-session recorder sweep (capture-from-session hits its 120s timeout on
sessions lacking the fns → 128min+ of dead sweeping) before I killed it — for a
vein that a 30-second grep of existing captures would have shown was empty.
**Before dispatching a full-corpus harvest for an under-exercised dispatcher,
cheaply CHECK capture availability first** (grep the fn in existing captures /
run the census's own record-count, or capture ONE likely session and inspect).
Only commit the multi-hour sweep if a probe shows records exist. Related:
[[feedback_harness_harvest_worktree_traps]],
[[project_harness_commission_execution_bottleneck]],
[[feedback_cpu_bound_timeouts]].
