---
name: project_auto_allocation_bandit
description: Cross-role task-allocation bandit is BOOTSTRAPPED (66 arms in Redis) and verified; enable per-run with ORCH_CROSS_ROLE_BANDIT=1. The implementation was already built; only seeding+enabling was missing.
metadata: 
  node_type: memory
  type: project
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

The orchestrator-level auto-allocation bandit (`tools/orchestrator/cross-role-bandit.mjs`,
334 lines, Thompson+UCB, commit `468830b`) was fully built but unbootstrapped and
flag-gated off. Set up on 2026-05-29:

- **Arms seeded:** 66 = 22 functions × 3 tiers (`top`/`mid`/`low`), key
  `bandit:cross-role:arm:<role>:<fn>:<tier>`, role `port_function`. Seeded via
  `cross-role-arms-init.mjs --functions <list>` where the list came from Redis
  `idx:unported-fn-blocks` (NOT the stale `--from-bugboard` file — see [[feedback_redis_single_source_of_truth]]).
- **Verified:** `selectArm` over the live eligible set = 0 nulls, all 22 fns reachable,
  ~uniform cold-start (Beta(1,1)+UCB). `cross-role-bandit.test.mjs` = 14/14.
- **Enable:** `ORCH_CROSS_ROLE_BANDIT=1 node tools/orchestrator/index.js`. The flag is a
  module-const read at import, so it MUST be in the launch env (`secrets.env` loads too
  late). State recorded in Redis `orchestrator:config`.

**How it routes:** the bandit picks WHICH function (arm = role×fn×tier); `buildTask`
decides port-vs-investigate from classification/`next_role`. So a `port_function` arm
can still yield an `investigate_miscall` task (confirmed: dry-run on next_ident →
`investigate-next_ident-...`). This matters because ~41/44 divergence groups are OFFSET
(investigator), per stub-finder — see [[project_perturn_stub_root]].

**Reward:** on merge, `{0, 0.5, 1}` via validate status (1=unblocked≥1 session, 0.5=depth-only
merge, 0=fail); decay 0.99/loop toward prior. Finer `sessions/cluster-min` denominator
still deferred to a commit-protocol.js change.

Baseline when set up: **9/64** (`oracle:last-run`, commit da22256). Bug board: 23 entries,
distfleeck #1 (13 effective, was 14 — seed0100 now passes).
