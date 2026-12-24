---
name: project_shk_move_decomposed_transitive_map_level_tiles_blind_oracle
description: "shk_move DECOMPOSED — NEW blind-oracle sub-class transitive-map-footprint; generic capture-adequacy-gate false-greens fns whose levl[][] read is one frame down in a callee"
metadata: 
  node_type: memory
  type: project
  originSessionId: 35f965a5-0fd4-4a42-a3c2-7ec7ab751b53
---

shk_move (shk.c:4880) DECOMPOSED 2026-07-19 (branch decomp/shk_move-*, commit a3c5dff9).
5-model plateau (deepseek-flash/pro→glm→sonnet→opus, 4/54) was a **capture-side BLIND
ORACLE**, not a port bug. js/shk.js is already faithful and needs NO change.

**NEW lever = TRANSITIVE-MAP-FOOTPRINT blind oracle.** A fn whose OWN body never
indexes `levl[][]` but whose terminal call reads the map one frame down
(shk_move → `move_special` → `mfndpos` scans levl.typ IS_ROOM). All 54 records had
`level_tiles:null` ⇒ replay rebuilds all-STONE ⇒ mfndpos finds 0 squares ⇒
move_special returns 0 ⇒ shk_move returns 0, so the 4 shk-moves records (C ret=1) are
un-greenable. The generic `tools/equiv-test/capture-adequacy-gate.mjs` does a STATIC
DIRECT-BODY footprint scan ⇒ false-greens it ("no unpopulated side-channel read, clear
to port") — the exact trap that burned 5 models. move_special/mfndpos/m_move all live +
green on their OWN corpora (they carry level_tiles). Diagnostic tell: caller diverges
ONLY on the return-value==1 (moved) records; the return-0 records false-green because
all-STONE forces no-move.

**Proof technique:** inject the sibling direct-mover's captured `level_tiles` (same
calls) into the caller's replay ⇒ divergences flip to correct. See [[project_set_mimic_sym_decomposed_doubly_blind_makemon_gate0]] (sibling levl-null class, but set_mimic_sym reads map DIRECTLY + was already in LEVEL_TILE_FNS).

**Fix = harness recapture:** ADD the caller to `LEVEL_TILE_FNS`
(tools/generate-auto-trampolines.mjs) — the whole-level-scan capture works for ANY
cross-TU-reachable ancestor of an intra-TU levl consumer (dochugw precedent, ~line 905).
shk_move needs the SET-ADD first (it's not in the set), then rebuild+scoped recapture.

Deliverables: bespoke gate `tools/equiv-test/shk-move-capture-adequacy.mjs` (RED exit1
now→GREEN after recapture; inspects capture file, uncheatable by port edits);
ledger fn=shk_move reason `side_channel_not_captured:level_tiles` (corrected FROM a wrong
`state_not_captured`/write-set diagnosis — the empty state_after_diff is CORRECT, return
value is the real oracle); packets `harness-shk_move-recapture` (leaf) + `port-shk_move-verify-002`.

**Fleet-tool follow-up (lever 1):** make the generic capture-adequacy-gate CALL-GRAPH
AWARE — flag BLIND when a fn's captured callee set intersects {mfndpos,move_special,
m_move,goodpos,...} AND its records carry level_tiles:null. Auto-catches the whole class.
