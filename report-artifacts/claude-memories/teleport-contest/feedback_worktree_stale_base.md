---
name: feedback_worktree_stale_base
description: "Agent isolation:\"worktree\" branches from a STALE ancestor (79acd8a/Wave18), not current main — guard every porter dispatch"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

`Agent` tool with `isolation:"worktree"` branched 2 of 3 porter dispatches
(2026-05-21) from old ancestor `79acd8a` ("Wave 18 land") instead of current
main HEAD. Likely related to the ~190 leftover locked agent-* worktrees
([[feedback_porter_isolation]] / WORKTREE_DEBT). One porter wasted a full cycle
(~147k tokens) producing an unusable port AND a misleading "diverges upstream"
analysis — because it validated against the stale tree, which passes/diverges
differently than current main.

**Why:** a stale-base worktree silently invalidates everything — the port, the
depth numbers, the divergence attribution. It's worse than a crash because it
looks like success.

**How to apply:** (1) Put a STALE-BASE GUARD at the top of every porter prompt:
`grep -c "<a line added in a very recent commit>" <file>` and instruct the
porter to STOP + report "STALE_BASE" if it's 0. The guard works — a porter
correctly aborted. (2) For a controlled dispatch, bypass auto-isolation: create
the worktree yourself with `git worktree add <path> main`, switch it to a fresh
branch, symlink the untracked `node22` runtime into it, and run a NON-isolated
agent told to cd there (fine for a single sequential porter). (3) Always
re-gate porter self-reports yourself ([[feedback_porter_validation_false_positives]]).

---

**Update 2026-05-27 — SECONDARY FAILURE MODE: Main HEAD is reset to a prior commit during worktree setup.** Observed twice this session:
- Dispatched do_gamelog → committed → merged → main = 137f0f5. Dispatched donull → committed → merged → main = f81d27b (then floor eace144). Dispatched dosearch → committed → merged (`git merge --ff-only` reported "Already up to date"; **main was actually still at eace144 — the merge silently no-op'd**). Dispatched doclose → its worktree branched from eace144 (NOT from 8734ba3 dosearch). After doclose merged, main showed `eace144 → af77f7e` skipping dosearch entirely.
- Confirmed via `git reflog`: `eace144 HEAD@{1}: reset: moving to eace144` happened between the dosearch and doclose dispatches. **The Agent tool's worktree setup did a `git reset` on the primary checkout**, losing the merge.

**Recovery pattern that worked**: `git reset --hard <last-known-good>` to re-include the dropped commit, then `git cherry-pick <new-port-sha>` — handles the trivial textual conflict (both ports add adjacent imports in `src/cmd.ts`).

**Guardrail**: between every porter dispatch in a sequential sweep, verify with `git log --oneline -1` that main HEAD matches what you just merged. If it doesn't, recover BEFORE dispatching the next porter (otherwise its worktree branches from the wrong base too).

Alternative for future sessions: use the in-repo `tools/orchestrator/` dispatch path (which spawns Hermes/Cursor subprocesses, not the Agent tool) so the worktree-reset doesn't occur.

---

**Update 2026-06-04 — DISK-LEAK hazard (separate from stale-base): isolation:"worktree" worktrees ACCUMULATE and `git worktree prune` SKIPS them.** Found **223 leftover `agent-*` worktrees = 43G** (each is a full ~190MB checkout) from prior sessions' porter runs — the Agent tool creates them with a `locked` admin file, and plain `git worktree prune` ignores locked worktrees even after the dir is gone, so they pile up until disk fills (score.sh/builds/fuzz all need disk). Note this session's 3 worktree agents branched from main HEAD *correctly* (472313d) — the stale-base mode did NOT fire; only accumulation did. **Cleanup recipe (frees the disk, then the registrations):** `rm -rf .claude/worktrees/agent-*` (frees disk immediately) → `find .git/worktrees -name locked -path '*agent-*' -delete` → `git worktree prune --expire=now` (the `--expire=now` is what clears locked/registered entries; plain prune won't) → `git branch | grep worktree-agent- | xargs -r git branch -D`. Do this when no porter agent is running (check `ps aux | grep worktrees`). Periodic hygiene — run it at the start/end of any session that spawns worktree porters.

---

**Update 2026-06-02 — STILL LIVE, and the guard works cleanly.** A worktree-isolated porter (Agent tool, isolation:"worktree") branched from `e1914bd` even though main HEAD was `845474f` (two instrument-merge commits this same session) — so the worktree was missing the session's own new tools (`exercise-roll-diff.mjs`). The pre-flight guard `git merge-base --is-ancestor <expected-HEAD> HEAD && echo BASE_OK || echo BASE_STALE` caught it: the porter printed BASE_STALE and aborted with zero git ops, zero wasted edits (~23k tokens, clean). **This time main HEAD was NOT reset** (the secondary failure mode didn't fire — only the worktree base was stale). **Best workaround when there's a single code-writer:** skip isolation entirely — dispatch the porter NON-isolated in the main checkout (which always has current HEAD + all tools), tell it to leave changes UNCOMMITTED and not run git, then the orchestrator independently re-gates and commits. Safe because the clobber risk ([[feedback_porter_isolation]]) only bites *parallel* code-writers; a lone porter while other agents are read-only (investigator/triage) shares the tree fine. Use `git merge-base --is-ancestor <HEAD> HEAD` (not a grep) as the canonical guard — it's exact.

## 2026-07-27 — the claude-lane dispatch has the same bug, and the BRIEF hides it

seed0363's Tier-2 worktree was created at a base **11 commits behind
origin/main**, while its briefing packet's oracle battery had been generated on
the main tree. Every panel in the brief was therefore describing a tree the
session did not have. Re-running the oracles on the actual base showed the
frontier had already moved (display-timing/render first divergence step 65 ->
163; the brief's step-65 root was fixed by `b0d5efdd` in the missing commits).

**How to apply:** in a claude-lane session, before Gate 0, run
`git log --oneline HEAD..origin/main`. If it is non-empty and the branch has no
commits of its own, `git reset --hard origin/main` first — otherwise you re-fix
something already on main, and the brief's "prior attempts" ledger reads as if
your target is untouched. Then re-run the brief's own instruments and confirm
they reproduce; the charter's `bad-brief` STOP is for when they *don't* and you
cannot recover the base.

**Companion lesson (ranking panels):** the brief lists panels in a fixed order,
not by step. Sort them by session step yourself and take the earliest —
Cardinal Rule 3 applies ACROSS axes. seed0363's loudest panel
(input-consumption-diff, the 21/28-hit-rate one) fired at step 181, but the
real roots were render/display-timing at 163 and 165; fixing those advanced the
RNG axis too, and the step-181 MORE desync was cascade the whole time.
