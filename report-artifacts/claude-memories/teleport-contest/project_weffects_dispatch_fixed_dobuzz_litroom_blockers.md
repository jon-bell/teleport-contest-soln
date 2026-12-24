---
name: project_weffects_dispatch_fixed_dobuzz_litroom_blockers
description: "weffects cast-spell dispatch fixed (oc_dir table gap); remaining REDs are dobuzz + litroom, not weffects"
metadata: 
  node_type: memory
  type: project
  originSessionId: 3a662e15-5f2c-46f5-82bb-7b3d4aa16be9
---

Packet port-gen-weffects-001 (claude-lane, ladder-exhausted). Fixed the real
weffects bug: `oc_dir_of` in js/zap.js only carried WAND_OC_DIR (otyps 410-434),
so every CAST-SPELL pseudo-obj otyp (366-406) defaulted to NODIR → wrong branch
(that IS the "RED 6/6, 2v1 rng" signature: only exercise fired, IMMEDIATE's
rn1(8,6) never reached). Fix = added faithful `SPELL_OC_DIR` table from
objects.h SPELL() defs. Flipped 2/6 GREEN: 376 SPE_FORCE_BOLT + 405
SPE_STONE_TO_FLESH (both IMMEDIATE → exercise + rn1(8,6)).

Remaining 4 REDs are DOWNSTREAM helpers, NOT weffects (weffects passes correct
type=BZ_U_SPELL(bz) and nd=ulevel/2+1, verified):
- RAY spells 367/369/370 (magic missile/cone of cold/sleep) diverge INSIDE
  ubuzz→dobuzz (buzz-engine ray loop, js/zap.js:1292). Signatures:
  rng_result_tape_underrun / tape_oor(rn2(6) got 53) → JS ray draws a different
  rng sequence than C. Likely a dobuzz/zhitm/zhitu bug OR a monster/level
  capture gap (JS ray hits different tiles). Needs its own packet on the buzz
  engine — NOT a weffects edit.
- NODIR light 372 hits `litroom`/`lightdamage` stubs (js/zap.js:2376-2377,
  throw 'not yet ported'). Both are 0-rng / 0-captured-state no-ops on this
  record but porting them faithfully = 2 more functions.

Note: study_book-green-corpus.jsonl regression control is RED 17/17 at BASELINE
(pre-edit) in this worktree — a stale/broken control fixture, not a weffects
regression. See [[project_subsystem_first_pivot.md]].
