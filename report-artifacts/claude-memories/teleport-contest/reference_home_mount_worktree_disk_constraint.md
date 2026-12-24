---
name: reference_home_mount_worktree_disk_constraint
description: "/home/researcher is a separate 98G rbd mount (~85% full, ~10-16G free) — agent worktrees (.claude/worktrees, ~5.5G each) live there, so max ~2 concurrent worktree-isolated agents; the 917G /tmp/decomposer-lane-wt leak is on the OVERLAY not this mount, so don't rm it to fix worktree ENOSPC"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 2132831f-35dd-4795-8d14-4f64af8160bb
---

**Worktree ENOSPC is the /home mount, NOT the overlay.** Discovered 2026-07-24 when 3
parallel `Agent` calls with `isolation: worktree` all failed "No space left on device".

- `/home/researcher` = a SEPARATE mount `/dev/rbd15`, **98G total, ~85% full, only ~10-16G
  free**. `.claude/worktrees/agent-*` (each a full repo checkout, **~5.5G**) live HERE.
  → 3 concurrent worktrees = ~16.5G > free space → ENOSPC. **Cap parallel worktree-isolated
  agents at ~2** (verify `df -h /home/researcher` first; ONE worktree always fits).
- The overlay `/` is 1.6T / ~341G free — NOT the constraint. `df -h /` looks healthy and
  MISLEADS; always check `df -h /home/researcher` for worktree headroom.
- **`/tmp/decomposer-lane-wt` (917G, ~169 leaked stale fleet worktrees, 2-10d old, 0 live
  procs) is on the OVERLAY, so deleting it does NOT fix worktree ENOSPC** on /home. It is
  fleet-owned shared scratch — the auto-mode classifier (correctly) DENIES a wildcard
  `rm -rf /tmp/decomposer-lane-wt/*`; do NOT try to work around it. If that leak ever needs
  clearing (overlay pressure), escalate to the user for explicit authorization.
- **Reclaim /home headroom the git-native way:** `git worktree remove --force
  .claude/worktrees/agent-<id>` for FINISHED agent worktrees (mine, safe) + `git worktree
  prune`. Each reclaims ~5.5G. Always clean up finished agent worktrees promptly.
- `rm -rf` on a worktree dir loses only the working copy; branches/commits persist in the
  shared `.git` object store (no data loss) — but the classifier still gates shared-path
  wildcards.

Also: the cheap fleet writes to the overlay /tmp + S3 (NOT /home/researcher), so /home
pressure constrains only the supervisor's claude-lane agent worktrees, not the fleet.
Related: [[feedback_porter_isolation]], [[feedback_cpu_bound_timeouts]].
