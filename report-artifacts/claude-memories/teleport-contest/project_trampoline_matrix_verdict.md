---
name: project-trampoline-matrix-verdict
description: "tut-1's claimed 26/114 trampoline-stack regression does not reproduce and is structurally impossible — verdict on branch spec/trampoline-matrix"
metadata: 
  node_type: memory
  type: project
  originSessionId: 264b57a6-6152-42ee-a4d5-15bce8b32034
---

Ran the A/B/C/D layer matrix (origin/main alone; + packet-2 candidate
nh_state.js; + patch-03 harness-dnum; + the 6cf964af one-liner) in a
clean node22 worktree off `origin/main` (428da1d8). tut-1
`--force-handlers` held at **85/114 in every layer** — identical to
bare main. `firstDivergence` was idx 85 (an `object` rn2(1000) shape
mismatch) in all four configs, nowhere near opcode #26 (the web-trap
record [[project_lspo_forced_stream_capture_gap]]'s park entry blames).

**Mechanical proof, not just empirical**: the full B+C+D diff touches
only `js/lua/nh_state.js`, `js/sp_lev.js`,
`tools/lspo-assembly-diff.mjs` — none of which touch `js/mklev.js` or
`js/mklev_choose_trapnote.js`. The trampoline stack cannot alter trap
generation even in principle. A 26 reading for tut-1 under this stack
is structurally impossible, not merely unreproduced.

Cross-checked Sam-strt at layer D and got 17→18/49, matching
`6cf964af`'s own claim exactly — so this worktree's layering is
equivalent to what that commit built; the mismatch is specific to the
tut-1 number, which appears to have been copied forward unverified
(see the retraction in [[feedback_gate_claims_not_reverified]] — that
memory's own "confirmed via git stash" example was the same
unverified claim, and it's likely what seeded both prior agents' and
6cf964af's belief in the 26 figure).

**Why**: `tasks/generated/park-tut1-web-trap-choose-trapnote-regression.yaml`
is built on this false premise and should be retired — its own
`validate_cmd` already passes trivially on clean `origin/main`. Two
agents burned cycles re-labeling a non-existent bug "pre-existing"
instead of catching that it wasn't reproducible.

**How to apply**: don't treat the park-tut1-web-trap yaml as live; it
should be closed. If tut-1's opcode #26 (web-trap/`spider_on_web`
gating) ever needs real investigation, start fresh — the "26/114" and
"choose_trapnote draws an extra rn2(12)" framing in the parked yaml is
unverified inherited narrative, not a confirmed repro. Full verdict +
matrix table: branch `spec/trampoline-matrix` (commit `ff249ebc`),
`tasks/generated/trampoline-matrix-verdict.md`. Also reconfirms: always
measure with node22 explicitly on PATH in a fresh worktree — node18
(system default) hard-crashes this tool outright (`SyntaxError` on the
`with { type: 'json' }` import assertion), it doesn't degrade to a wrong
number, so *that specific* crash isn't the direct cause of the phantom
26, but it's a reminder of how easily a fresh worktree misbehaves under
the wrong toolchain (see [[feedback_node22_path_for_tools]]).
