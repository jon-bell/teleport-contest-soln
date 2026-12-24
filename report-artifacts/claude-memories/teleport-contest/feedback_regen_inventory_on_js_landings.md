---
name: regen-inventory-on-js-landings
description: "Every js/** landing must run tools/fleet/regen-inventory.sh before commit — else CI fires \"c-function-inventory drift detected\" + a bot ratchet commit"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

Every commit that touches `js/**` must include a regenerated
`tools/c-function-inventory.{json,md}` — run `bash tools/fleet/regen-inventory.sh`
(regen + git add, ~30s, needs node22 on PATH) right before committing.

**Why:** the W4.6 CI check compares the committed inventory against a fresh
generation; any `js/` change without regen fires "⚠️ c-function-inventory drift
detected" and pushes a bot `ratchet(inventory)` follow-up commit. User asked to
stop these (2026-07-08). integrate-batch.mjs already regens inline (step 6) —
the gap was supervisor-side landings: fuzz-lane splices, claude-lane branch
merges, WS-I merges that include js/.

**How to apply:** in the landing worktree, after staging js changes:
`bash tools/fleet/regen-inventory.sh && git commit ...`. Also include this line
in any claude -p porter/merge prompt that commits js/ to a branch destined for
main. `--check` mode = drift detector (exit 1 on drift).

**UPDATE 2026-07-08:** user then asked to silence CI entirely — ALL 19 workflows
moved to .github/workflows-disabled/ (commit "ci: disable all workflows").
GitHub Actions now triggers nothing; inventory regen before js/ commits is
still good hygiene but no longer CI-enforced. All gating is local
(score.sh floor at integrate, tier1/assembly/fuzz in the loops). Restore a
workflow by moving it back into .github/workflows/.
