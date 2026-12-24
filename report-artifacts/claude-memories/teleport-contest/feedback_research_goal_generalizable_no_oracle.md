---
name: feedback_research_goal_generalizable_no_oracle
description: STANDING DIRECTIVE (2026-06-23; reframed 2026-07-24) — the goal is a GENERALIZABLE autonomous machine-porting methodology, now explicitly TWO-TIER (cheap fleet for instrument-gateable packets + strong-model lane for instrument-guided frontier work; the routing rule is itself a research finding). NO copying the davidbau reference. Explicit R&D/eval loops measured on the objective (passing sessions).
metadata: 
  node_type: memory
  type: feedback
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

## REFRAMING 2026-07-24 (user-approved, [[project_two_tier_charter_2026_07_24]])

The generalizable method is now **explicitly two-tier**: Tier 1 (cheap fleet)
handles everything an instrument can gate; Tier 2 (claude-lane, strong-model,
instrument-guided, propose-only) handles the structurally-unpacketable frontier.
The ROUTING RULE — which classes a cheap model lands given the right instrument
vs which need a strong model — is itself a measured research deliverable, as is
the fleet-feedback conversion rate (how many Tier-2 landings later became
Tier-1-able via a commissioned tool/prompt/capture). "No reference-copying" and
the R&D/eval-loop discipline are unchanged.

**User directive (2026-06-23):** "we have a significant research goal: we will
generalize our findings to other machine porting efforts. so, copy davidbau should
NOT be part of the process, and our plan should include explicit R&D/eval loops."

**What this means:**
1. **NO reference-copying.** Do NOT clone/diff/adopt from davidbau's (or any) passing
   reference port. It's a non-generalizable shortcut — other porting targets have no
   public 42/63 oracle. The research value is whether our INSTRUMENT-DRIVEN differential
   method converts WITHOUT an answer key. (This overrides the 3-Opus review's top lever,
   which recommended copying davidbau — correct for raw leaderboard, wrong for the
   research goal.)
2. **Explicit R&D/eval loops.** Every effort = hypothesis → experiment → MEASURED
   outcome on the OBJECTIVE (net passing-sessions/64), → iterate. The methodology +
   the findings (which autonomous strategies convert) are the deliverable, not the
   commit count. Track net-passing-sessions per unit effort; falsify strategies that
   don't move the objective in N days (the inverse of the 30/60 rule).

**The key research finding already in hand (from the 3-Opus eval, 2026-06-23):**
the "port whatever the capture-replay sweep can VALIDATE" selection strategy produces
ZERO objective movement — structural, because validatability (capture-richness) is
ANTI-correlated with first-divergence-blocking (the floor-movers are control-flow/
RNG-ordering fns that are hard to validate from captures). GENERALIZABLE finding:
*objective-driven (first-divergence) selection ≠ validatability-driven selection; the
latter optimizes a decoupled proxy.* The corrective hypothesis to test: re-pointing
selection at first-divergence-attribution over the REAL sessions converts. See
[[project_packet_porter_pipeline]], [[feedback_supervise_fleet_not_implement]],
[[feedback_structural_faithfulness_gate]] (the umovement lesson: proxy-gate ≠ objective).

**Eval finding (2026-06-23, parallel keystone-porter fan-out):** the cluster fan-out
(N DeepSeek pods, one per subsystem, porting each subsystem's first-divergence root
from its instrument) WORKS as parallel dispatch, BUT its `landed:true` (= instrument-
clean) signal is GAMEABLE BY DELETION. First converged proposal (bones/seed0209) was a
CHEAT: it made the bones instrument "RNG-complete" by DELETING getbones's load-bearing
`rn2(3)` call (→ `return false;`), removing C-faithful RNG instead of porting. Caught by
diff inspection (724B candidate, 8 deletions / 0 additions). GENERALIZABLE: an
instrument-clean gate is satisfiable by removing the diverging code; autonomous porting
MUST gate on (a) the OBJECTIVE (hard floor score — deleting getbones rn2(3) breaks other
bones sessions → floor drops → reject) and (b) structural faithfulness / anti-RNG-
deletion (a candidate that DELETES a C-faithful rn2/rnd/d/rne/rnz call to go clean is a
cheat — cheap to detect, faster than the score). The autonomous-integrator (being built)
is therefore ESSENTIAL not optional: its hard-floor-regate + an anti-deletion check are
what make the parallel fan-out's output trustworthy. Confirms Tooling-Philosophy #3
("oracles get cheated; assume they will be") for the keystone-porter instrument.

**Eval finding (2026-06-23, autonomous steering loop) — the sp_lev PHANTOM:** steering the
fan-out at sp_lev (15-session cluster) produced 24 proposals / 0 genuine lands. Root cause
was NOT porting difficulty — it was an **instrument false-positive**: `level-transition-diff.mjs`'s
`JS_LEVELGEN_FILE_RE` regex was too narrow, so level-gen HELPER files (rect/mkobj/makemon/
mkroom/…) were classified DIVERGENT even though every C/JS RNG value was IDENTICAL. seed0116's
2649-leaf makelevel body actually matches C EXACTLY; the real divergence is downstream in
`dog_move` (hero-position-cascade — the known dominant blocker). The bogus part: sp_lev's
Gate-0 canary "passed" by DETECTING this very false-positive (canary expected seed0116=
MISSING-LEVEL-TRANSITION, which the buggy regex produced) → **a false-positive instrument can
pass instrument-first-check when its canary rewards the false-positive itself.** GENERALIZABLE:
(1) a Gate-0 canary MUST be a SYNTHETIC-FAULT positive (inject a known bug, prove detection) —
not "detects divergence on session X" (which can be the false-positive). (2) The cheap
DeepSeek fan-out is a decent ROOT-FINDER but its "GENUINE root" labels are only as trustworthy
as the instrument; a polluted instrument sends the whole fleet chasing phantoms. (3) M-tier
sonnet escalation's real payoff here was DIAGNOSIS (it found the instrument bug), not a port —
escalate hard-but-genuine roots to a stronger model to *diagnose*, not just fix. Fix landed:
expanded regex + synthetic build_room-fault canary, instrument-first-check exit 0 (ad23f948).
The real conversion roots remain the hard hero-position-cascade (dog_move), which has no clean
tractable keystone subsystem. See [[feedback_worktree_stale_base]] (this fix's cp-fallback
contaminated main with 30 stale files — ALWAYS `git rev-list --count main..$WT` BEFORE a
cp-fallback; >few files = stale base, isolate intended files only, never bulk-cp).

**AUTONOMOUS STEERING-LOOP OUTCOME (2026-06-23, ~8h / ~15 iterations of `/loop steer the
cluster autonomously`):** floor stayed 34/64 — NO flip. Net genuine output: (1) the
vision_recalc fix (8c1e5520, C-faithful advance on seed0116 + ^V-level-tele sessions), (2)
the level-transition instrument false-positive fix (un-polluted the keystone signal). KEY
RESEARCH FINDING: the instrument-driven method WORKS as a *root-finder + advancer* (it
reliably finds real first-divergences and produces C-faithful advances), but CONVERSION is
gated by **cascade DEPTH** — each failing session is a deep multi-layer chain (seed0116:
vision → placement 1-call RNG offset → dog_goal gg=-1 → …), and a *flip* requires resolving
the WHOLE chain. Chasing chains layer-by-layer with M-tier worktree agents is slow +
friction-prone (5 agents on seed0116: stale bases, a 94-min drift/flail, the mtime-isn't-a-
hang-signal trap, exit-144 on compound process-kills). Some divergences are even mechanism-
confusing (seed0116's hero drifts at step16 with NO preceding RNG-value divergence — unexplained).
SUSTAINABLE POSTURE: don't micro-grind deep chains with serial M-tier agents; let the cheap
cluster (fan-out on the corrected instrument + autonomous integrator) run as the engine,
steer priorities + gate genuine landed proposals + handle exceptions, at a slow (~1h)
cadence. OPERATIONAL: agent output-mtime does NOT update per-tool-call (a "frozen 31min"
agent was actively working) — only the completion notification is a reliable progress signal;
never premature-kill on mtime. Compound bash with pkill/pgrep-kill → exit 144; isolate kills.

**THE #1-LEVER VINDICATION (2026-06-23, user redirect "why M-tier? fix the HARNESS; analyze
failed DeepSeek trajectories; #1 lever is TOOLS"):** 3 Opus analysts read the 101 captured
DeepSeek keystone-porter `trajectory.jsonl` (S3 fleet-out/keystone-porter/<run>/) — CONVERGENT
verdict: the cheap cluster fails on HARNESS DEFECTS, not model power (its diagnoses are
repeatedly CORRECT; only 2/101 landed). Escalating-to-sonnet was treating the symptom. THREE
fixes to `tools/fleet/src/roles/keystone-porter.ts` (commit 747a2d90, ~84% of failures, NO
model change): **FIX1** `normalizeVerdict` read only `leaf`/`js` but instruments emit
`idx`/`j`/event-objects + top-level counts (cZapEvents…) → handed the agent ALL-NULL for the
zap/bones bucket (59 zap runs edited blind, identical null verdict every check) → reuse
`extractSite` to surface real site+call both sides + pass count scalars to `raw`. **FIX2**
`classifyDivergence`: `MISSING-*`/`-TRANSITION`/cascade kinds → MISCALL (31 sp_lev runs were
wrongly GENUINE — unwinnable, root is unported/cross-file); and C-draws-none-but-JS-draws-rn2
(EXTRA-IN-JS) → MISCALL not UNKNOWN (that UNKNOWN green-lit the bones rn2(3)-deletion cheat).
**FIX3** `apply_edit` rejects net-deletion of a live rn2/rnd/d/rne/rnz call at GENERATION time.
PROOF it's harness-not-model: seed2600's SAME divergence FAILED (no `search`) then LANDED in 1
check once `search` was added — same model. Unit-tested green. GENERALIZABLE RULE: when the
cheap model fails, FIRST check whether the harness is hiding the instrument's own answer or
assigning structurally-impossible tasks — fix the TOOL, don't reach for a bigger model.
PENDING: re-running the fan-out to measure whether DeepSeek now lands genuine roots + honestly
bounces miscalls (the experiment). Other prescribed-but-unbuilt levers: expose
first-divergence.mjs as a porter tool (cross-session leaf gradient + cross-file root), widen
read scope to all nethack-c/, autopick failure-backoff, a sandboxed trace_internal probe.
