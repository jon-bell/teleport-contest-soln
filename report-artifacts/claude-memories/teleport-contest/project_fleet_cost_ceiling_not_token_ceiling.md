---
name: project_fleet_cost_ceiling_not_token_ceiling
description: "The fleet's agent budget counted raw tokens as a proxy for money; at 99% cache that killed every run at 45% of its turn cap while spending $0.42 — 59 runs, 0 landings"
metadata: 
  node_type: memory
  type: project
  originSessionId: 02bb60d6-58c0-4750-83ee-5fe31539682b
  modified: 2026-07-26T16:41:40.730Z
---

**Fixed 2026-07-26, commit ca993ce0** (`tools/fleet/src/{telemetry,agent-util}.ts`,
`roles/packet-porter.ts`).

`deriveStopReason` and the SDK limit both used
`usedTok = cost.prompt + cost.completion` as the economy control. That is the wrong
unit. DeepSeek prices a **cache hit 10x under a miss and 30x under an output token**
(`PRICING`, telemetry.ts), and the porter's tool loops run at **99%+ cache**.

MEASURED (`dowear`): killed at `budget-exhausted:totalTokens 8013750/8000000` on
**turn 127 of 284 allowed**, with 7,893,504 of 7,943,510 prompt tokens being cache
hits, having spent **$0.42**. Across 59 consecutive post-outage runs, essentially
every non-trivial one died this way and **none landed** — which read as model
incapability and as an exhausted packet pool. It was neither.

The sizing comment above the limit already said *"ceilings are runaway control, not
economy"* and *"the token ceiling must never bind before the turn cap"*. The intent
was right; its ~40K-tokens/turn assumption was wrong (measured ~62K).

**The fix — money gets its own guard, in dollars.** `telemetry.ts` keeps a running
settled cost and throws `CostCeilingError` at the fetch layer *before* issuing the
next request (requests are sequential per agent); `invokeSafe` already treats a
throw as a graceful stop, and `deriveStopReason` maps it to
`budget-exhausted:cost $x/$y` so `limit-death-scan` re-tunes the right ceiling.
Raw-token limits became true backstops (60M/30M, `FLEET_MAX_TOKENS`), and
`FLEET_MAX_COST_USD` (default 1.5) is the real control.

VERIFIED after shipping: a run reached **48 checks / 208 calls / 17.0M tokens for
$0.80**, stopping on `checks-exhausted` — the honest signal — where the old ceiling
would have killed it at 8M. That is ~3.8x more work per run.

**Second bug found in the same investigation:** the dispatcher-red scan rotated by
`Date.now()/1_800_000` (30 min) while the cron runs `*/10`, so **each fn was picked
three times in a row** (use_defensive 8x, find_defensive/mhitm_ad_drin/mhitm_ad_dcay
3x each). Now `600_000`.

**How to apply / trap for next time.** Selection's `redCount` is a **partial-scan
counter that stops at the first winning candidate** — `tried:1 redCount:1` does NOT
mean only one red packet exists. Misreading it is what first sent me hunting a
non-existent dry pool. And when a fleet looks incapable, check the *unit* of every
limit before concluding anything about the model: see
[[project_deepseek_lands_by_oracle_fitting_uac_capture_gap]] for what it actually
did once the ceiling was right.
