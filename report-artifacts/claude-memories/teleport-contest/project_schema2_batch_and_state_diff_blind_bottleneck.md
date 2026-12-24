---
name: schema2-batch-and-state-diff-blind-bottleneck
description: "2026-07-14 evening: schema2 unpark batch landed (-1017 diverged); post-audit reveals state-diff-blind as the residual supply bottleneck (needs effect-capture channel, NOT seeds/scalars)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5d8ae126-ea6f-43ce-bc60-ec9758fdab09
---

**2026-07-14 evening supervisor session (Fable→Opus mid-session).** Ran the 10x-plan
supply stack: schema2 unpark + seed-lane weak-oracle killer + disp8 M2 hooks, all parallel by LANE.

## schema2 harness-unpark batch — LANDED (commits dc1aa595..510f6633, 7 commits)
Sweep 34,140→33,123 diverged (−1,017), ZERO clean→diverged regressions, floor 36/64 held.
25 fixtures capture-determinism GREEN --side-fields all. 10 packets minted (newegd, neweshk,
copy_mextra, newepri, newomid, new_oname, obj_pmname, put_saddle_on_mon, bury_an_obj, special_dmgval).
- eshk += shoproom/shoplevel (shk_move 30→4); ocarry_* SYNTHETIC_FIELDS union-gated on where==OBJ_MINVENT
  + carrier-inventory side-key; obj.h macro aliases → DERIVED_ALIASES['struct obj *'] (dogfood 500→11!);
  hero.occupation SCHEMA scalar; pri_move → LEVEL_TILE_FNS (null 44/44 → captured; fixes the claude-lane
  misroute that burned sonnet+opus on pri_move today); coordxy*/long* _ptr class drained (find_drawbridge,
  get_cost_of_shop_item, fruit_from_name); fmon channel += 7 status fields (mpeaceful/mcanmove/msleeping/
  mundetected/meating/ispriest/mstrategy) → resolves __bridge_fmon_creation_defaults__ + monster_nearby gap
  with CAPTURED values not invented defaults.
- CRIT BUG FIXED: Is_airlevel() expands through on_level() (a --wrap-captured fn) → calling it in snapshot
  machinery re-enters capture → SIGSEGV every session ~2.6s. Fixed by inlining Lcheck field compares.
  LESSON: any macro used inside snapshot code that expands to a wrapped fn = recursion SIGSEGV; inline it.
- Ledger: 19 resolved/retyped, 21 marked out-of-scope-class (NHFILE*×14 save/restore, lua_State*×6, menu_item**×1).
- Stale-ledger repeats of schema1 lesson: mextra/oextra presence bits ALREADY live — verify vs live sweep before building.
- Recapture kept at /home/researcher/wsv-schema2-recapture (13G, per-session *.raw.jsonl + manifest.json).

## Seed-lane weak-oracle killer — LANDED (e1a264f4, b61d832e, 3b16fd2c, 0c15ed37, ddec95dd)
- capture-dedup FIXED to survive MIXED schema-era fixtures (65-key vs 69-key state_before across the
  schema1 rebuild; the 4 new keys = prev-position class ux0/uy0/uz0_dnum/uz0_dlevel). Keeps newest era,
  purge-first, logs drop count, never dies. Also fixed representatives:[undefined] latent bug + novelty-hash
  IDENT_SIDE_FIELDS missing 5 schema1 side-channels (silent merge drops). Unwedged t_at/mhitm_adtyping/
  mintrap/maybe_unhide_at (were reverting every seed-lane cycle).
- 27 target rows + 7 capture-growth classes / 31 variants for thin scroll/potion/wand/wear/cmd holds.
- seed-lane-harvest.sh armed as post-DONE waiter; window-guard added to seed-lane-loop (skip while harness/ dirty).

## disp8 M2 hooks — Phase A committed (8fc987b1), Phase B RESUMED on sonnet
6 families: pay/throw/mhitu/music/kick/dip-fountain. KEY: Phase A trampolines were compiled into schema2's
recorder rebuild → Phase B SKIPS its own rebuild, builds fixtures from /home/researcher/wsv-schema2-recapture.
Plan: tasks/generated/plans/disp8-plan.md (291 lines). Prior instance died on Fable-5 API limit mid-Phase-B
("RED 3/3 needs a proper control"). Re-dispatched on sonnet — COMPLETE (c4fac637 Gate-0 ×6, 5682bfcd packet
refreshes, 68cc8593 plan closure). Real deliverable = 6 Gate-0 registrations (pay/throw/mhitu/music/kick/dip
-dispatch) so future porter/triage packets on these subsystems aren't mis-scoped under Gate 0. NET NEW PACKETS = 0
(the concurrent harvest loop already minted every non-static/cross-TU leaf); 2 strengthened (do_play_instrument
records 1→64 = the one genuinely-unported family entrypoint; unpaid_cost 4→59). Canary corrections (re-verified,
node22 required): kick GREEN 6/61 not the prior commit's "61/61" (6 no-effect kicks coincidentally agree w/ C).
CHEAP NAMED FLEET FIX AVAILABLE (triage/porter, NOT supervisor — WHO-PORTS): js/cmd.js:7764 `_dryup(x,y,flag){}`
is an EMPTY STUB while real `dryup` lives in js/potion.js:216 → dodip/drinkfountain call the stub → RED. One-line
wire-up (call real dryup). dip-dispatch Gate-0 now registered so a dodip packet is properly scopeable.
STRUCTURAL LIMIT NAMED: ~80 intra-TU callees of these families (hitmu/gulpmu/explmu/summonmu, do_improvisation,
most of shk.c) are `staticfn` = internal linkage = NEVER --wrap-reachable even with the disp8 dispatcher
trampolines → they need a per-BRANCH splitter oracle (new work, filed in disp8-plan for a future batch). This is
the SECOND named structural supply limit alongside state-diff-blind. Evening sweep 34,140→32,160 diverged.

## THE HONEST OUTCOME — supply did NOT refill much; new bottleneck NAMED
Post-schema2+harvest: still 0 never-attempted, ~221 held (UP from 208), ~11 feedable/wave. Harvest minted
~22 packets (newe* now feeding retry-wave) + reprobed 4 (mk_roamer/mswings_verb/throwit/valid_cloud_pos→READY).
**weak-oracle went 56→65 ledgered (audit count 106) — a fresh audit HONESTLY surfacing latent weakness, not a
regression** (strength-gate policy: stale audit can only MISS a weak green, never mis-clear). Breakdown:
32 single-variety-args (seed-fixable), 29 STATE-DIFF-BLIND (NOT seed/scalar fixable), 4 n<5.
**The residual supply bottleneck = STATE-DIFF-BLIND: the recorder captures no channel reflecting the fn's
EFFECT, so a correct port and a no-op stub give identical records → vacuously green → unvalidatable.**
selection_*/confdir/bclose/selection_recalc_bounds class. This is a "needs-its-instrument" signal for an
EFFECT-CAPTURE CHANNEL (struct-contents hash / before-after popcount / SCHEMA scalar), NOT more seeds.
COMMISSION LANDED: docs/COMMISSION-state-diff-blind-effect-channel.md (commit caf854ea) = tomorrow's harness batch spec.
Scoping corrections (important): (1) the ledger's "29" is NOT a census — it's populated incidentally by
strength-gate.mjs's dispatch-hold gate; the real generalizable state-diff-blind population is in the wider
246-fn tools/oracle-strength.json audit (the worked examples selection_do_grow/confdir/bclose live THERE, not
in the ledger). (2) Cluster I (~9 fns) is MISLABELED — no C-side mutation exists, so "state-diff-blind" is a
CLASS_SEVERITY scorer ordering artifact (ranks above return-never-compared); those need a RETURN-COMPARISON
commission, not an effect channel. First effect-channel batch = clusters A(selection)+C(mextra epri)+G(level-tile)+
E(objclass price)+D(hero scalars uexp/urexp/unweapon)+B(fmon status round 2) = ~19-20 ledger fns / ~33-35 full-audit,
ALL additive, mostly extensions of schema2 mechanisms. Deferred CHECK-FIRST (likely stale-ledger, verify with
capture-determinism-check --side-fields all): maybe_unhide_at, switch_terrain, picked_container, free_oname.
Cluster F (glyph buffer, 13+ fns) = brand-new channel, needs one design sign-off.

## Housekeeping / hazards
- stash@{1}='crashguard-wip' = STALE js/ work from 2026-07-05 (trap.js+124/cmd.js+43) — NOT to land, detached-HEAD leftover.
- Unpopped autostash@{0} = stale ledger churn vs old base 6b99b4f7 — superseded; don't pop.
- Committed the harvest write-gaps ledger refresh (f338dd93).

Related: [[subsystem-first-pivot]], [[capture_adequacy_gate_levl_class]], [[null_front_loaded_corpus_blind_oracle]], [[fleet_run_failure_signatures]].
