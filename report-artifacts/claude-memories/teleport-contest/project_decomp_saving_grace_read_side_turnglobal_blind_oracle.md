---
name: project_decomp_saving_grace_read_side_turnglobal_blind_oracle
description: saving_grace DECOMPOSED — read-side blind oracle (5 turn-globals uncaptured); corrects a write-set-only misroute
metadata: 
  node_type: memory
  type: project
  originSessionId: 372a31e4-b5cf-4ccd-ae40-cccbc7b83117
---

`saving_grace` (hack.c:4156) DECOMPOSED 2026-07-21 (branch decomp/saving_grace).
Class = WEAK_BLIND_ORACLE, **read-side**. Five models each 1/157 with ZERO port
bug. Fn is RNG-free; return gated on five monster-turn/turn-boundary globals
(svc.context.mon_moving, gs.saving_grace_turn, u.usaving_grace,
gu.uhp_at_start_of_monster_turn, u.usleep) — NONE in captured state_before (only
hero.uhp/uhpmax). Replay early-returns dmg; rec#1 (only firing record, C=uhp-1=12)
un-reproducible. js/cmd.js:14861 already C-faithful → recapture-only, NO re-port.

**LESSON (generalizes):** the 07-18 harness_triage misrouted this by scanning only
the WRITE-set (state_after_diff empty → "corpus-inert / not a clean batch") and
never the READ-set. For a fn whose RETURN diverges, the blind input is on the READ
side — scan globals_read, not just globals_written. Same class as
[[project_read_quaff_dispatcher_needs_seed_coverage]] siblings and
[[project_decomp_make_stunned_hstun_blind_oracle]].

**Fix built:** extended tools/equiv-test/capture-adequacy-gate.mjs (+SIDE_CHANNELS
narrow saving-grace-token match, +CANARIES.hack, monotonic RED→GREEN validated) +
registered SUBSYSTEM_INSTRUMENTS.hack (Gate-0, instrument-first PASS). Path = JS-FREE
side-channel (5 top-level record keys seeded tools-side in the replay fixture; fmon
b13af9b2 / gethungry-usleep precedent), NOT the positional-SCHEMA path (which needs
forbidden js/mapstate_schema.js edits). Leaf packet
harness-saving_grace-recapture-turnglobals.yaml (type harness_change); port packet
HELD/retired-as-porter. Lane = harness-unpark then close. docs/DECOMP-saving_grace.md.
