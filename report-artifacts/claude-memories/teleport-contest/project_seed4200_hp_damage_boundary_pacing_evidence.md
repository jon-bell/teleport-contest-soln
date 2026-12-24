---
name: seed4200-hp-damage-boundary-pacing-evidence
description: "seed4200 BOTL-HP class — identical d(2,6) damage draws (4+7) but C's --More-- frame shows only hit-1 applied (114) vs JS both (107); accumulates to C HP:1 vs JS -9 (JS dies step 763) so NOT pure paint-timing"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

2026-07-20 evidence (collector --dump-class BOTL + C session rng trace):

- Step 636/637 (ettin mummy, 2 claw attacks): C trace draws `rnd(20)=11 →
  d(2,6)=4 @ hitmu(mhitu.c:1185)` then `rnd(21)=12 → d(2,6)=7`. RAW damage 11,
  identical tape in JS (RNG COMPLETE 16881/16881).
- C's step-637 frame: topline "The ettin mummy hits! The ettin mummy hits
  again!--More--" with **HP 114** — both messages painted, only hit-1's 4
  applied at the flush boundary. JS shows **HP 107** — both hits applied.
- BUT the delta ACCUMULATES (C 114/101/78/48/1 vs JS 107/81/58/19/-9; JS hero
  dies step 763 where C survives at HP:1) — pure paint-lag would oscillate,
  not accumulate, so either (a) C defers APPLYING hit-2 damage past the
  --More-- (state, not paint — mhitu.c mattacku loop pacing with the
  interleaved `>bot @ mattacku(mhitu.c:935)` flush), or (b) a second real
  reducer exists in C's hitmu between the d() roll and mdamageu.

**Why:** distinguishing (a) vs (b) requires the hitmu/mdamageu per-fn ground
truth (captures) or a step-paired APPLIED-HP-vs-PAINTED-HP readout — the
render dump alone cannot separate state from paint.

**How to apply:** decompose hitmu/mdamageu with the capture corpus (or extend
the collector to pair C's `^botl[mdamageu]` markers with HP deltas per
boundary). Do NOT mint a display freeze packet (pickupfreeze retired) and do
NOT mint a damage-arithmetic packet until (a)/(b) is decided — both prior
shapes were mis-scopes. Related: [[project_seed4200_final_keystroke_zhitm_spell_resist]]
(superseded resist diagnosis), [[project_seed4200_read_topline_005_misscoped_tty_artifact]].
