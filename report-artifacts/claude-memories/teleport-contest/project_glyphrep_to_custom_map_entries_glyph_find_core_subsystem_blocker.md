---
name: project_glyphrep_to_custom_map_entries_glyph_find_core_subsystem_blocker
description: glyphrep packet un-greenable as single-fn — return 100% delegated to unported glyph_find_core/parse_id name-gen subsystem.
metadata: 
  node_type: memory
  type: project
  originSessionId: 1b42b8ed-e027-4848-aea7-6b1b8207a179
---

`port-gen-glyphrep_to_custom_map_entries-001` (glyphs.c:111) is MIS-SCOPED as a
single-function packet. All 500 capture records return **1** with empty
`state_after_diff`, and that return is 100% delegated to
`reslt = glyph_find_core(c_glyphid, ...)`. The parsing half (split
`glyphid[:unicode][/color]`, `rgbstr_to_int32`) IS portable and was ported
faithfully (WS5 claude-lane); `rgbstr_to_int32` already lives in `js/coloratt.js`
(inventory's `calls_unported` was wrong on it). But greening requires porting the
entire **glyph-name-generation subsystem**, none of which exists in js:
`glyph_find_core` + the 340-line `parse_id` glyph-name loop + `fix_glyphname` +
the `loadsyms` symbol-parse data table + ~15 `glyph_is_cmap_*` predicates + GLYPH
offset constants + `to_custom_symset_entry_callback` + `add_custom_nhcolor_entry`
+ `gs.symset` context. All 500 ops are cmap-region wall/corner glyphs
(sokoban/gehennom/knox/mines, 44 distinct ids) — so the cmap branch of parse_id
plus loadsyms is the minimum, still a multi-fn + data-table port.

Blocker class: **dependency_not_ported (subsystem)**, NOT a capture gap. Stub of
`glyph_find_core` (per one-function charter) throws → 500/500 diverged. The fleet's
prior 446/500 was almost certainly a partial inline parse_id port (one-fn-rule
violation) that overfit the cmap path and got 54 region/offset cases wrong.

Fix path: hand this to **port-architect** to decompose glyphs.c name-gen into
leaf-first packets (loadsyms table + glyph_is_cmap_* predicates + fix_glyphname →
parse_id → glyph_find_core → callback), THEN re-dispatch glyphrep as the wiring
packet. Related: [[project_spec_injection_lever]], [[feedback_falsification_reflex]].

**UPDATE 2026-07-11 (WS12 decomposer, branch decomp/glyphrep_to_custom_map_entries):**
DECOMPOSED. Added a SECOND blocker the earlier note missed — the oracle is BLIND, not
just the callees missing. The replay fixture only does assertReturnEqual +
assertStateAfterDiff; `return`=1 in ALL 500 records and state_after_diff=[] in all 500.
The fn's ONLY output — `*glyphptr`, written by to_custom_symset_entry_callback
(glyphs.c:64 `*findwhat->extraval = glyph`) — is captured `null` in args_after AND never
compared. So a `return 1` fake greens (cheap models: 446/500) while faithful ports that
call the stubbed parse_id diverge 500/500 (sonnet+opus). Greening proves NOTHING.
Also: rng_calls_count=0 + reverse-call index EMPTY ⟹ OFF critical path (advances no
session). `parse_id` is falsely inventory-flagged `ported-private` (it's a return-0 stub)
so subsystem-decompose drops it. Deliverables on branch: gap-ledger entries
(glyphrep weak-oracle out-param + 4 callee coverage_gap), plan
tasks/generated/plans/subsystem-glyphs-namegen.plan.json, 4 callee packets + annotated
wiring packet, docs/DECOMP-glyphrep_to_custom_map_entries.md. LANE: **BLOCKED →
harness-unpark (A: capture+compare *glyphptr out-param; B: AFL coverage for
parse_id/glyph_find_core/callback/fix_glyphname; C: un-stub parse_id), then packet
lane. DE-PRIORITIZE — off critical path.** Do NOT throw a 6th model at it.
