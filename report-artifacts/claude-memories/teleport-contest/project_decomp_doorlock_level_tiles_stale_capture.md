---
name: project_decomp_doorlock_level_tiles_stale_capture
description: "doorlock packet exhausted = capture-blind level_tiles:null (stale AFL-lane fixture), NOT a port bug; decomposed to recapture leaf + lock Gate-0"
metadata: 
  node_type: memory
  type: project
  originSessionId: 7a2f8ef9-313e-4987-8cb3-825578d58d9c
---

DECOMPOSED 2026-07-19 (branch decomp/doorlock-1784470815935, docs/DECOMP-doorlock.md).
Five model attempts (deepseek-flash/pro, glm-5.2, sonnet 24/111, opus 25/111) failed
`doorlock` (lock.c:1104) with NO port bug.

**Root cause:** doorlock reads+writes the door tile `levl[x][y]` (typ=SDOOR/DOOR,
doormask=D_LOCKED/…). Its 111-record fixture came from the AFL/wish-mode lane →
`level_tiles:null` on 111/220 records → replay rebuilds an all-STONE map → real-door
branches collapse to res=FALSE. The **25 TRUE-return records ALL sit in the null-tile
half** = exactly sonnet/opus's divergences (smoking gun). doorlock is ALREADY in
LEVEL_TILE_FNS+LEVEL_TILE_FNS_AFTER (schema correct, fixture STALE) → fix = scoped AFL
recapture (`tools/afl-capture-watcher.mjs --fns doorlock`), NOT schema edit, NOT report.

**Deliverables:** registered subsystem `lock` in capture-adequacy Gate-0
(subsystem-instruments + CANARIES: red=doorlock, green=boxlock/u_have_forceable_weapon;
self-test PASS w/ RED→GREEN flip). Leaf `harness-doorlock-recapture-level_tiles-001`
(harness-unpark lane) → unblocks re-scoped `port-doorlock.yaml` (blocked_until_gate_green;
obstructed+mb_trapped are SAFE STUBS — return-neutral on the compared channel).

**Reusable:** same class as [[project_seed4200_final_keystroke_zhitm_spell_resist]]-adjacent
level_tiles blind-oracle family (selection_filter_mapchar, set_mimic_sym). Secondary
weak-oracle: the replay sweep asserts only return+state_after_diff and NEVER compares
level_tiles_after, so doorlock's door mutation is ungated even post-recapture (follow-up
filed). See index_open_perfn_diagnoses / null-front-loaded-corpus blind-oracle pattern.
