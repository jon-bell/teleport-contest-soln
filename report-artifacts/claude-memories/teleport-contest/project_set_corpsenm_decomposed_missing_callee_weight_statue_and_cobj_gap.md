---
name: project_set_corpsenm_decomposed_missing_callee_weight_statue_and_cobj_gap
description: set_corpsenm DECOMPOSED — missing-callee cluster (obj_stop_timers timed-footprint + weight() STATUE heft) + cobj-contents capture gap; per-sub-class instrument
metadata: 
  node_type: memory
  type: project
  originSessionId: 248cc6d6-df72-4e72-87d9-2ad21658cf80
---

set_corpsenm (js/mklev.js, mkobj.c) exhausted 5 models (deepseek-flash/pro/glm + sonnet/opus).
Root = **MISSING CALLEE CLUSTER**, packet mis-scoped as one-function. Faithful port CANNOT
green because the args_after oracle watches obj->{timed,owt} which are set by STUBBED callees:
- **corpse-timed (154 recs)**: C top block `if(obj->timed) obj_stop_timers(obj)` ZEROES timed
  before start_corpse_timeout re-increments to 1. Partial JS omits block → timed=2 exp 1.
  Fix = inline observable footprints (obj_stop_timers→timed=0, stop_timer→timed--, attach_egg→
  timed++ when when!=0). Precedent: start_corpse_timeout already fakes start_timer as `timed++`.
- **statue-weight (115 recs)**: default arm `owt=weight(obj)` + js/weight.js weight() SKIPS the
  STATUE-of-monster heft branch (stale comment "data not reconstructed in replay" — FALSE now).
  Fix = port `wt=3*mons[cm].cwt/2; minwt=(2*msize+1)*100; if wt<minwt wt=minwt; wt*=quan`.
  Data tables EXIST: js/eat_corpse_data.json .cwt, js/makemon_msize.json .msize. Validated
  115/126 + 8/12 exact.
- **statue-contents (11+4 recs) = capture gap**: obj->cobj captured as chain DIGEST STRING, not
  reconstructable objects, so weight(contents) +delta unrecoverable ⇒ gap-ledger
  struct_type_not_captured obj->cobj contents; PARKED, never gates.
- oeaten/cnutrit block DEAD in corpus (0/300 oeaten!=0) — port C-faithful anyway.

LEVERS (generalizable):
1. void/side-effect fn whose capture oracle watches a struct field mutated by a stubbed callee
   ⇒ decompose CALLEE-FIRST + build a **per-sub-class green_count instrument** so each callee's
   contribution is a separate light (opaque "208 diverged" is why 5 models bounced).
2. Stale "data not reconstructed in replay" comments in ported fns predate schema-widening —
   re-check against current corpus before trusting; the data table often already exists in-repo.
3. Reported per-proposal recordsDiverged (opus 11) can be on an OLD capture snapshot; trust the
   reconciled marker + a fresh `auto-replay-sweep --filter`.

Deliverables on branch decomp/set_corpsenm-*: tools/equiv-test/set-corpsenm-subclass-diff.mjs
(--validate self-check LIVE=208==sweep; PARKS statue-contents), port-weight-statue-heft.yaml
(leaf A), re-scoped port-set_corpsenm.yaml (caller B, depends_on A), 2 additive gap-ledger
entries, docs/DECOMP-set_corpsenm.md. Lane=packet (both records-backed). mkobj Gate-0 already
green (obj-creation-order-diff). See [[project_meatmetal_decomposed_missing_callee_cluster]]
[[project_mtele_trap_decomposed_missing_callee_cluster]] for sibling missing-callee patterns.
