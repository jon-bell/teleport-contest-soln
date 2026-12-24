---
name: project_unsortloot_ported_residual_ptr_stale_capture_blind
description: "unsortloot ported faithfully (js/cmd.js); residual 4/506 diverge is MIXED-SHAPE marshaller throw (legacy _ptr captures), not a port defect — recapture, don't re-attempt"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5b4d71db-2374-4b11-bc3a-51a8285f4a82
---

WS5 claude-lane packet `port-gen-unsortloot-001` (invent.c:646, `Loot **`).
Fleet ladder exhausted at 4/506 RED_DIVERGED; escalated to claude-lane.

**Verdict: port is faithful and complete; the 4 residual diverges are a BLIND
ORACLE (mixed-shape stale capture), NOT fixable from js/.**

- C body is trivial: `if (*loot_array_p) free(*loot_array_p), *loot_array_p=0;`.
  Marshaller reconstructs `Loot **` as a one-field `{value}` presence pseudo-struct
  (STRUCT_FIELDS['Loot **']=['value']). Ported to js/cmd.js as
  `export function unsortloot(loot_array_p){ if(loot_array_p.value) loot_array_p.value=0; }`.
  All 506 records have return=null and state_after_diff=[] (freed array is
  caller-local scratch, no captured game state) → port matches every record it runs on.
- 502/506 records = Wave-6 `{loot_array_p_value:1}` → GREEN.
- 4/506 records (rec#1–4) = legacy `{loot_array_p_ptr:1}`. These throw
  `stale_capture_pre_wave6` INSIDE applyPlan→reconstructFlat→extractFields
  (no `_value` key → stale:true → applyPlan throws) BEFORE unsortloot is called.
  The baked MARSHAL_PLAN is `{kind:'struct',...}` from a `_value` sample; it
  can't reconstruct a `_ptr` record. Marshaller-side, port-independent.

**Lever:** this is exactly [[project_mixed_shape_corpus_marshal_throw_blind_oracle]].
Same diverged count across the whole 5-model ladder ⇒ suspect oracle first. Fix
= recapture the 4 pre-Wave-6 `_ptr` records (harness-unpark), NOT another port
attempt. Anti-pattern: re-attempting a port whose plateau K/N exactly equals the
count of records whose args are a different capture shape than the baked plan.
