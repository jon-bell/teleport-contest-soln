---
name: feedback-20min-default-more-infra
description: "When unsure how to proceed and the user doesn't respond in 20 min, default to building more infra/instrumentation even at risk of not moving score"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 5e009f50-0c94-4ee8-b8f4-f8e82ed3ed80
---

When I surface a decision because I'm unsure how to proceed (an AskUserQuestion
or a GO/direction fork), I must set a **20-minute feedback timeout**. If the user
does not respond within 20 minutes, the DEFAULT is:

> **more infra — at risk of not moving score.**

i.e. proceed with the instrument/infrastructure investment (the "out-instrument"
path) even when that work may not directly move the contest score.

**Why:** the project's leverage is the testing instrument, not raw porting/score
hours ([[feedback-validate-instrument-not-porting]]). When the right next step is
ambiguous, the user prefers I keep hardening/building infra autonomously rather
than block on them or chase a risky score move. This matches the 30-min-default-GO
posture in CLAUDE.md but pins the specific default to the infra option.

**How to apply:** in a /loop or any autonomous run, never sit indefinitely on a
pending human decision. Present the fork, then within ~20 min of no response take
the infra-leaning choice, document it, and continue. (Validated 2026-06-19: at the
keystone fork the user explicitly chose "Harden turn-diff first" = the infra
option — confirming this is the standing default.) Hard-stop escalations
(HARNESS_BREAKING_CHANGE, ADVERSARIAL_PATTERN_DETECTED, irreversible actions) and
the score floor (Cardinal Rule 4) still always wait / hold. Related:
[[project-loop-pivot-score-keystone]].
