---
name: project_decomp_thrwmu_missing_callee_capture_poor_coordination
description: "thrwmu decomposed — missing-callee cluster + capture-poor (staticfn) + cross-subsystem-blocked → coordination lane, not a porter packet"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6028db1b-2513-4c90-b0bc-c85927596413
---

**thrwmu (mthrowu.c monster ranged attack) DECOMPOSED 2026-07-21** — 5-model ladder
exhaustion was structural, not model-weakness. thrwmu is the APEX of a call tree
(`thrwmu→monshoot→{monmulti, singular, m_throw→ohitmon}`, ALL unported), so any
single-fn port stubs monshoot→throw and diverges on the ~18/500 records that reach
the ranged-attack path (155/162 records are trivial early returns that DO green).

Three compounding blockers:
1. **MISSING_CALLEE_CLUSTER** — monshoot/monmulti/m_throw/ohitmon/singular all unported.
2. **CAPTURE_POOR** — 12/15 mthrowu.c unported fns have 0 records; **monmulti + monshoot
   are `staticfn`** (internal linkage → `--wrap` recorder CANNOT trampoline them), and
   **m_throw is absent from tools/c-function-inventory.json** so the decompose plan
   MISSES the monshoot→m_throw edge. `gen-port-tasks --plan` emits packets for only 3/15
   → per-fn packet lane is a dead end.
3. **CROSS_SUBSYSTEM_BLOCKED** — ohitmon/m_throw need 7 prereq files (potionhit@potion.c,
   throwit@dothrow.c, hold_another_object@invent.c, ...). Shallow mundane-throw path is
   reachable now; venom/potion deep path is blocked.

Oracle is NOT weak: thrwmu.jsonl (162 recs) is a STRONG integration oracle — the 3
monshoot records carry the full subtree RNG tape (6/9 draws) + state_after_diff.

**Fix = coordination lane** (keystone-porter --subsystem mthrowu), gated by
`tools/subsystem-coordination-diff.mjs` (monotonic matchedCalls) + thrwmu sweep as final
acceptance. Registered COORDINATED_TARGETS['mthrowu'] (additive; jsModule=js/trap.js).
Deliverables on branch decomp/thrwmu-*: build-instrument-mthrowu-coordination-001,
harness-mthrowu-staticfn-capture-001 (+5 gap-ledger entries), plan-mthrowu-001,
subsystem-mthrowu.plan.json, docs/DECOMP-thrwmu.md. **port-thrwmu.yaml RETIRED
(no_more_porter_attempts). DON'T re-dispatch thrwmu as a porter packet.**

Also: `mon_wield_item` is a VACUOUS-oracle blind leaf (302 recs, 0 rng, empty diff — a
no-op stub passes its own sweep); its interim stub MUST return integer 0 (current
js/dog.js:486 returns undefined; thrwmu tests `!= 0`, undefined!=0 is TRUE → spurious
early return). Related: [[index_decomposed_diagnoses]], [[feedback_supervise_fleet_not_implement]].
