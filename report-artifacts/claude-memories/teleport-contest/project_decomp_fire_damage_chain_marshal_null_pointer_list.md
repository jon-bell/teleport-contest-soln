---
name: project_decomp_fire_damage_chain_marshal_null_pointer_list
description: fire_damage_chain 5-model exhaustion = MARSHAL-NULL pointer-list blind oracle (chain arg baked kind:null) + delobj stub missing-callee; NOT model limit
metadata: 
  node_type: memory
  type: project
  originSessionId: d3bf8b6f-b476-4714-a819-f8bb6a104135
---

DECOMP 2026-07-19 (branch decomp/fire_damage_chain-1784475171792, commit a4cdaf49).

**Root class = MARSHAL-NULL POINTER-LIST blind oracle** (new reusable signature):
a `struct obj *`/linked-list arg whose replay fixture MARSHAL_PLAN mode-bakes
`{"kind":"null"}` (because most captured records had the arg == NULL). applyPlan
then feeds `null` for ALL records, so the non-null records' loop bodies never
run. A faithful port matches the null/no-op records and diverges on exactly the
"did something" records — an **un-greenable ceiling**. Smoking gun here:
deepseek-v4-pro `recordsDiverged=7` == the 7 destroy records exactly. Check this
whenever a packet's arg is a pointer/chain and `recordsDiverged` equals the count
of records with a non-empty `state_after_diff`/nonzero return.

**Fix = capture-side**, not another porter attempt: capture the arg as an ordered
object-list (walk nexthere/nobj), add a `kind:objchain` to
`tools/lib/marshal-plan.mjs`, re-bake fixture, recapture. Un-blinds the ONE sweep
that then gates the whole cluster.

Second blocker: **delobj is a throwing STUB** (js/dokick.js) — the load-bearing
missing callee of fire_damage (every destroy path calls it). fire_damage itself
has ZERO captures → not records-routable → needs a synthetic branch oracle
(modeled on the registered `obj-no-longer-held-branch-oracle.mjs`). Gotcha:
gen-port-tasks `--fn delobj` predicted target `js/cmd.js` but the stub lives in
`js/dokick.js` — a duplicate-export hazard; fix target_js_file AND the fixture
import. See [[project_null_front_loaded_corpus_blind_oracle]],
[[project_merged_struct_obj_ptrptr_pointee_not_captured]].

Deliverables: docs/DECOMP-fire_damage_chain.md; packets port-delobj (RED 30/30
verified), harness-recapture-...-objchain-001, build-instrument-fire-damage-
branch-oracle-001, port-fire_damage (validate_cmd lane), rescoped wrapper.

**2026-07-22 claude-lane escalation on port-gen-fire_damage-001 → STOPPED (un-passable,
DO NOT re-dispatch).** Whole leaf chain still unlanded on origin/main. Verified:
(1) validate_cmd `tools/equiv-test/fire-damage-branch-oracle.mjs` = ABSENT
(MODULE_NOT_FOUND) — builder build-instrument-fire-damage-branch-oracle-001 never
landed; (2) that builder itself `depends_on [port-gen-delobj-001, port-gen-place_object-001]`
and `delobj` is STILL a throwing stub (js/dokick.js:1373); (3) captures/fire_damage.jsonl
still 0 bytes. No edit to js/trap.js can make the gate green — porting fire_damage now
would be blind-porting against a non-existent oracle (Gate-0 Instrument-First violation
+ packet header "do not attempt until a gate is GREEN-capable"). **Real frontier leaf =
port-gen-delobj-001** (unblocks the oracle builder, which unblocks this). Lever for
supervisor: land delobj → build branch oracle → THEN dispatch fire_damage. place_object
already exists (js/mklev.js:2728).
