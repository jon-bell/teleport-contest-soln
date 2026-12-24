# Retrospective: the umovement / moveloop keystone

*Process retrospective. Branch of record: `umovement-keystone` (HEAD `e50e74c`).
Companion gate spec: `docs/GATES.md` (gates #1–#3, added with this doc).
This is the "summarize all of this" deliverable for the May 2026 keystone.*

## TL;DR

The single biggest leaderboard blocker for ~18 attempts across multiple
sessions was **not a missing port**. It was a **port that passed every gate we
had while being structurally non-faithful to C** — and whose errors
*accidentally compensated* for downstream bugs, so our own depth gate was
actively rewarding the non-faithfulness and pointing porters away from C-truth.

The fix was not more porting hours. It was **building a new class of gate** —
a per-turn structural ground-truth instrument (`tools/c-turn-spec.mjs` +
`tools/turn-diff.mjs`) — and only then doing the faithful rewrite, validated
turn-by-turn against it. That rewrite landed PASS#11 (seed0300) and PASS#12
(seed1900) and went net-positive on both the pass count and the depth metric.

The durable lesson: **structural faithfulness must be a gate, not an
aspiration.** Output parity on a fixed corpus is necessary but not sufficient;
a port can match output for the wrong reason, and when it does, the output
gates not only miss it — they can reward it.

## Timeline (verified against `umovement-keystone` commits)

| Phase | Commit(s) | What happened |
|---|---|---|
| Prereq | `7c18272` | One real, SAFE bug fixed (occupation-driver `u.umovement` decrement). RNG-neutral. The keystone did not move. |
| Wall #1 | findings `e3e100b` | Root traced to the `g.moves` head-vs-bottom increment convention (allmain.c:243). Declared an architectural invariant: every JS mapstate/screen-emission site was calibrated to the bottom-outgoing gate; relocating the increment regressed MUST_HOLD sessions. "Two conventions must not be unified." |
| Wall #2 | findings `e22dfaa` | High-budget Opus migration with regressions authorized hit a *deeper* wall: the RNG capture is sliced at `nhgetch` boundaries, not C's per-turn (`svm.moves`) boundaries. Any per-turn relocation regressed *every* passing session. |
| Tool #1 | `440f4ed` | Built `rng-slice-diff` — per-leaf C-turn vs JS-moves slice-drift instrument. |
| PASS#11 | `ee5d02d` | seed0300 PASS#11 via an RNG-neutral *display-counter decouple* (render `T:` from the pre-increment `svm.moves`). The tool reframed the "non-landable invariant" as a clean uniform drift. The earlier hand-analysis "can't satisfy dense+bump-gap" was an **analysis error the tool exposed**. |
| Diagnosis | findings `ff077aa` | The cluster is blocked because the `space->bad_command` fix (validated, advances 19 sessions) **regresses 9 Fast-hero sessions** — the spurious `<space>` wait-turns *compensate* for the per-turn-slice convention error. No subset lands net-positive under the nhgetch-sliced model. **Named the root: `js/fastforward.js` is a CALIBRATED step-table (seed8000-fit), not a faithful `moveloop_core` port.** |
| Tool #2/#3 | `04e13b7`, `0af177f`+ | Built the per-turn ground-truth pair: `tools/c-turn-spec.mjs` (C's exact per-turn HEAD/SEER/MOVEMON RNG leaves sliced at `svm.moves`) and `tools/turn-diff.mjs` (replay the JS faithful path, diff each turn leaf-for-leaf vs the spec). |
| Rewrite | `0af177f`→`55272a5` | Faithful `moveloop_core` per-turn path, flag-gated `FF_FAITHFUL` (default OFF = byte-identical). Built **turn-by-turn**, validated at each stage against `turn-diff`. Stages A/B/C/C.5 brought all 11 sacred sessions leaf-for-leaf under the flag. |
| Keystone payoff | `33075be` | The `space->bad_command` fix lands CLEANLY on the per-turn-sliced faithful path. **`FF_FAITHFUL=1` reversed the −584 depth deficit to +152.** Confirmed: the calibrated table's errors had been artificially deepening failing sessions. |
| PASS#12 | `214c9ec` | seed1900 PASSES under `FF_FAITHFUL=1` (12/64). |

## The root: an overfit table that passed every gate

`js/fastforward.js` `fastforward_step(stepNum)` dispatched on the **recorded
session step index** into a literal array of per-step handlers:

```js
// Steps 1-10 use a calibrated table (counts known from seed8000).
export function fastforward_step(stepNum) {
    const steps = [ /* 10 hand-tuned per-step closures */ ];
    if (stepNum > 0 && stepNum <= steps.length) { steps[stepNum - 1](); return; }
    if (stepNum > steps.length) { fastforward_step_generic_turn(); }  // fall-through
}
```

This is **session-INPUT-index calibration** — the same cheat-class as the
session-output echo we already had an anti-cheat for, one rung subtler. A
faithful control-flow port of `moveloop_core` (allmain.c:241) never branches on
"which recorded step are we replaying"; it derives the per-turn block from live
game state (the `u.umovement` do-while, the live `fmon` roster) and slices at
C's per-turn `svm.moves` boundaries. The calibrated table reproduced the right
*outputs* on the sessions it was fit to, for the *wrong structural reason*.

## Why every existing gate missed it — the compensating-error trap

We had two gates and both are real and valuable:

1. **`frozen/score.sh` P+S parity** — RNG + screen output at `nhgetch`
   boundaries on the 64 public sessions.
2. **`tools/depth-of-divergence.mjs --strict`** — sequential-RNG-match depth
   per session vs a ratcheting baseline.

Both check **output at `nhgetch` boundaries on a fixed 64-session corpus**.
Neither can see the *control flow* that produced the output. A table calibrated
to reproduce those 64 sessions' `nhgetch`-boundary output passes both — by
construction, that is what "calibrated to the corpus" means.

Worse than a blind spot: the depth gate was **actively misdirecting us.** The
calibrated table emitted spurious `<space>` wait-turns. On *failing* sessions
those spurious turns happened to push the first-divergence point *later*,
inflating the depth metric. So:

- Every honest step toward a faithful `moveloop` *removed* the spurious turns,
  which **regressed depth** on those failing sessions.
- The depth gate flagged the faithful change as a regression.
- Cardinal Rule 5 ("don't revert C-faithful code to fix a regression") says the
  later test is wrong — but the gate's red was loud and the C-faithfulness was
  not independently *measurable*, so attempt after attempt bounced off it.

The concrete evidence is the reversal: under the nhgetch-sliced calibrated
model the faithful direction showed a **−584 sequential-depth deficit**; once
the per-turn-sliced faithful path was built and the `space->bad_command` fix
landed on it, the same direction became **+152** (commit `33075be`). The sign
flip is the fingerprint of a compensating error: the metric was rewarding the
compensation, not the correctness.

This is Cardinal Rule 5 cause #2 ("a coupled bug exists elsewhere that your
correct port now exposes") operating at architectural scale, with the twist
that the *gate itself* was scoring the compensation as progress.

## The breakthrough: build the structural instrument, then port

The wall was broken by **building a gate we did not have**, not by trying
harder against the gates we did. `c-turn-spec` + `turn-diff` made the
previously-invisible property — "does the moveloop fire C's exact RNG sequence
at C's own per-turn boundaries?" — *measurable per turn*. With that:

- The faithful rewrite became **incrementally testable** (turn 1, then turn 2,
  …) instead of full-session all-or-nothing.
- A calibrated table **fails it on the first turn it wasn't fit to** — so the
  table would never have been built had this gate existed.
- The "non-landable invariant" and "can't satisfy dense+bump-gap" conclusions
  both turned out to be **hand-analysis errors the instrument disproved**
  (`ee5d02d`, `55272a5`). Two of the ~18 attempts were spent reasoning toward
  false walls that a structural diff would have refuted in minutes.

This is `docs/TOOLING_PHILOSOPHY.md` §1 ("custom validation tools are the
rate-limiter") and the 30/60 rule, applied to a *gate* rather than a bug board:
when the signal you have is saturated or actively misleading, the bottleneck is
the instrument, not the bug.

## Generalizable lessons (baked into the constitution + gates)

1. **Structural faithfulness > output parity.** Output parity on a fixed corpus
   is necessary but not sufficient. A port can match output for the wrong
   reason. (→ CLAUDE.md Cardinal-adjacent principle; `docs/GATES.md` gate #1.)
2. **An overfit table that passes the output gates is a latent
   keystone-blocker, not a win.** Recorded-step-index dispatch is a cheat-class.
   (→ `docs/GATES.md` gate #2; `tools/reviewer/anti-scaffold-check.mjs`
   `step-table-calibration`.)
3. **Build the per-turn / per-function structural ground-truth gate BEFORE
   porting a control-flow-heavy subsystem**, not after it blocks for 18
   attempts. (→ `docs/GATES.md` gate #1 process rule.)
4. **A depth regression that accompanies improved structural faithfulness is
   PROGRESS, not regression.** No single output gate is authoritative about
   correctness; when the structural gate is green and an output gate is red on
   *already-failing* sessions, the structural gate wins. (→ promotes
   `feedback_ps_pass_gate_not_depth_gate` to its stronger form;
   `docs/GATES.md` gate #4 process rule.)
5. **A faithful port generalizes to unseen sessions; a calibrated table does
   not.** This is the fuzzer's real job: replay candidate ports against the
   fuzzed corpus, and treat divergence on fuzzed-but-not-public sessions as the
   overfit signal. (→ `docs/GATES.md` gate #3.)

## What "even faster" looks like next time

The 18 attempts decompose into: ~6 chasing the `g.moves`-convention as a
patchable bug, ~4 hitting the nhgetch-slice wall, ~2 reasoning toward false
"non-landable" walls, the rest building tools and the staged rewrite. Gates #1
and #3 collapse the first ~12: a per-turn structural diff fails the calibrated
table immediately and refutes the false walls in minutes, and the OOD gate
flags the overfit before it is ever proposed as the answer. The reporting
changes (porter must state structural-faithfulness status, not just output-gate
pass; "gate went red" claims must distinguish regression from
compensation-removal) prevent the misdirection from re-accumulating silently
across a fleet.
