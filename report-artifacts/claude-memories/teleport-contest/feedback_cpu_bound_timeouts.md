---
name: reference-cpu-bound-timeouts
description: "User wants long Bash timeouts / background runs for CPU-bound build+fuzz work; don't pre-cancel long commands."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8cfd544d-cf52-48d0-acd5-558c0332514e
---

When work is CPU-bound (NetHack rebuilds, AFL campaigns, full-corpus
capture sweeps, fortress-mutation cold sweeps), use long Bash timeouts
or `run_in_background` rather than short defaults — and do NOT
pre-emptively cancel a long-running command.

**Why:** 2026-05-20, mid-FU-C, the user said verbatim: "allow longer
timeouts now that we are intentionally increasingly cpu bound." Earlier
that session I cancelled a `fortress-mutation` cold sweep at 180s — it
legitimately needed ~10-15 min. Cancelling wasted the work and the
restart cost more than just waiting.

**How to apply:**
- Heavy commands (`make` of nethack-afl, `afl-fuzz`, full 64-session
  capture sweeps, `fortress-mutation` cold matrix regen) take minutes
  to tens of minutes. Run them with `run_in_background: true` (you get
  a completion notification) or a high `timeout` (Bash max 600000ms).
- The fortress-mutation cold sweep is ~10-15 min; warm matrix-lookup
  via check-completeness is ~6s (see FU-B / `last-matrix.json`).
- A 5-min × 6-core AFL campaign is normal; the divergence-scan step is
  the bottleneck (~0.6 entries/s, recorder-bound) — bound it with
  `--scan-limit`.
- Multi-agent dispatch waves (5 concurrent sub-agents) are the
  preferred parallelism; commit per sub-wave as each lands.
