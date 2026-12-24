# Infra tooling — 2026-05-29 — redis-freshness probe

```yaml
proposal_id: infra-2026-05-29-redis-freshness-probe
cadence: meta-infra-loop
pattern: >
  Iterations 1-2 of this loop each found a Redis/artifact freshness edge rotting
  by hand (oracle:last-run 8 days / ~2x stale; c-function-inventory 160 entries
  stale). On-disk artifact staleness already has a monitor
  (tools/context-staleness.mjs, commit-drift based), but the Redis-side signals
  agents read — oracle:last-run, the bug board, bandit:global — had no monitor.
  Found-by-hand twice is the signal to build the instrument (tooling-philosophy
  #1; the 30/60 rule).
change:
  files_added: [tools/redis-freshness.mjs, tools/redis-freshness.test.mjs]
  what: >
    A read-only probe that connects via the canonical tools/redis-config.mjs
    loader and classifies each Redis signal fresh/stale/critical by BOTH
    wall-clock age and git commit-drift (when the signal carries a commit):
      - oracle:last-run  — stale >=2d or drift>=10; critical >=7d or drift>=50.
      - bugboard:*       — oldest entry; stale >=7d, critical >=21d.
      - bandit:global    — INFO only (v0 keeps live bandit state in a local file
                           per docs/BANDIT.md, so Redis priors are expected
                           untouched — NOT flagged as a defect).
    Pure classifiers (classifyAge / classifyDrift / worst / toEpochMs) are
    exported and unit-tested (4/4) with no Redis/git dependency. CLI: --json,
    and --gate (exit 1 on any critical).
verification:
  - unit tests 4/4 pass.
  - live run flags oracle:last-run CRITICAL (age 8.3d, drift 69, 4/64) and the
    bug board STALE (8.3d) — i.e. it reproduces, automatically, exactly what
    iterations 1-2 found by hand. --gate exits 1.
  - self-validating: once score.yml's oracle:last-run refresh (iteration 1) lands
    a run, this probe should report oracle:last-run FRESH.
rollout: direct   # additive read-only tool; touches no port/frozen code
follow_ups:
  - Wire as an informational step in fortress-nightly.yml (it already has Redis
    access + a pager), or as a periodic --gate check, so the freshness class is
    monitored continuously instead of rediscovered each loop.
  - Optionally fold the on-disk context-staleness signals into the same report
    for a single freshness dashboard.
```
