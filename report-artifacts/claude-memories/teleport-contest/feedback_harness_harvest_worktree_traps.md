---
name: harness-harvest-worktree-traps
description: "Two traps when running a doapply/dispatcher capture-harvest agent in a fresh worktree — the recorder needs an empty ./sysconf in CWD, and git add -A sweeps in concurrently-landed lane work; extract harvest files only."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

Learned 2026-07-20 running a doapply dispatcher-capture harvest agent (added
registry rows use_royal_jelly/use_stone via targeted fanout-capture → registry-fill
→ gen-port-tasks; landed 167fce7b).

**Trap 1 — recorder needs `./sysconf` in CWD.** `recorder-capture-doapply` (and
likely other recorders) exit 1 with 0 captures if an empty `./sysconf` file is
absent from the working directory. It's a gitignored build artifact, so a FRESH
worktree lacks it and the harvest silently produces nothing until diagnosed.
**Fix:** `touch ./sysconf` in the worktree before any recorder run.

**Trap 2 — git add -A sweeps in concurrently-landed lane work.** The harvest
agent's branch (off origin/main) picked up dodown decomposer files that the
decomposer lane landed to main independently while the agent ran; a blanket
`git add -A` committed the agent's stale copies of them. **Fix at gate time:**
never merge the whole harvest branch — `git checkout <branch> -- <the specific
harvest files>` onto current origin/main and land only those (dispatcher-handlers.json,
the doapply-red-*.jsonl canaries, the port-*.yaml packets). Same class as
[[feedback_shared_worktree_concurrent_agents]].

**Registry-fill sub-note:** `registry-fill --fill` SKIPs an otyp not in its
registry-derived otyp map ("otyp unresolved") even with valid records — e.g.
FLINT/473 for use_stone. Hand-adding the row (mirroring the tool's `newRow`
shape verbatim, in the permitted dispatcher-handlers.json) is acceptable IFF the
oracle validates the otyp by locating the item in the reconstructed invent.
rng-free doapply handlers RED on `MISSING display.botl` (the sibling ported
TIN_WHISTLE case sets disp.botl=1) — an accepted gate; the tool minted
use_royal_jelly under it. Related: [[index_decomposed_diagnoses]] (use_whip
screen-blind), [[project_harness_commission_execution_bottleneck]].
