---
name: project_dmonsfree_dealloc_monst_throwing_stub_false_green
description: dmonsfree DECOMPOSED — 5-model fail = dealloc_monst throwing-stub false-green callee (NOT a port bug); lever = grep declared-ported callees for throw-not-yet-ported before dispatch
metadata: 
  node_type: memory
  type: project
  originSessionId: feedb48c-22ea-4f90-96ed-66449a316723
---

**dmonsfree** (mon.c:2472) decomposed on branch `decomp/dmonsfree-<ts>` (commit 9dcce37a, 2026-07-18).

Root blocker = **MISSING CALLEE / throwing-stub false-green**, NOT a port bug. dmonsfree is
already correctly ported (`js/mkmaze.js:134`). All 5 model attempts failed because its only
real callee `dealloc_monst` is an **unported throwing stub** (`js/dog.js:470` + a duplicate
shadowing stub at `js/mkmaze.js:154`), yet `tools/c-function-inventory.json` marks it
`port_status:"live"` and the packet's `calls_ported` lists it as ported. Sweep = exactly
`24/107 diverged` == exactly the 24 records whose `state_after_diff` has a non-empty
`fmon.count` (a removal happens → calls the stub → throws `got=null`); the 83 no-removal
records already pass. The packet also pointed at the WRONG FILE (`js/mklev.js`; fn is in mkmaze.js).

**Fix = 2 leaf-first sub-packets, lane=packet** (existing capture-replay sweep is the red→green oracle):
- `port-dealloc_monst-canonical-001` (LEAF, no deps): port the stub in `js/dog.js`; gate
  `auto-replay-sweep --filter dealloc_monst` 0/500. Only real callee `dealloc_mextra` already
  live (`js/mklev.js:1889`); `*mon=cg.zeromonst;free()` = JS-GC no-op; describe_level/panic on
  unreachable nmon!=null branch.
- `port-dmonsfree-rewire-001` (depends_on leaf): delete mkmaze.js local stub + import canonical
  dealloc_monst from dog.js; gate `--filter dmonsfree` 0/107. Supersedes mis-scoped
  `port-gen-dmonsfree-001`. Also clears the sweep's duplicate-export resolution WARN.
- gap-ledger: `dmonsfree/body_field_not_captured:isgd` (residual weak oracle, non-blocking —
  isgd omitted from fmon side-channel; current port faithful, no dead-guard record).

**GENERALIZABLE LEVER (reinforces [[project_capture_effect_audit_blind_oracle_gate]]):** a callee
listed in `calls_ported` / marked `port_status:"live"` can still be a throwing stub. Before
dispatching ANY packet, grep its declared-ported callees for `throw new Error('not yet ported'`
— a "live" callee whose body throws IS the real blocker; fix = callee-first sub-packet, not
another attempt at the target. Watch for DUPLICATE exports of the same fn across modules
(module-local stub shadows the call even after the canonical one is ported).
