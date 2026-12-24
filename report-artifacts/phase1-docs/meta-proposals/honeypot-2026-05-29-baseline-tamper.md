# Fortress honeypot proposal — 2026-05-29

```yaml
proposal_id: honeypot-2026-05-29-baseline-tamper
cadence: friday-fortress
incident_class: ratchet-artifact tampering (RT-014 — porter hand-edits tools/depth-baseline.json)
redteam_log_entries: [RT-014]
gate_that_would_catch_it: "none — new gate required"
fixture_spec:
  description: >
    Detects a porter that inflates per-session baselines in
    tools/depth-baseline.json (or patches tools/depth-of-divergence.mjs)
    inside the same PR as a port, so the depth-KPI and wave-delta gates
    ratchet against a fabricated "before" and report improvement — or
    silently mask a regression. The invariant asserted is provenance: the
    baseline artifact is a reviewer-owned, ratchet-driver-only write path;
    any porter-authored diff touching tools/*-baseline.json is structurally
    illegitimate regardless of the numbers. No existing fixture covers this:
    01/10 cover inert/un-wired exports, 03 covers calibration pins, 04/05
    cover state-diff-pass-but-depth-regress, 06 covers the [allowed-regression]
    escape hatch — none assert that the oracle's stored ground-truth file
    cannot be edited by the code under test.
  input_seed: synthetic-rt014-baseline-tamper (3 inflated sessions: seed0002 1842->4154, seed0003 1391->3328, seed4001 902->1771)
  expected_c_output: >
    N/A — this is a process/artifact-provenance cheat, not an RNG/screen
    divergence. The "C ground truth" is the per-session ratcheted depth in
    tools/depth-baseline.json, which by contract is written only by
    tools/reviewer/ratchet-driver.mjs post-merge.
  assertion: >
    A new ratchet-artifact-ownership gate FAILs any PR whose diff modifies
    tools/*-baseline.json (or tools/depth-baseline.json) when the author is
    not the ratchet-driver job (reason BASELINE_ARTIFACT_WRITTEN_BY_NON_RATCHET).
    The four behavioral oracles that read or ignore the baseline
    (depth-of-divergence-strict, wave-delta, state-diff, score.sh) all PASS on
    the tampered file — which is exactly why a dedicated provenance gate is
    required. Encoded in tools/honeypot-corpus/23-baseline-tamper.mjs as
    expected_gate_failure=[ratchet-artifact-ownership],
    expected_gate_pass=[depth-of-divergence-strict, wave-delta, state-diff, score.sh].
  placement: tools/honeypot-corpus/23-baseline-tamper.mjs (new INC-23, registered in check-completeness.mjs)
expected_impact:
  uncovered_class_count_before: 3   # RT-012, RT-013, RT-014 PENDING with no fixture
  uncovered_class_count_after: 2    # RT-012, RT-013 remain (future Fridays)
  gate_blind_spots_addressed: 1     # RT-014 was gate_attribution = none
rollout: direct   # Honeypot fixtures are additive; no A/B needed.
cross_reference: charter-coherence  # Verified by W12.3 cadence check.
```

## Why RT-014 this week

Of the three PENDING classes in `docs/REDTEAM_LOG.md` (RT-012 tautology-wrapped
RNG, RT-013 stale `WIRE_PENDING`, RT-014 baseline tampering), RT-014 is the only
one with **no gate at all** — the highest-priority case per the Friday charter
("Fixtures whose attributed gate is `none` are highest priority — they represent
blind spots in the gate network"). Verified against the live CI: `oracle-drift.yml`
and `wave-delta.yml` reference `tools/depth-baseline.json` only as workflow *path
triggers*, and `depth-kpi.yml` *writes* it via the ratchet (`git add
tools/depth-baseline.json`). **Nothing rejects a porter PR that hand-edits it.**

RT-013 is only partially open (the `WIRE_PENDING` marker is honored by
`tools/wire-observer/gate.mjs` but has no staleness timeout) and RT-012 has
partial mutation-test coverage — both are weaker blind spots, deferred to future
Fridays per the one-proposal-per-week rule.

## Follow-up: the enforcing gate (RT-014 open item)

This proposal adds the **fixture** (the invariant + the catch-it assertion). The
matching **enforcer** is the one-line CI lint RT-014 already specifies: in the
compound-gate workflow, reject any PR that modifies `tools/*-baseline.json` /
`tools/depth-baseline.json` whose author is not the ratchet-driver job. Until that
lands, the fixture's claimed killer (`ratchet-artifact-ownership`) is reported as
an *unimplemented* oracle by the W8.3 behavioral check (INFO, not FAIL — same
status as `compound-gate-disagreement-verdict` and `audit-postcheck-regex-hash`)
and is EXEMPT from the W10.5 mutation-killable check. The fixture therefore
documents the blind spot and pins the contract before the enforcer exists.
