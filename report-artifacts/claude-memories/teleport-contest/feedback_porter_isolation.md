---
name: feedback-porter-isolation
description: "Parallel porters must validate via scripts/validate-isolated.mjs (NOT git worktrees — those break for build-dependent tasks here)."
metadata:
  node_type: memory
  type: feedback
  originSessionId: 8cfd544d-cf52-48d0-acd5-558c0332514e
---

To run N porter/builder sub-agents in parallel, each validating a code
change, use **`scripts/validate-isolated.mjs`** (`npm run
validate:isolated --file src/foo.ts --gate depth|score|compound
--json`). Do NOT run concurrent porters that each `npm run build` in
the shared tree, and do NOT rely on the Agent tool's
`isolation: "worktree"` for this — it does NOT work here.

**Why worktrees fail (don't repeat this):** a fresh `git worktree`
lacks `node_modules` (gitignored) and the `node22` symlink/dir
(untracked), so build+gates fail in-worktree and the agent silently
falls back to MAIN's scripts — leaking edits into main's `js/` and
contaminating validation. The CWD guard doesn't help because
`build-safe.mjs`, `frozen/ps_test_runner.mjs`, `score.sh`,
`depth-of-divergence.mjs` all resolve `js/` from their own script
location, not cwd. (2026-05-20: a shared-tree 6-porter round silently
ERASED one porter's work via a concurrent build; a follow-up
worktree batch leaked to main for this exact reason.)

**The working mechanism (`scripts/validate-isolated.mjs`, see
`docs/PORTER_ISOLATION.md`):** per-invocation private temp root —
symlinks the gitignored/untracked toolchain (node_modules, node22),
real-copies scripts/frozen/tools, materialises a private `src/` from
HEAD via `git archive` with ONLY the one changed file overlaid, and a
private writable `js/`. Builds + gates fully inside under Node 22; main
`js/` stays byte-clean. Proven: two concurrent porters each saw only
their own change; negative test (rn2 throws) correctly failed.

**Orchestrator workflow (fan-out / fan-in):**
- Fan-out: dispatch each porter with ONE target file + a shared pinned
  `--base HEAD`; run concurrently (shared state touched is read-only).
- Collect JSON verdicts; drop `ok:false`.
- Fan-in: apply accepted candidates to real `src/` ONE AT A TIME,
  re-validating non-isolated after each (catches interaction bugs that
  isolation hides); commit + `npm run build` once.
- Residual: interaction regressions only surface at the sequential
  merge step. Gates need node22 ([[project-build-pipeline]]).

---

**Update 2026-06-05 — read-only/investigator agents dispatched WITHOUT isolation:"worktree" run in the MAIN tree and CLOBBER uncommitted work.** A read-only seed0387 investigator (dispatched without worktree isolation since it "only reads") saw the orchestrator's UNCOMMITTED, already-validated relobj fix as `M js/dogmove.js`, assumed it was stray, and `git checkout`-reverted it — silently destroying it (the next `git add`+commit found "nothing to commit"). Recovered only because the `/tmp/*.patch` from the gate step survived. **Rule: COMMIT a validated fix BEFORE dispatching ANY other agent (even read-only), OR give every agent isolation:"worktree".** Never leave an uncommitted change in the main tree while another agent runs. The gate's `/tmp/<x>.patch` is the recovery net — always `git diff > /tmp/x.patch` before applying.
