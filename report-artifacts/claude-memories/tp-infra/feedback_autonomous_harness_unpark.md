---
name: feedback-autonomous-harness-unpark
description: Standing authorization to run harness-unpark + porting waves fully autonomously on a dedicated 200-CPU box; no GO for recapture spend
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 86a9ca16-c055-4060-99a3-5d1ce0f012f4
---

User granted (2026-06-11) a **standing authorization**: the wave-supervisor
decides AND executes harness-unpark batches autonomously — recorder rebuild +
full recapture included — with **no human GO**. This machine is now
**exclusive** — 64 logical CPUs but a **~32-core cgroup CFS quota** and **128 GB**
(runc exposes the host's CPUs/mem in /proc, so size parallelism to the cgroup,
not `nproc`/`free`); it's a **multi-day project** and autonomy is the accelerant.

**Why:** the per-batch recapture compute spend was the only thing I was pausing
for; the user removed that gate to keep the loop continuous.

**How to apply:**
- On a `/loop /wave-supervisor` (or any "continue the waves"), do NOT stop to
  ask for GO on harness batches or M-tier — proceed, document in the ledger.
- Self-trigger harness-unpark proactively when usable-module diversity is low
  (porter-wave throughput is capped at one spawn per `target_js_file`), not
  only on a >30% park-rate.
- Recapture `--parallel 64` to `/scratch`; batch as many provable gaps per
  rebuild as possible (recapture is the expensive shared step).
- Only hard stops: the score floor and the irreversible-action escalations.
- Codified in [[project-wsv-campaign-verdict]], CLAUDE.md autonomy section, and
  the wave-supervisor + harness-unpark SKILLs. See also
  [[feedback-validate-instrument-not-porting]] (harness-unpark IS the high-value
  instrument work) and [[feedback-orchestrate-via-own-subagents]] (BUT recapture
  is MAIN-TREE-ONLY — harness batches run in the main session, not a worktree
  sub-agent).
