---
name: feedback-opus-supervisor-fable-evaluates
description: "Production target — wave-supervisor (and similar fleet-manager skills) run as OPUS sub-agents; Fable's role is director/evaluator, not executor"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 8b9cb31d-02d7-4aa4-91c5-0b70c71062f1
---

The production target for the wave-supervisor skill is an **Opus agent**, not
Fable. When validating or running fleet-manager skills, Fable (the main
session) should spawn an Opus sub-agent (Agent tool, `model:"opus"`, no
worktree isolation — supervisor works in the main tree) to execute the skill,
and act as overseer/evaluator: prepare adversarial probes, audit telemetry
against git/score artifacts, grade decision quality.

**Why:** user rejected Fable running the supervisor directly during the
2026-06-11 wave-supervisor validation planning ("our target is to run the
supervisor as opus not fable"). Running it as Opus also surfaces
model-transfer gaps in the skill text and enables true probe blinding.

**How to apply:** Fable = campaign director (probe prep, injection,
independent audit, verdict); Opus = supervisor executing
`.claude/skills/wave-supervisor/SKILL.md` verbatim, spawning its own haiku
porters. Single-writer rule: while an Opus wave is in flight, Fable is
read-only on the repo. See [[feedback-orchestrate-via-own-subagents]] and
[[feedback-validate-instrument-not-porting]].
