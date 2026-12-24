---
name: feedback_parallel_subsystem_collision
description: "Don't dispatch parallel porters whose first-divergences trace to the SAME code cluster, even if framed as different C functions — they collide and one cycle is wasted"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

In the 2026-05-22 3-wave campaign, Wave 3 dispatched two parallel sonnet
agents on what looked like distinct targets — distfleeck (monmove.c, #1
cluster) and obj_resists (zap.c). Both divergences actually traced to the
SAME root: the pet `dog_goal`/`dogfood` inventory scan (which fires
obj_resists per food item AND distfleeck). Both agents independently rewrote
`js/dogmove.js` + `js/u_init.js` inventory population with CONFLICTING field
names (`_ini_inv_chain` vs `_ini_inv`). Only one was mergeable; W3A strictly
subsumed W3B's gains, so W3B's full cycle (~33k tokens) was wasted.

**Why:** the bug board is keyed by first-divergence @location, but many
distinct @locations share one upstream root. Two agents on the same root
produce conflicting diffs; you can land at most one.

**How to apply:** before dispatching parallel porters, cluster the board by
likely-shared root, not by @function. Use [[reference_cref_extract]] as a
miscall screen — if two targets' divergent args both point "upstream" into
the same subsystem (e.g. per-turn monster block, pet AI, level-gen), treat
them as ONE task and dispatch a single agent, or serialize them. Reserve
parallel dispatch for genuinely independent subsystems (e.g. teleport vs
level-gen vs hero-init). Related: [[feedback_porter_isolation]] (file-level
clobber) — this is the SEMANTIC-level version of the same hazard.
