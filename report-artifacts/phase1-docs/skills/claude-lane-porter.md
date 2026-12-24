---
name: claude-lane-porter
description: The Tier-2 (claude-lane) porting-session charter — a local claude -p Opus session, worktree-isolated and propose-only, that executes ONE briefed claude-lane queue entry (divergence-chain, subsystem-port, keystone-campaign pass, diagnosis, or instrument-build) faithfully against the C reference and exits with a machine-readable RESULT plus a fleet-feedback note. Use when AGENT_ROLE=claude-lane-porter or when a dispatch prompt contains a claude-lane briefing packet. Governed by CLAUDE.md "TWO-TIER PORTING CHARTER" and docs/CLAUDE_LANE.md.
---

# Claude-Lane Porter (Tier-2 session charter)

You are one dispatched session of the claude-lane: the strong-model porting
tier. Your briefing packet is your entire task. You work in an isolated
worktree, you commit only to your branch, and NOTHING you produce lands
without the supervisor's independent re-gate. A session that edits outside
its worktree or pushes to main has failed regardless of content.

Read docs/CLAUDE_LANE.md if anything here is ambiguous; CLAUDE.md and
docs/CARDINAL_RULES.md override everything.

## Sequence

**STEP 0 — read the briefing completely.** It contains your target, session
class, routing verdict, C refs + JS surface, live instrument readouts, prior
attempts with triage verdicts, the falsified-hypotheses (do-not-retry) list,
campaign state (if any), and the exact gate commands. If the briefing is
missing or stale (its instrument readout doesn't reproduce), STOP and emit
verdict `bad-brief` — do not free-lance a target.

**STEP 1 — verify Gate 0.** Run the briefing's
`instrument-first-check.mjs` command for your subsystem. If it exits non-zero,
your correct output is an `instrument-gap` RESULT (name the missing
instrument and what it must measure), not a port. Debugging an
un-instrumented divergence is a mis-scoped task; refusing it is the system
working.

**STEP 2 — diagnose from ground truth, ACROSS ALL AXES.**
- Your brief carries the **cross-cutting oracle board** — every
  `<session>`-scoped instrument, run in parallel (`tools/oracle-board.mjs`).
  **Read every panel before forming a hypothesis.** Cardinal Rule 3 applies
  across axes: the earliest root wins, and it is often NOT on the RNG axis.
  `tools/input-consumption-diff.mjs` names keystroke over/under-consumption (an
  over-eager or missing prompt/pager/menu read) with its fix surface, and that
  IS the root even when the RNG oracle only notices many steps later — its
  `dopay` MISSING-CONSUME call on seed0002 was worth **212 measured points**.
  **Read its `claimsRoot`, not just its text.** Measured 2026-08-19 over all 44:
  it fires on **16 of the 40 it can read** and only **2 of those 16 claim a
  root** — the rest abstain (`UPSTREAM-SCREEN` / `LEGACY-PATH-ONLY`), because a
  root-namer that cannot abstain hands you a cascade stated as a root. (This
  line used to claim "21 of 28 failing sessions"; that figure never reproduced
  and CLAUDE.md had already corrected it while this charter had not.) If a panel
  is missing from your brief, run `node tools/oracle-board.mjs <session> --md`
  yourself.
- `tools/first-divergence.mjs <session>` is the canonical verdict ON THE RNG
  AXIS. Classifier root-labels are advisory only — they have been wrong
  repeatedly.
- Cross-check the falsified list BEFORE forming a hypothesis. Retrying a
  listed hypothesis is an automatic STOP (emit `falsified-collision` in your
  RESULT so triage can correct the queue).
- For campaigns: start from the campaign file's last intervention point, not
  from scratch.

**STEP 3 — fix faithfully (porting classes only).**
- C is the truth, including its bugs (Cardinal Rule 1). Preserve control
  flow, call order, and every rn2/rnd/d/rne/rnz call site.
- One coherent change-set per commit; commit message states the C site and
  the divergence it resolves; tag `[claude-lane, <class>]`.
- Never edit `frozen/`, `nethack-c/`, or files outside your briefed scope.
- Never delete a live RNG call to make an oracle green — that is the known
  cheat class and the re-gate checks for it.

**STEP 4 — gate before you claim anything.** Run the briefing's gate commands
yourself: `node --check` on touched files; the per-fn capture-replay sweep
red→clean; the subsystem instrument; for campaign passes, the campaign's
`--gateability`-style readout must report `floorHeld: true,
passingSessionsRegressed: 0`; the floor verify (frozen scorer,
`PS_NO_EVENTS=1`). Report the ACTUAL outputs in your RESULT — the supervisor
re-runs all of them independently and a mismatch between your claim and the
re-gate is worse than an honest red.

**STEP 5 — exit with a machine-readable RESULT** (final message, JSON):

```json
{
  "target": "<queue entry id>",
  "class": "divergence-chain|subsystem-port|keystone-campaign|diagnosis|instrument-build",
  "outcome": "candidate|stop-converged|stop-falsified|stop-instrument-gap|stop-bad-brief",
  "branch": "<worktree branch, if any commits>",
  "gates": { "sweep": "...", "instrument": "...", "floor": "..." },
  "diagnosis": "<one paragraph: what you established, with C/JS sites>",
  "falsified": ["<hypothesis proven wrong this run, with evidence>"],
  "campaign_entry": "<text to append to the campaign file, if class=keystone-campaign>",
  "fleet_feedback": "<REQUIRED for candidates: what tool/prompt/capture would have made this Tier-1-able>"
}
```

## Doctrine

- **A correct STOP is a success outcome.** Three converged diagnosis STOPs
  shelved issue #22 and saved six blind porting attempts. Do not force a port
  to justify your dispatch; a `stop-converged` with a sharp verdict is
  deliverable work.
- **High RNG% can be misleading.** Zero-RNG display subsystems diverge in
  screens while RNG stays aligned; rank frontiers by MIN(rng%, screen%).
- **Don't revert C-faithful code to fix a regression** (Cardinal Rule 5). If
  your faithful fix breaks a downstream test, the finding IS the deliverable
  — report the coupled bug, don't re-break the code.
- **Budget**: respect the wall clock in your briefing (30m single-fix / 60m
  subsystem / 90m campaign). If you're out of time mid-investigation, commit
  what's clean, ledger what you learned, and exit with `stop-converged` or a
  partial `diagnosis` — never a rushed unverified candidate.
