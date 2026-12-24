---
name: project_decomp_stackobj_missing_callee_merged_downstream
description: "stackobj decomposed — MISSING-CALLEE-CLUSTER caller, purely downstream of the already-filed merged decomposition; built a monotonic dispatch-readiness gate; DON'T re-dispatch or re-decompose merged"
metadata: 
  node_type: memory
  type: project
  originSessionId: 23d20360-fff2-41d3-a581-a860f94171bb
---

stackobj (invent.c:4365) DECOMPOSED 2026-07-21 (WS12, branch decomp/stackobj-*).
5 models failed NOT on port difficulty: stackobj is an 11-line floor-list loop
whose ONLY side effect is `merged(&obj,&otmp)`. merged is unported → one-fn
charter stubs it → throws on the 5/500 records that actually merge (fobj.count
drops, objs_deleted.count==1). The 495 no-op records pass trivially. So it's a
depth-1 MISSING CALLEE CLUSTER, purely DOWNSTREAM of the already-filed `merged`
decomposition (harness-merged-recapture → port-gen-merged-002; see
[[project_decomp_set_wounded_legs_output_blind_property_write]] sibling class).

KEY DISTINCTION from merged: stackobj is NOT capture-blind. All 5 merge records
carry the mergable sibling `otmp` on args.obj_nexthere_chain (input-resolvable),
and fobj.count/objs_deleted.count discriminates a correct loop from a no-op stub.
So stackobj needs NO recapture of its own — merge arithmetic (quan/owt/age) is
merged's concern, gated by merged's own (being-fixed) oracle. LESSON: a caller of
a blind-oracle leaf is not itself necessarily blind — check whether ITS inputs
resolve from the captured floor/chain before filing a gap.

Deliverables: BUILT tools/equiv-test/stackobj-oracle-adequacy.mjs — monotonic
dispatch-readiness gate (BLOCKED_ON_MERGED exit1 → GREEN exit0 once merged
exports in js/cmd.js; validated RED: oracle_adequate=true, merged_exported=false).
RETIRED port-stackobj.yaml (port-gen-stackobj-001, no_more_porter_attempts).
MINTED port-gen-stackobj-002 (depends_on [port-gen-merged-002], gated by probe).
DOC docs/DECOMP-stackobj.md. Lane: packet. NO harness-infra-gaps entry (no gap),
NO subsystem-instruments registry edit (unearned green claim).

**How to apply:** next mechanical action is on the MERGED side — land
harness-merged-recapture then port-gen-merged-002; stackobj falls out immediately
(re-run the readiness probe → GREEN → dispatch -002). DON'T re-dispatch -001,
DON'T re-decompose merged.
