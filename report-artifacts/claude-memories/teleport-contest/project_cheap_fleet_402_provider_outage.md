---
name: project_cheap_fleet_402_provider_outage
description: Tier-1 cheap fleet has produced ZERO landings since 2026-07-23 09:07Z because BOTH model providers are out of credit (402); cron kept firing so it looked alive
metadata: 
  node_type: memory
  type: project
  originSessionId: 02bb60d6-58c0-4750-83ee-5fe31539682b
  modified: 2026-07-26T02:13:12.266Z
---

**Measured 2026-07-26.** The in-cluster cheap fleet (Tier 1) had landed **nothing for
~69 hours**: last `landed=true` proposal record was **2026-07-23 09:07Z**. Cause is not
model capability — it is **billing**:

- DeepSeek (`api.deepseek.com`, `DEEPSEEK_API_KEY`): `is_available:false`,
  `total_balance:"-0.03"` USD.
- OpenRouter (GLM-5.2 route, `OPENROUTER_API_KEY`): `total_credits 450` vs
  `total_usage 450.13` — overdrawn.

Every `fleet-packet-porter` (*/10) and `fleet-keystone-porter` (:15,:45) run since has
exited `"error":"402 Insufficient Balance"`, `"stop_reason":"provider-error:402"`.

**Why: How to check.**
```
curl -s https://api.deepseek.com/user/balance   -H "Authorization: Bearer $DEEPSEEK_API_KEY"
curl -s https://openrouter.ai/api/v1/credits    -H "Authorization: Bearer $OPENROUTER_API_KEY"
```

**How to apply:** A dead cheap fleet is INVISIBLE from the outside — the CronJobs still
report `Complete`, pods still write `fleet:proposal:packet:*` records every 10 min, and
S3 artifacts still upload. Only the `landed` field and the buried `error` string show it.
Do not read "the cheap fleet has limitations" from a landing-rate collapse without first
checking provider balance: from 07-23 onward the observed Tier-1 landing rate was zero
for a **financial** reason, which contaminates any capability comparison over that window
(including the [[project_two_tier_charter_2026_07_24]] routing evidence and the
oracle-panel A/B baseline of 20.8%, which was computed over 2684 PRE-outage rows and is
therefore still valid).

**Missing instrument (the real lesson):** nothing alerts on this. The fleet needs a
provider-health probe that fails the cron loudly — a run of N consecutive
`landed=false` with a `provider-error:*` stop_reason should page, not accumulate.
Related: [[project_process_audit_2026_07_21]] already recorded an OpenRouter 402 →
`glmDown` guard; the guard degrades gracefully instead of escalating, which is exactly
how a 3-day outage stays silent.
