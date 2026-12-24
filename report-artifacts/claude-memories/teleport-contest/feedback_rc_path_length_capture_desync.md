---
name: rc-path-length-capture-desync
description: "NetHack rejects rc paths >~128 chars → silent random-character desync in recapture; keep --out short (root cause of \"worktree recapture stalls\" lore)"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: d84b93a0-e1ac-4cb7-939b-17313681b104
---

Recapture runs whose `--out` directory is deep produce a `work-<stem>/nethackrc.txt` path longer than ~128 chars; NetHack prints "nethackrc file name … too long; using default", IGNORES the rc, rolls a RANDOM character, and every session desyncs at dlvl 1 — the capture completes "successfully" but is garbage (61/64 sessions maxDlvl≤2 signature). Found + documented by the 2026-07-16 harness-unpark batch (commit ad8be1df) via single-session repro + RNG-log diff.

**Why:** this — not worktrees per se — is almost certainly the mechanism behind the recurring "recapture from worktrees silently stalls/shallows" observations (worktree paths are long).

**How to apply:** always run recaptures with a SHORT `--out` path (e.g. /tmp/rc0716, not a nested worktree dir). Sanity-check every recapture with the maxDlvl histogram before shipping fixtures (healthy corpus: maxDlvl ~29, ~1017 distinct fns); a dlvl≤2-dominated recapture = rc rejected. A capture path-length guard in the recapture tooling is a worthwhile future silent-skip fix (class 10 + class 6).

Related: [[process-audit-2026-07-16-fixes]], [[shared-worktree-concurrent-agents]]
