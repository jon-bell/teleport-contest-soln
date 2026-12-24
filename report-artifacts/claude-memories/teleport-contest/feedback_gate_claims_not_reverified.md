---
name: feedback-gate-claims-not-reverified
description: "A commit message's \"gate is N/M\" claim can go stale or be wrong — re-run the actual gate command before trusting it or building on top of it"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 6c7fc3bc-35ad-4bb7-871a-f8c83394cb49
---

Don't trust a commit message's numeric gate claim (e.g. "tut-1 85/114",
"Arc-strt 22->33") as current truth — always re-run the actual gate command
first when it matters for a new task.

**Why**: In [[project_contents_trampoline_keystone_spec]], commit b7a1b241
(2026-07-08) claimed "tut-1 85/114" and the very next relevant commit
(393a438c, 2026-07-09) claimed "tut-1 85 held" — but running
`node tools/lspo-assembly-diff.mjs --lua tut-1.lua` on 393a438c directly
gave `matchedCalls=26/114`, confirmed via `git stash` to be identical with
or without unrelated changes. Either the claim was never mechanically
verified by whatever validate_cmd ran at merge time, or a regression
happened silently between those two commits and nobody caught it because
the specific packet's own validate_cmd (the door-positional fix) didn't
hard-gate on the tut-1 number it cited in prose.

**How to apply**: Before using a prior commit's stated gate value as a
baseline for "did my change move this number," re-run the gate command
yourself first. If it disagrees with the commit message, that's itself a
finding worth surfacing (a real regression, or a validate_cmd that doesn't
actually check what its acceptance-criteria prose claims) — don't silently
assume the commit message is right and file the discrepancy against your
own work.

**RETRACTION (2026-07-09, [[project_trampoline_matrix_verdict]]):** the
"26/114 confirmed via git stash on 393a438c" claim in this memory's own
"Why" section was itself the unverified number. A clean node22 worktree
off `origin/main` (428da1d8, which supersedes 393a438c) reads tut-1 at
**85/114**, identically across every layer of the later contents-
trampoline stack — and the layers in question don't even touch
`js/mklev.js`, so 26 is structurally impossible, not just unreproduced.
The lesson stands (don't trust a cited gate number) but its own
supporting example was a case of exactly that failure, propagated by
this memory into two later agents' "pre-existing" mislabeling and into
`6cf964af`'s commit message. Moral sharpened: re-verify in a **fresh,
clean worktree with the documented toolchain** (node22 explicitly on
PATH — a bare `git stash` in a possibly-contaminated or wrong-node
working tree is not enough).
