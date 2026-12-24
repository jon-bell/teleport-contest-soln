---
name: feedback_falsification_reflex
description: Repeated repair failure on a root is a DIAGNOSIS-DOUBT signal (falsify the diagnosis), NOT a fix-harder signal
metadata:
  type: feedback
---

2026-06-29 (user lever-4 question "why didn't the fleet build the instrument sooner?"): the entire
seed0002 repair arc — the multi-layer pipeline + 5 repair levers (state axis, read_file-drop,
materialization reframe, helper preload) + 3 models (deepseek/glm/sonnet) — FAILED because
`trace_upstream_cause` MISATTRIBUTED a hero-position cascade as a level-gen placement bug, and nothing
in the system ever checked whether the diagnosis was real. floor-item-gap.mjs finally falsified it
(the corpse IS placed; it's removed at turn 45 by a mis-positioned pickup).

**Why the system didn't self-correct (the root causes):**
1. The fleet HAS an instrument-builder, but Gate-0 fires it only when a subsystem has NO instrument.
   The fobj cascade HAD one (trace_upstream) → "satisfied" → never re-examined. An instrument EXISTING
   ≠ an instrument being CORRECT. Nothing watches an instrument's RELIABILITY (verdicts that keep
   producing unfixable tasks).
2. No falsification step in the loop. diagnose→repair→check has three readings of repeated failure —
   hard fix / weak model / WRONG diagnosis — and only ever reaches the first two ("try harder", "better
   model"). The forward metric (leaf-exact) stays flat regardless of which is true, so it reads "hard".
3. trace_upstream had a blind spot (turn_end snapshots only) → couldn't tell never-placed from
   placed-then-removed → confidently wrong. floor-item-gap looks at post_mklev (different data).
4. The knowledge existed (memory already warned of hero-position-cascade misattribution +
   "re-check over-clustering verdicts with the leaf-for-leaf instrument") but was tribal, NOT enforced.
5. The supervisor (me) ALSO stayed in-frame: built 5 levers on the placement premise without
   falsifying it; even the RNG analysis concluded "fix materialization" not "object isn't broken". It
   took the user's "build the instrument" push + an agent reading raw post_mklev data to break the frame.

**Why:** the cheapest way to be wrong for 30 attempts is to never question the premise. Repeated repair
failure is the single strongest signal that the DIAGNOSIS is wrong — but only if the system treats it
that way.

**How to apply:** STANDING RULE — when a root accumulates N failed repair attempts (bounces/no-advances),
the next action is NOT another repair lever or a stronger model; it is FALSIFY THE DIAGNOSIS (run a
class-appropriate falsifier; is the diagnosed root even real?). Implemented as tools/falsify-diagnosis.mjs
(extensible registry of class-falsifiers; fobj MISSING-OBJ → floor-item-gap → prematureRemoval=SUSPECT)
+ a keystone-porter bounce-hook that runs it + re-routes a SUSPECT bounce to re-diagnosis instead of the
fix-harder queue. See [[project_frontier_sweep_platform]] for the seed0002 arc this came from.
