---
name: stream-stall-guard-v2-false-provider-down
description: "BOTH providers flagging provider-error:unknown on heavy thinking packets = suspect OUR fetch timeout, not the providers; v1 180s total-wall guard killed slow-but-alive streams"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

2026-07-19: seed2200/BOTL ladder churned for hours with `provider-error:unknown`
on BOTH deepseek and glm, tripping deepseekDown/glmDown health flags. Providers
were healthy. Root cause: `withRequestTimeout` v1 in `tools/fleet/src/models.ts`
used a flat 180s TOTAL wall-clock abort armed across the whole streaming body —
thinking-mode generations on 40k+-token packet prompts legitimately stream >3min
and were killed mid-stream by our own client.

**Why:** a total-duration timer cannot distinguish "stalled" from "slow"; the
failure concentrated on heavy packets (not random across traffic), which is the
diagnostic tell vs a real provider outage.

**How to apply:** if both providers show `unknown` errors on the same heavy
packets, check `error:` text in the porter __FLEET_SUMMARY__ first — "exceeded
Nms" = our guard, not them. v2 (landed, commit fleet-infra(models) 2026-07-19):
STREAM_IDLE_MS=180s re-armed per body chunk (real stall detector),
REQUEST_TIMEOUT_MS=900s total backstop, HEADER_TIMEOUT_MS=180s connect guard;
all env-tunable. Test: `tools/fleet/stream-idle-timeout.test.mjs`. dist/ is
gitignored — rebuild with `npm run build` in tools/fleet after src edits.
Related: [[fleet-run-failure-signatures]].
