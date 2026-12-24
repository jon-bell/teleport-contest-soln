---
name: project_set_mimic_sym_decomposed_doubly_blind_makemon_gate0
description: "set_mimic_sym DECOMPOSED — doubly-blind capture-side oracle (level_tiles:null input + void-fn mtmp-after output); Gate-0 subsystem 'makemon' registered on capture-adequacy-gate"
metadata: 
  node_type: memory
  type: project
  originSessionId: 24225406-3c27-4ac4-83e8-c53a1f492d70
---

`set_mimic_sym` (makemon.c:2391) decomposed on branch decomp/set_mimic_sym-1784424549048,
commit 2e9935c3. Five porter models (deepseek-v4-flash/pro, glm-5.2, sonnet, opus) each
failed 53/53 with NO port bug — DOUBLY-BLIND capture-side oracle, unwinnable as captured.

**Lever (the diagnostic signal):** a void fn that (1) branches entirely off the map
footprint it reads (`levl[mx][my].typ/.roomno`, `svr.rooms[].rtype`, `OBJ_AT`, `is_maze_lev`)
AND (2) writes only the pointer-arg struct `mtmp` (m_ap_type/mappearance/MCORPSENM). The
AFL-lane fixture carries `level_tiles:null` ⇒ replay rebuilds an all-STONE map ⇒ wrong
branch ⇒ wrong rn2 sequence ⇒ 100% diverge; and `state_after_diff` is global-only, never
snapshots mtmp-after ⇒ even a green sweep proves nothing. Same class as
[[project_mon_break_armor_decomposed_blind_oracle_coverage_observability]] (void side-effect)
+ level_tiles:null blindness ([[project_enexto_gpflags_level_tiles_null_blind_oracle]],
[[project_crawl_destination_level_tiles_null_blind_oracle]]).

**Instrument:** registered Gate-0 subsystem `makemon` in tools/lib/subsystem-instruments.mjs
→ tools/equiv-test/capture-adequacy-gate.mjs. RED→GREEN oracle:
`node tools/equiv-test/capture-adequacy-gate.mjs --fn set_mimic_sym` (RED/exit1 today,
SUSPECT_BLIND channels_required=2 populated=1). Note: `levl` is array-subscripted so the
inventory extractor's globals_read misses it — that blind spot is WHY the packet unparked.

**Fix = harness recapture, not porter effort.** set_mimic_sym is already in LEVEL_TILE_FNS
(generate-auto-trampolines.mjs:928) but the 64 sessions produce ZERO records; need a scoped
AFL recapture (--fns set_mimic_sym) that exercises it AND adds the mtmp AFTER-snapshot.
Sub-packets: harness-set_mimic_sym-recapture (unblocker) ∥ port-obfree (leaf callee, own
446-rec ADEQUATE capture); then port-set_mimic_sym-002 HARD-gated on adequacy-gate GREEN.
Doc: docs/DECOMP-set_mimic_sym.md. Original port-gen-set_mimic_sym-001 parked/superseded.
