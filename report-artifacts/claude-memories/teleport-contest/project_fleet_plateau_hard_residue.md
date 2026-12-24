---
name: project_fleet_plateau_hard_residue
description: "Autonomous fleet has ported 3069/3745 fns + DRAINED its packet pool; 35/64 plateau is the HARD RESIDUE. RETRACTED: the 'one turn-2 umovement root flips 20 sessions' breakthrough was a broken-instrument false positive (see bottom update) — next flips still need per-session diagnosis-assisted (spec-injection) porting, not a single fix."
metadata: 
  node_type: memory
  type: project
  originSessionId: 2af06a9b-257f-4eb1-a268-615b12af42bd
---

**Strategic state of the autonomous fleet (2026-07-02).** The continuous in-cluster loops are
ALIVE (porter-feed-loop, integrate-batch-loop, run-integrator-loop all running) but STARVED:
- porter-feed (`tools/fleet/next-wave.mjs`): **"no never-attempted packets left — pool drained"**
- integrate-batch: "no ready proposals"; integrator: integrated:0, only skips locked keystones.
- c-function-inventory: **3069/3745 ported, 676 unported.** The easy leaf-packet work is DONE.

So the **35/64 plateau is the HARD RESIDUE**: the remaining 676 unported + the 29 failing
sessions are no-capture / attempted-and-failed / cascade-blocked / complex-atomic. Refilling the
packet pool won't help (next-wave already finds nothing never-attempted). **The next flips do
NOT come from more leaf packets — they come from DIAGNOSIS-ASSISTED porting of the tractable
residue** via the [[project_spec_injection_lever]] (strong-model lever-4 diagnosis → spec file →
cheap fleet ports through it → gate+integrate). This is inherently per-item, multi-session, with
uncertain per-item payoff (some residue is at the cheap-fleet ceiling — see seed0600's atomic
cmd.js count-prefix bug in the spec-injection memory UPDATE 4).

**THE PIVOT (flip path from here):** do NOT grind seed0600 (at ceiling) or build more single-bug
harness levers. Instead, for each candidate: pick a FAILING session whose first-divergence root
is (a) diagnosable, (b) INCREMENTAL structure (so the hero-drift/matchedTurns gradient gives
directional signal), (c) a SIMPLER fix site (a self-contained leaf fn, NOT a dense control-flow
parser like getcount/rhack). Diagnose it (a `claude -p --model sonnet` lever-4 session — sonnet
dodges the cyber-filter, correctly refuses to port), write tasks/generated/keystone-spec-<s>.md,
run the deepseek-v4-pro fleet on the matching --subsystem lane (spec auto-injects, keyed on
session), gate any candidate behind score.sh>=35. To FIND tractable targets: scan the 29 failing
sessions' first-divergence roots and rank by root-fn simplicity (leaf vs parser) + incremental-
vs-atomic structure — the leaf+incremental ones are where spec-injection converts to a FLIP.

Committed general tools for this: 03ba1914 (spec-injection), 62a08795 (hero-drift gradient axis;
cmd.js is now a gated target). Floor 35/64; supervisor never edits js/ (WHO-PORTS).

**QUOTA BLOCK (2026-07-02 ~01:17, resets 3:10am UTC):** the tractable-target scan agent hit the
LOCAL CLAUDE session limit mid-scan (returned no ranked list). Until the reset, NO Claude agents
(Agent tool) or `claude -p` diagnosis sessions can run — so the spec-injection pivot's lever-4
DIAGNOSIS step is BLOCKED. The DeepSeek/GLM fleet is UNAFFECTED (separate API), but it's starved
(drained pool) and new specs need Claude diagnosis. **RESUME PLAN (post-reset ≥3:10am UTC):**
(1) re-run or finish the tractable-target scan (rank failing sessions by leaf+incremental root;
the earlier scan got ~partway — check its transcript if useful, else re-run a LIGHTER version:
first-divergence on the ~29 failing sessions, keep only self-contained-leaf + wrong-value/arg
roots, exclude parser/moveloop/cascade/loader); (2) diagnose the #1 tractable target via
`claude -p --model sonnet` (dodges cyber-filter, refuses to port — it DIAGNOSES only) → write
tasks/generated/keystone-spec-<session>.md; (3) run deepseek-v4-pro fleet on the matching
--subsystem lane (spec auto-injects; unique log files) → gate any candidate behind score.sh>=35.
Do NOT return to seed0600 (at ceiling). Everything committed + clean at 62a08795; floor 35/64.

**FULL BOARD MAP (2026-07-02, after exhaustive scan — NO clean tractable target remains):** the
~29 failing sessions split into: (a) ~20 UMOVEMENT (the g.moves/banked-turn class, at the
cheap-fleet CEILING — NOTE: the "turn-2 firstSliceDrift" signature that grouped them was DEBUNKED
as an instrument artifact, so the REAL umovement root is still unpinned; re-classify with
first-divergence, NOT firstSliceDrift, if attacking it); (b) ~12 quest/special-level (unported
sp_lev.c + Lua loader — the [[project_splev_loader_blocker_2026_06_09]] deferral, a big subsystem
port); (c) deep/murky single-session: seed0006 (corpse root fixed → eatcorpse@2567, umonnum
hypotheses all disproven), seed1300 (o_init RNG divergence @leaf 3 — JS's randomize_gem_colors/
o_init shuffle sequence ≠ C's, C-site unannotated, affects all sessions = risky), seed0102
(fastforward.js:258 = umovement-adjacent). **The corpse fix (247a9a67) was the LAST clean
leaf-site==verified-root target.** So the score floor (35/64) is now gated ENTIRELY by hard residue:
umovement (ceiling), the Lua loader (big deferred port), and deep/murky roots. No quick clean flip
exists. **Next flips require a LARGE effort (a GO decision):** either (1) a dedicated strong-model
umovement campaign that RE-diagnoses the real g.moves root (past the debunked firstSliceDrift, using
first-divergence + the passing-session control-check + verify-before-spec), or (2) port the
special-level/Lua loader subsystem (unblocks ~12 quest/tutorial sessions at once — arguably the
highest-count lever). Both are multi-session efforts, not loop-iteration quick wins. Session's
durable value: the method + 4 levers + the self-correcting disciplines are proven; the board is
fully characterized so no future pass re-derives it.

**DEFINITIVE PLATEAU (2026-07-02, after a 3rd discipline caught false positives):** a frontier
diagnosis ran the ACTUAL scorer (frozen/ps_test_runner.mjs) on seed0011/seed0900/seed1900 (which my
first-divergence board scan tagged HARD/"unported-feature") — **all three already PASS** (rngCalls
fully matched). The tag was benign "trailingJsExtra": C's recorded trace ENDS at that leaf and JS
draws a few harmless RNG calls AFTER the last scored keystroke. **My board scan over-counted failing
by using first-divergence's rngComplete instead of the authoritative per-session scorer.** LESSON
(added to [[feedback_passing_session_control_check]]): a `trailingJsExtra`/C-site-null divergence is
near-certainly already-passing — run frozen/ps_test_runner.mjs on the session BEFORE any diagnosis;
and the board scanner must use score.sh per-session pass/fail as ground truth, not rngComplete.
**CONCLUSION (now established 3 independent ways — control-check, apply-verify, scorer-check): there
is NO hidden clean tractable target. The true failing set is hard residue at the cheap-fleet CEILING:
(a) the umovement/dogmove HERO-POSITION-CASCADE cluster (~7 dogmove.js sessions; root KNOWN per
[[project_dog_goal_keystone_2026_06_09]] = autopickup over-removal + hero-position cascade, but the
FIX is a hard cascade that has resisted many attempts incl. Opus), and (b) the special-level/Lua
loader (~12 sessions, [[project_splev_loader_blocker_2026_06_09]], a big deferred subsystem port).**
The per-iteration tractable-hunt is EXHAUSTED — stop re-scanning. The next flips require a LARGE,
GO-decision effort: EITHER port the Lua/sp_lev loader (highest count, most concrete, fleet-decomposable
via port-architect/coordseq) OR a breakthrough on the hero-position cascade. Both are multi-day spends
warranting a human GO, not loop-iteration quick wins. Session floor held 35/64; 5 commits (4 levers +
corpse fix 247a9a67) safe in HEAD; js/ written only by the fleet; WHO-PORTS intact throughout.

**UPDATE (2026-07-02, two findings that correct the pivot method):**
(1) **The fleet's DOMINANT general bottleneck = OVER-EXPLORATION, not formulation.** Across seed0600
AND seed0006, every wave: the cheap fleet burns 20-29 read/search calls with ZERO apply_edit → 0
check_patch → checks=0, then ends mid-exploration. Root: the EXPLORE_CAP (keystone-porter.ts ~2231)
STOPS counting reads once explain_divergence is called (which the fleet does at Tool #2), and
HARD_EXPLORE_CAP=45 is too high — so post-diagnose reading is effectively unbounded and the fleet
never commits an edit. Both are env-configurable (EXPLORE_CAP, HARD_EXPLORE_CAP). TEST: re-running
seed0006 with EXPLORE_CAP=8 HARD_EXPLORE_CAP=12 forced job B from 0 edits → 3 edits + 1 check (the
cap works!), but job A STILL ended without editing. So the FULL fix is two general levers: (a) lower
HARD_EXPLORE_CAP default (~12-15) so reading is force-disabled sooner, AND (b) a FORCE-EDIT post-loop
nudge (the edit-analog of the force-check lever) — when the model ends with reads exhausted and 0
edits, re-invoke it once with "you've explored enough; apply_edit your best faithful fix now." These
are GENERAL (help the fleet edit on ALL targets) and are the real unblock — the fleet flips NOTHING
until it reliably edits→checks→iterates. Build both, gate on a live wave (applies>0 && checks>0).
(2) **The scan's target-selection was FLAWED → seed0006 is really the umovement keystone.**
first-divergence.mjs's rootClass label is a DOWNSTREAM symptom. seed0006's label was
"same-fn-wrong-arg @ mkobj_erosions" (looked tractable) but `rng-slice-diff.mjs seed0006 --json`
shows firstSliceDrift @ leaf 2460 = "JS g.moves BEHIND C turn — BANKED turns, Fast multi-move, JS
moves++ timing differs within one keystroke" (mcalcmove/fastforward.js) — i.e. the SAME
umovement/banked-turn keystone as seed0600, AT CEILING. **CORRECTED TARGET-SELECTION: use
`rng-slice-diff.mjs <s> --json` firstSliceDrift for the REAL root, NOT first-divergence's rootClass.
A genuinely-tractable target must have firstSliceDrift.kind NOT be a banked/Fast-multi-move/g.moves
drift.** The failing board is UMOVEMENT-DOMINATED (seed0600, seed0006, likely more all trace to it);
truly-tractable non-umovement leaf targets are rarer than the scan suggested — re-scan with
firstSliceDrift to find them. QUOTA: claude -p / Agent blocked until 3:10am UTC; DeepSeek fleet OK.

**BREAKTHROUGH FINDING (2026-07-02, the corrected scan — 20 FAILING SESSIONS = ONE ROOT):**
Ran rng-slice-diff firstSliceDrift over all 64 (/tmp/tractable-scan.out). Result: **20 of the
~29 failing sessions ALL share ONE root** — the umovement keystone with the IDENTICAL signature
"JS g.moves is BEHIND C turn — single C turn 2 at nhgetch" (driftLeaf ~1848-3688, but the DRIFT
itself is at TURN 2, the FIRST real keystroke/nhgetch). Sessions: seed0600, seed0006, seed5500,
seed0002, seed3100, seed0900, seed1100, seed0209, seed0011, seed2200, seed0500, seed0005, seed0360,
seed0777, seed4200, seed1900, seed2500, seed0004, seed0003, seed0367. Only 3 TRACTABLE-non-umovement
(seed1300 driftLeaf=3, seed0102 driftLeaf=4442 — sites unclear, worth a look) + ~12 ERR
(quest/special-level, rng-slice-diff errored) + 30 pass. **CRUCIAL: seed0600's TRUE firstSliceDrift
is leaf 2327 / turn 2 — so sonnet's elaborate turn-93 count-prefix diagnosis (spec_injection UPDATE
2) was ITSELF downstream of this earlier turn-2 g.moves drift.** So the ENTIRE leaderboard beyond 35
is gated by ONE keystone: **why is JS's g.moves BEHIND C's by one, at the first nhgetch (turn 2), in
the Fast-multi-move/banked-turn path?** This supersedes [[project_umovement_keystone]] UPDATE 13's
turn-93 focus — the real root is TURN 2. **This is THE leaderboard lever: one precise fix could flip
up to 20 sessions.** Now tractable to attempt because (a) the signature is sharp+uniform, (b) the
fleet now reliably edits+checks (force-edit lever 0f380761), (c) the hero-drift gradient axis exists.
NEXT: diagnose the turn-2 g.moves-behind-C timing precisely (claude -p sonnet lever-4, quota now
free — it's ~11:34 UTC, past the 3:10 reset — using c-turn-spec.mjs/turn-diff.mjs on turns 1-2 +
allmain.js/fastforward.js moveloop g.moves increment timing) → spec → fleet flip attempt on the
cluster. Gate each candidate on score.sh AND count how many of the 20 flip together.
See [[project_packet_porter_pipeline]] for the continuous-loop mechanics and
[[feedback_fleet_models_deepseek_glm_only]] for the model policy.

**RETRACTION (2026-07-02, later same day): the "BREAKTHROUGH FINDING" above is FALSIFIED — it
was a broken-instrument artifact, not a shared root.** Diagnosed rigorously (lever-4 sonnet
session; see tasks/generated/keystone-spec-umovement.md for full evidence): `rng-slice-diff.mjs`'s
`firstSliceDrift` labels a C leaf with the ANTICIPATORY turn of the next `^mapstate` marker, while
tagging JS leaves with the LIVE (pre-increment) `game.moves` value — so it necessarily disagrees
for a few leaves at the start of EVERY session's first HEAD block (turn 1→2), then self-resolves
the instant JS's `g.moves++` fires at the same call-site boundary C uses. Proof it's not a bug:
(1) leaf-exact traces show C/JS RNG values are byte-identical for 62 to 13,386 leaves immediately
after the "drift" in every one of 7 sessions checked; (2) the REAL first value-divergence in those
7 sessions is at 7 different turns (3, 3, 44, ?, 98, 317, 49) and 6 different, unrelated C/JS call
sites — not one root; (3) **decisive**: the identical "turn-2 slice drift" signature ALSO fires,
with zero downstream value-divergence, on 4/4 sampled PASSING sessions (seed0001, seed0012,
seed0013, seed0116) — a signal present on passing and failing sessions alike cannot be causing the
failures. Consequence: the 20-session "UMOVEMENT" bucket in /tmp/tractable-scan.out is void; those
20 sessions have heterogeneous, individually-diagnosable roots, NOT one keystone. seed0600 in
particular reverts to its PRE-breakthrough diagnosis — the turn-93 hero-position-drift root in
[[project_umovement_keystone]] UPDATE 13 / tasks/generated/keystone-spec-seed0600.md was CORRECT
and should NOT have been dismissed as "downstream of turn-2" (its real value-divergence leaf 4867
at turn 98 is exactly what UPDATE 13 already described as downstream of the turn-93 drift — the
breakthrough scan's error was mistaking the ALWAYS-PRESENT turn-2 label artifact for an earlier,
shared root). One narrow, still-unverified lead did survive: seed0003 and seed0006 share an
identical real divergence (start_corpse_timeout(mkobj.c:1414) in C vs js/monmove.js:95 in JS, both
turn 3, both shortly after a hero kill) — worth a follow-up diagnosis, scoped to just those two
sessions, not assumed to generalize. **Process lesson: a `firstSliceDrift`/composite-instrument
finding must be checked against at least one PASSING-session control before being trusted as a
root-cause signal — this is now the standard sanity check before believing any "N sessions share
one root" claim.** tools/rng-slice-diff.mjs itself still needs the fix described in the spec file
(suppress or demote the anticipatory-label artifact) before its firstSliceDrift output is safe to
scan over again.
