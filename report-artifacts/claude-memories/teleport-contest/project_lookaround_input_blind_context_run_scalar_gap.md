---
name: project_lookaround_input_blind_context_run_scalar_gap
description: "lookaround un-greenable = INPUT-blind oracle (level_tiles-null + context.run/travel scalars uncaptured); fix is harness-unpark recapture, NOT a js edit"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4f15824a-9cd3-461d-9862-fc7c6c53721e
---

`lookaround` (hack.c:3813, live in js/look.js:429) was routed to the decomposer
after the 5-model ladder (deepseek-flash/pro, glm-5.2, sonnet, opus) all failed at
matching diverge counts (79/781, then 30/297 after a partial recapture). RE-DECOMPOSED
2026-07-18 (prior 2026-07-16 doc/ledger never landed to main) → docs/DECOMP-lookaround.md
+ committed on branch decomp/lookaround-*. Verdict UNCHANGED and now CONFIRMED with tools:
capture-adequacy-gate --fn lookaround = RED PROVEN_BLIND w/ 1 dynamic collision group
(identical captured inputs → different C outputs, un-passable). Landed: gap-ledger entry
rewritten (was generic WS11 weak-oracle stub) → reason=body_field_not_captured:levl w/
compound missing_channels; `harness-lookaround-recapture-001` (harness_change) +
`port-lookaround-recapture-001` (CONDITIONAL: dispatch to cheap fleet ONLY if recaptured
sweep RED, else close — port already faithful). NOTE the packet mislabels target_js_file
as js/cmd.js; fn is actually js/look.js:429.

**Verdict: INPUT-blind oracle, not a port bug.** The 79 diverging records ==
EXACTLY the 79 non-empty `state_after_diff` records; the 702 empty ones all pass.
Cause: capture feeds the no-args port neither the terrain (`levl`,
`level_tiles:false`) nor the run-mode (`svc.context.run`/`travel` absent —
state_before has only `context.ident`). Port bails to `svc.context.run==0` early
return for every record → empty diff → passes no-change, fails all change records.
Un-passable by ANY port. `capture-adequacy-gate --fn lookaround` already prints
`RED PROVEN_BLIND` + a dynamic collision falsifier.

**Fix (harness-unpark, 3 additive input-capture fixes):** (1) add `lookaround` to
`LEVEL_TILE_FNS` in tools/generate-auto-trampolines.mjs (reads levl only → NOT
LEVEL_TILE_FNS_AFTER); (2) `svc.context.run` (unsigned) positional SCHEMA scalar in
harness/capture.c mirroring `context.ident` (+ equiv_oracle.c schema + mapstate_schema.js
seed); (3) `svc.context.travel` (boolean) same wiring. Then recapture + refresh
fixture. Packets: `harness-lookaround-recapture-001` (→ harness-unpark) unblocks the
CONDITIONAL `port-gen-lookaround-recapture-001` (dispatch to cheap fleet ONLY if the
recaptured sweep goes RED; if diverged=0 the js/look.js port was faithful, close
without dispatch). Corrected the stale gap-ledger entry (was mis-labelled
`state-diff-blind → effect-capture channel`; effects ARE captured, inputs are not).

**Generalizable lever:** the `context.run`/`context.travel` scalar gap is shared by
the whole run/travel command cluster (domove/findtravelpath/any svc.context.run|travel
reader) — batch those recaptures together. level_tiles side is the same family as
[[project_move_special_level_tiles_blind_oracle]] / [[project_goodpos_level_tiles_blind_oracle]] /
[[project_enexto_gpflags_level_tiles_null_blind_oracle]] / [[project_pri_move_level_tiles_blind_oracle]].
Same falsifier signal as [[project_null_front_loaded_corpus_blind_oracle]] (identical
diverge count across the model ladder ⇒ check the oracle first) and
[[project_identical_args_falsifier_uncaptured_state]].
