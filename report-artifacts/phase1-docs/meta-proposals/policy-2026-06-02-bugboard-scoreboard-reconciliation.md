# Policy proposal — 2026-06-02 — bug-board ↔ scoreboard reconciliation

```yaml
proposal_id: policy-2026-06-02-bugboard-scoreboard-reconciliation
cadence: daily
pattern: >
  The bug board accumulates phantom blockers: a bugboard:* entry is filed when
  a session diverges, but nothing retires it when that session later flips to
  PASS. On 2026-06-02 the scored oracle reported 18/64, yet EVERY session with a
  landed PASS# commit in the prior 7 days was still listed as an active
  blocker. Root cause is structural: oracle:last-run stores only aggregate
  passing/failing COUNTS — there is no per-session pass/fail set in Redis — so
  even a correct reconciliation job cannot know which entries to retire. The
  existing tools/redis-freshness.mjs monitors only the AGE of the oldest entry,
  never the passing-set mismatch. Net effect: the orchestrator's allocator and
  any porter who picks one of these roots spends capacity on a divergence that
  no longer exists, and the recorded "first divergence" for a passing session
  is treated as live — a quiet Cardinal Rule 3 violation (debugging a ghost).
evidence:
  - oracle:last-run @ 2026-06-02T02:01Z = 18/64 passing; newest bugboard:*
    updated_at = 2026-05-26 (7d stale); 8 entries 16d stale (2026-05-17).
  - 7 now-passing sessions still listed as ACTIVE blockers:
      seed0001 (PASS#13) -> safe_teleds(teleport.c:737)
      seed0070 (PASS#15) -> gethungry(eat.c:3191)
      seed1050 (PASS#17) -> m_move(monmove.c:1987)
      seed1337 (PASS#10) -> corpse_chance(mon.c:3235)
      seed1500 (PASS#18) -> obj_resists(zap.c:1469)
      seed1800 (PASS#16) -> getrumor(rumors.c:151)
      seed1900 (PASS#12) -> zapyourself(zap.c:2727)
  - oracle:last-run hash fields = [total_sessions, run_url, rng_pct, note,
    commit, timestamp, passing, failing] — no per-session set exists, so the
    staleness is guaranteed by the schema, not a one-off missed refresh.
proposed_change:
  files:
    - docs/GATES.md                      # new "Bug-board <-> scoreboard reconciliation gate" section
    - .claude/skills/triage/SKILL.md     # new edge case + deny-list hard rule
  rationale: >
    Two coupled requirements against one root cause (per the meta
    "multiple symptoms, one root cause -> one proposal" rule):
    (1) the scoring workflow must emit a per-session passing set
        (oracle:last-run.passing_sessions JSON array, or a scoreboard:passing
        SET) stamped with the same commit+timestamp; and
    (2) a read-only --gate reconciliation check (wired into fortress-nightly.yml
        beside redis-freshness, and as a post-merge orchestrator re-eval) that
        retires any active bugboard entry whose every session is in the scored
        passing set. Triage gets a hard rule to reconcile before filing/routing.
    Retirement marks `resolved`, never DEL (audit trail; a regression re-files a
    fresh entry with the CURRENT first divergence — the correct Rule-3 root).
expected_impact:
  metric: "phantom bug-board entries (active entries whose sessions all PASS on the scored oracle)"
  baseline: ">=7 (2026-06-02, every recent PASS still listed)"
  target: "0 (gate exits 1 if any phantom entry is active)"
  secondary: "orchestrator porter-allocations against already-passing sessions -> 0"
risks: >
  Low. The check retires an entry only when the SCORED oracle says every blocked
  session passes, so it cannot be fooled by a local/unpushed PASS (those are not
  in the scored set). A session that fully passes has, by definition, no first
  divergence, so retiring its entries is correct; if it regresses later the
  oracle re-files. The only real dependency is the harness emitting
  passing_sessions; until then triage reconciles manually (documented interim
  rule) and flags the missing field to the orchestrator. No port/frozen/src code
  is touched.
rollout: direct
rollout_justification: >
  No A/B is meaningful here. (1) The triage charter change is a Cardinal-Rule-3
  reinforcement — "do not chase a divergence that no longer exists" is strictly
  correct, not a behavior trade-off to measure. (2) The new gate is additive and
  read-only — it catches a phantom-entry condition, it does not change agent
  reasoning, so there is no treatment effect to split-test. Per the meta charter,
  cardinal-rule reinforcements and additive gates qualify for direct rollout.
follow_ups:
  - HARNESS task: scoring workflow (score.yml / the oracle:last-run writer)
    emits `passing_sessions` (and/or `scoreboard:passing` SET) stamped with the
    run commit+timestamp.
  - ORCHESTRATOR/HARNESS task: implement the reconciliation --gate (read-only,
    exit 1 on any active phantom entry); wire into fortress-nightly.yml beside
    redis-freshness and into post-merge re-evaluation.
cross_reference:
  - meta/proposals/infra-2026-05-29-redis-freshness-probe.md  # age monitor; this adds the correctness/passing-set dimension it does not cover
  - feedback_redis_single_source_of_truth (auto-memory)        # intra-Redis: bugboard must be reconciled with oracle:last-run, the scored source of truth
```

## Why this is meta's lane (not an ops one-off)

The instinct is to read "the bug board is stale" as "a refresh job didn't
run." It is not. `oracle:last-run` has no per-session verdict field, so no
refresh job *can* reconcile the board — the staleness is baked into the
schema. That makes it a policy/instrument gap (meta's lane): the fix is a
scoreboard-schema requirement + a reconciliation gate + a triage charter
rule, with the implementation handed to harness/orchestrator as follow-up
tasks. Meta proposes the spec and the rule; it does not write the tool or the
schema emitter (those are tools/** and the scoring workflow, owned by
harness/orchestrator).

## Verification done before filing

- Redis live read (via `tools/redis-config.mjs connectRedis`): dumped all 36
  `bugboard:*` entries with `updated_at` ages and the `oracle:last-run` hash.
- Cross-referenced bug-board `sessions` lists against `PASS#` commits landed
  in the last 7 days (`git log --all --since=2026-05-25 | grep PASS#`).
- Confirmed `oracle:last-run` exposes no per-session field
  (`HKEYS oracle:last-run`), and that `tools/redis-freshness.mjs` checks
  bug-board *age* only (stale >=7d / critical >=21d), with no passing-set
  reconciliation anywhere in `tools/`.
