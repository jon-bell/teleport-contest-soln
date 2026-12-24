---
name: project_getobj_earlyout_audit_and_firstdiv_equality_gap
description: "getobj no-candidates early-out audit landed (5 HIGH Tier-1 packets); and first-divergence's input-desync promotion already exists but misses the icStep==divStep case"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9005e0f1-add0-405f-aa6e-7cf03858cb60
  modified: 2026-07-25T20:25:25.164Z
---

**2026-07-25, claude-lane instrument-build `getobj-earlyout-audit`.**

`tools/getobj-earlyout-audit.mjs` (Gate-0 subsystem `getobj-earlyout`, ratchet
baseline `tools/getobj-earlyout-baseline.json`) audits the whole tree for C
getobj's no-candidates early-out (invent.c:1911-1914). It DERIVES the per-verb
requirement from nethack-c each run (forceprompt from GETOBJ_PROMPT; allownone
from the callback's `obj==NULL` arm, resolving one delegation level so
takeoff_ok/remove_ok/wear_ok go through equip_ok; DOWNPLAY-reachability =>
CONDITIONAL) — so it exonerates `read`/`wield`/`throw` (GETOBJ_PROMPT or
allownone) instead of demanding the branch everywhere.

Standing debt it found, each a Tier-1 packet, red→green reference is
`js/potion.js` dodrink: **dozap "zap", doeat_getobj "eat",
getWornObjFromGetobj "wear"/"put on", rhack 'T' "take off", rhack 'R'
"remove"** all read a key where C would not; doapply's early-out ignores the
DOWNPLAY set (fires where C still prompts).

**Why: the commission's premise about first-divergence.mjs was half wrong.**
The "promote root-class to INPUT-CONSUMPTION-DESYNC" rule it asked for ALREADY
EXISTS (`tools/first-divergence.mjs` ~line 620, sets `rootClass.tag =
'input-desync'`). The real gap is its guard: `icStep < divStep` STRICTLY. When
the leaked keystroke is itself the diverging step (JS eats key N as a getobj
answer while C runs it as a command — the seed0005 turn-19 shape), `icStep ===
divStep` and the promotion never fires, so classifyRoot's HERO-POSITION-CASCADE
stands while the INPUT-CONSUMPTION line names the truth. Proposed predicate:
`icStep < divStep || (icStep === divStep && cCategory !== jsCategory)`. NOT
landed — at equality a category flip can be an EFFECT of the RNG divergence, so
it needs the all-64 control run (no PASS verdict may change) before landing.
See [[feedback_passing_session_control_check]], [[project_two_tier_charter_2026_07_24]].

**Anti-vacuity pattern worth copying for static lints:** generate the negative
canary by splicing the known-good code OUT OF THE LIVE FILE at gate time, not
from a checked-in fixture — it cannot rot. Plus a C-side check that the derived
predicate still reproduces transcribed facts, which catches the parser
degrading to "everything unknown" (the vacuous-green mode).
