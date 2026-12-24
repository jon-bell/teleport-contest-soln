---
name: feedback_supervise_fleet_not_implement
description: "SUPERSEDED IN PART 2026-07-24 by the Two-Tier Charter ([[project_two_tier_charter_2026_07_24]]): local Claude porting is now sanctioned INSIDE the machine (claude-lane Tier-2: queued/briefed/gated/ledgered, propose-only). What survives: the supervisor still never hand-ports in-session; ad-hoc ungated Opus porting is still the failure mode; Tier-2 landings must feed back fleet improvements."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

## SUPERSEDING UPDATE 2026-07-24 (user-approved charter rework)

The absolute "ALL porting by the cheap fleet" rule below is REPLACED by the
**Two-Tier Porting Charter** (CLAUDE.md "What Success Looks Like",
docs/CLAUDE_LANE.md): Tier 1 = cheap in-cluster fleet for instrument-gateable
packets; Tier 2 = claude-lane (local `claude -p`, queued + briefed + propose-only
+ supervisor-gated + ledgered) for the structurally-unpacketable frontier,
including subsystem ports and multi-pass keystone campaigns. What SURVIVES from
this memory: (1) the supervisor never hand-ports in its own session — Tier-2
porting happens in dispatched, gated sessions; (2) the seed0116 cautionary tale
(ad-hoc, ungated, unledgered Opus porting) is still the failure mode — the lane
exists to do that work inside the machine; (3) the fleet-feedback flywheel
(every Tier-2 landing names the tool/prompt/capture that would cheapen its
class). The historical text below is kept for context.

**2026-06-24 REINFORCEMENT — I VIOLATED THIS; now codified in CLAUDE.md "What Success Looks
Like → WHO PORTS" + docs/TOOLING_PHILOSOPHY.md §0 (commit 21ad077a). The rule is ABSOLUTE:**
workflows/Opus agents are **FORBIDDEN for porting to advance the score, even when it works.**
The supervisor's only levers are five: build tools, tweak prompts, prioritize, meta-analyze,
final-judge. The ONLY licensed use of a workflow/Opus agent is to **DEBUG WHY THE CLUSTER IS
STUCK**, and its output MUST be a lever-1–5 deliverable — never a committed port. **What I did
wrong this session:** flipped seed0116 (34→35/64, the first floor move) with ~13 Opus worktree
agents porting 8 leaf-exact roots directly. Right number, WRONG METHOD — non-generalizable
(can't Opus-convert 29 sessions; proves nothing about the autonomous machine, which IS the
research goal). The CORRECT conversion of that effort: turn the 8 leaf-exact roots into a
**fleet-harness spec** (first-divergence-as-truth over the misattributing subsystem instrument,
read-the-actual-C+JS-at-site, recognize-unported-stubs, follow-upstream, gate-on-leaf-advance) so
the cheap DeepSeek porter does it itself (built/tested by agent a474201f). **Litmus test before
dispatching ANY agent: "is its deliverable a fleet tool / prompt / priority / judgment — or is it
a port?" If it's a port → STOP, route it to the fleet.** See [[project_seed0116_flip_leafexact_method]].

**User directive (2026-06-22), long-term strategy I MUST follow:** rely on the
**in-cluster FLEET** (DeepSeek, cheap) to do the actual work — port functions,
build/repair instruments, investigate, fuzz/enrich. **My job is to SUPERVISE
that fleet, not to be the implementer.**

This explicitly includes: do NOT spawn local Anthropic-model subagents
(Opus/Sonnet/Haiku porters or instrument-builders) to do the work — that is
still *me* implementing, just indirectly; it's expensive and doesn't scale the
way the cluster does. (One-off bootstrap is tolerable when the user OKs it, but
steady-state implementation routes to the cluster.)

**The positive case — DO spawn local Opus agents for META-level work** (this is
the project's `meta` role, `.claude/skills/meta`): analyze fleet progress;
diagnose "why did that fleet agent do X wrong" (root-cause a bad port / wrong
diagnosis / vacuous output / a 100%-park wave); propose fleet improvements (lane
prompts, role charters, which instrument the fleet should build next, lane
config); A/B fleet strategies. **Rule of thumb: Opus reasoning → META (improve
the fleet); DeepSeek cluster → object-level implementation.** Clean split: meta
(local Opus) DIAGNOSES + PROPOSES → cluster BUILDS/PORTS → supervisor GATES +
INTEGRATES.

**Why:** the project thesis is "out-instrument them" with a cheap autonomous
cluster. CLAUDE.md: "Humans are exception handlers, not implementers"; "If on any
day we are doing more porting than the agents are, the system is broken." Cluster
time is FREE and DeepSeek is very cheap; Anthropic-model agents are not. Related:
[[feedback_porter_backend_quota]] (don't use claude-code-backed porters either).

**How to apply — supervise = :**
1. Keep the lanes fed & healthy: keystone-porter (proposes js/ ports on GENUINE
   roots, skips miscalls — v21), keystone-investigator (refines miscalls),
   instrument-builder (Gate-0 gaps), fuzz/afl (corpus enrichment). Watch
   `fleet_score_floor` (never drops), cost, diagnoses, queue depth.
2. Refresh the bridge (`tools/fleet-port-bridge.mjs --emit-redis`) → ranked
   worklist; decide priorities/allocation (which keystone, which instrument).
3. **GATE & INTEGRATE** the fleet's propose-only outputs into `main` behind the
   34/64 floor — the fleet is read-only on js/; the supervisor verifies (depth
   --strict + score.sh + anti-cheat) and merges. THIS is the supervisor's core
   value-add.
4. Decide WHAT instrument/capture is needed; task the in-cluster
   instrument-builder / harness lanes to build it — don't hand-code it locally.
5. Handle exceptions & GO decisions; keep the loop self-pacing.

**PARALLELISM IS THE WIN (user, emphatic 2026-06-23):** "the REAL WIN is not from you
supervising opus agents one by one in worktree — it's dispatching independent work to
the cluster fleet in PARALLEL." And: "we already spent a few weeks having claude code
run locally; it got us here but it was slow and expensive." So: local Opus (me + spawned
Opus worktree agents) is the SLOW/EXPENSIVE serial path — it reached 34/64 but does NOT
scale. DEFAULT MODE = fan out N independent units across the cheap in-cluster DeepSeek
fleet AT ONCE (e.g. one keystone-porter pod per subsystem, parallel; not the cronjob's
serial one-pod loop). Reserve local Opus for META + genuine exceptions ONLY, sparingly.
The proven realization: `kp-fan-<subsystem>` fan-out = 12 concurrent DeepSeek pods each
porting a failing-session first-divergence root from its instrument, propose-only.
See [[project_strands_fleet]], [[project_session_2026_06_22_validation_wave_exhaustion]], [[feedback_research_goal_generalizable_no_oracle]].
