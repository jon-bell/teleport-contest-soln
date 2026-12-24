---
name: project_dfeature_at_charptr_return_blind_oracle
description: dfeature_at DECOMPOSED — char* return marshaled to truthiness bit (charptr_return_not_asserted); fix=add to STRING_RETURN_FNS + recapture
metadata: 
  node_type: memory
  type: project
  originSessionId: 2fb10a90-3ecd-43ca-9c8e-1f947ca4a4f8
---

`dfeature_at` (invent.c:4036) 5-model ladder failure = **BLIND ORACLE**, not a port bug.
It returns `const char*` (feature string) but is NOT in `STRING_RETURN_FNS`
(tools/generate-auto-trampolines.mjs), so the recorder marshals the return via
`capture_set_return_ptr` → a truthiness int. Deployed capture (101 recs, seed0369):
return ∈ {1 ×11 DOOR, null ×90 CORR/ROOM} — **string content lost**. `returnComparable()`
(tools/equiv-test/lib/coverage-confidence.mjs) gates the return compare OFF → fires
`charptr_return_not_asserted` → a WRONG port greens vacuously. deepseek-v4-pro recordsRun=0
= export_missing; any shape-correct port greens vacuously → fails CONF=hi wall.

**Ruled out:** doormask/altarmask/drawbridgemask are `#define <mask> flags` (rm.h:200-205)
and `flags` IS captured in level_tiles (capture.c:3815) → branch selector readable; only the
return string is blind. dfeature_at already in LEVEL_TILE_FNS (grid captured). buf out-param
uncaptured but == return copy → redundant.

**Fix (capture-side):** gap-ledger entry fn=dfeature_at reason=weak-oracle
class=charptr_return_not_asserted → harness-unpark adds 'dfeature_at' to STRING_RETURN_FNS +
recapture. RED→GREEN = `auto-replay-sweep --filter dfeature_at` return asserted as JSON string
AND CONF=hi. Then re-scoped single leaf packet port-gen-dfeature_at-001 (blocked_on_harness,
stub align_str/stairs_description — unhit by corpus; ref impl already in js/look.js:117-168).
Docs: docs/DECOMP-dfeature_at.md.

**Lever (generalizes):** any `char*`-returning fn NOT in STRING_RETURN_FNS is a blind oracle —
its return marshals to truthiness. Before dispatching a char*-returner, check STRING_RETURN_FNS;
if absent, it needs the string-assert recapture FIRST (same class as safe_oname/corpse_xname/
WS-B naming batch). Related: [[project_schema2_batch_and_state_diff_blind_bottleneck]],
[[project_oracle_after_assertion_channel_constraint]], [[project_null_front_loaded_corpus_blind_oracle]].
