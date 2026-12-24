---
name: project_priestini_level_tiles_blind_and_makemon_epri_cascade
description: "priestini un-greenable — level_tiles:null blind oracle (pm_good_location) + a cascade of unavailable deps (makemon MM_EPRI init, mkobj unexported, which_armor/rloc/uncurse/mongets stubs)"
metadata: 
  node_type: memory
  type: project
  originSessionId: f1727333-b2f0-4699-a83a-8de7884ca37b
---

`priestini` (priest.c:219, packet port-gen-priestini-001, tier M) is UN-GREENABLE by a
js/priest.js edit. WS5 claude-lane escalation after cheap-fleet ladder exhausted
(deepseek-pro→glm-5.2, 18/18 RED_DIVERGED). Faithful port written; honest RED.

**Root blocker = level_tiles:null blind oracle** (same class as [[project_move_special_level_tiles_blind_oracle]],
[[project_goodpos_level_tiles_blind_oracle]], [[project_enexto_gpflags_level_tiles_null_blind_oracle]],
[[project_lookaround_input_blind_context_run_scalar_gap]]). All 18 records have `level_tiles: null`.
priestini's loop calls `pm_good_location(px,py,prim)` (unported; sp_lev.c:1312 → is_ok_location →
reads `levl[x][y].typ`, sobj_at, is_pool, is_lava) to pick the priest's adjacent good square. With
tiles null, px,py cannot be computed → the makemon placement + MON_AT/rloc "insurance" RNG cannot be
reproduced. Fix = add `pm_good_location`/`priestini` to LEVEL_TILE_FNS + recapture (harness-unpark),
NOT a js edit.

**Compounding deps (make it un-greenable even with tiles):**
- `makemon(prim,px,py,MM_EPRI)` in js/mklev.js is `async` but body has ZERO await → side-effect-sync
  (fmon-head insert, m_id, all RNG complete before the returned Promise). The replay fixture calls
  priestini synchronously and asserts void return, so priestini CANNOT be async. Workaround used:
  recover priest as new `game.fmon` head (detect null via head-changed). BUT diagnostic (bypass loop,
  px=sx,py=sy) shows `EPRI(priest)` is `undefined` after makemon → **makemon's MM_EPRI path does not
  allocate mextra.epri** (needs newmextra/newepri wiring). Separate makemon gap.
- `mkobj` is NOT exported (private `function mkobj` in mklev.js:1437 + js/mkobj.js) → the 2-4 spellbook
  loop (`mpickobj(priest, mkobj(SPBOOK_no_NOVEL,FALSE))`) cannot be called from priest.js. mkobj RNG is
  a large chunk of the 38-58-value tape.
- `which_armor` (makemon.js:3013) and `rloc` (makemon.js:3043) are throwing stubs; `uncurse` and a
  standalone `mongets` export do not exist (mongets is callback-only in makemon.js).
- `(sroom - svr.rooms)` shroom index is pointer-arith over the real rooms array; marshalled sroom is a
  fresh struct-fields object → index recovered by bounds-match (not oracle-checked, shroom not in
  state_after_diff, so harmless).

Observable oracle = RNG result-tape (per [[feedback_redis_single_source_of_truth]] tape sem) +
state_after_diff {fmon.count, context.ident}. Tape includes makemon+mkobj internal RNG, so parity
needs faithful makemon(MM_EPRI) AND importable mkobj — neither available.

Fix ladder (harness/fleet, NOT supervisor port): (1) LEVEL_TILE_FNS recapture for priestini; (2) make
mkobj importable / add makemon MM_EPRI epri-init; (3) which_armor/rloc/uncurse ports. Until then the
packet is mis-scoped for a single-fn port. See [[project_level_tiles_class_unparked]],
[[project_capture_effect_audit_blind_oracle_gate]].

**DECOMPOSED 2026-07-16** (branch decomp/priestini-1784188173266, docs/DECOMP-priestini.md).
Cluster re-verified against live js/ (packet inventory calls_ported was STALE): mkobj IS exported
(mklev.js:3737); which_armor + rloc are STILL throwing stubs; uncurse private (sp_lev.js:2582);
mongets private callback-sig (m_initweap.js:350); makemon still lacks MM_EPRI epri-alloc (C makemon.c:1241).
Instrument landed = same level_tiles class as move_special/pri_move (NO subsystem-registry entry — that's
the wrong mechanism): added priestini + pm_good_location to LEVEL_TILE_FNS (generate-auto-trampolines.mjs)
+ 2 gap-ledger entries. Leaf plan (lane=packet, tasks/generated/plans/priestini.plan.json): L0 =
fix-makemon-mm_epri-alloc + port-which_armor + wire-uncurse-export (all depends_on:[]) + port-gen-pm_good_location
(needs recapture); L1 = re-scoped port-gen-priestini (depends_on all L0 + recapture, stub_ok [rloc,mongets] —
both un-hit by the 18 records: rloc=0-byte corpus/rare insurance, mongets=sanctum=0). NEXT: harness-unpark
recapture, then one cheap-fleet wave over L0, then re-dispatch priestini. Do NOT re-dispatch priestini before
depends_on green (that was the 5-model failure).
