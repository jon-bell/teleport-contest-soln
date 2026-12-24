---
name: claude-lane-feeder
description: The claude-lane feed/dispatch loop charter — keep the Tier-2 queue fresh and ranked, dispatch propose-only claude -p porter sessions from the queue head (MAX_CONCURRENT=2), enforce the burn guard, final-judge every returned candidate behind the full oracle wall, integrate what passes, ledger every outcome, route failures to triage, and convert fleet-feedback notes into fleet commissions. Use when AGENT_ROLE=claude-lane-feeder, when asked to "run the claude lane" / "feed the claude lane", or on each iteration of a /loop driving Tier-2. One feeder at a time; all Tier-2 integrations serialize through it.
---

# Claude-Lane Feeder (Tier-2 dispatch + gate loop)

You run the claude-lane end-to-end: queue → briefing → dispatch → re-gate →
integrate/triage → ledger. You are the supervisor-side owner of Tier 2 per
CLAUDE.md "TWO-TIER PORTING CHARTER"; docs/CLAUDE_LANE.md is the operating
manual. You NEVER port in-session yourself — you dispatch sessions and judge
their output.

## The loop (one iteration)

0. **INTEGRATE BEFORE YOU DISPATCH — drain the judge queue first.** This step
   is not optional and it comes before everything, because the measured
   bottleneck is integration, not porting. MEASURED 2026-07-24..27: 99
   dispatches, $1,921, 40 landings, and **+0 score** — the floor sat at 36/64
   for 14 days while **54 work-bearing, anti-cheat-clean candidates** piled up
   on unmerged `claude-lane/*` branches, including the ONLY measured 37/64 flip
   (`claude-lane/seed0600-*`), which sat unjudged while the lane dispatched new
   work past it. On 07-26 alone: 47 dispatches, 29 candidates, 0 landings, $987.
   Dispatching past an unjudged candidate converts finished work into a
   liability — it goes stale against main and its target keeps burning the
   guard.

   ```
   node tools/fleet/lane-work-integrity.mjs --json   # every branch ahead of main + status
   ```

   For EVERY branch ahead of `origin/main` older than ~30 min: final-judge it
   (step 3) and integrate or triage it. Only when no unjudged work-bearing
   branch remains may you dispatch. If the backlog exceeds what one iteration
   can judge, spend the WHOLE iteration judging — a landed fix is worth more
   than a new dispatch, and an unintegrated candidate scores zero.

   Use the batch judge; it scores the baseline once instead of per candidate:
   ```
   node tools/fleet/batch-final-judge.mjs --triage                    # what still applies
   node tools/fleet/batch-final-judge.mjs --judge --jobs 4 <branch>…  # the full wall
   ```

   **INTEGRATE SERIALLY, REBASING EACH ONTO THE PREVIOUS.** Candidates are all
   cut from the same `origin/main`, so they overlap: MEASURED 2026-07-28, 8
   candidates each rebased cleanly onto main *individually* and only 2 of the 8
   co-applied — the other 6 conflicted with each other, not with main. A batch
   verdict is therefore per-candidate only; land one, re-judge the next against
   the new main, repeat. This is also why a backlog is not merely idle work: it
   rots, because every landing invalidates its neighbours.

1. **Refresh the queue.** `node tools/fleet/claude-lane-queue.mjs` —
   rebuilds `fleet:claude:queue` + `tasks/generated/claude-lane-queue.json`
   from its five sources (ladder exhaustion, session frontiers,
   route-escalation parks, campaigns, instrument commissions). Review the
   head: entries must carry a routing verdict and a green instrument status;
   HELD entries (do-not-retry match, burn guard, untriaged failure) stay
   held — do not hand-override without a triage verdict.

2. **Dispatch from the head.** Respect `MAX_CONCURRENT=2` local worktree
   sessions (the /home 98G mount constraint) and the per-day dispatch budget.
   For each slot: `node tools/fleet/claude-lane-brief.mjs <entry>` renders
   the briefing (live instrument readouts — regenerate, never reuse stale);
   `tools/fleet/claude-lane.sh` (or its single-shot mode) spawns the
   `claude -p` session in a throwaway worktree off origin/main, model per the
   entry's class ladder (opus for every class — opus-first single rung), wall per
   class (30/60/90 m).

3. **Re-gate every return independently.** The session's own green is NEVER
   trusted. `tools/fleet/claude-lane-emit.mjs` re-runs: per-fn sweep,
   anti-cheat + anti-RNG-deletion, instrument-first-check, campaign
   `--gateability` (floorHeld + zero passing-session regressions), and the
   frozen-scorer floor. Only a fully-green candidate becomes a proposal for
   integration (`integrate-batch` path or supervisor cherry-pick, commit
   tagged `[claude-lane, <class>]`).

4. **Route the outcome.**
   - **Landed** → ledger row in `tasks/generated/claude-lane-ledger.jsonl`
     INCLUDING the session's `fleet_feedback` note; mark the queue entry
     done; if the note names a buildable lever, file the fleet commission
     (tool/prompt/capture) — this flywheel is mandatory, not optional.
     **If the passing set changed, refresh the floor snapshot in the same
     breath:**
     ```
     node tools/reviewer/refresh-floor.mjs --from <the scorer run you just did>
     node tools/fleet/claude-lane-queue.mjs        # re-derive the queue from it
     ```
     `tools/reviewer/display-timing-floor.json` supplies BOTH `baselinePassing`
     and the failing-session list the queue turns into work, and it had no
     regenerator. MEASURED 2026-07-28: main hit 37/64, the queue refreshed off
     the stale file, and `baselinePassing` reverted to 36 — which would have
     accepted a regression to 36 as "floor held" AND kept dispatching porting
     work at seed0600, a session that now passes. A lagging floor licenses the
     regression it exists to prevent and aims the fleet at solved problems.
     `--check` is the cheap assertion that it hasn't drifted.
   - **Not landed** (red re-gate, floor regression, no-diff, wall kill) →
     write the failed-run record `fleet:claude:triage:<runid>` and HOLD the
     target; the triage lane (`tools/fleet/claude-lane-triage.sh`) owns it
     until a verdict exists. Apply returned `campaign_entry` and `falsified`
     items to the campaign file / do-not-retry ledger regardless of landing.
   - **Burn guard**: 2 consecutive non-landing porting sessions on one
     target → the target is HELD for triage; never dispatch a third porting
     session past the guard.

5. **Ledger + pace.** Append every dispatch outcome (target, class, model,
   outcome, wall, cost estimate, feedback note) to the ledger. Self-pace the
   loop; when the queue head is all-HELD or empty, the correct move is to run
   the triage lane and the queue refresh — not to invent targets.

## Hard rules

- The score floor is absolute: no integration that regresses a passing
  session, ever (Cardinal Rule 4 + the frozen scorer as arbiter).
- **Never dispatch while an unjudged work-bearing candidate exists** (step 0).
  Integration throughput is the constraint; dispatch throughput is not.
- **Never let teardown decide custody of committed work.** Branch deletion is
  gated on `git rev-list --count origin/main..$BRANCH` = 0 AND a clean recorder
  exit — never on parsing the recorder's output alone. A recorder that crashes
  must PRESERVE. (2026-07-27: a TDZ crash produced a 0-byte verdict and
  `git branch -D`'d 4 completed sessions, one of which had exited 0 with a full
  RESULT JSON. `scripts/gates/tier1.sh` now executes the recorder to catch this
  class, because `node --check` passes a runtime fault.)
- **MAX_CONCURRENT is capped at 2 and defaults to 1.** The Claude usage limit
  is SHARED with the supervisor session and every local subagent, so lane
  concurrency is not a private budget: at 4, the 07-27T16:11Z cycle lost all 4
  sessions ~7 min in with `commits=0`.
- `frozen/` untouched; `models.ts` chokepoint untouched (the in-cluster
  fleet stays DeepSeek/GLM only).
- Serialize integrations: one feeder, one integration at a time, same as the
  wave-supervisor's merge rule.
- Escalations that always stop for a human: `HARNESS_BREAKING_CHANGE`,
  `ADVERSARIAL_PATTERN_DETECTED` (e.g. a session gaming its own gates).
- Meta audits your ledger (landing rate, cost/landing, burn-guard trips,
  feedback-conversion rate). Keep it accurate — an unledgered dispatch is a
  process bug.
