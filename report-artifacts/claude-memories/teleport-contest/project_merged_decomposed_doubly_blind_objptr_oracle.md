---
name: project_merged_decomposed_doubly_blind_objptr_oracle
description: "merged (invent.c) DECOMPOSED — 5-model exhaustion was a DOUBLY BLIND oracle (obj** pointees uncaptured + only objs_deleted.count in state diff), NOT a port; recapture leaf + co-port packet"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5149a59e-46c5-456c-a34f-1ff92ceeff5d
---

`merged` (invent.c:813, → js/cmd.js) exhausted 5 models (deepseek-v4-pro ×2,
glm-5.2, sonnet, opus). Root = **doubly blind capture-replay oracle**, not port
difficulty. Two blind axes, both proven by
`node tools/equiv-test/merged-oracle-adequacy.mjs --fn merged` (RED, exit 1):

- **INPUT-BLIND**: `struct obj **` args captured only as canonical id
  (`args.potmp_value`; `struct_reconstructor.js STRUCT_FIELDS['struct obj **']=['value']`).
  The two merge pointees are **absent from every side-channel**
  (objects/invent/buried/migrating_objs/worn) in 500/500 records →
  `findObjById(value)===undefined` (inputs 0/500 resolvable). They're off-floor
  (invent/container/freshly-split by stackobj|pickup caller) so
  `snapshot_level_objects` (floor-only) never emits them.
- **EFFECT-BLIND**: only `state_after_diff` key ever emitted = `objs_deleted.count`;
  none of merged's 26 documented merge-effect fields captured (0/4 on the ret==1
  records). Only 4/500 records are real merges; 496 return 0 with empty diff.

**Lever**: obj**/obj*-arg fn plateaus with `recordsDiverged==records` (faithful,
mergable stubbed → throws on 100%) OR a near-empty `return 0` greens 496/500 for
the wrong reason (`undefined===undefined` in mergable's `obj==otmp` guard) ⇒ run
the adequacy probe FIRST. If BLIND, route to **recapture (harness-unpark)**, not
a re-attempt. The missing-callee (mergable gates 100% of records) is real-but-moot.

Deliverables on branch: `tools/equiv-test/merged-oracle-adequacy.mjs` (parametrized
`--fn`, generalizes to the whole obj**-pointer-pair blind class: stackobj, addinv,
hold_another_object); `harness-merged-recapture.yaml` (LEAF harness_change: add
`merged_pointees` side-channel + `*potmp` effect deltas; dmonsfree-precedent,
additive side-key, NO wsv-V7 cascade); `port-gen-merged-002.yaml` (co-port
mergable+merged, gated by adequacy+sweep, depends_on recapture; carries the
`findObjById` wiring contract — prior candidates wrongly did `otmp=potmp.value`).
`port-merged.yaml` retired. Doc: `docs/DECOMP-merged.md`.

Sibling of [[project_dmonsfree_dealloc_monst_throwing_stub_false_green]] (same
recapture precedent) and the missing-callee-cluster family
([[project_meatmetal_decomposed_missing_callee_cluster]]) — but here the callee
fix alone is insufficient; the capture gap is the binding blocker. Blind-oracle
family: [[project_merged_struct_obj_ptrptr_pointee_not_captured]] is the general
obj**-pointee-not-captured pattern this instantiates.
