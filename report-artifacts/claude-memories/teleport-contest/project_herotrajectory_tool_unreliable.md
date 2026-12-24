---
name: herotrajectory-tool-unreliable
description: "first-divergence.mjs's heroTrajectory/firstHeroDivergence sub-check fires false positives on currently-PASSING sessions — never trust its hero-position-cascade tag alone"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6166c30b-d91e-4053-9c9a-6ca7c890990a
---

`first-divergence.mjs`'s embedded `heroTrajectory` check (the `firstHeroDivergence`
field, and the `rootClass: "hero-position-cascade"` tag it drives) is an unreliable
instrument: verified 2026-07-02 that it fires a spurious 1-tile hero-position blip
on **seed0700-samurai-explore-descend**, a session that is currently PASSING
end-to-end (100% RNG match, zero real divergence). Turn 5, step 11, key "l" (a
single ordinary step, not even a run/multi-move command), reported drift dx=1 dy=0.

**Why:** the tool samples hero position at some intermediate point that doesn't
reliably correspond to the "true" committed position at that keystroke boundary,
so a same-tile-off reading proves nothing about real state divergence on its own.

**How to apply:** treat `heroTrajectory.firstHeroDivergence` / `rootClass:
"hero-position-cascade"` as inconclusive by default. Before accepting it as a real
root, either (a) cross-check against the session's own captured C event_log
(`sessions/<name>.session.json` → `steps[N].rng[]` already contains C's authoritative
`event_log()` lines like `distfleeck[...ux=.. uy=..]`, `dog_goal_end[goal=x,y]` — no
rebuild needed, this is ground truth) to see if C's real position differs from JS's
live `game.u.ux/uy` at the exact decision point, or (b) run the same check on 3-4
PASSING sessions per [[feedback_passing_session_control_check]] — if it fires there
too, it's noise. Related: `rng-slice-diff.mjs`'s `firstSliceDrift` ("JS g.moves is
BEHIND C turn... banked") is a SEPARATE, ALSO-universal artifact — it fires
identically at turn 2 on every session checked (both PASS and FAIL), so neither
signal alone is evidence of a real cascade. See [[project_seed0003_dogmove_umovement_repro]]
for a case where a live-instrumented hero-position discrepancy WAS real and
consequential despite these two generic tools both being unreliable narrators of it.
