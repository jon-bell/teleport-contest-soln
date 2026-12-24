---
name: project_claude_lane_recorder_crash_destroys_work
description: "A crashing claude-lane recorder DELETES completed sessions, because teardown defaulted to destroy on an unparseable verdict; node --check cannot catch it (TDZ is a runtime fault). Fixed 07-28 with a hoist + preserve-by-default + an executing Tier-1 gate."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-28T04:06:09.563Z
---

**INCIDENT 2026-07-27 15:31Z–16:19Z. Second occurrence of the same class.**

`7575cfcb` added a stale-base guard that read `stale.risk` inside the
`appendLedger({...})` call at `claude-lane-record.mjs:234` while declaring
`const stale` at line **252** — same block, so a **temporal dead zone** threw
`ReferenceError: Cannot access 'stale' before initialization` on **every**
invocation.

Chain of destruction:
1. recorder throws → `${LOG}.record.json` is **0 bytes**
2. `claude-lane.sh` greps that file for `"preserve":true`; both greps fail
3. control reaches the `else` → `git worktree remove --force` + **`git branch -D`**
4. **4 completed sessions destroyed** (seed3100, seed0777, seed1100, seed5500).
   seed5500 had **exited 0 with a full 9598-byte RESULT JSON.** Commits survived
   only as unreferenced objects; recovered as `salvage/*` refs before gc.
5. no ledger rows, no `fleet:claude:triage:*` records for ~48 min of Opus work.
   Tell-tale: `falsified.json` kept updating (written at line 202, *before* the
   crash) while the ledger went silent — a divergence between the two files is
   the signature.

**Why the existing guard didn't hold.** `907d4f3d` (07-26) had already fixed
"wall kill deletes committed ports" — but it keyed teardown on the *recorder's
JSON*, making DESTROY the fallthrough. Any recorder failure re-creates the bug
by a new route. **A guard that trusts a component cannot protect against that
component crashing.**

**Why it shipped.** `node --check` **passes a TDZ** — it is a runtime error, not
a syntax error. The `import-time-exit-lint.mjs` shipped in the *same commit* also
passes it, because the crash is not at import time.

**Fixes (2026-07-28, commit 5470129b):**
- hoist `const stale` above `appendLedger` (the fix was moving one declaration;
  the outage was 48 min of total verdict-delivery loss)
- **teardown no longer trusts the recorder**: gate deletion on
  `git rev-list --count origin/main..$BRANCH` = 0 **AND** recorder exit 0.
  Any recorder failure PRESERVES. THE COMMITS ARE THE WORK.
- `tools/fleet/claude-lane-record.selftest.mjs`, wired into
  `scripts/gates/tier1.sh` §7 — it **executes** the recorder and asserts the two
  outputs teardown depends on (parseable `preserve` verdict + a ledger row).
  Validated both directions: passes on the fix, fails with 5 named errors on
  7575cfcb. It immediately caught its own keep: it re-validated a hand-resolved
  cherry-pick conflict in the same file minutes later.

**Generalizable lesson:** for any tool whose output decides whether work is kept
or destroyed, the gate must EXECUTE it, and the destructive branch must be the
one that requires positive proof — never the fallthrough.

Related: [[project_tier2_bottleneck_is_integration_not_porting]],
[[project_claude_lane_wall_kill_branch_deletion]],
[[project_claude_lane_stale_supervisor_and_verdict_delivery_gap]]
