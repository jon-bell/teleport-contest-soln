# Infra finding — 2026-05-29 — oracle scoreboard never refreshed

```yaml
proposal_id: infra-2026-05-29-oracle-scoreboard-refresh
cadence: meta-infra-loop
pattern: >
  The Redis hash oracle:last-run — the scoreboard agents and meta telemetry
  read for pass-count and prioritisation — is written ONLY by the one-time
  scripts/init-redis.js seed. No CI workflow and no oracle-run tool refreshes
  it. score.yml recomputes the real score on every push to main but persists
  it to a GitHub artifact (score-summary.json) and discards it; the only
  CI->Redis path is fortress-nightly's failure pager. Result: the scoreboard
  silently drifts stale after every merge.
evidence:
  - oracle:last-run = {timestamp 2026-05-21T08:32, commit 8711007, passing 4, total 64}
    — 8 days stale at HEAD 9c20c16 (2026-05-29).
  - git grep: only scripts/init-redis.js references oracle:last-run; no workflow writes it.
  - commit log claims "5th/6th/6th/7th/8th PASS" since the snapshot — real passing
    count is ~8+, so the scoreboard under-reports by ~2x.
  - 18 port commits landed on main between 8711007 and HEAD with no scoreboard update.
proposed_change:
  files: [.github/workflows/score.yml]
  rationale: >
    Add an additive, non-fatal "Refresh oracle:last-run (Redis)" step after the
    score summary is computed. It writes the freshly computed
    {timestamp, commit, total_sessions, passing, failing, rng_pct, run_url} to
    the same hash schema the seed used, mirroring fortress-nightly's existing
    @redis/client + REDIS_URL publish pattern. It runs after scoring, installs
    only @redis/client just-in-time, guards the require, and exits 0 on any
    error — so it can never change pass/fail or fail the score job.
expected_impact:
  metric: staleness of oracle:last-run vs HEAD
  baseline: 8 days / ~2x pass undercount, refreshed only by manual re-seed
  target: refreshed on every push to main (self-heals; <1 score-run behind)
risks: >
  Depends on the score job's runner having the REDIS_URL secret and cluster
  reachability. If absent, the step logs and skips (non-fatal) — same failure
  mode as today (no refresh), never worse. Does not touch the scorer or frozen
  files.
rollout: direct   # additive, non-behavioural for scoring; cannot regress pass/fail
follow_ups:
  - Confirm secrets.REDIS_URL is configured for the Score workflow (same secret
    fortress-nightly uses).
  - Secondary observation (NOT yet a proposal — likely expected v0 state):
    bandit:global shows total_execs=0, total_corpus_size=0 and every
    bandit:arm:* is at the alpha=1,beta=1,runs=0 init prior — the Pool-D
    fuzzing/bandit loop has never fed. CLAUDE.md frames Pool D as v1; flag for
    confirmation before treating as a defect. Candidate next-iteration probe.
```

## Notes

This is a v0-execution-model gap, not a design flaw: the architecture assumes a
running loop that keeps Redis hot, but in v0 the only thing that seeded
oracle:last-run was init-redis.js. The fix closes the merge→scoreboard edge so
the bug board's freshness (the orchestrator allocates against
idx:unported-fn-blocks) is no longer silently anchored to a stale snapshot.

The fix self-heals on landing: pushing it to main triggers score.yml, which
now writes the current pass count back to oracle:last-run.
