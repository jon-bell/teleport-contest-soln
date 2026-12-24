---
name: feedback_structural_faithfulness_gate
description: "The umovement keystone cost ~18 attempts because an OVERFIT calibrated step-table passed every OUTPUT gate (P+S + depth --strict) while being structurally non-faithful — and its compensating errors made the depth gate REWARD non-faithfulness. Lesson: structural faithfulness > output parity; build per-turn/per-fn ground-truth gates BEFORE porting control-flow-heavy subsystems."
metadata:
  node_type: memory
  type: feedback
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

The single biggest leaderboard blocker (umovement/moveloop keystone, ~18 attempts
over multiple sessions) was NOT a missing port — it was a port that passed every
gate while being structurally wrong. `js/fastforward.js fastforward_step(stepNum)`
dispatched on the RECORDED SESSION STEP INDEX into a seed8000-CALIBRATED handler
table, not a faithful moveloop_core. It passed `frozen/score.sh` (P+S parity) AND
`tools/depth-of-divergence --strict` because those gates only check RNG+screen
OUTPUT at nhgetch boundaries on the fixed public 64 — which a corpus-calibrated
table reproduces by construction. WORSE: the table's spurious `<space>` wait-turns
COMPENSATED for downstream bugs, artificially deepening failing sessions, so the
depth gate was REWARDING the non-faithfulness and pointing porters AWAY from
C-truth. Fingerprint of a compensating-error table: an honest faithfulness fix
makes the output/depth gate go RED (the -584 deficit that reversed to +152 once
the faithful per-turn-sliced path landed).

**Why:** output-parity gates cannot distinguish "correct control flow" from "wrong
control flow that happens to emit matching output on this corpus." An overfit table
that passes output gates is a LATENT KEYSTONE-BLOCKER — it locks the architecture
into a local optimum and silently mis-aims every regression gate built on top of it.

**How to apply:**
1. Before porting a control-flow-heavy subsystem (moveloop, dispatch, turn
   accounting), BUILD the per-turn/per-function STRUCTURAL ground-truth gate first:
   assert it fires C's exact captured RNG at C's OWN boundaries (e.g. svm.moves per
   turn), not just matching output at input boundaries. Tools that do this now:
   `tools/c-turn-spec.mjs` + `tools/turn-diff.mjs` (per-turn), wrapped as
   `tools/gate-perturn-faithful.mjs`. A calibrated table fails turn 1.
2. Treat a recorded-step-index / session-identity-keyed dispatch table as the SAME
   cheat-class as session-output echo (it's session-INPUT-index calibration). The
   static detector is now in `tools/reviewer/anti-scaffold-check.mjs`
   (`--audit-main` flags it; diff-mode exits 1 on a new one).
3. Use the FUZZED corpus (out-of-distribution) as the overfit gate: a faithful port
   generalizes to unseen sessions, a calibrated table doesn't. (Spec'd Tier-3 in
   docs/GATES.md — Pool D's real job is catching overfit, not just finding bugs.)
4. PROCESS RULE: a depth/output regression that comes WITH improved per-turn/
   structural faithfulness is PROGRESS, not regression. No single output-gate is
   authoritative about correctness; structural faithfulness OVERRIDES output parity.
   This strengthens [[feedback_ps_pass_gate_not_depth_gate]] (which only said "run
   both gates" — the deeper truth is BOTH output gates can be jointly fooled by an
   overfit structure; only a ground-truth structural gate breaks the tie).

Artifacts: docs/RETROSPECTIVE-umovement-keystone.md, docs/GATES.md (gate analysis
#1-#4), tools/gate-perturn-faithful.mjs, anti-calibration detector, CLAUDE.md +
docs/TOOLING_PHILOSOPHY.md + porter SKILL reporting updates — on branch
`meta-gates-retrospective` (commit d60e331, pushed). Gates #2/#4 live on main now;
gate #1 activates as a hard gate once umovement-keystone (the per-turn instruments)
merges. See [[project_umovement_keystone]] UPDATE 3 for the keystone arc.
