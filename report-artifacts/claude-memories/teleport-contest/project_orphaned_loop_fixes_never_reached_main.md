---
name: project_orphaned_loop_fixes_never_reached_main
description: "\"Committed but not live\" was never stale processes — 5 lane-health/leak fixes existed ONLY on unmerged claude-lane branches. The loop's own repairs were eaten by the loop's integration gap. Also: cherry-picking one commit of a dependency stack breaks 4 instruments."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T04:06:42.015Z
---

**MEASURED 2026-07-28.** Five commits that fix lane-health, teardown proc
reaping, the scratch-runner leak, orphan-commit rescue, and the
preserve-teardown guarantee were **not ancestors of HEAD** — each lived only on
its own `claude-lane/*` proposal branch. `grep health|reap|preflight|integrity
tools/fleet/claude-lane.sh` → zero hits; `runScratchRunner` did not exist in the
tree.

So the earlier note that the teardown fix was "committed but not live, a 13h-old
supervisor running pre-fix code from memory" was **the wrong diagnosis**: it was
never on main at all. Prefer this explanation for any future
"fix exists but isn't running" — **check `git merge-base --is-ancestor <sha>
HEAD` before theorising about stale processes.** The loop's own repairs are
subject to the same integration gap as its ports, and nobody was judging them.

Cherry-picked to main 2026-07-28 (`4e5cbb2e`, `670c56d5`, `0b288a96`,
`2f1bc445`, `ca51b18c`, `77b5addc`, `8b267ac7`, `3f5a52e2`). Registry now holds
`lane-health`, `runner-lifecycle`, `lane-work-integrity` (75 subsystems). All
canaries re-run green, incl. the 4 negative controls of
`scratch-runner-lifecycle-audit --self-test` and the synthetic-fault direction
of `preserve-teardown-canary`.

**TRAP — dependency-ordered stacks.** The audit recommended picking `3b9412ce`
(migrate the 4 leak producers) alone. That commit imports `runScratchRunner`
from `tools/lib/scratch.mjs`, which **did not exist on main** — picking it alone
would have broken 4 instruments on import, including
`tools/input-consumption-diff.mjs`, the one that fires on 21/28 failing sessions.
The real unit was a **4-commit stack** on one branch: `2a6310ae` (containment) →
`43f33ae2` (audit + ratchet) → `3b9412ce` (migration) → `72e5d876` (Gate-0
registration). **Before cherry-picking a proposal commit, check whether its
branch carries earlier commits it depends on, and verify every symbol it imports
exists on main.**

**A ratchet can lie.** HEAD's `tools/lib/scratch-runner-baseline.json` listed
`hero-cursor-diff.mjs` as migrated while HEAD's actual `hero-cursor-diff.mjs`
still did `spawnSync` + a repo-root `.hcd-runner-*` temp file. The ratchet file
had been shrunk without the migration, so the audit would report clean over live
leak producers. Verify a ratchet against the code it claims to describe.

Related: [[project_tier2_bottleneck_is_integration_not_porting]],
[[project_claude_lane_recorder_crash_destroys_work]],
[[project_lane_health_preflight_landed]],
[[project_scratch_runner_two_sided_leak]]
