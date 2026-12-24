---
name: project_o_on_decomposed_marshal_plan_null_baked_blind_oracle
description: o_on DECOMPOSED — NEW blind-oracle sub-class = marshal plan baked objchn:null from a null-heavy sample record; fix marshaller not port; adequacy gate built
metadata: 
  node_type: memory
  type: project
  originSessionId: d30dbb64-1400-472f-bab5-88bca7c74c40
---

o_on (invent.c:1586, recursive obj-chain search, RNG-free, 14 LOC) failed ALL 5
porter models at an **identical 29/500 diverged** — the blind-oracle tell.

**Root cause (NEW sub-class): `marshal_plan_null_baked`.** gen-port-tasks.mjs
bakes the fixture `MARSHAL_PLAN` from ONE sample record. o_on's corpus is 304/500
`objchn_null:1`, so it sampled a null record and baked `{kind:'null',name:'objchn'}`.
applyPlan() then passes `objchn=null` on EVERY record → `o_on(id,null)` returns
null for all 500 → matches C on the 471 null-return records, diverges on exactly
the 29 non-null-return records. No faithful port can be green.

**The tell / lever:** identical diverge-count across the model ladder AND
diverge-count == the non-null-return-record count. The chain the port needs was
ALREADY captured (`objchn_nobj_chain`); all 29 found o_ids reachable there
(found_reachable_via_nobj=29/29). ⇒ **fix is MARSHALLER-side, NO recapture.**

**Deliverables (branch decomp/o_on, commit 4de5d94f):**
- `tools/equiv-test/o-on-oracle-adequacy.mjs` — RED→GREEN gate: parses the
  fixture's baked marshal kind vs the capture's real arg distribution; RED while
  objchn kind=='null', GREEN when kind!=null AND all found records reachable.
- `harness-o_on-marshal-fix-001` (harness_change): add an `objchain` marshal kind
  to `tools/equiv-test/lib/marshal-plan.mjs` (rebuild linked obj list w/
  .o_id/.nobj/.cobj from `<name>_nobj_chain`, honor per-record `_null`), regen
  fixture. Gated by the adequacy gate.
- `port-gen-o_on-002` (port_function, depends_on the marshal fix, pre_dispatch_gate
  = adequacy GREEN). Original port-o_on.yaml retired.
- gap-ledger: `marshal_plan_null_baked:objchn` (no_recapture_needed) + `coverage_gap`
  (cobj recursion branch 0/29 exercised — port a container-nested match later).

**Generalizes:** any gen-port-tasks fn whose corpus mixes null/non-null pointer
args can ship a null-baked blind fixture. Durable fix = bake marshal plan from a
NON-NULL (or unioned) sample for mixed-null pointer args. Sibling blind-oracle
obj-ptr cases: [[project_merged_decomposed_doubly_blind_objptr_oracle]],
[[project_mksobj_migr_to_species_decomposed_missing_callee_blind_migrating_objs]],
[[project_mixed_shape_corpus_marshal_throw_blind_oracle]]. Lane = packet.
