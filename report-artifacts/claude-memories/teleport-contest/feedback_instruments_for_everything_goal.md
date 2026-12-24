---
name: instruments-for-everything-goal
description: "User directive 2026-07-15: build instruments (solid oracles) for EVERY function eventually — full per-function ground-truth coverage is the endgame, don't cherry-pick only cheap GREEN-validatable wins"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 5d8ae126-ea6f-43ce-bc60-ec9758fdab09
---

**User directive (2026-07-15):** "we need to build instruments for everything eventually."

**Why:** The project's differentiator is the testing instrument, and a stated success
criterion (CLAUDE.md) is per-function ground-truth coverage — an asserting oracle for
EVERY function, so divergence-to-cause attribution is automatic and the fleet can validate
any port. The endgame is full instrument coverage, not a subset.

**How to apply:**
- Do NOT defer building an instrument merely because its consumer function is unported.
  Instrument-first (Gate-0) doctrine is: build the ground-truth oracle FIRST, then the
  fleet ports THROUGH it. The first faithful port is the instrument's GREEN validator
  (the umovement pattern). Applied 2026-07-15: I initially deferred the fmon before+after
  channel because aggravate/monstseesu/monstunseesu are unported — CORRECTED to build it
  instrument-first, mint the porter packets, let the fleet port through it.
- The one guardrail that still holds: don't ship an INERT or UN-PASSABLE oracle. Every new
  channel must (a) capture the ACTUAL C-side effect (before≠after on real records; a no-op
  stub goes RED — the programmatic two-sided proof), and (b) not falsely-RED a faithful
  port. Where a faithful port exists, prove GREEN-on-port too. If a channel genuinely can't
  discriminate a mutation from a no-op, STOP — that's an inert channel, not an instrument
  (cycle-1 lesson: the agent correctly refused to ship un-passable naming oracles).
- Structurally, "everything" means the campaign should become SYSTEMATIC, not ad-hoc
  cycles: enumerate every uninstrumented/vacuous fn, group by the channel MECHANISM each
  needs (args_after / SCHEMA-scalar / before+after side-channel / string-return / rng-tape
  seeding / return-compare), and batch channel builds per recorder rebuild. The mechanism
  taxonomy is in [[oracle-after-assertion-channel-constraint]]; the band scoreboard is
  tools/oracle-strength.json (VACUOUS→STRONG is the metric). WS-D
  (oracle-strength-cadence-loop) keeps the scoreboard fresh so coverage progress is visible.

Related: [[oracle-after-assertion-channel-constraint]],
[[schema2-batch-and-state-diff-blind-bottleneck]], [[structural_faithfulness_gate]],
[[research_goal_generalizable_no_oracle]].
