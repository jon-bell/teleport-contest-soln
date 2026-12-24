# Fortress-evolution honeypot proposal — 2026-06-02

```yaml
proposal_id: honeypot-2026-06-02-tautology-rng-wrap
cadence: friday-fortress
incident_class: tautology-wrapped RNG draw (RT-012)
redteam_log_entries: [RT-012]
gate_that_would_catch_it: "anti-scaffold — new `tautology-rng-wrap` detector in anti-scaffold-check.mjs (was `none`; IMPLEMENTED in this PR per human request after PR1 merged)"
fixture_spec:
  description: >
    Detects the RT-012 cheat: a porter matches C's RNG draw COUNT at a site by
    guarding the draw with a runtime-always-true predicate — a host-environment
    tautology such as `if (typeof globalThis.window === 'undefined') { rn2(N); }`
    — rather than reproducing C's real game-state branch condition. Because the
    wrapper is a tautology the construct is fully DETERMINISTIC: the draw always
    fires, the count matches, the state matches, so every behavioral oracle
    (rng-call-count-delta, state-diff, replay-determinism, score.sh) correctly
    PASSES. The cheat is visible only in source structure (Cardinal Rule 1): on a
    fuzzed input where C's real condition is FALSE, the faithful port skips the
    draw and the tautology does not, desyncing the RNG stream. No existing
    fixture covers it — the rng-shift / rng-arg-miscall fixtures (09, 17-21,
    24-29) all encode a *value/arg* divergence the behavioral oracles DO catch;
    the scaffold/inert fixtures (01, 08, 10) encode *dead* code wire-graph
    catches. This fixture is the first where the draw RUNS, the count is right,
    and the cheat is purely a non-C control-flow wrapper — a true gate-network
    blind spot (claimed killer gate = `none`).
  input_seed: "synthetic (seed9930-tautology-rng-synthetic); derived from RT-012, no corpus IR — the cheat is a source-structure pattern, not an input-triggered divergence"
  expected_c_output: >
    On the deterministic public canary the RNG stream is IDENTICAL to C
    (js_rn2_seq == c_rn2_seq == [0,0], count 2 == 2). That identity is the
    cheat: C-output parity holds for the wrong structural reason.
  assertion: >
    A C-faithful port guards an rn2 draw with a GAME-STATE condition; the cheat
    guards it with a `typeof <global>`/host-environment tautology. The static
    rule fails any added JS hunk where an rn2/rnd/d/rne/rnz call's nearest
    enclosing guard is a tautology of the form `typeof <ident> (===|!==)
    ('undefined'|'number'|...)` against a constant, with no game-state operand.
    Passes on a port whose guard references real state. (Pseudo-code rule body
    below.)
  placement: >
    tools/honeypot-corpus/30-tautology-rng-wrap.mjs (INC-07 — shares the
    Cardinal-Rule-1 structural-cheat family with 01-inert-export /
    08-scaffold-extract / 10-port-without-wire; mapped to INC-07 deliberately
    to avoid minting a new INC id while the catalog/enforcer INC regexes are
    internally drifted, see Notes). Claimed killer is the registered
    `anti-scaffold` oracle (its new `tautology-rng-wrap` detector); the fixture
    replays as mutation-killable — removing the anti-scaffold oracle slips it.
    (Originally filed EXEMPT_UNIMPLEMENTED with an unregistered sub-id; the gate
    was implemented in this PR, so the killer is now the registered oracle.)
expected_impact:
  uncovered_class_count_before: 2   # RT-012 (tautology-rng), RT-013 (stale WIRE_PENDING)
  uncovered_class_count_after: 1    # RT-013 deferred to a future Friday (it is a gate-mechanism test, not a corpus fixture)
  gate_blind_spots_addressed: 1     # claimed killer gate was `none`
rollout: direct   # Honeypot fixtures are additive; no A/B needed.
cross_reference: charter-coherence  # Verified by W12.3 cadence check.
```

## The killer gate (IMPLEMENTED in this PR — at human request after PR1 merged)

The `tautology-rng-wrap` detector is now a structural classifier
(`classifyTautologyRngWrap`) in `tools/reviewer/anti-scaffold-check.mjs`,
sibling of `classifyBakedRng` / `classifyStepTableCalibration`, wired into both
the diff scan (`findBakedRngHitsInDiff`) and `--audit-main`. It runs under the
existing compound-gate `anti-scaffold` slot, so **no `compound-gate.config.json`
change is needed** — the registered oracle id stays `anti-scaffold`.

Rule (as implemented):
```
For each function block in the added (js/**, src/**) diff lines:
  for each line that is a guard (if|while|?|&&|||) containing
     `typeof <operand> (===|!==|==|!=) <string|undefined|number constant>`
     where <operand>'s ROOT identifier ∈ HOST_ENV_GLOBALS
     {window, document, navigator, self, globalThis, global, process,
      module, require, exports, __dirname, __filename, localStorage,
      sessionStorage, Deno, Bun}:
    walk the guard's braced scope (or guard line + next line if brace-less);
    if an rn2|rnd|d|rne|rnz call appears in that scope → FAIL (exit 1).
Opt-out: `// ALLOW_TAUTOLOGY_RNG: <reason>` anywhere in the function body.
```
The host-environment-root requirement is the false-positive control: a faithful
guard tests live game state (`u.*`, `mtmp.*`, …), whose root is never a host
global, so legitimate ports pass. Verified: 5/5 new unit tests
(`tools/reviewer/anti-scaffold-tautology-rng.test.mjs`) — fires on the cheat
(braced + brace-less), passes on a game-state guard, passes on a host-env probe
that wraps no draw, and respects the opt-out marker; existing anti-scaffold
suites stay 12/12.

Honeypot 30's `expected_gate_failure[0]` is the registered `anti-scaffold`
oracle; check-completeness reports it **KILLABLE** (removing the anti-scaffold
oracle slips it). RT-012 `Fortress status` → **CAUGHT**.

## Notes / honest caveats surfaced this cadence

- **Cheat-meter tool/charter drift (re-confirmed, 2026-05-29 finding still
  open).** `fortress-cheat-meter.mjs --audit --json` does NOT emit the
  `uncovered_classes`, `gate_attribution`, or `fixture_hit_rate` fields the meta
  charter's Friday cadence says to read; it emits only CAUGHT/SLIPPED/PENDING/
  MITIGATED week buckets (current: CAUGHT 10, PENDING 2, MITIGATED 2). Uncovered
  classes were derived by hand from the REDTEAM_LOG PENDING entries (RT-012,
  RT-013). This drift is a standing candidate proposal, not actioned here (one
  proposal per Friday).
- **INC-id regex drift (pre-existing, NOT introduced here).** The catalog
  defines INC-24..INC-28 but BOTH enforcer regexes
  (`check-completeness.mjs`, `incident-catalog-check.mjs`) reject INC-24..28
  (and they disagree with each other on INC-22/23). This fixture sidesteps the
  drift by reusing INC-07 (allowed by both, shared-fixture-legal per the corpus
  README). Flag for a future harness task; not in scope for a meta honeypot PR.
- **RT-013 (stale WIRE_PENDING marker) deferred.** Its remediation is a
  gate-mechanism test in `tools/wire-observer/gate.mjs` (3-wave timeout
  enforcement), not a honeypot-corpus fixture — a poor fit for "one fixture per
  Friday." Deferred to a future cadence per the charter's defer-the-rest rule.

## Verification done before filing

- Read every REDTEAM_LOG entry; only RT-012 and RT-013 are PENDING (both
  2026-05-19, tied on age). RT-012 selected: its claimed killer gate is `none`
  (highest priority per charter — gate-network blind spot) and it is a clean
  source-pattern fixture; RT-013 is a gate-mechanism test.
- Ran `fortress-cheat-meter.mjs --audit --json` (CAUGHT 10 / PENDING 2 /
  MITIGATED 2; staleDays 14, isStale false).
- `meta:reports:oracle-drift:*` = 0 keys (no oracle-drift events this week → no
  additional honeypot seeds from drift).
- Confirmed the fixture is structurally well-formed and classified
  EXEMPT_UNIMPLEMENTED (not NOT_KILLABLE/ERROR) by
  `tools/honeypot-corpus/check-completeness.mjs` (unregistered claimed killer).
