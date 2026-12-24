---
name: project_command_replay_transition_record_blind_oracle
description: "command-replay records spanning goto_level are un-passable by the command's own port; --exclude-transition-records is the fix (dodown decomp)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 124769b6-a5cb-4fe5-a4d3-b38250c213d0
---

DECOMP-dodown (2026-07-15): the 5-model dodown exhaustion was a WEAK/BLIND
ORACLE, not a hard port. The `>` command-replay canary mixed two disjoint record
classes: (A) TRANSITION records (ret=ECMD_TIME) where C descended a stair, so the
`--wrap dodown` bracket enclosed the WHOLE `next_level->goto_level->makelevel`
chain — a 2115-4096-value rng tape + level-gen state_after_diff (dungeon.dlevel,
new hero.ux/uy, fmon/fobj/stairs counts, context.ident). dodown draws ZERO rng
before goto_level, so these carry NO local signal and are un-passable by ANY
faithful dodown port (the `rng_result_tape_oor` first-divergence is downstream
level-gen, owned by the level-transition campaign). (B) NO-DESCEND records
(ret=ECMD_OK, rng=[]): a real, passable test — sad = `set_move_cmd` hero.dx/dy/dz.
Even a perfect dodown left class-A RED, so the gate never went green.

FIX (landed): `tools/equiv-test/command-replay-oracle.mjs --exclude-transition-records`
skips records whose state_after_diff has a `dungeon.dlevel` change (counted
`transition_skipped`, greppable). RED-now/passable validated: RED 8/8 (current
dodown OMITS `set_move_cmd(DIR_DOWN,0)` -> MISSING hero.dx/dy/dz), GREEN once it
calls set_move_cmd (LIVE, js/cmd.js:8544, = the whole 8-record assertion surface).

**Generalizes** to EVERY command-replay dispatcher whose C body can call
goto_level: doup (ascent), wiz_level_tele/level_tele, trap-door plunges. When such
a family's records are 100% RED with a giant rng tape + `dungeon.dlevel` in the
diff, it is transition-record blindness — reach for `--exclude-transition-records`
(route the chain to the level-transition instrument), do NOT dispatch another
porter. Future harness ask (ledger fn=dodown, weak-oracle): a recorder goto_level
BOUNDARY marker (rng_before_transition + pre-transition snapshot) so PLUNGE records
— where dodown draws rnz(100)/rn2(3)/rnd(4) LOCALLY before goto_level — can assert
the local draws while excluding downstream. Related: [[project_subsystem_first_pivot]],
[[feedback_instruments_for_everything_goal]], [[project_null_front_loaded_corpus_blind_oracle]].
