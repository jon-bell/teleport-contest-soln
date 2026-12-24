---
name: project-claude-lane-stale-supervisor-and-verdict-delivery-gap
description: "The claude-lane teardown fix is committed but NOT live (13h-old supervisor runs pre-fix code from memory; `) &` subshells masquerade as restarts in ps), and only bad-brief verdict payloads ever reach a session — redispatch_params/instrument_commission are inert."
metadata: 
  node_type: memory
  type: project
  originSessionId: af178b40-e5ae-42f9-9174-8a609632a0eb
  modified: 2026-07-26T08:18:55.159Z
---

Two compounding claude-lane infrastructure defects, both confirmed 2026-07-26 while
triaging seed0360's THIRD consecutive destroyed run (3 runs, 3 branches deleted).

**1. The teardown fix is committed but not live, and `ps` hides it.**
`907d4f3d` (2026-07-26T02:05:58Z) rewrote `tools/fleet/claude-lane.sh:289-296` to key
teardown on `preserve` instead of `landedLike`. The executing supervisor is PID 2829414,
started Jul 25 18:57:22 — 7h+ earlier. bash parses a function body once at startup, so
the loop runs pre-fix code from memory; `claude-lane-record.mjs` is re-exec'd per call so
it *computes and logs* `preserve:true`, which the live loop structurally cannot honor.
**The trap:** `run_entry` ends with `) &` (claude-lane.sh:298), and a forked subshell
inherits argv — so `ps` shows extra `bash tools/fleet/claude-lane.sh` entries with recent
`lstart` and PPID=2829414 that look exactly like restarts but are dispatch subshells of
the stale parent. Do NOT read "a fresh claude-lane.sh in ps" as "the fix is live";
check the ROOT process (PPID 1) `lstart` against the fix commit time.

**2. Only `bad-brief` payloads reach a session.**
`claude-lane-apply-verdict.mjs` applies `falsified_entry` (ledger), `corrected_brief`
(override file), `instrument_commission` (commission file), `campaign_entry` (campaign
file) — but `redispatch_params` and `rescope_route` are only echoed into the ledger row
(:104), never applied. And `claude-lane-brief.mjs:98` renders prior verdicts as one-line
`ts event outcome model=` labels, dropping `evidence` and `payload` entirely; only the
`bad-brief` override is injected verbatim (:140). Consequence: a `re-dispatch` verdict
carrying `wall=3600` + salvage prerequisites + `warm_start` is structurally inert — the
next dispatch used wall=1800 and a COLD brief again, so the session re-derived the same
xname_armor fix a third time and got wall-killed again mid-chain.

**Why:** together these guarantee an infinite identical-failure loop that reads as
"the target is hard" when it is actually a supervisor defect. seed0360's three runs were
all making real, floor-safe forward progress (the 3rd advanced render-step-diff from
135/136@step74 to 136/140@step136, RNG horizon 136→140, score 36/64 = floor held).

**How to apply:** when a claude-lane target shows repeated `no-result-json-with-work`,
check the supervisor's root-process age and the dangling commits FIRST — `git cat-file -t
<sha from "Deleted branch ... (was <sha>)">` usually still resolves, so salvage with
`git branch salvage/<target>-<sha> <sha>` before anything else. Prefer a verdict class
whose payload is actually applied (`instrument-gap`, `bad-brief`) over `re-dispatch`.
Related: [[project_claude_lane_wall_kill_branch_deletion]],
[[project_lane_health_preflight_landed]], [[project_two_tier_charter_2026_07_24]].
