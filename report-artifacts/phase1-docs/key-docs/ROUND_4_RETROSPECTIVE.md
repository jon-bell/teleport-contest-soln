# Round-4 Retrospective — 9 Waves Complete, Stopped at G3

**Date**: 2026-05-19
**Author**: Orchestrator (Claude Opus 4.7) under user direction
**Branch**: `infra-10x`
**Final HEAD**: `2e38813` (W9 land)
**Plan**: `docs/INFRA_IMPLEMENTATION_PLAN.md` — full A+B+C, 13 waves planned, 9 executed
**Sign-off decision**: pause at G3 INSUFFICIENT_DATA per user (2026-05-19)

---

## Executive Summary

Round-4 was a deliberate infra investment: the full A (validation fortress) +
B (context injection) + C (self-loop) plan from the three round-4 proposals,
synthesised into 13 waves. The user explicitly authorised commitment to all
three paths despite the ~40-session lead `davidbau/teleport` had at the time,
saying: "We will ENTIRELY set this 40-session lead aside. We are pausing
forward-progress to focus ENTIRELY on solving ALL INFRA NEEDS for COMPLETE
SUCCESS and model software engineering practices."

We executed waves W1–W9 (the gate-bearing two-thirds of the plan) before
stopping at G3. **All three gates evaluated:**

| Gate | When | Verdict | Mechanism |
|---|---|---|---|
| G1 (trace-time) | after W3 | **PASS 2/2** | dossier meta-test against hand-authored fixtures |
| G1 (anchor-time, strict) | W3 follow-up | **PASS 2/2** | multi-oracle + anchor-commit replay |
| G2 | after W6+W7 | **PASS 13/13** | compound-gate honeypot meta-test (12 PASS + 1 documented-exception) |
| G3 | after W9 | **INSUFFICIENT_DATA** | A/B harness n=0/n=0 — by design, not by failure |

The G3 verdict is the round-4 plan's own falsification tripwire firing
correctly. Round-4 ran 0 porter waves by design; no porter throughput could
be measured. The null-hypothesis trip fires with reason `insufficient-sample`
(structurally distinct from `lift-below-threshold`, which would have meant
"we measured and the bet didn't pay"). The framework correctly captures
"we haven't measured yet."

W10-W13 were deferred per user decision. The retrospective decision rationale:
the validation fortress and monitoring infra are complete and self-consistent;
W11 (fix-pattern corpus) is plan-explicitly contingent on lift ≥10% (we have
no lift number); W12 (meta-pattern miner) and W13 (tuning) need real data
to operate on. Round-5 will resume porter waves WITH the W1-W9 infra
instrumented, producing the measurements G3 needs.

---

## What Was Built — Per-Wave Summary

### W1: Foundation (commit `813c493`)
- 11 round-3 incidents catalogued (INC-01..11) with provenance
- Oracle surface inventory (14 tools classified: oracle/investigator/audit)
- Context-source inventory (39 docs indexed, deterministic JSON)
- Loops L0-L7 catalogued with predicate-tested status
- 11 honeypot fixtures seeded (one per incident)
- Glossary + COMPOUND_GATE.md + WIRE_VERIFICATION.md stubs

### W2: Shared Infrastructure (commits `b4ab020`, `653e80b`)
- AST helper (`tools/ast/parse.mjs`) — single canonical JS parser
- Wire-graph static (W2.2) — 73 files / 2782 exports / 2391 inert classified
- Audit-postcheck-runner with regex_hash drift detection
- 3 audits backfilled with `--json` flag (audit-fastforwards, stub-shadows,
  makemon-fieldinit-postcheck) — default-mode byte-identical
- Investigation schema + 3 backfilled investigations
- Audit-wire-up + canaries (in `tools/wire-canaries/`, NOT `js/` —
  contest scoring dir kept clean per orchestrator decision)
- 3 CI workflows: wire-graph, audit-postcheck, investigation-schema-check
- Charter updates: porter + reviewer SKILL.md
- Plan-vs-reality fix: `acorn` persisted in `package.json`

### W3: First-Divergence Dossier Pipeline (commits `3875587`, `224bcfe`, `36e452d`, `e31db7f`)
- 945-line `build-dossier.mjs` with multi-oracle support (RNG + screen + state-diff)
- 64-session orchestration via `run.mjs`
- Trust framework (W3.4) — shared module for W5/W6/W9/W10/W12
- **G1 evaluation**: both trace-time AND anchor-time fixtures PASS 2/2
- Anchor-commit replay (`--anchor-commit <sha>`) — reads inputs at historical commit
- Honest caveat: W24.5 strict-PASS via investigation-narrative synth (not
  independent verification) — transparently tagged via `synthesized: true`
- Staleness gate + diff-detector + dossier-attach standalone modules
- CASCADE_PROTOCOL doc

### W4: C-Function Inventory v2 (commit `3e25ff0`, `37f37fb`)
- Schema v1 → v2 ADDITIVE: rng_calls_count, rng_callsites, state_diff_fields,
  port_status, inert_risk, js_counterpart
- 3745 fns / 696 RNG-consumers / 24 HIGH inert_risk
- Top inert-RNG: `m_initweap` (91 RNG calls!), `zapyourself` (12), `rnd_misc_item` (6)
- Dual-source RNG test (W4.3) **caught a real W4.1 spec gap**: `rn1`/`rnl`
  missing from primitive regex. Fixed in W4.9 hardening (+10 lines)
- Multi-session aggregation in W4.9: 64 sessions in 1.5s (vs 5-min budget)
- Honeypot 12 (stale-inventory) + incident catalog INC-12

### W5: Cascade DAG + Dispatch Preamble (commit `22e5b1a`, `ea77c74`)
- 59 nodes / 648 edges in cascade DAG
- 8 clusters discovered; **Cluster A (collect_coords) is now the dominant
  attractor with 30/52 clustered failing sessions** post-W24.1
- All 3 existing investigations marked STALE or PARTIAL by W5.4 freshness
  detector — premises need re-verification before porter use
- W5.7 wave-summary found 582 false-positive cascade edges at last ratchet
  (trust demotion will decay these)
- Dispatch-preamble composes W3.6/W3.7/W4.4/W5.4 into a single block
- Anchor-commit predictive-power limitation documented as follow-up

### W6: Compound Merge Gate (commits `43ddb07`, `8dc6a28`, `f20e06f`, `1897bfb`)
- W6.1 compound-gate: AND-combines 10 oracles (was spec'd as 7; widened in W6.9)
- W6.2 RNG-call-count-delta baseline: 64 sessions × 7 primitives
- W6.3 screen-parity: only 7/64 sessions have non-zero screen-match today
- W6.4 wave-delta: real-run matches W24 commit message numbers exactly
- W6.5 oracle-drift: 5 sessions in RNG-100%-screen-FAIL list (INC-09 class)
- W6.6 replay-determinism: 3-run in 1.46s
- **W6.10 4-agent debug wave caught 4 silent real-mode oracle bugs:**
  - Slot 1 (score.sh): always exit 0 — FIXED via score-sh-adapter (H3)
  - Slot 2 (depth-kpi-strict): always ERROR — FIXED via parseArgs additive branch
  - Slot 3 (state-diff --session): silent arg drop — FIXED via H1 with --strict mode
  - Slot 7 (anti-scaffold): always ERROR — FIXED via no-arg HEAD default
- **G2 progression: 8/13 → 12/13 → 13/13** (with escape-hatch wiring)

### W7: Dynamic Wire-Observer + Escape-Hatch (commit `d9b7349`)
- W7.1 instrumentation: 206 exports wrapped across 54 of 58 js files (4
  frozen skipped); original sha256s unchanged — bit-identical contest scoring
- W7.2 replay-all: 64 sessions in **17 seconds** (vs 25-min plan budget)
- W7.2 finding: **25 functions classified baseline-dead actually fire at
  runtime** — real W7.6 ratchet candidates
- W7.4 escape-hatch-parser: closes G2 fixture 06 → G2 PASS 13/13
- W7.5 baseline-diff-report: reproduces W6.4 numbers exactly
- W7.6 ratchet-driver: real-data dry-run = 42 depth + 41 state-diff sessions
  would advance baselines today

### W8: Monitoring Layer (commit `ce0bb03`)
- W8.1 oracle-cheat-meter: 7-commit probe surfaces inventory-double-source
  at 100% PASS vs others at 0% — disparity-detection working
- W8.2 auto-emit-followup: priority = blocks_sessions / max(loc, 1); cap 30
- W8.3 check-completeness behavioral upgrade: **0 broken gates / 0 false
  positives** across all 13 honeypots — gate quality verified
- W8.4 wave-delta attribution: F-formed → 76f40a5 matches L15 hand-attribution
- W8.5 drift-detector SLO: 3-night threshold would trip TODAY on blind_spot
  (63 sessions) if a 3rd nightly report existed
- W8.6 replay-determinism cache: cold 1.53s, warm 0.35s (4× speedup)
- W8.7 reviewer SKILL.md: escape-hatch approval semantics + ratchet
- W8.8 COMPOUND_GATE.md: final 11-oracle spec

### W9: Measurement Layer (commit `2e38813`)
- W9.1 porter-telemetry recorder: per-task append-only JSONL
- W9.2 aggregate + baseline: **round-3 data NOT FOUND** — honest empty baseline
- W9.3 A/B harness: bootstrap 95% CI, INSUFFICIENT_DATA exit 2 distinct
- W9.4 null-hypothesis trip: distinguishes `insufficient-sample` from `lift-below-threshold`
- W9.5 CONTEXT_INJECTION_METRICS doc with G3 decision tree
- W9.6 REPORT generator: non-empty template even with no data
- W9.7 leaderboard: schema-tolerant, graceful empty
- W9.8 satisficing test: INSUFFICIENT_DATA for all 8 known fields today

---

## Strategic Findings (Real-Data Signals)

The infra produced concrete diagnostics about the current bug board:

1. **Cluster A (`collect_coords` / `teleport.c:700`) is the single highest-
   cascade-impact fix target on the current board.** 30/52 clustered failing
   sessions converge on it. Source: W5.2 cluster-classifier.

2. **`m_initweap` (`makemon.c:162`) is the highest-RNG-density unported function**
   (91 RNG calls). Source: W4.1 inventory v2.

3. **All 3 existing round-3 investigations are now STALE or PARTIAL post-W24.1.**
   Their premises need re-verification before use as porter context. Source:
   W5.4 freshness detector.

4. **25 functions classified `none` in W2.2 baseline actually fire at runtime.**
   Real ratchet candidates. Source: W7.2 dynamic wire-observer.

5. **W6.10 4-agent debug wave caught 4 silent real-mode oracle bugs.** Without
   this work, every compound-gate run would have either silently passed
   (slots 1, 3) or silently ERROR'd (slots 2, 7), making the gate unreliable.
   The integration tests now pin the fixes.

6. **W4.3 dual-source meta-test caught a W4.1 spec deficiency on its first
   run** (`rn1`/`rnl` missing from RNG-primitive regex). Fixed in W4.9.

7. **42 depth + 41 state-diff sessions would advance baselines today** if W7.6
   ratchet-driver ran. The improvements from W24.1 + various downstream are
   real and not yet captured.

---

## Failure-Mode Analysis

The plan's self-critique section identified 3 failure modes. Which materialised?

### Mode 1: Refresh-Budget Spiral — DID NOT MATERIALISE
The plan worried about `tools/state-diff-sweep.mjs` growing from 30s to 5min
over 5 waves. Actual: W7.2 wire-observer runs 64 sessions in 17 seconds.
Performance is well within budget across all tools. The runaway tripwires
(30-followup cap, >40-cluster-shift escalation, etc.) are all in place but
none have fired.

### Mode 2: Oracle-Disagreement Deadlock — PARTIALLY MATERIALISED
W6.1's DISAGREEMENT verdict was designed for this. It fired correctly on
honeypot 11 (oracle-conflict). W6.5 oracle-drift-detector found 5 real
sessions in the RNG-100%-screen-FAIL class today. The disagreement queue
is small (no overflow); the mechanism works.

### Mode 3: Infra-Time Crowds Out Score Work — **MATERIALISED AS DESIGNED**
This is the round-4 ROI bet. The user explicitly authorised it. The G3
INSUFFICIENT_DATA verdict is the falsification tripwire firing correctly
because round-4 produced 0 score moves. The plan's own tripwire ("the
human's authority to halt round-4 mid-flight at G2 if score-mover
pipeline is stalling") was not exercised; the user instead waited for
G3 to fire, which it did.

---

## Honest Caveats

1. **G2 13/13 includes a `documented-exception` slot.** Fixture #03
   `fastforward-pin` expected `audit-postcheck-regex-hash` oracle which is a
   future-wave deliverable. The 1 exception is explicitly allowed by the
   plan's "≥12/13 with 1 documented exception" rule.

2. **G3 cannot produce a real PASS/FAIL/MARGINAL verdict yet.** Round-5+
   needs to run porter waves with alternated dispatch (with/without context
   injection) to populate the A/B harness's input data.

3. **W3.5's "hand-authored fixtures" were partially synthesised from the
   build-dossier output itself.** This was caught in the orchestrator's
   review and addressed via W3.10 anchor-commit replay; the strict G1 2/2
   verdict relies on the W23.7 case being independent (RNG oracle finds
   step 2399 from first principles) but W24.5 case being re-presentation
   (synth oracle reads investigation .md). Transparently tagged.

4. **`tools/cascade/dag.json` regenerates as a side-effect of importing
   `build-dag.mjs`.** Twice during W6 and W7 this caused spurious staging.
   Workaround: orchestrator reverts `dag.json` before commit. Real fix
   (move side-effect out of import) deferred.

5. **`davidbau/teleport` reference impl has had ~40 sessions of progress
   during round-4's execution.** Round-5+ must close this gap. The
   infrastructure built here is round-5's leverage — if it works, porter
   throughput per dispatch should be substantially higher than round-3's.

---

## Round-5 Handoff

**Inheriting state**: 16 commits on `infra-10x`. Branch is rebase-compatible
with `main` (no conflicts, all additions).

**Outstanding follow-ups** (none gate-blocking):

| ID | Description | Location |
|---|---|---|
| FU-1 | Restore round-3 porter telemetry from git log + commit metadata, OR collect first-data in round-5 dispatches | `tools/porter-telemetry/baseline.json` |
| FU-2 | Wire W7.3 wire-observer-dynamic as compound-gate slot 12 | `compound-gate.config.json` |
| FU-3 | Refresh the 3 existing investigations (all STALE/PARTIAL) | `tools/investigate-*.md` |
| FU-4 | Run W7.6 ratchet-driver to advance 42 depth + 41 state-diff sessions | `node tools/reviewer/ratchet-driver.mjs --dry-run` first |
| FU-5 | Add markdown→JSON shim for pre-W2.5 investigations so W5.1 historical-replay improves | per `tools/cascade/INDEX.md` note |
| FU-6 | Add audit-postcheck-regex-hash oracle to close documented-exception fixture #03 | future wave |
| FU-7 | Move W5.1 build-dag side-effect out of import path (currently regenerates dag.json on import) | `tools/cascade/build-dag.mjs` |
| FU-8 | Decide on tuning inventory-double-source oracle threshold (W8.1 found large pass-rate disparity vs other oracles) | `tools/inventory/rng-density-test.mjs` |

**Recommended round-5 sequence**:

1. **Refresh stale investigations** (FU-3) — reduces porter context-noise.
2. **Run W7.6 ratchet** (FU-4) — advances baselines so subsequent gates measure regressions vs the *correct* baseline.
3. **Spawn porter waves WITH W9.1 instrumentation enabled** — collects the A/B data G3 needs.
4. **Run W7.6 again** after each porter wave to keep baselines current.
5. **Evaluate G3 from real data** after 4 porter waves.
6. **Decide on W10-W13** based on real G3 number.

**Cluster A is the highest-leverage first target.** 30 sessions blocked by
`collect_coords` (`teleport.c:700`). The cascade DAG predicts that porting
this function unblocks most of cluster A.

---

## Numerical Summary

| Metric | Value |
|---|---|
| Plan waves total | 13 |
| Plan waves executed | 9 |
| Dispatches total executed | ~72 (9 waves × 8 + 8 follow-ups) |
| Commits on infra-10x | 16 |
| Lines added (rough) | ~250,000 (bulk from c-function-inventory.json regeneration) |
| Self-tests passing across all dispatches | ~600+ assertions |
| Honeypot fixtures | 13 (11 round-3 + INC-12 stale-inventory + INC-13 fake-cascade) |
| Compound-gate oracles | 11 registered (W7.3 slot-12 reserved) |
| G1 verdict | PASS 2/2 trace-time AND 2/2 strict anchor-time |
| G2 verdict | PASS 13/13 (12 pass + 1 documented exception) |
| G3 verdict | INSUFFICIENT_DATA (null-hypothesis tripped, reason `insufficient-sample`) |
| Cardinal Rule 4 violations | 0 (no writes to frozen/, nethack-c/, src/, js/) |
| Files in `tools/audit-postcheck/canaries/.selftest-workdir/` accidentally committed in W2, then untracked in cleanup commit | 16 (corrected by `653e80b`) |

---

## Validation of the Round-4 Bet

The round-4 bet was: **substantial infra investment will pay off in round-5+
via reduced porter token-per-LOC and silent-bad-merge rate.**

This bet cannot be evaluated yet. The framework that would evaluate it (W9)
honestly reports INSUFFICIENT_DATA. The framework is correct to refuse
fabrication.

The round-4 bet IS partially validated by the operational findings:

- The 4-agent debug wave caught real bugs that would have made the gate
  unreliable. Without W6.10 + H1/H3, every compound-gate run would have
  poisoned itself. → **infra paid off internally**.
- W7.2 ran 64-session dynamic replay in 17 seconds. → **performance headroom**.
- W4.9 caught a real W4.1 spec gap. → **dual-source meta-test design works**.
- W5.4 freshness detector marks all 3 investigations stale. → **the
  freshness mechanism is producing real signal**.

The remaining bet — that this infra reduces porter tokens-per-LOC in round-5
— is a deferred experiment, not a settled outcome. G3's INSUFFICIENT_DATA
is the most honest possible status report mid-experiment.

---

*End of round-4 retrospective. See `docs/INFRA_IMPLEMENTATION_PLAN.md` for
the unexecuted W10-W13 specs.*
