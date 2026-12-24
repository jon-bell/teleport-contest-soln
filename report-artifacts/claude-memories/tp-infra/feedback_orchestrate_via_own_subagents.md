---
name: feedback-orchestrate-via-own-subagents
description: "How to run the agent fleet — use Claude Code's own sub-agents, never the claude CLI / repo orchestrator"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: de6a5395-e900-4a6b-8f38-70109e59dcbb
---

When asked to "manage a fleet of agents," orchestrate with **Claude Code's own
sub-agents via the `Agent` tool** (`model:"opus"`, `isolation:"worktree"`,
`run_in_background:true`, iterate with `SendMessage`). I act as the orchestrator
loop myself and serialize merges (review each worktree diff, run gates, merge).

**Do NOT** invoke `claude` on the CLI, and **do NOT** use the repo's
`tools/orchestrator/index.js` + its `claude-code` backend (which spawns
`claude --print` subprocesses) or its Redis merge-lock.

**Why:** the user explicitly rejected CLI-spawned agents twice; they want the
native sub-agent path. It's also simpler — worktree isolation replaces the
distributed merge-lock, and there's a single orchestrator (me) so merges
serialize without coordination.

**How to apply:** roles (harness/porter/triage/reviewer/test) are *prompted
personas* over `general-purpose` agents, each pointed at its
`.claude/skills/<role>/SKILL.md`; self-cap ≤6 concurrent. See
[[feedback-validate-instrument-not-porting]] and [[project-sweep-oracle-state]].

**Operational gotchas learned 2026-06-09 (fleet of 8 run):**
- Background-agent completions REBIND the supervisor shell's cwd to that
  agent's worktree → two near-miss wrong-branch merges. Always `git -C
  /home/researcher/tp-infra ...` / absolute paths; never trust cwd.
- Worktree isolation is leaky in practice: one agent committed straight onto
  the base branch from its worktree, another switched the MAIN repo's checked-out
  branch. Tell agents explicitly "commit on your worktree branch, do NOT touch
  the main checkout", and verify `git worktree list` + branch tips before merging.
- `SendMessage` does NOT exist in this environment despite the Agent-tool docs;
  to continue a dead agent's work, spawn a fresh agent WITHOUT isolation pointed
  at the old worktree path (files survive; context doesn't).
- Account session-limit kills the whole fleet at once mid-flight (agents die with
  70-120 tool calls done). Salvage = check each worktree for commits + dirty
  files; most work survives. Have agents commit EARLY and per-item.
- A parallel human/agent session may be editing the MAIN tree concurrently
  (staged changes block merges). Don't stash others' work; wait for their commit.
