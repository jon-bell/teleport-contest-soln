---
name: feedback_redis_connection
description: "Redis is UP on the cluster and reachable from the dev VM directly; don't assume \"Redis down\" — pinging 127.0.0.1 is the operator error."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: a37d90ee-94d1-4d2d-9c2b-1302d1b51d11
---

Redis runs at `redis-master.teleport.svc.cluster.local:6379` and the cluster
DNS **resolves from the dev VM directly** — no `kubectl port-forward` needed.
A plain `redis-cli ping` against `127.0.0.1:6379` fails (Connection refused)
and has been repeatedly mis-read as "Redis is down / BANDIT_UNINITIALIZED".

**Why:** The default host is the cluster DNS, not localhost, and auth requires
a password. `127.0.0.1` with no `-a` always refuses.

**How to apply:** Connect via the project resolver, not a bare ping:
`source ~/.config/teleport/secrets.env` then
`redis-cli -h redis-master.teleport.svc.cluster.local -p 6379 -a "$REDIS_PASSWORD" --no-auth-warning ping` → `PONG`.
In node use `tools/redis-config.mjs` (`loadSecretsEnv()` + `resolveRedisConfig()` / `connectRedis()`).
Note: `bandit:orchestrator` / `bandit:cross-role:*` genuinely ARE absent (only
6 Pool-D mutator arms exist, `total_execs=0`), so that alarm is real even when
Redis is up — but verify the connection before declaring the bandit down.
Related: [[project_bugboard_state]].
