---
name: project_goodpos_level_tiles_blind_oracle
description: "goodpos un-greenable — return decided by uncaptured levl[x][y] terrain (level_tiles=null); port faithful, 414/500 RED = every TRUE record."
metadata: 
  node_type: memory
  type: project
  originSessionId: 03a96b17-ffe2-4ce5-b419-70d2e154b512
---

goodpos (teleport.c:85) WS5/claude-lane escalation (fleet failed VACUOUS,
recordsRun=0 = export_missing). Ported faithfully to js/teleport.js; sweep:
run=500 diverged=414, rec#1 exp=1 got=0.

**Blind oracle (level_tiles=null), same class as [[project_doorlock_level_tiles_blind_oracle]],
[[project_inside_shop_level_tiles_capture_gap]], [[project_dfeature_at_level_tiles_capture_gap]],
[[project_boulder_hits_pool_level_tiles_gap]], [[project_altarmask_at_level_tiles_capture_gap]].**
All 500 goodpos records carry `level_tiles:null`, so the replay bridge builds a
fabricated all-STONE GameMap. goodpos's return is decided by
`accessible(x,y)`/`is_pool`/`is_lava` reading `levl[x][y]`, which is uncaptured.

Two proofs (both via [[project_identical_args_falsifier_uncaptured_state]] method):
1. Falsifier: identical args `(x=25,y=4, gpflags=CHECKSCARY|AVOID_MONPOS, mtmp=NULL)`
   appear with BOTH return=1 and return=0 → same inputs, different C returns ⟹
   uncaptured state (the real terrain) decides.
2. All 414 TRUE records have `accessible(x,y)==false` on the all-STONE map (typ=STONE=0),
   yet C returned TRUE (real level had ROOM/CORR). diverged=414 == ret1 count ==
   accessible-blind count. The 86 FALSE records all pass.

Reachable branches on the all-STONE map never touch is_pool/is_lava/S_EEL/water/lava
(all false; rng_consumed empty on all 500 → eel rn2(13) never fires) nor the
goodpos_onscary/is_exclusion_zone stubs (accessible() short-circuits to false first).
So the faithful port runs clean — the 414 divergences are pure capture gap.

FIX = harness: capture `level_tiles` (the levl[x][y] terrain snapshot) for goodpos
records, then the faithful port greens as-is. Unported helper still owed for the
checkscary/m_id==0 path: goodpos_onscary (currently a throw-stub, unreached in replay).

**DECOMPOSED 2026-07-11 (branch decomp/goodpos-*, docs/DECOMP-goodpos.md).** Registered
Gate-0 `SUBSYSTEM_INSTRUMENTS.teleport` on capture-adequacy-gate.mjs. KEY instrument
generalization: goodpos reads levl only TRANSITIVELY (via accessible/is_pool/is_lava/
is_waterwall/closed_door/may_passwall) — no literal `levl[` in its body — so the gate's
hard `levl[` matcher missed it and would have stayed STICKY-RED even after recapture
(non-monotonic/broken oracle). Added a SOFT levl side-channel (matches those helper
calls) that feeds inputSignature (makes PROVEN_BLIND→ADEQUATE flip monotonic) but never
asserts static_blind (no false-park; excluded from scanAll). Now generalizes the gate to
the whole transitive-terrain-read class. Packets: harness-goodpos-level_tiles-recapture
(add goodpos to LEVEL_TILE_FNS, before-only) → port-goodpos-002 (Gate-0 pre-dispatch
gated) ; port-goodpos_onscary-001 independent leaf. Ledger entry filed (fn=goodpos,
body_field_not_captured:levl). Lane=packet.
