---
name: project_dog_goal_keystone_2026_06_09
description: "The big HERO-POSITION-CASCADE cluster roots in dog_goal's fobj scan, NOT mcalcmove/movemon"
metadata: 
  node_type: memory
  type: project
  originSessionId: c4d05d18-007d-4e07-998f-303d9976734b
---

2026-06-09 authoritative re-clustering (scored js/, first-divergence.mjs) of
the 32 RNG-failing sessions found the dominant cluster (~7 sessions) is the pet
**`dog_goal` floor-object scan**, not the movemon/mcalcmove HEAD phase.

**Trap to avoid:** `tools/turn-diff.mjs` (per-turn slicer) mislabels this path —
it reports a turn-2 HEAD divergence with JS site `o_init.js` / C `mcalcmove
rn2(12)`. That is a slicer anchor-failure FALLBACK, not the bug. `mcalcmove
rn2(12)` actually matches bit-for-bit in JS. The reliable instrument here is the
**linear** stream: `tools/monster-movement-trace.mjs` + `rng-slice-diff.mjs`
validated against C's `^dog_goal_obj` event_log (records every scanned object's
oid/coords/food-class/sel). Cardinal Rule 3: trust the linear first-divergence.

**CORRECTION (2026-06-09 porter bounce — instrument-driven):** the FACET-1
hypothesis below is FALSIFIED. The dog_goal port (js/dogmove.js:1200-1473) has
faithful control flow AND faithful per-object gating — `in_masters_sight`,
`dog_has_minvent`, `clear_path` agree with C leaf-for-leaf
(via `tools/monster-movement-trace.mjs` vs C `^dog_goal_obj`). dog_goal is NOT
the root. The "~7-session cluster" SPLINTERS into separate upstream roots — the
first investigator (opus) over-clustered; the porter's leaf-for-leaf instrument
corrected it:
- **seed0002** → AUTOPICKUP over-removal (independent, gateable). At turn 44 JS
  autopicks otyp 265 (POISON-class, oid 30) which C leaves on the floor (C removes
  it turn 58). Missing fobj member → dog_goal skips its rn2(100)+rn2(8). Hero CLEAN
  at turn 44 (first drift turn 46) = true first divergence. Root in
  `nethack-c/src/pickup.c` autopick/pickup_types class filter. Gate-0 clear
  (object-layout subsystem, `tools/object-layout-diff.mjs`). Porter dispatched.
- **seed2500, seed0005** → upstream HERO-POSITION-CASCADE (drift turn 3 / turn 7),
  different pet square → different scan box. NOT dog_goal/pickup; separate per-session
  roots. LOW ROI per agent-hour (fragmented) — deprioritized.

ORIGINAL (now-falsified) hypothesis kept for the record:
~~C `dog_goal` scans fobj; FACET 1 (seed2500/0002) = aproll gate disagreement;
FACET 2 (seed0005) = fobj membership.~~ The gates do NOT disagree.

Cluster sessions originally listed: seed0387, seed0005, seed2500, seed0002,
seed0361, seed0372, seed0369 — these do NOT share one root; treat each per-session.
**Split OUT** (different root = `exercise(attrib.c:509)`): seed3100, possibly seed0369.

**STILL-VALID GUARDRAIL:** do NOT replace `couldsee_stub` with a global couldsee
port (historical 30-session regression). Lesson: an over-clustering investigator
verdict must be re-checked by the porter's leaf-for-leaf instrument before trusting
the "one root unblocks N" claim. Supersedes [[project_movemon_unblock]] and
[[project_perturn_stub_root]] for this cluster. See [[feedback_node22_path_for_tools]].
