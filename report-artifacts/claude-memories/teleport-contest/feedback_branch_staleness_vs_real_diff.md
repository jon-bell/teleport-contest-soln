---
name: feedback_branch_staleness_vs_real_diff
description: "Diffing a long-lived spec/porting branch against a MOVING origin/main can show a file as \"changed\" when the branch just hasn't rebased past a landing on main — always check the merge-base diff before flagging a change as unjustified/unrelated."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 33b307ff-c3d7-4fcd-b5a6-389f19597d89
---

When gate-reviewing a branch for landing, a two-dot or three-dot diff against
`origin/main` (`git diff origin/main HEAD -- <file>` or
`origin/main...HEAD`) conflates two different things: (1) real changes the
branch's own commits made, and (2) drift because `origin/main` kept moving
after the branch's merge-base and the branch never rebased. Case #2 shows up
as a plausible-looking, often unrelated-seeming file diff and is easy to
mistake for a real, possibly-unjustified change worth splitting out.

**Why:** caught during [[project_dogloop_vision_reset_replay_gap]]'s
gate-and-land pass — a task brief flagged `js/cmd.js` `should_mulch_missile`
as an "also changes" item on `spec/dogloop` needing justification-or-split
scrutiny. `git diff origin/main HEAD -- js/cmd.js` showed a real-looking
diff. But `git diff <merge-base> HEAD -- js/cmd.js` (merge-base =
`git merge-base origin/main HEAD`) was empty, and `git show <branch-commit>
--stat` showed the branch's only commit was a pure 5-new-file addition. The
`cmd.js` "diff" was 100% explained by `origin/main` having landed an
unrelated `should_mulch_missile` rewrite (`cb333708`) after the branch's
merge-base (`6f50fbc8`) and before the gate review — pure staleness, zero
actual change on the branch.

**How to apply:** before treating any file in a `git diff origin/main
HEAD -- <file>` as evidence the branch made an unjustified/unrelated change,
run `git merge-base origin/main HEAD` and re-diff `<merge-base> HEAD --
<file>`. Empty ⟹ pure staleness, not a real change — rebase/cherry-pick onto
current `origin/main` instead of splitting anything out, and the phantom
diff disappears. Non-empty ⟹ the branch really did touch the file; then
decide justified-vs-split on the real diff, not the staleness-inflated one.
