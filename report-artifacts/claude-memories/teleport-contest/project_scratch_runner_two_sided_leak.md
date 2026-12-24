---
name: project-scratch-runner-two-sided-leak
description: "spawnSync timeout: is PARENT-enforced so it cannot stop orphan burners; the child-side guard must be a worker thread because instrument replays are synchronous"
metadata: 
  node_type: memory
  type: project
  originSessionId: 289ba594-afd2-4c72-bc3b-afdab04b7e0e
  modified: 2026-07-26T06:50:43.390Z
---

The 3-day claude-lane starvation outage (see [[project-lane-health-preflight-landed]])
had TWO independent leak halves in the shared scratch-runner idiom, and fixing
only one leaves the outage in place.

- **LEAK A** — child hangs, parent blocks forever. 204 measured spawnSync
  parents in state `Sl`, TIME=00:00:00, zero live children. Burn no CPU, hold
  PIDs/RSS. Fixed by `timeout:` + `killSignal:'SIGKILL'`.
- **LEAK B** — parent killed, child reparents to PID 1 and pins a core. 7
  measured burners, ~3.1 CPU-hours, oldest 88.3h. **`timeout:` CANNOT fix this**
  — it is enforced by the parent, so killing the parent kills the timer while
  the child runs on. In-tree proof: `tools/lib/keystone-instrument.mjs` carried
  `timeout`+`killSignal` all along and `ki-runner` still produced 2 of the 7
  burners.

**Why:** the seed0209 instrument-gap commission prescribed "add `timeout:` to
35 call sites", which would have fixed half the outage and looked done. The
TIMEOUT_ONLY class is the trap.

**How to apply:** use `runScratchRunner()` from `tools/lib/scratch.mjs` (both
halves + `finally` cleanup + typed `ScratchRunnerTimeout`). The child-side
orphan guard MUST be a **worker thread**, not `setInterval` — these runners do
a long synchronous replay and never yield, so a timer watchdog can never fire
and is silently vacuous. Canary C5 in
`tools/scratch-runner-lifecycle-audit.mjs` asserts the timer form still leaks,
so the design choice stays proven rather than cargo-culted. `process.ppid` is
live on Linux (measured -> 1 within ~1ms of parent death, readable from inside
a tight sync loop). Gate-0 subsystem `runner-lifecycle`; ratchet baseline
`tools/lib/scratch-runner-baseline.json` may only SHRINK (36 sites remain, each
a mechanical Tier-1 packet).
