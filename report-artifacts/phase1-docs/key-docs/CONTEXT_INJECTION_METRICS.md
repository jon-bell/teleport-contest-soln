# Context Injection Metrics & ROI Specification

> **Status:** W9.5 (this wave) lands the round-4 ROI interpretation
> contract. The four falsifiable metrics defined here are produced by
> the W9.x telemetry stack (`tools/porter-telemetry.mjs`,
> `aggregate.mjs`, `AB.mjs`, `null-hypothesis.mjs`) and consumed by the
> formal G3 verdict at the end of round-4. See
> `docs/INFRA_IMPLEMENTATION_PLAN.md` §"ROI Hypothesis" and
> §"Mid-Stream Checkpoints" for the wave-by-wave plan that sets up
> these measurements. This doc is the canonical place reviewers and the
> meta agent go to interpret W9.6's generated `REPORT.md`.

---

## Purpose

Round-4 invests ~13 waves × ~8 dispatches of pure-infra work. Zero of
those dispatches move the contest leaderboard directly. The bet is that
the resulting context-injection + validation layer at least doubles
porter throughput from round-5 onwards. **This document defines how we
measure whether that bet paid off, and the binary verdict thresholds
that decide whether to commit to or unwind the round-4 layer.**

The ROI hypothesis is deliberately **falsifiable**: a single bounded
metric (`tokens_per_LOC_landed` lift) with three threshold bands —
PASS, MARGINAL, FAIL — drives the formal G3 gate. The other three
metrics in §"The Four Metrics" widen the signal so a single noisy
measurement cannot tip the verdict, but G3 is anchored by metric (1).

For terminology (*dossier*, *preamble*, *cascade*, *trust score*,
*satisficing test*), see `docs/CONTEXT_INJECTION_GLOSSARY.md`.

---

## ROI hypothesis (binary verdict bands)

The hypothesis is stated as a single primary metric with three bands:

| Band | `tokens_per_LOC_landed` lift vs round-3 baseline | Verdict |
|------|---------------------------------------------------|---------|
| **PASS** | ≥40% reduction | Round-4 infra paid off. Proceed full W10–W13 as planned. |
| **MARGINAL** | <40% but ≥10% reduction | The layer works but doesn't double throughput. Proceed with reduced-confidence W11 (skip W11.5 SPA + W11.6 doc); full W12 + W13. |
| **FAIL** | <10% reduction *or* insufficient data | HALT W11. Run a degraded W12 that bakes only the load-bearing infra (compound gate + wire-observer + audit-postcheck) into round-5; downgrade dossier + inventory + cascade to opt-in. Skip W13 as originally planned; replace with a round-4 unwind dispatch. |

`<10% lift` is B-proposal's stated null-hypothesis floor; `≥40%` is
the ROI hypothesis target. The MARGINAL band exists because round-3's
W22.4 → W24.1 canonical example suggests achievable lift is closer to
+25–35% — the 40% target is ambitious-but-falsifiable.

---

## The Four Metrics

All four metrics are falsifiable, have explicit targets, and have
explicit data sources. Metric (1) is the **anchor**; (2)–(4) widen
the signal so a single noisy run can't flip the verdict.

### 1. `tokens_per_LOC_landed`

- **Target:** −40% by W9 vs round-3 baseline.
- **Definition:** sum of tokens consumed by all attempts (porter +
  reviewer + audit-postcheck) on a porter task whose final outcome
  was a merged PR, divided by net lines-of-TypeScript-landed in that
  merge. A failed porter task that never merges contributes tokens
  to the numerator but 0 to the denominator (it is amortised across
  the next successful merge for the same target function).
- **Data source:**
  - **Producer:** `tools/porter-telemetry.mjs` (W9.1) appends per-task
    rows to `tools/porter-telemetry/log.jsonl` with fields
    `(tokens, wall, tool_calls, attempts, status,
    context_injected_bytes)`.
  - **Aggregator:** `tools/porter-telemetry/aggregate.mjs` (W9.2)
    computes the median + p90 tail per wave. Round-3 baseline lives
    at `tools/porter-telemetry/baseline.json` (captured from
    pre-existing JSONL logs).
  - **A/B harness:** `tools/porter-telemetry/AB.mjs` (W9.3) alternates
    dispatches WITH and WITHOUT dossier + inventory + preamble over
    waves W4–W7 and reports effect size + 95% CI.
  - **Null-hypothesis trip:** `tools/meta-test/null-hypothesis.mjs`
    (W9.4) posts `meta:context-injection-not-working` to redis if
    A/B lift after 4 measurement waves is <10%.

### 2. `silent_bad_merge_rate`

- **Target:** −5× by round-5 (round-3 baseline 8/32 PRs → ≤1/32).
- **Definition:** a "silent bad merge" is a porter PR that passed
  every gate at merge time but, on later replay or audit, turned out
  to have introduced a regression that should have been caught. The
  W6.7 compound-gate honeypot suite + W10.2 nightly fortress replay
  are the two filters; the residue is what counts.
- **Data source:**
  - **W6.7 honeypot pass-rate** (`tools/honeypot-corpus/`) — fixtures
    that would have been silent-bad-merges in round-3 must now FAIL
    the compound gate.
  - **W10.2 nightly fortress replay** (`tools/fortress-self-test.mjs`,
    *planned*) — every previously-caught honeypot is replayed
    against current main; exit 1 if any slips.
  - **Manual audit** of round-5's first 32 merges. This is the
    ground-truth check that the two automated filters didn't drift.

### 3. `audit_correction_loop_time`

- **Target:** −3× by end of round-4. Round-3 baseline ≈ 1 wave per
  audit-postcheck regex bug (e.g. W22.8 → W23.8 fastforward-pin
  regex). Target ≤0.33 waves (one dispatch, not one wave).
- **Definition:** elapsed waves from "audit-postcheck regex diverged
  from C-step format" to "patched audit regex landed". Round-3
  needed a full wave because the drift was only noticed when a
  reviewer manually re-read the postcheck output.
- **Data source:**
  - **W2.3 postcheck-runner** emits a `time_to_detect_audit_
    definition_drift` field on every audit run (`regex_hash` mismatch
    against the canonical hash baked into the runner).
  - Drift detection is automatic; the drop from "manual reviewer
    catches it" to "runner catches it on first execution" is the
    speedup.

### 4. `investigation_to_port_latency`

- **Target:** −2× by W12. Round-3 baseline: 1 wave between the
  investigator filing an `investigation` task (W22.4 / W23.7) and a
  porter consuming `fix_targets` and merging (W24.1 / W24.1).
  Target: same wave (one dispatch consumes the investigation
  produced by the previous dispatch).
- **Definition:** the wall-clock gap (rounded to nearest wave) between
  an investigation task gaining a successful `fix_targets[]` and a
  porter task referencing that investigation that merges green.
- **Data source:**
  - **W2.5 investigation schema** (`tools/investigation-schema/`) —
    the `fix_targets` field is the join key.
  - **W11.4 promotion tracker** (`tools/investigation-reuse/
    promotion.mjs`, *planned*) — promotes an investigation's trust
    score on a successful merge; the timestamp of the promotion
    minus the timestamp of the investigation's first emission is
    the latency.

---

## Today's data state (HONEST)

This section is the cold-eyed assessment of how much real data the
ROI verdict can actually rest on **today**, 2026-05-19, before any
round-5 porter wave has run.

| Metric | Today's data | Honest verdict |
|--------|--------------|----------------|
| `tokens_per_LOC_landed` | Round-3 baseline **not yet captured** on disk. W9.2's `aggregate.mjs` reports empty-honest (no `baseline.json` populated, no round-4 porter dispatches to compare against). | **No real signal.** |
| `silent_bad_merge_rate` | Round-3 had 8/32 silent-bad-merges (documented in `docs/INFRA_IMPLEMENTATION_PLAN.md` §"ROI Hypothesis"). Round-4 = **N/A** — there are zero porter merges in round-4 because every dispatch is infra by design. | **No round-4 measurement possible.** |
| `audit_correction_loop_time` | Round-3 had 2 audit-correction loops × ~0.5 wave each = 1 wave of waste. W2.3 detector is **new in round-4** and has no longitudinal data — there has been no drift to detect since it shipped. | **Detector live, no events recorded yet.** |
| `investigation_to_port_latency` | Round-3 baseline: W22.4 → W24.1 = 1 wave. Round-4 has not improved or regressed this — no investigation→port loops have closed since W2.5 landed (no porter waves). | **No round-4 events recorded.** |

**Implication:** **ROI measurement is deferred to round-5+ when porter
waves resume.** Round-4 is, by design, the instrumentation wave; the
ROI verdict is a round-5-vs-round-3 comparison the round-5 corpus has
to generate. G3 will fire its `INSUFFICIENT_DATA` path today (see
§"G3 Verdict Framework" below).

This is not a failure of round-4. It is the explicit consequence of
choosing Path 1 (infra-heavy) over Path 2 (porter-heavy) for round-4.
The human's strategic question at G3 is **not** "did the ROI
hypothesis pass on data?" — it is "given that no porter waves ran,
do we treat INSUFFICIENT_DATA as the FAIL band (rollback) or as a
deliberate 'infra-in-place, round-5 collects baseline' continuation?"

---

## G3 Verdict Framework

G3 (formally defined in `docs/INFRA_IMPLEMENTATION_PLAN.md`
§"CHECKPOINT G3") fires after W9 with the following decision tree:

```
                       G3 trigger (end of W9)
                              │
                              ▼
              ┌───────────────────────────────┐
              │ AB.mjs reports ≥4 measurement │
              │ waves of real porter data?    │
              └────────────┬──────────────────┘
                           │
              ┌────────────┴────────────┐
              │ YES                     │ NO
              ▼                         ▼
   ┌──────────────────────┐   ┌──────────────────────────┐
   │ Apply band table:    │   │ INSUFFICIENT_DATA        │
   │                      │   │                          │
   │ ≥40% → PASS          │   │ Defaults to FAIL band    │
   │ 10–40% → MARGINAL    │   │ rollback path UNLESS the │
   │ <10% → FAIL          │   │ human explicitly elects  │
   └──────────┬───────────┘   │ the "round-5 baselines"  │
              │               │ continuation.            │
              ▼               └────────────┬─────────────┘
   ┌──────────────────────┐                │
   │ PASS:                │                ▼
   │ proceed full W10-W13 │     ┌──────────────────────────┐
   │                      │     │ Continuation path:       │
   │ MARGINAL:            │     │ - run W10 (self-test)    │
   │ reduced-conf W11     │     │ - run W12 (pattern mine) │
   │ (skip W11.5 + W11.6) │     │ - DEFER W11 (highest-    │
   │ + full W12 + W13     │     │   cost, lowest-conf)     │
   │                      │     │ - DEFER W13 (ratchet)    │
   │ FAIL:                │     │ - round-5 begins porter  │
   │ HALT W11             │     │   waves & captures real  │
   │ degraded W12         │     │   baseline               │
   │ replace W13 with     │     │ - re-fire G3 at round-5  │
   │ round-4 unwind       │     │   wave 4 with real data  │
   └──────────────────────┘     └──────────────────────────┘
```

**Today, the likely path is the right branch:** INSUFFICIENT_DATA →
FAIL rollback unless the human elects the continuation.

The W9.4 null-hypothesis trip (`meta:context-injection-not-working`)
will fire automatically on `<10% lift OR <4 measurement waves`. That
event is **not** the verdict by itself — the human reads this doc,
inspects W9.6's generated `REPORT.md`, and decides which branch of
the tree above to take.

---

## Cross-references

- `docs/INFRA_IMPLEMENTATION_PLAN.md` §"ROI Hypothesis" — source of
  the four metrics, baseline numbers, and break-even calculation.
- `docs/INFRA_IMPLEMENTATION_PLAN.md` §"Mid-Stream Checkpoints" —
  the formal G3 specification this doc operationalises.
- `docs/COMPOUND_GATE.md` — sibling spec for code-review-time
  verdicts; this doc is its ROI-time counterpart.
- `tools/porter-telemetry.mjs` (W9.1) — telemetry producer.
- `tools/porter-telemetry/aggregate.mjs` (W9.2) — wave-level
  aggregator + baseline carrier.
- `tools/porter-telemetry/AB.mjs` (W9.3) — A/B harness.
- `tools/meta-test/null-hypothesis.mjs` (W9.4) — null-hypothesis
  trip.
- `tools/porter-telemetry/REPORT.md` (W9.6) — generated weekly
  report that consumes this doc's verdict bands.
- `tools/honeypot-corpus/` (W6.7) — silent-bad-merge filter (metric 2).
- `tools/fortress-self-test.mjs` (W10.2, *planned*) — nightly
  replay (metric 2).
- `tools/investigation-reuse/promotion.mjs` (W11.4, *planned*) —
  investigation-to-port latency tracker (metric 4).
- `docs/CARDINAL_RULES.md` Rule 5 — informs why MARGINAL band is a
  retain-with-caution rather than rollback.

---

## Honest caveat: round-4 has 0 porter waves by design

This caveat is **not** a footnote — it is the load-bearing context
for reading every metric in this doc.

Round-4 was explicitly scoped (`docs/INFRA_IMPLEMENTATION_PLAN.md`
§"Self-Critique" Failure Mode 3) as all-infra. The trade-off was
documented at the time: 12+ waves × 8 dispatches ≈ 96 agent-hours of
non-leaderboard work, with the reference impl (`davidbau/teleport`)
shipping porter work continuously. The bet was that the multiplier
on round-5+ porter throughput recovers and exceeds the round-4
opportunity cost.

**Consequence for G3:** the formal data-driven verdict will almost
certainly fire `INSUFFICIENT_DATA` → FAIL rollback. That is what the
trip is supposed to do — it is a null-hypothesis safeguard against
shipping unmeasured infra into round-5.

**The human's strategic decision at G3 is binary:**

1. **Accept the FAIL trip** → execute the round-4 unwind (degraded
   W12, replace W13, round-5 reverts to porter-heavy with the
   load-bearing infra retained as opt-in). This is the
   null-hypothesis-honouring path.
2. **Override with "infra-is-in-place" continuation** → defer W11 +
   W13, run W10 + W12, begin round-5 porter waves with real
   baselines, re-fire G3 at round-5 wave 4 with real data. This
   acknowledges that round-4 was instrumentation-by-design and that
   the verdict is one round late.

The choice is not made by this document. This document defines the
verdict bands, the data sources, and the rollback path so that the
choice is **legible** when the human makes it. Either path is
defensible; what is not defensible is making the choice without
reading W9.6's generated report and the §"Today's data state" table
above.

---

_End of W9.5 context-injection metrics specification. Four
falsifiable metrics; three verdict bands; one decision tree. The
verdict is binary by construction so that the round-4 unwind path is
unambiguous when triggered._
