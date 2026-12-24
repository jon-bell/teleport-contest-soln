---
name: feedback_passing_session_control_check
description: "Before trusting an \"N failing sessions share one root\" claim from a composite instrument, re-run it on known-PASSING sessions as a control"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: c895d945-78d2-4121-9912-da2a652bdf46
---

2026-07-02: a prior session's "BREAKTHROUGH FINDING" (20/29 failing sessions share one root —
see [[project_fleet_plateau_hard_residue]] retraction) was falsified by running the same
diagnostic (`rng-slice-diff.mjs`'s `firstSliceDrift`) on 4 sessions the scoreboard already
marks PASSING. All 4 showed the IDENTICAL "root" signature with zero actual downstream
divergence — proving the signal was a universal artifact of the instrument's own labeling
convention (an anticipatory C-turn label vs a live JS pre-increment counter), not a shared bug.
Leaf-exact traces on the failing sessions independently confirmed this: RNG stayed byte-identical
for 62 to 13,386 leaves after the flagged "drift," and the real divergence in each session was
at a different turn and a different, unrelated call site.

**Why:** a signal that fires identically on sessions that already pass end-to-end cannot be the
cause of the sessions that fail. This check is cheap (a handful of tool re-runs) and is strictly
stronger evidence than re-checking the failing sessions harder, because it directly tests whether
the signal correlates with failure at all — the thing the original claim assumed without checking.

**How to apply:** whenever a diagnostic/instrument produces a claim of the shape "M of N failing
sessions share ROOT X" (especially from a leaf-position/turn-position/slice-style comparison tool,
which is exactly the kind of tool most prone to labeling-convention artifacts), before acting on
it — before writing a spec, before dispatching a fleet wave — pick 2-4 known-PASSING sessions and
run the SAME instrument on them. If ROOT X's signature also appears there with no accompanying
failure, the claim is void; do not spec or port against it. This complements
[[feedback_falsification_reflex]] (falsify after N repair failures) by catching the bad diagnosis
BEFORE any repair attempts are spent, and complements [[feedback_structural_faithfulness_gate]]'s
general "an instrument existing is not the same as an instrument being correct" lesson.

**2026-07-02 instance — the target session itself was already passing.** A board scan surfaced
seed0011, seed0900, seed1900 as "HARD-set, tractable, heroClean, unported-feature" targets, citing
`first-divergence.mjs`'s `trailingJsExtra` tag (JS draws extra RNG leaves — 11 / 324 / 2 respectively
— past the point where C's recorded trace ends; C site is `null` because C simply has no more
leaves, not because it ran an unmapped feature). Running `frozen/ps_test_runner.mjs` directly on
each session showed all three **already PASS** end-to-end (`rngCalls.matched === total`, all
screens matched) — the trailing JS over-draw happens after the last scored boundary and is exactly
the "often benign" case the tool's own root-class text warns about. No fix was needed or written;
all three were dropped. **Cheapest version of this check:** before treating ANY flagged session as
a repair target, run `node frozen/ps_test_runner.mjs --no-events <dir-with-just-that-session>` (or
equivalent) and confirm it is not simply already-passing — that's a 5-second check that pre-empts
the whole diagnosis pipeline, cheaper than even the N-known-PASSING-sessions control above.
`trailingJsExtra: true` specifically (C-side site `null`, JS leaves > C leaves) should be treated
as a near-certain "already passing, benign trailing draw" signal until proven otherwise by score.sh
disagreeing.
