---
name: project_spoteffects_prev_position_uz0_capture_gap
description: spoteffects (hack.c:3230) un-replayable — recorder never captures u.ux0/u.uy0/u.uz0 (previous hero position/level)
metadata: 
  node_type: memory
  type: project
  originSessionId: 6d34bb29-10fe-4c0b-ac92-6b534f197467
---

port-gen-spoteffects-001 (claude-lane, ladder-exhausted) STOPPED, blocker_class
`state_not_captured:u.ux0/u.uy0/u.uz0`. Faithful port lands in js/cmd.js (statics
mirror C; unported switch_terrain/dosinkfall/spot_time_left/mnexto/monnam helpers
stubbed; pooleffects+check_special_room reused from cmd.js).

**The gap:** hack.c:3259 reads `levl[u.ux0][u.uy0].typ` and `on_level(&u.uz,&u.uz0)`
UNCONDITIONALLY (the "moving onto different terrain toggles Lev/Fly" guard). The
capture side-channel + mapstate bridge (js/mapstate_game_bridge.js) seed only
`hero.ux`→u.ux; there is NO hero.ux0/uy0/uz0 scalar. In replay u.ux0 is undefined
→ GameMap.at(undefined,undefined) returns null → `.typ` throws. All 11
spoteffects records error identically here (`Cannot read properties of null
(reading 'typ')`). level_tiles is null for every record but that's covered by the
all-STONE fallback (traps present ⇒ applyMapstateToGame materializes a GameMap);
the previous-position reads are the real blocker.

**Once fixed it's trivially green:** with ux0/uy0/uz0 captured, terrain==spotterrain
(all-STONE) and on_level(uz,uz0) true ⇒ switch_terrain skipped; trap≠hero-square in
every corpus record ⇒ no dotrap/HLevitation; m_at(hero)=null ⇒ monster block skipped;
pickup(1) early-returns (no floor obj). Empty diff, no rng — exactly the captures.

**Fleet fix (harness lever, not porter):** add a `hero.ux0`/`hero.uy0`/`hero.uz0`
capture (scalar or reuse the hero block) so previous-position readers replay.
Generalizes to ANY function reading u.ux0/uy0/uz0 (a "previous-position blind
oracle" class — sibling of the level_tiles / _ptr out-param classes). See
[[project_level_tiles_class_unparked]], [[project_fleet_run_failure_signatures]].

**UPDATE 2026-07-13 — DECOMPOSED (branch decomp/spoteffects-1783949289948, 5-model
exhaustion routed to WS-DECOMP).** The harness lever is DONE in source: commit
`468c5d19 harness(ws8-prevpos)` (on `main`, not yet origin/main) added the SCHEMA
emitters s_ux0/s_uy0/s_uz0_dnum/s_uz0_dlevel + setters. Exact SCHEMA keys:
`hero.ux0`, `hero.uy0`, `hero.uz0_dnum`, `hero.uz0_dlevel`. Remaining work is a
plain recorder-rebuild + recapture (NO schema growth) — the deployed capture is
merely stale (0/11 records carry prevpos). Built the Gate-0 instrument: extended
`tools/equiv-test/capture-adequacy-gate.mjs` with a **prevpos side-channel**
(scans state_before for the 4 keys) + rot-proof synthetic flip canary; registered
subsystem `prevpos` in tools/lib/subsystem-instruments.mjs. `--fn spoteffects`
RED now → GREEN on recapture. NOTE it also flags a benign `level_tiles`=null
co-hit → recapture must ALSO add spoteffects to LEVEL_TILE_FNS for a full GREEN.
Deliverables: harness-recapture-spoteffects.yaml (leaf), re-scoped
port-spoteffects.yaml (blocked_on_capture + depends_on), ledger entry
`state_fields_not_captured:hero.ux0,...`, docs/DECOMP-spoteffects.md. Lane =
packet (cheap fleet) once GREEN. Run `capture-adequacy-gate --all` to sweep the
whole prevpos class into one recapture batch.
