---
name: project_stackobj_decomposed_missing_callee_merged_walkgreen_delegator
description: "stackobj (invent.c) DECOMPOSED — MISSING_CALLEE_CLUSTER on merged; 11-LOC RNG-free delegator, portable NOW as WALK_GREEN with merged stubbed; overturns stale VACUOUS/state-diff-blind mis-diagnosis"
metadata: 
  node_type: memory
  type: project
  originSessionId: c5815038-e6f3-4a62-9c46-977a37563317
---

`stackobj` (nethack-c/src/invent.c:4365, → js/cmd.js) exhausted 5 models
(deepseek-v4-flash 4/231, deepseek-v4-pro 4–7, glm-5.2 7, sonnet 40/500, opus
40/500). Root = **MISSING_CALLEE_CLUSTER on `merged`**, NOT a port bug and NOT a
stackobj-side capture gap.

**The proof:** stackobj is an 11-LOC RNG-free DELEGATOR — walks
`svl.level.objects[ox][oy]` and calls `merged(&obj,&otmp)`, break on first
success. Only **5/500** records are real merges (state_after_diff carries
`fobj.count`/`objs_deleted.count`); the other 495 are no-op pile walks. The empty
`js/sp_lev.js` stub already greens 495/500 and diverges on EXACTLY the 5 merge
records (`rec#184 fobj.count MISSING`). Since an empty stub emits an empty diff,
it can only diverge where C had an effect ⇒ **diverged ≡ merge-class** (logical
identity). Those 5 need a working `merged()`, which is itself a blind-oracle leaf
(`struct obj **` pointees captured only as `{value:o_id}` — see
[[project_merged_decomposed_doubly_blind_objptr_oracle]] /
[[project_merged_struct_obj_ptrptr_pointee_not_captured]]).
The **sonnet/opus 40 vs deepseek 7 inversion is the tell**: the LESS faithful
attempts (stub merged) beat the MORE ambitious (inline the blind callee) — an
oracle rewarding non-faithfulness = callee/capture problem, not port.

**Overturned:** rescope-lane/harness-unpark-0718b tagged it VACUOUS/
state-diff-blind ("495/500 empty diff") and routed to string-return/weak-oracle.
WRONG — those 495 empties are correct (no-merge records); `capture-adequacy-gate
--fn stackobj` = GREEN. Corrected additively in harness-infra-gaps.json fn=stackobj
`decomp_correction`.

**Deliverables on branch decomp/stackobj (4 commits):**
- `tools/equiv-test/stackobj-locus.mjs` — per-sub-class green-count instrument.
  Partitions WALK(495)/MERGE(5) by **record-index membership** (throw-robust: a
  faithful delegator throws on stubbed merged, different key SAME records).
  Verdicts FULL_GREEN/WALK_GREEN(PASS)/RED_LOGIC(FAIL); monotonic `merge_blocked`
  5→0. Registered SUBSYSTEM_INSTRUMENTS key `stackobj` (function-scoped, cFiles:[]
  — does NOT claim all of invent.c); instrument-first-check --subsystem stackobj
  = exit 0; --self-test proves non-vacuity.
- `tasks/generated/port-gen-stackobj-002.yaml` — re-scoped: **portable NOW** as
  WALK_GREEN delegator (gate0-stackobj-locus, NOT replay-sweep-green which is
  unsatisfiable in isolation). stub_contract=merged; wiring_contract flags the
  js/sp_lev.js duplicate-export hazard. Supersedes -001. Routes porter lane
  (records_total:500); lane-coverage + packet-contract green.
- docs/DECOMP-stackobj.md.

**Lever/pattern:** delegator-over-blind-callee. The delegator LANDS NOW
(WALK_GREEN) independent of the callee (spitmu precedent
[[project_spitmu_decomposed_delegator_over_stubbed_rng_callee]]); the callee-blocked
records auto-green when the callee (merged) lands, no re-port. The instrument
converts "is the residual my bug or the callee's?" into a mechanical per-record
partition. Sibling of the missing-callee-cluster family
([[project_set_corpsenm_decomposed_missing_callee_weight_statue_and_cobj_gap]]).
mergable/obj_absorb have 0-byte captures ⇒ co-ported inside merged, never
standalone packets.
