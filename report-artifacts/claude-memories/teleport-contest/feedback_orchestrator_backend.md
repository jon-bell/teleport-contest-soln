---
name: Orchestrator porter backend = hermes/deepseek-v4-flash
description: For orchestrator-debug porter spawns in this repo, default to PORTER_BACKEND=hermes with HERMES_MODEL=deepseek/deepseek-v4-flash; do not propose cursor-cli/cursor-sdk as the default backend
type: feedback
originSessionId: 2bae059c-b627-4162-b6c2-ec20c61f85c9
---
For orchestrator(-debug) porter spawns: default to `PORTER_BACKEND=hermes` with `HERMES_MODEL=deepseek/deepseek-v4-flash` (the default Hermes model). Do not propose cursor-cli or cursor-sdk as the default, even when a recent hermes run failed on a transient infra error like OpenRouter HTTP 429.

**Why:** User explicitly corrected this on 2026-05-04 after I proposed cursor-cli because the prior hermes run hit a 429. The 429 is a transient OpenRouter rate-limit, not a reason to switch backends — retry hermes instead. The user has a standing preference for the hermes/deepseek path for this fleet.

**How to apply:** When building an orchestrator-debug approval packet, set `PORTER_BACKEND=hermes` and (if naming a model explicitly) `HERMES_MODEL=deepseek/deepseek-v4-flash`. Only suggest a different backend if the user asks, or if hermes is genuinely unavailable (e.g. `hermes --version` fails). On a recent hermes 429, retry hermes — do not silently swap to cursor.
