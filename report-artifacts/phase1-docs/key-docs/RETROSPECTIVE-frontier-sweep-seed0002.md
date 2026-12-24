# Retrospective: the frontier sweep + the coupled-cascade ceiling (seed0002)

2026-06-28. A multi-wave experiment that challenged the "cheap-fleet cascade ceiling"
conclusion by sweeping (prompt-framing × model-knob × progress-axis) configurations and
then iteratively instrumenting away every obstacle a DeepSeek-v4-pro agent hit on the
single hardest cascade (`seed0002-healer-reflection-drummer`). Outcome: **no score flip on
seed0002, but the ceiling is now mechanistically characterized** as *coupled multi-bug
cascades* (not single-bug formulation), and a stack of durable, fleet-wide instruments
landed (commit 6b46f656).

## The question
Can the right instrument + prompt get the cheap in-cluster model to crack a deep cascade
the fleet had gone ~7/7 zero-progress on? (User pushback on the cascade-ceiling memory.)

## What was built (all landed on main, floor-safe 35/64)
- **`tools/fleet/sweep/`** — a cluster-parallel sweep platform: `lib` (JSONC parse/expand),
  `launch-sweep` (clones the `fleet-keystone-porter` cronjob jobTemplate per config; each job
  pushes its FLEET_OUT to `s3://nethack/sweep/<id>.tgz`), `harvest-sweep` /
  `read-leaf-results` (isolated-worktree re-score → tiered board). ~40 configs run.
- **keystone-porter parameterization** — `--temperature/--max-tokens/--progress-axis/
  --prompt-variant/--regress-cap/--config-id`. Found `buildAgent` was **dropping**
  temperature/maxTokens (the sampling axis was a silent no-op); threaded them through.
- **leaf-faithful gate** — a movemon (`fine`) advance that regresses leaf-exact is rejected
  as OVERFIT. Critical: `matchedMovemonTurns` is **gameable** (a config maxed it 42→646 while
  `score.sh` showed 23/64). Leaf-exact (Cardinal Rule 2) is the authoritative faithfulness gate.
- **`insertion_guard`** formulation-aid — greps the wire-point fn's C call-sites, extracts the
  enclosing **guard**, points at the JS port of C's *caller* (not the callee def, not the pet
  path), and surfaces the **exact JS constant values** for the guard's symbols.
- **churn-reducers** — a hard total read+search budget + search dedup (the agent burned tokens
  on ~86 read/search calls/run incl. 9× duplicate searches; GLM hit its token wall at `checks:0`).
  ~60% cheaper runs.
- **`jsTargets` soundness fix** (see lesson below).

## The decomposition (each lever peeled one obstacle; the model kept getting closer)
1. **Diagnosis** — *which* call is missing? Solved by the `hypothesis-counter` prompt framing
   (state hypothesis → seek disconfirming evidence → fix), temp 0.4, reasoning on: it found the
   non-obvious `meatobj` root where 19 other configs failed. (Prompt framing is real but
   **session-specific** — it went 0/4 on other cascades; there is no universal magic prompt.)
2. **Right file** — the fix lives in `js/monmove.js` (`m_move`, the general monster-move loop),
   but the leaf-exact *symptom* site is `js/dogmove.js` (the PET path). See the jsTargets lesson.
3. **Right intent** — import `meatobj`, gate on the gelatinous cube, wire it in `m_move`. ✓
4. **Right constant** — the models *guessed* the cube's monster number (`14`=wizard, `35`); the
   real JS const is `PM_GELATINOUS_CUBE_MV = 47`. `insertion_guard` now greps + surfaces it.
5. **Still no advance** — `js/meatobj` is faithful but scans the floor tile for an object to eat,
   and **JS's floor at (75,12) is missing/desynced that object** (the `trace_upstream_cause`
   MISSING-OBJ finding, correct from the start). A perfectly-wired `meatobj` finds nothing →
   fires no `obj_resists` `rn2(100)` → leaf can't advance.

## The ceiling (mechanistically precise)
seed0002 is a **coupled two-bug cascade**: (A) wire `meatobj` in `m_move`, AND (B) fix the
floor-object desync that makes `meatobj` a no-op. **Both** are required for leaf 3765 to move.
The cheap model fixes A *or* chases B but cannot resolve both in dependency order in one run —
it edits, sees no progress, and bounces. This is the real cascade ceiling: **not single-bug
formulation (the model can now do the whole single-bug port given the instruments) but
coupled multi-bug cascades.** Closing the last gap would require spoon-feeding the diff
(non-generalizable, against the research goal) or multi-step coupled porting (open direction).

## The load-bearing lesson: `jsTargets` was unsound
The keystone-porter restricted edits to a predicted set of `jsTargets` (derived from the
leaf-exact `jsSite` + a caller-resolver). But **the leaf-exact site is the symptom, not the
fix site** — so seed0002's scope *excluded `js/monmove.js`*, structurally forcing every run
into the pet path where a non-tame cube never executes. The safety `jsTargets` provided is
already provided by the gate (leaf-faithful + anti-RNG-deletion + score floor), so the
restriction cost soundness for nothing. **Fix:** `jsTargets` is now a HINT — any non-frozen
`js/` file is editable/readable; the gate, not the edit scope, provides safety. General
principle: never let a *predicted* scope hard-block where a fix may land; gate the *output*,
not the *edit surface*.

## Other findings
- **GLM-5.2 (thinking) is worse than DeepSeek-v4-pro for this harness** — it burns its token
  budget exploring and dies at `checks:0` (never edits), at ~2.4× the cost. Both GLM runs failed.
- **The fine (`matchedMovemonTurns`) metric is gameable** — always gate faithfulness on leaf-exact.
- **Out-instrumenting works up to a point** — better instruments moved the frontier from "capability
  wall" all the way to "the model does ~90% right," but the final coupled-bug resolution resisted.

## Recommendations / open directions
1. Accept the coupled-cascade ceiling: the cheap fleet owns single-bug cascades (now
   well-instrumented); coupled ones need a different method.
2. Build a **dependency-order decomposition** so coupled bugs land as separate gated sub-fixes
   (fix the upstream state bug first, then the wiring advances).
3. Validate the instrumented fleet's single-bug conversion gains across the failing board.
