---
name: feedback-validate-instrument-not-porting
description: Project priority — invest heavily in validating instrumentation + AFL loop; do not run porters except to validate findings
metadata: 
  node_type: memory
  type: feedback
  originSessionId: de6a5395-e900-4a6b-8f38-70109e59dcbb
---

The standing priority is to **invest heavily in validating the instrumentation
(per-function sweep oracle + recorder + capture pipeline) and the AFL loop** —
making the signal trustworthy — NOT in porting throughput. A trustworthy
instrument needs both low false-positive AND low false-negative rates (prove it
*catches* injected faults, not just that it stops crying wolf) and must be
un-gameable (anti-cheat).

**Do NOT spin up porter agents** to fix functions for leaderboard gain. Porters
are allowed ONLY as **validation probes**: spawn one against a *specific*
instrument finding to confirm it's real and end-to-end actionable (instrument
flags → port resolves → sweep confirms clean under gates). The outcome is a
trust signal about the instrument, not a port to ship.

**Why:** the user directed this explicitly, and it matches the project thesis
("the leverage is the testing instrument, not raw porting hours"). The
2026-06-08 full sweep found 19/19 "divergences" were instrument artifacts — the
instrument was untrustworthy, which is exactly what to fix first.

**How to apply:** the approved plan (`~/.claude/plans/glistening-coalescing-robin.md`)
has tracks V1 (kill false positives), V2 (prove sensitivity via fault injection
+ anti-cheat), V3 (recorder/capture/dedup fidelity), V4 (AFL loop health), V5
(validation-only porters, ≤2). See [[feedback-orchestrate-via-own-subagents]] and
[[project-sweep-oracle-state]].
