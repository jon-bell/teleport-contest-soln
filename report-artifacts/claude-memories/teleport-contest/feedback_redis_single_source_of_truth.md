---
name: feedback_redis_single_source_of_truth
description: "User directive — Redis is the single source of truth; never schedule/seed from stale local shadow files (dashboard state.json, .state-diff-bugboard.json)."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

User directive (2026-05-29): "Let's just use redis as single source of truth."

**Why:** Local shadow files drift from the live state and cause wrong decisions.
This session: the orchestrator dashboard `tools/dashboard/state.json` was a stale
mid-run snapshot (claimed HEAD `f4c58f0` / "36 ahead of origin" while main was
`da22256` == origin, 9/64); and `cross-role-arms-init --from-bugboard` reads a
531-byte `.state-diff-bugboard.json` last touched 2026-05-20 (9 days stale) instead
of the 23-entry Redis `bugboard:*`.

**How to apply:**
- Ground every orchestrator decision in Redis: `oracle:last-run` (authoritative
  pass count), `bugboard:*`, `idx:unported-fn-blocks`, `bandit:cross-role:arm:*`,
  `orchestrator:config`, `agent:active:*`.
- When seeding bandit arms, derive the fn list from `idx:unported-fn-blocks`
  (Redis), NOT `--from-bugboard` (stale file). See [[project_auto_allocation_bandit]].
- Don't hand-edit the dashboard JSON to "fix" it — that perpetuates shadow state.
  It should be regenerated from Redis. Cross-check `oracle:last-run` against a fresh
  `bash frozen/score.sh` when in doubt (they agreed at 9/64 this session).
- Two code gaps to fix via meta/tooling (not orchestrator-authored): `--from-bugboard`
  should read Redis; `ORCH_CROSS_ROLE_BANDIT` module-const reads `process.env` at
  import before `loadSecretsEnv()` runs, so the flag must be in the launch env.
