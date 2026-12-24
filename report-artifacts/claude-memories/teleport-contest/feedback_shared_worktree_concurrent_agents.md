---
name: shared-worktree-concurrent-agents
description: Concurrent agents on the main checkout clobber uncommitted edits — commit each file edit BEFORE any long-running step; oracle runs against silently-reverted files pass without the change
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8b0e400e-951f-4eb9-a885-197696de5d13
---

During the ws7c schema batch (2026-07-13), an agent's uncommitted
`js/struct_reconstructor.js` edit was clobbered mid-batch by concurrent
committers on the same checkout (claude-lane + a recapture agent; 3 foreign
commits landed during the batch). Its first oracle pass silently ran with the
OLD parser and would have shipped wrong verdicts; it caught this only via a
post-oracle sanity check.

**Why:** the main checkout hosts several always-on loops (claude-lane,
integrate-batch, decomposer, porter-feed) that commit/reset files — an
uncommitted edit can be reverted at any time. A validation run against a
silently-reverted file "passes" without the change under test.

**How to apply:** (1) agents doing multi-step harness/tool work in the main
checkout must COMMIT each file edit before starting any long step (build,
recapture, oracle sweep); (2) after any long step, re-verify the edit is
still present (grep the marker) before trusting results computed from it;
(3) truly conflicting work belongs in a git worktree (the recorder-build
agent pattern). Related: [[fleet-run-failure-signatures]].
