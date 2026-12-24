---
name: project_crawl_destination_level_tiles_null_blind_oracle
description: "crawl_destination 5-model exhaustion = level_tiles-null blind oracle (zero-RNG pure levl[][] predicate) + lying goodpos return-true stub; DECOMPOSED"
metadata: 
  node_type: memory
  type: project
  originSessionId: 8113153a-bf8c-41a7-ad9d-b92030d3cbfc
---

`crawl_destination` (hack.c:3995) exhausted the 5-model ladder (fleet flash→pro→glm + claude sonnet→opus). DECOMPOSED 2026-07-18 on branch decomp/crawl_destination-*.

**Root cause (two stacked, both invisible to a single porter):**
1. **PRIMARY — level_tiles-null blind oracle.** crawl_destination consumes NO RNG; its boolean return is a pure predicate of `levl[][]` at 3 cells ((x,y),(u.ux,y),(x,u.uy)) via goodpos(x,y,&youmonst,0)/IS_DOOR/block_door/bad_rock. All 327 captures went through the GENERIC auto-trampoline → `level_tiles:null` → all-STONE replay map → return uncomputable. Ladder floored at **158/169 diverged = exactly the FALSE/TRUE return split** (constant guesses). Tell-tale: recordsDiverged == one side of the return histogram.
2. **SECONDARY — lying stub.** `goodpos` is `export function goodpos(){return true}` in js/trap.js:709 (a constant, not a throw), so crawl_destination's first gate silently passes. crawl_destination stub itself is `return true` at js/trap.js:708 (reproduces glm's 158 RED).

All OTHER callees already ported: bad_rock (cmd.js:7670), cant_squeeze_thru (cmd.js:7695), doorless_door (cmd.js:134), block_door (shk.js:905), NODIAG (makemon.js:2818).

**Fix = capture-side, one line:** add `'crawl_destination'` to `LEVEL_TILE_FNS` in tools/generate-auto-trampolines.mjs (read-only levl → before-only, NOT LEVEL_TILE_FNS_AFTER; own --wrap call site needs own capture_emit_level_tiles_before, same as pri_move) + recapture. goodpos & bad_rock ALREADY in that set.

**Deliverables (committed):** canary `tools/equiv-test/crawl-destination-tiles-canary.mjs` (RED 0/327 now → GREEN post-recapture); gap-ledger entry (weak-oracle/level_tiles-null); `harness-crawl_destination-level_tiles-001` (harness_change leaf); `port-crawl_destination-rescoped-001` (depends_on harness+goodpos, blocked_until_gate_green, 6-branch transcription recipe, hero-goodpos ref = teleok in teleport.js); plan + docs/DECOMP-crawl_destination.md.

**Generalizable lever:** any zero-RNG pure-predicate fn reading levl[x][y] is a blind oracle BY DEFAULT under the generic trampoline — check LEVEL_TILE_FNS membership BEFORE dispatching. Same class as [[project_pri_move_level_tiles_blind_oracle]], [[project_enexto_gpflags_level_tiles_null_blind_oracle]]. Follow-up idea in the doc: preflight that auto-files the gap-ledger entry for such fns.
