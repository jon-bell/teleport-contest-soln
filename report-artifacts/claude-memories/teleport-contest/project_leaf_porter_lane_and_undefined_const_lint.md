---
name: project_leaf_porter_lane_and_undefined_const_lint
description: "Self-directed claude-lane leaf-porter lane (find non-vacuous diverging leaf → faithful fix → gate → supervisor cherry-picks) landed 4 fixes + built tools/undefined-const-lint.mjs (fleet triage for latent ReferenceErrors); score stays 36/64 = keystone-gated (only seed4200 render-only, other 27 are hero-phase/position RNG keystones)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2132831f-35dd-4795-8d14-4f64af8160bb
---

**Session 2026-07-24 (loop "drive the machine forward"). Landed 4 faithful capability
fixes on main + a fleet tool; established the score is keystone-gated.**

**The self-directed leaf-porter lane (validated, reusable):** dispatch a `claude` Agent
(worktree-isolated, propose-only) at a Gate-0-GREEN subsystem with: "find a non-vacuous
diverging leaf (stub OR ported-but-buggy) via the per-fn replay sweep, fix it FAITHFULLY
(C control flow, RNG byte-identical), gate by per-fn sweep RED→CLEAN + instrument-first-check
PASS + score ≥36, propose-only." Supervisor final-judges (review diff vs C + independent
floor verify) and **cherry-picks to main**. Cheap (~60-100k tokens, 4-13 min each). Landed:
- `9fe21d18` trap armcat_to_wornmask — ARM_ enum-order bug (case order vs objclass.h), 2/7→0/7.
- `dd69a8bc` mkobj mksobj — zero-init usecount+how_lost per cg.zeroobj (obj.h), **2241→237
  mkobj-family divergences** (broad foundational fix, every obj creation).
- `b21bff2d` trap HEAVY_IRON_BALL=477 — undefined const in buried_ball, 1/199→0.
- `3354fa2e` vault.js — 24 undefined ALL_CAPS const refs fixed (imports + 3 C-verified local
  defs), lint 24→0, un-breaks all vault code paths.
- dig porter correctly STOPPED (dig already at full parity — valid negative result).

**tools/undefined-const-lint.mjs (`ffb4e312`) — the durable multiplier.** Static triage for
the "undefined ALL_CAPS constant → latent ReferenceError" class (invisible to node --check,
only seen deep in a per-fn sweep; forced 2 claude-lane escalations before this). Per-module
scope vs referenced-ALL_CAPS diff; HIGH = exported by another js/ module but not imported here.
**84 HIGH real latent bugs** across js/ (vault.js 21 [now fixed], cmd.js 15, mcastu.js 12,
makemon.js 9, mklev.js 5, potion/roles/trap/dogmove/sp_lev…). 0 false positives on vault.js
(after a raw-line comment filter). NOISY regex triage (not a parser) — verify each HIGH via the
per-fn sweep. **Fleet deliverable:** the cheap DeepSeek fleet can run it to catch this class
without claude-lane escalation — but needs a fleet-tools.tgz re-ship (S3) to reach the pods.
Next batch-fix clusters: cmd.js, mcastu.js, makemon.js (capability, not score).

**SCORE IS KEYSTONE-GATED (the strategic conclusion).** Score held 36/64 all session — the
capability fixes green oracles + prevent latent crashes but flip NO session. Of the 28 failing
sessions, **only seed4200 is RNG-complete (render-only)** and it's the SHELVED tty-flush
keystone. The other 27 all fail at RNG first-divergences in the HARD classes: `hero-phase-short`
(JS hero command returns before consuming all of C's hero-phase RNG → enters movemon early;
the turn-phase/umovement keystone) and `hero-position-cascade` (hero ux,uy diverges → monster
RNG reads a different square). These need the umovement/turn-phase keystone work (instrument-
gated, multi-pass, NOT single-agent — the seed4200 6-attempt precedent). **No quick claude-lane
score wins remain.** Next real score lever = the hero-phase/turn-phase keystone (check
c-turn-spec/turn-diff instrument readiness) or the harness-capture-gated clusters (#23 mthrowu,
mon_death) — all fresh-focus/harness-build work.

**Ops facts learned:** [[reference_home_mount_worktree_disk_constraint]] (cap ~2 concurrent
worktree agents; /home is a tight 98G mount, NOT the overlay); baseline snapshot regenerated
from current main (28cc0fd8 baseline was stale, miscounted seed0013). GitHub issues: #25 SOLVED,
#22 SHELVED, #24 partial-landed+routed, #23 harness-gated. Related:
[[project_issue25_display_timing_floor_safe_instrument]], [[feedback_supervise_fleet_not_implement]].
