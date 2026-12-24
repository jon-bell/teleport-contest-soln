---
name: project-unpushed-commits-died-recovery-via-file-history
description: "13 unpushed commits died with a replaced dev box; recovery came from ~/.claude/file-history + the session transcript, but newest-snapshot and replayed-edits both silently corrupt"
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-09T20:14:23.328Z
---

On 2026-08-09 the dev box was replaced and **13 commits that existed only
locally were lost** — absent from the object store, the reflog, and origin.
Image recovery was a dead end: the `fleet-acquire` Deployment still named the
exact spec I wanted, but its digest was `NotFound` because the **v28 tag had
been reused** by a later build and the original garbage-collected.

**Two recovery corpora, both content-exact, neither a reconstruction from memory:**

1. `~/.claude/file-history/<session-id>/<hash>@v<N>` on cephfs — every file
   version the session wrote. Survives the box because cephfs is shared.
2. The session transcript `~/.claude/projects/<proj>/<session>.jsonl` — every
   `Write` tool call carries the **full file body**, every `Edit` its exact
   old/new strings. This is the ONLY source for files created after the last
   snapshot. Replay writes-then-edits in order.

**Three traps, each of which silently corrupts:**

- **The newest version is frequently the REVERT.** A box restore writes a final
  version of each file holding reverted content: `validrate.mk` went
  817 -> 1070 -> 817 B. Take the newest version that still *contains* a marker
  from the work, not simply the highest `@vN`.
- **Markers collide across files.** Matching on a distinctive string alone
  mis-assigned `chargen-sweep.mjs` to a 36 KB `mutator.c` snapshot. Group
  snapshots by the path each file declares in its **own** header; report
  anything unconfirmed rather than writing it.
- **A replayed `Edit` can match a NON-UNIQUE location.** One spliced a later
  chunk of `build-recorder-multi-auto.sh` into the middle, truncating a regex
  and duplicating a heredoc terminator. `bash -n` caught it. Always re-verify
  replayed output by *running* it.

**Restoring a snapshot wholesale can revert someone else's work.** Two files
predated main's clang switch; restoring them would have undone it silently
(`grep -c 'needs clang'` -> 0). Correct move: replay only *my* edits onto
current HEAD and hand-merge the collisions.

**Why:** the loss was entirely self-inflicted — the work was committed but never
pushed, so a routine box replacement destroyed weeks of instrument work. The
recovery corpora exist by default and cost nothing until needed.

**How to apply:** push every commit immediately; never let local-only commits
accumulate. If a box is lost, recover from file-history first and the transcript
second, verify each restored file by executing it (`node --check`, `bash -n`,
compile, run the suite), and treat any restore that *removes* lines from HEAD as
a suspected revert until proven otherwise. Related:
[[project-orphaned-loop-fixes-never-reached-main]],
[[feedback-gitignored-captures-destroyed-by-merge]].
