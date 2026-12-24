---
name: project_extract_nobj_ptrptr_blind_oracle_decomposed
description: "extract_nobj DECOMPOSED — `struct obj **head_ptr` out-param is structurally un-greenable by the per-fn value-marshalling sweep; route through single-arg dispatcher obj_extract_self"
metadata: 
  node_type: memory
  type: project
  originSessionId: 06c4d8c0-2af4-4ac1-9ada-68a467b52a5c
---

**extract_nobj (mkobj.c:2599) DECOMPOSED 2026-07-19** (branch decomp/extract_nobj-*).
5 models RED_DIVERGED (flash/pro/glm/sonnet/opus) NOT a port bug — a **structurally
blind per-fn oracle**. Generalizable class: any fn whose only effect is via a
`struct obj **head_ptr` (settable out-param) CANNOT be gated by the per-fn
capture-replay sweep:
- applyPlan reconstructs the `**` arg as a strict Proxy exposing only `.value` (head
  o_id); the C body's first `*head_ptr; curr->nobj` traversal throws "field 'nobj' not
  captured" before any port logic runs.
- the list PREFIX (head..obj's predecessor) is never captured — only obj's forward
  chain + head o_id.
- state_after_diff (invent.count) reads a GLOBAL list the detached marshalled args
  never touch — no arg mutation can move it.

**Fix pattern (reusable):** route validation through the single-arg DISPATCHER that
mutates the global game list loadGameFromMapstate rebuilds. Here that's
`obj_extract_self(obj)` (dispatches on obj->where → fobj/migrating_objs/cobj/minvent).
But the dispatcher oracle is ALSO partially blind: of 174 extract_nobj-path records
only 15 (OBJ_MIGRATING) are observable; the 159 OBJ_CONTAINED(cobj)+OBJ_MINVENT(minvent)
records emit NO state_after_diff (nested-list mutation has no diffable count key) + 139
RED with fobj.count=null (objects side-channel coverage gap). The real unlock is
capture-side observability, not a porter attempt.

**Deliverables (committed):** Gate-0 route-check `tools/equiv-test/extract-nobj-oracle-route.mjs`
(GREEN; `--min-observable 174` gates the strong oracle post-harness); precise
harness-infra-gaps.json entries (extract_nobj precise_root=struct_obj_ptrptr_out_param_unmarshalable,
route_to obj_extract_self; new obj_extract_self weak-oracle for cobj/minvent count keys);
3 leaf-first packets (harness-extract-nobj-observability → port-obj_extract_self-001 →
port-extract_nobj-rescope-001, validate_cmd gate, NEVER the blind sweep); retired
port-extract_nobj.yaml (git rm). Splice already correct+inlined in remove_object
(js/mklev.js:2698, js/dig.js:518). Lane=packet. See docs/DECOMP-extract_nobj.md.

**UPDATE 2026-07-22 (claude-lane escalation on port-extract_nobj-rescope-001):**
The standalone `export function extract_nobj(obj, headCell)` IS ported (js/mklev.js,
{get,set} accessor idiom, o_id-match fallback, panic-on-lost) — clean, additive,
node --check OK. But the packet's gate `auto-replay-sweep --filter obj_extract_self
diverged=0` is **UN-GREENABLE right now**; it was dispatched BEFORE its depends_on
chain landed. Empirically drove obj_extract_self to a full faithful dispatch → 139→119
diverged, residual = TWO un-landed dependency blockers, both outside the mklev.js scope:
  1. **CONTAINED cobj blind (53 recs)** — `harness-extract-nobj-observability` NOT
     landed (route-check still 15/174 observable). Faithful `extract_nobj(obj,
     &ocontainer->cobj)` THROWS "field 'cobj' not captured": the reconstructed
     obj.ocontainer is a strict proxy w/o cobj; world-seed doesn't build container
     cobj either. Doc §A.1's "any stub passes CONTAINED blind" is TRUE ONLY for a
     no-op stub — a FAITHFUL splice throws. So obj_extract_self green REQUIRES the
     harness cobj capture first.
  2. **obj_timer_checks unported (66 timed FLOOR recs)** — MISSING the decomp graph:
     FLOOR path = remove_object, which calls throwing stub obj_timer_checks (js/mklev.js
     ~9261; dig.js copy is a no-op). 66/124 FLOOR recs have obj.timed → throw. So even
     the "FLOOR just needs remove_object" claim is incomplete.
  MINVENT (106, obj.ocarry.minvent IS reconstructed) + MIGRATING (15) DO go green
  faithfully. Also NOTE: fully porting obj_extract_self (dokick.js) introduces RUNTIME
  throws on OBJ_INVENT (freeinv is a throwing stub) / default where old code no-op'd →
  score-floor regression risk; keep it in port-obj_extract_self-001 behind score verify,
  NOT folded blind into the export packet. Fleet levers: (a) land
  harness-extract-nobj-observability (cobj/minvent count keys + cobj capture); (b) add a
  port-obj_timer_checks packet (remove_object callee); THEN port-obj_extract_self-001 can
  green. Don't re-dispatch the rescope export packet expecting green until (a)+(b) land.
Related: [[index_decomposed_diagnoses]] [[project_null_front_loaded_corpus_blind_oracle]]
[[feedback_retire_is_git_rm_not_header]]
