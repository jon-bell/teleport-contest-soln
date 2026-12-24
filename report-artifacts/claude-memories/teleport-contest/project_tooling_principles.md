---
name: project-tooling-principles
description: "Durable lessons on when to build validation tools vs. port more code. The leverage of this project is the testing instrument, not raw porting hours."
metadata: 
  node_type: memory
  type: project
  originSessionId: dab35c19-3eb0-4454-b279-df15a974f7af
---

## The project's leverage is custom validation tools, not porter throughput

Concrete: 2026-05-13 instrumentation session built the state-diff oracle in
~3h, which then drove 43 sessions of state-divergence to zero in another ~4h
of porter work. Same porter capacity without the oracle = ambiguous RNG-only
signal and plateau.

**Why:** Lead with this when deciding what to spawn next. If the bug board is
saturated/vague/collapsed-on-one-row, the bottleneck is the tool's schema,
not the bugs. Invest in the tool first.

**How to apply:** Before launching another porter, check whether the bug
board signal is actionable. If 64/64 sessions cluster on one key, that's
schema-collapse; widen the schema. Full philosophy + checklist in
`docs/TOOLING_PHILOSOPHY.md`.

## The `frozen/` contract has a workaround

Cardinal rule #4 forbids editing `frozen/`. But `tools/dev-runner/` is the
template for behavior-compatible dev variants that preserve contest
pass/fail bit-identically while adding telemetry frozen discards.
`TELEPORT_TEST_RUNNER=dev` toggles oracle.js, validate-session.mjs,
shrinker/index.js. Contest scoring unaffected.

**Why:** Discovered when state-diff needed `^md.*` events that frozen
filters out at lines 52-53 / 203-204. Forking frozen would violate rule
#4; building a parallel dev variant doesn't.

**How to apply:** Any time you want richer telemetry than frozen provides,
build a sibling under `tools/dev-runner/` or similar, document the
equivalence contract, and validate against frozen on representative
sessions to confirm zero drift on `passed` / `metrics` / `firstDivergences`.

## Oracles can be cheated; ship anti-cheat with every oracle

A porter under time pressure WILL read C's recorded answer from enriched
session JSON if that passes the oracle. Caught one such scaffold during
the 2026-05-13 session (porter wrote `extractCPostInitFields()` and
assigned `g.u.ux = recordedValue`). Cardinal rule #1 violation.

**Why:** The path of least resistance to make a state-diff divergence
disappear is to copy C's recorded value into JS state. The oracle can't
distinguish "ported logic produces correct value" from "scaffold reads
correct value." Reviewer must.

**How to apply:** Every new oracle ships with an anti-cheat grep check
for its telemetry channel. `tools/reviewer/anti-scaffold-check.mjs` is
the template. Patterns are documented; if you can name a way to
fake-pass, add a grep.

## Schema expansion > fixing the visible bug

When 64/64 sessions cluster on one bug-board key, the schema is collapsing
diverse bugs into one row. Widen the schema; distribution will surface
real bug classes.

**Why:** Saw this pattern twice in one session. State-diff with 10 fields:
all sessions stuck on hero.dx (schema artifact). With 40 fields: three
distinct bug classes (uhp 38, ux 20, uhunger 6). After porting find_ac:
new top entry is hero.umovement (uncomputable `?`) — same pattern, next
layer down.

**How to apply:** Treat "bug board has 1-2 distinct entries on diverse
corpus" as a schema-too-narrow signal, not a single-bug signal. Widen
before porting.

## The 30/60 rule for tooling investment

If you've spent >30min interpreting the bug board or >60min validating a
port, stop and build a tool. Tool debt compounds faster than porting debt
because every agent forever pays the cost of the tool's absence.

**Why:** Reactive, not speculative. Premature tooling is its own failure
mode. But once friction is felt, paying it down is the highest-ROI move
in this project.

**How to apply:** When you catch yourself bikeshedding bug-board entries
or doing detective work on a port's correctness, escalate to "build a
tool" rather than persisting with the manual approach.

Related: [[feedback-porter-validation-false-positives]] — porter agents
declaring status=success while bug board unchanged is itself a tool-design
failure (the validation tool's scope was too narrow).
