---
name: feedback_fuzz_soak_protocol
description: "User directive (2026-06-04): orchestrator should ALWAYS run a steered fuzzing soak on the LAST wave's changed subsystems in parallel with the next wave, to catch overfit early and reduce tail-chasing. Codify in orchestrator SKILL.md once validated."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 756ed600-0001-498b-af2b-0c3414210972
---

User directive (2026-06-04, jon): **"ALWAYS do a fuzzing soak for last wave's
progress while running next wave. then we can reduce tail-chasing."** Plus the
companion rule: if I have a direction question and don't hear back in ~30 min,
make the best call and proceed (bias to action; document the choice).

**Why:** the fuzzer is the anti-overfit / faithfulness net — a porter staring at
1-2 sessions can "fix" them by matching their RNG/screen without porting C's real
logic (the umovement-keystone overfit-table retrospective). A *faithful* port
passes the fuzzed corner cases; an *overfit* one diverges on the first corner case
the visible sessions never exercised. Catching that ONE WAVE LATER (during the next
wave) prevents it from compounding into tail-chasing — a quiet overfit that surfaces
as a "new bug" several sessions downstream.

**How to apply (the pipelined protocol, codify in `.claude/skills/orchestrator/SKILL.md`
once validated):** each orchestrator wave —
1. Dispatch wave N+1 porters as usual.
2. IN PARALLEL, launch a **steered fuzzing soak** targeted at wave N's CHANGED C
   functions/subsystems (the changed-files list is already tracked for the
   authoritative working-tree-vs-HEAD compare → free target list). Steered =
   POST-CHARGEN seeds (the default chargen corpus never reaches gameplay; see
   [[reference_fuzzing_toolchain]] + the steering gap). The post-chargen seeding
   built 2026-06-04 (tools/fuzzing-pool sessions->IR or selectSeeds target-mode).
3. A soak divergence whose first-divergence is IN a just-changed subsystem =
   **overfit signal** → flag/revert that fix before committing the next layer.
   No divergence (with genuine gameplay reach) = the wave's fixes validate.

Pre-req that made this feasible: post-chargen fuzz steering (the chargen-dominated
default run only found chargen bugs INC-35/36/37, never the gameplay fixes). The
soak is the standing Pool-D net at wave granularity. NOT yet codified in SKILL.md —
do that after the steering approach is proven on a real wave.
