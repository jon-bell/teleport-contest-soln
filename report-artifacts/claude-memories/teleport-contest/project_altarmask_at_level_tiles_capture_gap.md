---
name: project_altarmask_at_level_tiles_capture_gap
description: altarmask_at un-greenable (level_tiles null); port faithful in js/cmd.js; harness recapture.
metadata: 
  node_type: memory
  type: project
  originSessionId: 66e94e54-0cd3-40b5-a744-ded459f0d35e
---

altarmask_at (pray.c:2489 → js/cmd.js) reads `levl[x][y].typ`/`.altarmask` (and,
for a furniture-mimic altar, `m_at(x,y)->mappearance==S_altar`). All 12 recaptured
records (V11 park, seed0005/seed0365) have `level_tiles = null`, `fmon` entries carry
no `mappearance`/`m_ap_type`, and NO side-channel carries per-cell `typ`/`altarmask`.
So the replay bridge (replay-core.mjs:566-572 leaves game.level undefined when
level_tiles absent) can't reconstruct the altar → `_levlAt(68,4)` returns null → port
returns 0, C returns 1 (or 9/10). 12/12 RED_DIVERGED (exp=1 got=0). Fleet ladder
exhausted; claude-lane confirmed port FAITHFUL.

Port landed in js/cmd.js (export altarmask_at): inlines has_mcorpsenm
(`mon.mextra && MCORPSENM(mon)!==NON_PM`), S_altar=33, uses existing `_levlAt`/
`M_AP_TYPE`/`IS_ALTAR` idioms (same as `_on_altar`/`_a_align`). No RNG. blocker_class
= missing_side_channel:level_tiles. Same class as [[project_dfeature_at_level_tiles_capture_gap]],
[[project_inside_shop_level_tiles_capture_gap]], [[project_level_grid_null_tiles_empty_traps_gap]].
Lane = harness recapture (level_tiles + altarmask/typ per-cell channel). NOT a port bug.

DECOMPOSED 2026-07-11 (branch decomp/altarmask_at-1783728989170, commit 3cce111f):
instrument ALREADY EXISTS — `node tools/equiv-test/capture-adequacy-gate.mjs --fn
altarmask_at` reports RED/SUSPECT_BLIND (reads levl→level_tiles unpopulated), --self-test
proves the RED→GREEN flip monotonic. Root PROCESS bug: gen-port-tasks unparked the packet
on EMPTY globals_read (extractor blind to array-subscripted levl[x][y]) despite the gate
flagging RED → 5 models burned. Fix = 1-line toggle: add 'altarmask_at' to LEVEL_TILE_FNS
in tools/generate-auto-trampolines.mjs (read-only → before-snapshot only, same class as
inside_shop; NO wsv-V7 schema cascade), rebuild recorder, recapture. Deliverables: ledger
entry (body_field_not_captured:levl), plan tasks/generated/plans/altarmask_at.plan.json,
packets harness-altarmask_at-recapture-001 → port-altarmask_at-refix-002 (port packet has a
predispatch adequacy-gate guard), docs/DECOMP-altarmask_at.md. Meta lever: wire the adequacy
gate into gen-port-tasks so levl-class readers auto-park to harness-unpark.
