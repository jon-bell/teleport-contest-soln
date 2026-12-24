---
name: project_goto_level_campaign
description: "The goto_level/mid-game level-transition subsystem is now FULLY PORTED (RNG + render) via an 11-link instrument-gated campaign that flipped seed0015 #26 (2026-06-05). The 12 other descend-cluster sessions have the infrastructure but diverge UPSTREAM first. Gate-0 instrument = tools/level-transition-diff.mjs."
metadata:
  node_type: memory
  type: project
  originSessionId: 756ed600-0001-498b-af2b-0c3414210972
---

**The goto_level() mid-game level-transition subsystem — the "descend" mechanic JS
never had (it called mklev() ONCE at newgame) — is now FULLY PORTED end-to-end (RNG
side + render side).** It flipped seed0015-valk-level2-pit-dog-wait to PASS #26
(2026-06-05) via an 11-link, every-link-zero-regression instrument-gated chain, each
debugged THROUGH `tools/level-transition-diff.mjs` (the Gate-0 instrument built for
it). The chain, in order (all landed on main):
1. goto_level/dodown driver (js/cmd.js): `>` -> next_level -> goto_level NEW-LEVEL-GEN
   branch, re-enters the existing faithful mklev(); keepdogs/losedogs carry, ledger/
   level_info LFILE tracking, u_on_upstairs arrival. (REVISIT/getlev branch still a no-op.)
2. ghost-themeroom placement (js/mklev.js/nhlib.js): a phantom PM_GHOST placed at (0,0)
   — RNG-faithful, STATE-unfaithful (consumed rn2(rndcoord) but discarded the cell) +
   missing asleep/waiting flags. A structural-faithfulness catch.
3. makelevel special-room cascade (js/mklev.js +205): do_mkroom/mkshop + the depth-gated
   COURT/ZOO/TEMPLE/... guard chain (deep bodies WIRE_PENDING) + dungeon-init wiring
   (medusa/mines/oracle levels in src/dungeon_rng.ts). **The full dlvl-2 makelevel body
   is now faithful leaf-for-leaf through mineralize.**
4. mon_arrive With_you pet migration (js/cmd.js): rn2(odds) + enexto_core placement ring.
5. vision_reset on descend (js/cmd.js): the goto_level docrt missed vision_reset() ->
   stale viz_array -> couldsee() false -> dog_goal goal wrong. Structural catch.
6. monster pit-death (js/trap.js/monmove.js/fastforward.js): trapeffect_pit_mon +
   corpse_chance/monkilled_trap + SAFE movemon iteration (iter_mons_safe roster snapshot)
   + MMOVE_DIED propagation. The pet steps on a pit, dies, corpse path runs.
7. render: gold autodescribe (check_here COIN_CLASS), monster door-open sound (postmov
   You_hear), stair-branch color (known_branch_stairs YELLOW vs GRAY + u_traversed).
8. descend arrival render (js/cmd.js/display.js): "You descend the stairs."+the painted-
   snapshot --More-- (old map+Dlvl frozen during paging, same decouple as seed0900 #23 /
   seed0200 #24) + docrt new-level paint; just_an "an F note"; pet pit-death plines.

**Why no immediate MULTI-flip (the catch):** the descend cluster is ~13 sessions
(seed0116/0370/0371/0372/0500/0777/0361/0363/0368/0015/...), but the OTHER 12 all
diverge UPSTREAM of their level-transition (different per-session roots at leaves
~2880-2977, BEFORE the `>`/^V/#levelchange) — so the goto_level infrastructure is
banked for them but doesn't fire until their upstream root clears. **To unblock more
descend sessions: fix each one's upstream first-divergence (via first-divergence/
turn-diff), and the landed goto_level + full makelevel body flips the level-gen leaves
wholesale (verified on seed0015 — the makelevel body matched ~4600 leaves the moment
goto_level fired).** The 9 REVISIT-only sessions need getlev (in-memory level save/
restore) — a SEPARATE half where the user's round-trip property testing
(getlev(savelev(x))==x) applies; defer until one is the closest target.

**Still un-ported in this subsystem (chain as needed):** the REVISIT/getlev branch
(level save/restore); the deep special-room bodies (mkzoo/mktemple/mkswamp — u_depth>4,
no corpus reach yet); the hero-visible Monnam-dependent monster plines (door-open,
pit-fall) — all WIRE_PENDING with no current corpus session reaching them. See
[[project_movemon_paging_snapshot]] for the painted-snapshot decouple the descend
--More-- reuses, and [[reference_mons_ac_data_bug]] for the LVL-table parse-gap class.
