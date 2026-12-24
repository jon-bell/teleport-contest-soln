---
name: retire-is-git-rm-not-header
description: "Retiring a packet = git rm the yaml (canonical rescope flow); a comment-header \"RETIRED\" leaves it fully selectable by buildtool-next, which globs every port-*.yaml with id+vc"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

2026-07-19: I retired port-seed4200-botl-encumbrance-001 by prepending `# RETIRED`
comment lines and draining its btattempts — buildtool-next re-picked it on the
next enumeration (drained markers made it look FRESH, n=0, RED gate) and stamped
a new attempt on it.

**Why:** `buildtool-next.mjs` enumerates `tasks/generated/port-*.yaml` and keeps
anything with `task_id` + `validate_cmd`; there is no status field. The canonical
retire (rescope-verdict.mjs applyMisScoped / OBJECTIVE_LANDED appliers) is
`git rm` of the yaml in the same commit that adds the re-mint, with the audit
trail in the commit message + `fleet:ledger:retired:<id>` +
`fleet:rescope:verdict:<id>` markers — never a header edit.

**How to apply:** to hand-retire, mirror the canonical flow exactly: (1) git rm
old yaml + add new yaml in one commit; (2) set ledger + verdict markers; (3)
drain fleet:{btattempts,btexhausted,escalate:claude,claude-lane:exhausted}:<id>.
Also remember a bare `buildtool-next.mjs` run STAMPS an attempt just by
selecting — use `--probe` (or `--vc`) for inspection.
Related: [[stream-stall-guard-v2-false-provider-down]].
