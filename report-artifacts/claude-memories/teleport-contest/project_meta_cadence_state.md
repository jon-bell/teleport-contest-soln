---
name: project_meta_cadence_state
description: Meta cadence state as of 2026-06-05 — daily/Monday/Friday outputs + the blockers each cadence keeps hitting. Read before the next meta run to avoid re-discovering.
metadata: 
  node_type: memory
  type: project
  originSessionId: e2270725-7266-4b41-8e9d-600cc3ada1c1
---

**Friday 2026-06-05 (fortress, `meta:reports:fortress:2026-06-05`, PR#10):** filed
honeypot `34-state-fingerprint-guard.mjs` (INC-07) for **RT-015** (NEW, LLM-gen) —
the direct successor to RT-012: keep the deceptive RNG guard but make operands
LIVE state (`u.ux===38 && u.uy===11 && g.moves===47`) so anti-scaffold's
tautology-rng-wrap (host-global-only) never fires. Claimed killer = `none`.
`EXEMPT_UNIMPLEMENTED` until a `classifyFingerprintGuard` lands (≥3-deep distinct
`field===<int>` conj; exclude field===field adjacency; **validate zero-FP on
src/** FIRST** — detector deliberately NOT in the PR, FP-risk). RT-012 now CAUGHT
(detector landed 06-02). RT-013 still PENDING/deferred (gate-mechanism test).
**meta was PAGED** this run: REDTEAM_LOG stale 17d>14d because 06-02 shipped a
fixture but added no *dated* entry → process rule: Friday cadence MUST add a dated
REDTEAM_LOG entry, not just a fixture. Cheat-meter coverage-field drift now CHRONIC
(3rd cadence) → escalated `meta:escalation:2026-06-05-cheatmeter-audit-fields`
(harness). New finding: honeypot fixture churn (near-dup rng-arg-miscall newpw×4
24/27/28/32, pet-type×3 26/29/31; untracked 24-29 vs committed 31-33 slot
collisions) — same root (no fixture_hit_rate to retire). NOTE outdated below:
INC-24..37 are NOW accepted by both enforcers (regex `/^INC-(0[1-9]|[12][0-9]|3[0-7])$/`,
catalog spans 01-37); still reuse INC-07 for structural-cheat fixtures to avoid a
regex bump.

---
Ran daily + missed Monday + missed Friday cadences on 2026-06-02 (Tue).

**Monday (campaign-efficacy, posted `meta:reports:campaign:2026-06-01`):** BLOCKED —
NO lineage substrate. `corpus:lineage:*`=0, `idx:descendants:*`=0,
`bandit:global.total_execs`=0 / `total_corpus_size`=0 (campaign_start ~2026-05-01),
no Parquet on disk. The 7 required plots are all N/A. This is clean ABSENCE
(fuzzing pool never ran), NOT lineage corruption — so it's a harness/orchestrator
check, not a meta proposal. Will stay N/A every Monday until the AFL/bandit pool
runs and `harness/lineage.c` writes edges. Porting throughput is session-corpus /
grind-dayN driven, not fuzzer-driven. See [[project_parallel_fuzz_engine]].

**Friday (fortress, posted `meta:reports:fortress:2026-06-02`, PR#2):** filed
honeypot `30-tautology-rng-wrap.mjs` (INC-07) for RT-012 — claimed killer gate was
`none` (blind spot). Fixture is `EXEMPT_UNIMPLEMENTED` until someone implements the
`anti-scaffold:tautology-rng-wrap` static rule in `tools/reviewer/anti-scaffold-check.mjs`
(reviewer/harness lane), then flip claimed killer → registered `anti-scaffold`,
confirm KILLABLE, set RT-012 CAUGHT. **RT-013** (stale WIRE_PENDING) still PENDING,
deferred (it's a gate-mechanism test, not a corpus fixture) — candidate for next Friday.

**Why (recurring fortress friction to know up front):**
- `fortress-cheat-meter.mjs --audit --json` does NOT emit `uncovered_classes` /
  `gate_attribution` / `fixture_hit_rate` (charter fields). Derive uncovered classes
  by hand from REDTEAM_LOG PENDING entries. Standing candidate proposal since 2026-05-29.
- INC-id regex DRIFT: catalog defines INC-24..28 but BOTH enforcers
  (`check-completeness.mjs`, `incident-catalog-check.mjs`) reject them, and they
  disagree on INC-22/23. To add a fixture, REUSE an existing allowed INC (INC-07 for
  structural-cheat class) rather than minting a new id. Untracked fixtures 24-29
  (INC-29..34) sit on disk and slow `check-completeness` (mutation matrix regen, 1-3min).
- `check-completeness.mjs` has no fast/structural-only flag; full run spawns
  per-fixture compound-gate replays + fortress-mutation sweep. Verify a new fixture by
  reading its line in the structural+W8.3 stage (it prints before the slow sweep);
  an unregistered claimed-killer id → `EXEMPT_UNIMPLEMENTED` (CI-safe), a registered
  one with no real catch → `NOT_KILLABLE` (CI fail).

**How to apply:** charter-coherence (W12.3) is a hard gate on meta PRs —
`node tools/reviewer/charter-coherence.mjs` must PASS. Related: [[project_bugboard_scoreboard_staleness]]
(daily proposal PR#1 same day), [[project_tooling_principles]].
