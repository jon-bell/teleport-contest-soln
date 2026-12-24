---
name: feedback_gitignored_captures_destroyed_by_merge
description: "I destroyed 874KB of irreplaceable capture data with `git merge --no-commit` because captures/* is GITIGNORED — git overwrites ignored files silently, the untracked-file guard does NOT fire, and --abort then deletes them."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-29T14:45:26.114Z
---

**2026-07-29. I did this. It is not a hypothetical.**

Running `git merge --no-commit --no-ff feat/afl-ir-exporter` in the main tree
destroyed `tools/equiv-test/captures/in_town.jsonl` (262,618 B, 12 records) and
`free_exclusions.jsonl` (612,172 B, 87 records). Both were untracked, gitignored,
and existed nowhere else. Unrecoverable.

**Why:** `.gitignore:81` excludes `tools/equiv-test/captures/*`. Git treats
IGNORED files as expendable — the familiar *"untracked working tree files would
be overwritten by merge"* guard **does not fire for ignored files**. The merge
silently overwrote them with the branch's versions and staged them; then
`git merge --abort` reset to HEAD, which has no such files, so it DELETED them.

**How to apply:**
- Before ANY git operation (merge, checkout, rebase, stash) in a tree that may
  hold capture data: `cp -a tools/equiv-test/captures /tmp/cap-backup-$(date +%s)`.
- Treat `git merge --no-commit` as **destructive, not a dry run**. To preview a
  merge safely, do it in a throwaway worktree, never in the tree holding the data.
- To find what's at risk: `git status --ignored --porcelain tools/equiv-test/captures/`.
- Commit `c0575e6e` (2026-07-17) deliberately untracked some capture files as
  "other lanes' uncommitted work" — so untracked capture files are a NORMAL,
  expected state here, not leftovers. Do not assume an untracked capture is junk.

**Two aggravating factors worth remembering:**
1. A reviewer explicitly warned me to back these up first. I read the warning and
   ran the merge anyway.
2. The reviewer predicted a hard-fail ("untracked files would be overwritten").
   I tested, saw *"Automatic merge went well"*, and read the ABSENCE of the
   predicted failure as safety — when it was evidence of a WORSE failure mode.
   **A prediction failing does not mean the risk is gone; check what actually
   happened to the data.**

This is the same class as the recorder-crash teardown that `git branch -D`'d four
completed sessions ([[project_claude_lane_recorder_crash_destroys_work]]) — work
destroyed by a tool that considered it expendable. I fixed that one in the
morning and then reproduced it by hand in the evening.

Related: [[project_afl_alive_and_oracle_gates_landed]]
