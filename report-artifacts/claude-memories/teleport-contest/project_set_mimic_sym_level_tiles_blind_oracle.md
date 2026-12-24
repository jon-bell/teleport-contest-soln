---
name: project_set_mimic_sym_level_tiles_blind_oracle
description: "set_mimic_sym un-greenable — disguise branch is 100% terrain-selected, level_tiles=null blind oracle (16/27 vacuous, 3 RED)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 18b49ab2-ab51-456c-8591-dc4bb4c1efa2
---

WS5 claude-lane escalation of `port-gen-set_mimic_sym-001` (makemon.c → js/makemon.js).
Ported faithfully (no `?.`, SPECIALIZATION arm correctly omitted per global.h:122,
nocorpse via `game.mvitals[mndx].mvflags & G_NOCORPSE`, has_mcorpsenm/MCORPSENM via
mtmp.mextra). Sweep went 27→**3 diverged** — but this is **un-greenable**, a
level_tiles-null blind oracle (joins [[project_goodpos_level_tiles_blind_oracle]],
[[project_doorlock_level_tiles_blind_oracle]], [[project_inside_shop_level_tiles_capture_gap]],
[[project_boulder_hits_pool_level_tiles_gap]], [[project_altarmask_at_level_tiles_capture_gap]]).

**Why blind:** every disguise branch is selected by per-cell terrain — `levl[mx][my].typ`,
per-cell `roomno` (→ rt/rtype), `is_maze_lev`, `OBJ_AT`, `t_at`. All 27 records have
`level_tiles=null`, so the replay harness fabricates an all-STONE GameMap (built because
`rooms`/`objects` channels are present). My faithful port therefore always takes the
`roomno<0 && !t_at` → BOULDER (0-RNG) arm, while C took shop/roll/maze arms determined by
its REAL tiles. The oracle can't see it because mtmp mutations aren't captured
(`args_after=null`, and m_ap_type/mappearance/mcorpsenm are NOT in `state_after_diff`).

**Evidence:** 16/27 records are (0-rng,0-statediff) → vacuously matched. Of the 11 that
consumed RNG, 8 (incl. rec0 with **rng=209**, a full shop-mkobj path) still "pass" vacuously
because my BOULDER path pops 0 and leftover tape is ignored. Only 3 expose the blindness:
- rec7 (trap at (52,9)): my code hits trap-cell→ROLL_FROM→assign_sym `rn2(8)`, tape[1]=16
  → `rng_result_tape_oor` (C's real terrain routed elsewhere).
- rec10, rec14: `state_after_diff=[context.ident, objs_deleted.count]` — C reached the
  shop/roll→**mkobj+obfree** branch (per-cell roomno→rt≥SHOPBASE); all-STONE can't reach it.

**Fix is a HARNESS task, not a port:** capture `level_tiles` (per-cell typ + roomno) for
set_mimic_sym records, OR add the mtmp disguise fields (m_ap_type/mappearance/mcorpsenm) to
`state_after_diff` so the 16 vacuous greens become real assertions. No faithful port can
select the right branch without the tiles; fitting the 3 (reading capture fields / per-record
casing) is oracle fraud. blocker_class: `missing_side_channel:level_tiles`.
The fleet's 3× RED_DIVERGED history is consistent with this — not a portability failure.

**DECOMPOSED 2026-07-13 (branch decomp/set_mimic_sym-1783904925226, WS12).** Traced the
NULL to the recorder: level_tiles emission is gated by an opt-in allowlist
`LEVEL_TILE_FNS` in `tools/generate-auto-trampolines.mjs:805` (auto-trampoline only calls
`capture_emit_level_tiles_before()` for members); set_mimic_sym isn't in it. TWO one-line
levers, both in that generator file, both routed via gap-ledger entry
(`fn=set_mimic_sym reason=missing_side_channel:level_tiles`) to the **harness-unpark** skill:
(1) input — add `set_mimic_sym` to `LEVEL_TILE_FNS` (before-only, reads not writes levl);
(2) output — add `set_mimic_sym: [{arg:"mtmp",type:"struct monst *"}]` to `ARG_MUTATION_FNS`
so args_after carries m_ap_type/mappearance/mextra_mcorpsenm (STRUCT_FIELDS already has them,
no widening cascade). Then rebuild recorder + recapture from MAIN TREE. Deliverables: plan
`tasks/generated/plans/set_mimic_sym.plan.json` (lane=packet), leaf-0 harness_change +
leaf-1 port-newmcorpsenm-002 (0-byte corpus → transitively gated via args_after) +
leaf-2 port-gen-set_mimic_sym-002 (supersedes -001), `docs/DECOMP-set_mimic_sym.md`.
newmcorpsenm.jsonl=0 bytes; obfree live in js/steal.js (wire, don't stub); in_town live stub.
General lever: the whole level_tiles-null blind-oracle class ([[project_goodpos_level_tiles_blind_oracle]]
etc.) is unblocked by widening LEVEL_TILE_FNS — fold them into one recorder rebuild.
