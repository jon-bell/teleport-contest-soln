---
name: feedback_fleet_models_deepseek_glm_only
description: "IN-CLUSTER FLEET = DeepSeek + GLM-5.2 ONLY (models.ts chokepoint); Claude models run ONLY locally — as supervisor work AND (since 2026-07-24) as the sanctioned Tier-2 claude-lane porting/diagnosis sessions per the Two-Tier Charter"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 2af06a9b-257f-4eb1-a268-615b12af42bd
---

## UPDATE 2026-07-24 — Two-Tier Charter (user-approved) refines the Claude side

The in-cluster half is UNCHANGED and still absolute: the fleet runs DeepSeek +
GLM-5.2 only; `models.ts` throws on any `anthropic/`/`claude` id; never spawn a
Claude agent as an in-cluster fleet role. What changed: local Claude porting is
no longer only a narrow WS5 exception — the **claude-lane is a first-class
Tier-2 porting tier** (queued/briefed/gated/ledgered, propose-only; CLAUDE.md
"TWO-TIER PORTING CHARTER", docs/CLAUDE_LANE.md,
[[project_two_tier_charter_2026_07_24]]). The 4-condition WS5 paperwork is
replaced by the recorded routing verdict + the lane's mechanical gates; the
ladder-discipline lesson below survives as the routing rule (packetable work
still tries the cheap ladder first; only structurally-unpacketable classes
route direct).

2026-06-30, user directive (stated twice, firm): **the in-cluster FLEET runs ONLY DeepSeek (deepseek-v4-flash / deepseek-v4-pro) + GLM-5.2.** Claude models (Opus/Sonnet/Haiku/Fable) are **ONLY for local `claude -p` supervisor work** (gating, integrating, meta-analysis, building tools). Claude is NEVER a fleet model.

**Why:** the research goal is autonomous machine-porting by the CHEAP in-cluster fleet ([[feedback_research_goal_generalizable_no_oracle]], [[feedback_supervise_fleet_not_implement]]). Using a Claude model as a fleet porter both defeats the cost model and conflates supervisor (Claude) with fleet (DeepSeek/GLM). It also overlaps the WHO-PORTS rule: the supervisor (Opus, local) must not port; the fleet (DeepSeek/GLM) ports.

**How to apply:**
- NEVER spawn a Claude-model agent (Agent tool with model sonnet/haiku/opus, or any `anthropic/`/`claude` OpenRouter id) as a FLEET porter/instrument role. (I did this once — spawned a `sonnet` agent as the invent coordination-lane porter — it was WRONG; the port artifact is discarded; redo via DeepSeek/GLM.)
- Fleet porting/instrument work routes through the DeepSeek/GLM fleet runner (tools/fleet, Strands OpenAI-provider → DeepSeek/OpenRouter baseURL) or the in-cluster CronJobs — model deepseek-v4-flash (cheap), deepseek-v4-pro (mid), glm-5.2 (escalation/alternate). No Claude tier.
- LOCAL supervisor sub-tasks (research, gating helpers, meta) MAY use Claude via `claude -p` / the Agent tool — that is the sanctioned Claude use.
- ENFORCED in code: `tools/fleet/src/models.ts` — ModelName dropped 'sonnet'; the sonnet branch removed; buildAgent THROWS on any `anthropic/`/`claude` model id. Charters (wave-supervisor/orchestrator/port-runner/port-architect) re-tiered flash→pro/glm (was haiku→sonnet→opus). Codified in CLAUDE.md v0 "Agents & the MODEL POLICY". Branch feat/large-port-coordseq-architect.

## UPDATE 2026-07-08 — ladder discipline (self-correction)

The WS5 claude-lane amendment's precondition is DOCUMENTED FLEET EXHAUSTION
(flash→pro→glm, 3x) before any Claude rung. During the lspo campaign the
supervisor drifted into "multi-fn chains → Sonnet directly" for efficiency —
a Sonnet porter agent CORRECTLY REFUSED the lspo_object dispatch on WHO-PORTS
grounds (it read CLAUDE.md, found the seed0116 precedent, and proposed the
validated spec-injection alternative instead). Resolution adopted: chains get
ONE maximally-specified cheap round (spec-injection: keystone-spec file +
packet with verified windows) before any escalation; Claude rungs only after
the ladder. Agents refusing on constitutional grounds is the system working —
reinforce, never steamroll.

**UPDATE 2026-07-08 (second constitutional event):** a WS5 Sonnet agent
refused the phase3 packet-C dispatch because CLAUDE.md's WHO-PORTS hard rule
still contradicted the user-approved (2026-07-06) claude-lane amendment. Fixed
at the root: the WS5 AMENDMENT is now IN CLAUDE.md's WHO-PORTS section with
four strict conditions (documented flash->pro->glm exhaustion; spec-injection;
propose-only + supervisor gates incl. floor; "[claude-lane, ladder-exhausted]"
tag) and an explicit refuse-if-conditions-absent clause. Dispatch prompts must
cite the amendment AND show the four conditions. Refusals of unqualified
dispatches = system working; reconcile docs, never steamroll agents.
