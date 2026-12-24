---
name: project_claude_lane_wall_kill_branch_deletion
description: "claude -p buffers its transcript to exit, so a timeout(1) wall kill left a 15-byte log with no RESULT JSON and claude-lane.sh deleted the branch — destroying committed ports"
metadata: 
  node_type: memory
  type: project
  originSessionId: 02bb60d6-58c0-4750-83ee-5fe31539682b
  modified: 2026-07-26T02:13:48.371Z
---

**Fixed 2026-07-26 in `tools/fleet/claude-lane.sh` + `tools/fleet/claude-lane-record.mjs`
(commit 907d4f3d).**

`claude -p` buffers its whole transcript until exit. A `timeout(1)` wall kill (exit 124)
therefore destroys the RESULT JSON **and every other line of output** — the log is
literally 15 bytes, `Execution error`. `claude-lane.sh` keyed its teardown on
`landedLike`, which is derived from that RESULT JSON, so a wall-killed session read as
"did nothing" and hit `git worktree remove` + `git branch -D`.

**Measured cost (both recoverable only because gc had not yet run):**
- `seed0003` b9e95427 — `port(objnam): doname(CORPSE)`
- `seed0004` fc77f066 — 3 commits, 88 insertions across `js/{attrib,cmd,roles}.js`
  (exerper status checks; `set_move_cmd` u.dx/u.dy/u.dz on plain movement keys; C
  `Hello()`-agnostic welcome-line name scrape)

Rescued to `rescue/seed000{3,4}-*`.

**Why: the transcript is disposable; the commits are the work.** So the fix asks *git*,
not the log: `commitCount(worktree)` = `rev-list --count merge-base(origin/main,HEAD)..HEAD`.
Outcome is named `wall-killed-with-work` (exit 124) or `no-result-json-with-work`, the
count + claude exit code go into the ledger and the triage record, and record.mjs emits a
**`preserve`** flag that is deliberately a *different question* from `landedLike`. The
shell keys teardown on `preserve`. Anti-cheat now also runs on salvaged branches, since
they reach the same final-judge.

**How to apply:** verified in both directions before committing (worktree with 3 commits +
empty log + exit 124 ⇒ `preserve:true`; worktree at an ancestor of main ⇒ `preserve:false`)
— follow [[feedback_gate_claims_not_reverified]]. Note the generalizable trap: **any
teardown predicate derived from a process's self-report is unsound against that process
being killed.** Ask the durable side-effect (git, the filesystem, Redis), never the log.
A running `bash` loop keeps its parsed function bodies, so editing `claude-lane.sh`
in place does NOT fix in-flight subshells — restart the loop, or mirror tips into
`refs/lanesnap/*` as a transitional guard.
