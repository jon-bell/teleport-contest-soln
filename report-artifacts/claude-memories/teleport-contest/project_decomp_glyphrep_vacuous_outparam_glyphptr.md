---
name: project_decomp_glyphrep_vacuous_outparam_glyphptr
description: "glyphrep_to_custom_map_entries DECOMPOSED — VACUOUS oracle (capture-vacuity-check flags it); fix = capture *glyphptr out-param on args_after (scalar-pointee ARG_MUTATION_FNS variant), then co-port static callee cluster"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4140844e-f188-48d1-94d2-5d6b1c58be64
---

glyphrep_to_custom_map_entries (glyphs.c:111) decomposed 2026-07-20 on branch
decomp/glyphrep_to_custom_map_entries after 5-model ladder exhaustion.

**Root blocker = VACUOUS oracle.** `node tools/fleet/capture-vacuity-check.mjs
glyphrep_to_custom_map_entries` → band VACUOUS: return invariant (1) on 500/500,
state_after_diff empty 500/500, no args_after. `return 1` cheat is green; a
faithful port (stubbed glyph_find_core throws) diverges 500/500. This is exactly
why sonnet/opus scored WORST (500 diverged, faithful) and cheap deepseek/glm
hedged (54 diverged). Inverted-signature = blind-oracle tell.

**The real output the oracle can't see:** the out-param `int *glyphptr`, written
indirectly by to_custom_symset_entry_callback (`*extraval = glyph`) through a
function pointer. capture-vacuity-check's static write-set-verify MISSES this
(it only sees persistent-global writes) and under-routes to
string_return_or_weak_oracle "not harness-unpark" — that route is INCOMPLETE for
indirect out-param writes. Each `G_*` id → parse_id (glyphs.c:294-298)
findtype=find_glyph,val=unique glyph → *glyphptr distinct per op (44-way).

**Fix (capture-side, filed):** ledger entry in harness-infra-gaps.json
(reason=weak-oracle:out_param_pointee_not_captured:glyphptr) + harness_change
task harness-glyphrep-glyphptr-capture-001. Mechanism = add fn to
ARG_MUTATION_FNS in tools/generate-auto-trampolines.mjs, but glyphptr is a SCALAR
`int *` (no STRUCT_FIELDS) so needs a NEW scalar-pointee emission variant +
replay-core assertArgsAfter read-back. Sweep already auto-asserts args_after
(auto-replay-sweep.mjs:648) → no sweep change; oracle flips VACUOUS→STRONG.

**Decomposition:** 11/12 glyphs.c fns are un-capturable staticfn (no_records) →
single re-scoped CLUSTER packet (glyphrep + parse_id/glyph_find_core/callback/
fix_glyphname/glyph_hash/find_glyph_in_cache co-ported leaf-first), gated by
strengthened per-fn sweep, blocked_until_gate_green on the harness fix. rgbstr_to_int32
(coloratt.js), glyph_to_cmap, glyph_is_monster ALREADY ported. Lane: harness-unpark
FIRST, then packet lane. See docs/DECOMP-glyphrep_to_custom_map_entries.md.
Related: [[index_decomposed_diagnoses]], [[project_null_front_loaded_corpus_blind_oracle]].
