---
name: project_hero_run_fastbank_diff_gate_unsatisfiable
description: "build-tool-hero-run-fastbank-diff-001 gate is unsatisfiable — hero-position instrument can't gate fastbank; needs a utrack/gettrack capture-side diff instead"
metadata: 
  node_type: memory
  type: project
  originSessionId: c4c0c772-87b9-49c1-a200-621cd9f62735
---

**build-tool-hero-run-fastbank-diff-001 (tools/hero-run-fastbank-diff.mjs): gate UNSATISFIABLE by any honest instrument. RETIRE / re-spec as a harness-capture ticket.**

The packet asks: harden a Gate-0 instrument for the seed0003 Fast-hero run-loop
"extra world-block" bug so it is CLEAN on seed0004/seed0017/seed0900 (negative
controls) and REPRODUCES seed0003's turn13/14 fast-bank gap. Verified against
live C+JS traces (node22, FF_RUNBANK_TRACE=1), all three honest designs fail:

| design | seed0003 | seed0004 | seed0017 | seed0900 |
|---|---|---|---|---|
| broad hero-position (current tool) | FIRE @171 ✓ | **FIRE @21 ✗** | clean ✓ | clean ✓ |
| run-scoped hero-position | **clean ✗** | clean ✓ | clean ✓ | clean ✓ |
| structural extra-worldblock count | FIRE @13 ✓ | clean ✓ | **FIRE @5 ✗** | clean ✓ |

**Two load-bearing facts that make it a three-way contradiction:**
1. **seed0017 ≡ seed0003 structurally.** Both press an uppercase run key and bank
   a 2nd domove; both JS traces show the identical `D W D` at one moves-number
   (seed0003 turn13 moves=13: D(10,17) W(10,17) D(9,17); seed0017 turn5 moves=5:
   D(30,14) W(30,14) D(30,13)). The extra world-block C doesn't have is present
   in BOTH. But `first-divergence seed0017` = RNG-COMPLETE **PASS** — the extra
   world-block is a benign no-op there. So no structural check separates the
   fire-session from the clean one.
2. **seed0004 genuinely FAILS at turn 21**, `first-divergence`: C rn2(64)=17 vs
   JS rn2(67)=22 @moveloop_core, HERO drift C=(77,17) vs JS=(76,18), + MISSING
   `--More--` on "A bear trap closes on your foot!". That is a bear-trap/paging
   (input-consumption) bug, NOT the monster-scent-trail fastbank mechanism — but
   its hero drift is indistinguishable in kind from seed0003's own downstream
   hero drift (turn171 C hero=(13,5) vs JS=(13,4)). So no position-consequence
   check separates seed0003-fire from seed0004-clean. seed0004 is NOT a valid
   clean control; the packet's "non-Fast, trivially clean" premise is false.

**Root cause of unsatisfiability:** hero position is a shared downstream variable
that EVERY upstream bug corrupts, so a hero-position instrument is not
fastbank-specific (fires on seed0004's paging bug); and the fastbank STRUCTURAL
signature (extra world-block) is genuinely present-but-benign on passing runs
(seed0017), so it's not a divergence predicate. seed0003's fastbank bug only
manifests via a MONSTER reading a corrupted `game._track.utrack` ring-buffer
entry ~150 turns after the extra world-block's settrack write — hero position
doesn't diverge until the cascade reaches it.

**What WOULD gate it (lever-1 build-tool spec, next):** a capture-side
`utrack`-corruption diff, not a JS session-replay tool. Instrument C+JS to emit,
per turn, (a) every settrack() write (the hero square recorded into utrack) and
(b) every gettrack() read a tracking monster performs. The fastbank divergence =
JS's utrack contains a hero-square entry (from the extra world-block's settrack)
that C's does not, AND a monster's gettrack() consumes THAT entry. That is
fastbank-specific and would be clean on seed0017 (extra entry present but never
consumed by a monster in the ring window) and silent on seed0004 (paging bug,
different subsystem). Requires a harness capture change (utrack side-channel +
gettrack read log), routes to harness-unpark, NOT a js/ or tools/ edit.

Do NOT oracle-fit the tool (hardcode session id / turn>100 / bear-trap-turn skip)
to force the gate green — forbidden by anti-scaffold + Cardinal Rules. The
FF_RUNBANK_TRACE markers in js/allmain.js + js/fastforward.js are RNG-neutral and
fine to keep as raw material for the utrack instrument. Related:
[[project_dogloop_vision_reset_replay_gap]], [[feedback_passing_session_control_check]].
