---
name: project_enexto_gpflags_level_tiles_null_blind_oracle
description: "enexto_gpflags un-greenable — level_tiles captured null, goodpos rejects all → underrun; fix = add to LEVEL_TILE_FNS + recapture"
metadata: 
  node_type: memory
  type: project
  originSessionId: de4de949-27cf-44f9-8e43-b574010e21fe
---

enexto_gpflags (teleport.c:205) escalated to claude-lane; STOPPED as a HARNESS
gap, NOT a js edit. Same class as [[project_pri_move_level_tiles_blind_oracle]]
and [[project_move_special_level_tiles_blind_oracle]].

**Evidence (all 22 records):** `level_tiles === null`, `return === 1` (TRUE),
tape length = 45 (or 38 at edges) = EXACTLY the near-pass collect_coords shuffle
count. The existing js/teleport.js port (enexto_gpflags→enexto_core→collect_coords
→goodpos_simple) draws exactly 45 in the near pass — the RNG port is FAITHFUL.
But goodpos_simple reads `game.level.at(x,y).typ`; with level_tiles null the grid
is all-STONE (seedRoomsFromCapture only rebuilds `level.rooms[]`, never per-cell
typ), so EVERY near candidate is rejected → JS falls through to full-map pass +
2nd enexto_core → 3288 draws → `rng_result_tape_underrun` at draw #46 → returns
FALSE (C returned TRUE).

**Why no js fix exists:** C returns TRUE consuming only the near-pass shuffle
because its goodpos accepted a near candidate against the REAL tile grid. cc.x/cc.y
are NOT asserted (state_after_diff=[]), so ANY accepted near candidate → GREEN — but
JS can't accept any without the tile grid. Reconstructing accessibility from the
rooms rectangles inside goodpos would be non-faithful (C reads levl[x][y].typ, not
room rects) and oracle-fitting — almost certainly the prior fleet floor-regression
(INTEGRATION failure in this packet's history: a fudged goodpos passed the isolated
sweep but broke real m_initgrp pet placement).

**Fix (harness-unpark):** add `'enexto_gpflags'` (+ inner `enexto_core`) to
`LEVEL_TILE_FNS` in tools/generate-auto-trampolines.mjs:860 (alongside goodpos /
move_special / pri_move), rebuild recorder, recapture so level_tiles is populated,
refresh fixture, unpark. blocker_class: `missing_side_channel:level_tiles`.

**RE-DECOMPOSED 2026-07-20 (commit 961daf2f).** The level_tiles=null gap is
CLOSED (harness-unpark-0718 / commit 0ccf43fd: 98 records, tiles populated,
capture-adequacy GREEN). But a RESIDUAL blind oracle remains and is the real
reason a re-dispatch still floor-regresses: **cc (the output coord) is not
captured** — `return==1` on 98/98, rng tape = near-pass shuffle ONLY (blind to
which candidate goodpos accepts), `args_after==null`. That is the documented
`deepseek-v4-pro diverged=0 -> INTEGRATION floor-regression` (wrong-accept
goodpos passed the isolated sweep, broke m_initgrp). Fix = harness_change adding
`enexto_gpflags:[{arg:'cc',type:'coord *'}]` to ARG_MUTATION_FNS (coord* already
in STRUCT_FIELDS -> pure additive after-snapshot; ledger reason
`body_field_not_captured:cc`), making the cc-sweep a STRONG transitive Gate-0.
Packets I->L->K: harness-enexto_gpflags-cc-outparam-capture -> port-gen-set_mon_data-001
(500-rec leaf) -> port-gen-enexto_gpflags-002 (co-port bundle goodpos/
goodpos_onscary/enexto_core; goodpos is a return-true stub in js/trap.js:709 and
has NO standalone fixture — parked identity_blind_0717, so gated transitively by
cc-sweep). Lane=packet. Do NOT re-dispatch the port until the cc-capture green.

**DECOMPOSED 2026-07-15 (branch decomp/enexto_gpflags-*, docs/DECOMP-enexto_gpflags.md).**
KEY generalization: the pre-existing capture-adequacy-gate was BLIND to this — its
static matcher `/\blevl\s*\[/` reads only the immediate body, and enexto_gpflags
(calls enexto_core) AND goodpos (reads via accessible/is_pool macros) have NO
literal `levl[`, so the gate wrongly said ADEQUATE/route:porter. Added
`SIDE_CHANNELS.levl.callMatch` (flags a fn that CALLS a known terrain-reading
callee goodpos/enexto_core/accessible/is_pool/is_lava/is_waterwall/may_passwall/
closed_door while own level_tiles=null) — generalizes to the whole TRANSITIVE-
terrain-read class. Scoped to `--fn`/canary (scanAll unchanged, no storm);
monotonicityTest now accepts SUSPECT_BLIND→ADEQUATE. Registered
`SUBSYSTEM_INSTRUMENTS.teleport` with canaries red=[enexto_gpflags]
green=[goodpos] (goodpos = live GREEN proof, already unparked 07-13, 500/500
populated). Packets: harness-enexto_gpflags-level_tiles-recapture (leaf) →
port-gen-enexto_gpflags-002 (PRE-DISPATCH Gate-0 gated). Ledger entry filed. Lane=packet.
Verify RED today: `node tools/equiv-test/capture-adequacy-gate.mjs --fn enexto_gpflags`.
