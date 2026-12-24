---
name: project_monkilled_decomposed_missing_callee_cluster
description: monkilled DECOMPOSED — MISSING CALLEE CLUSTER (all how==0 records take mondied() ELSE branch; mondied throw-stub + mondead no-op-stub + corpse_chance/lifesaved_monster/m_detach/logdeadmon unported); new mondeath Gate-0 cluster-gate + single records-backed co-port packet
metadata: 
  node_type: memory
  type: project
  originSessionId: 65d891a3-8f7e-4aa2-bf87-04e8d3633750
---

`monkilled` (mon.c) exhausted all 5 porter models — root = MISSING CALLEE CLUSTER, not a monkilled bug. It is RNG-free; ALL 30 capture records have `how==0` ⇒ `disintegested==FALSE` ⇒ every record calls `mondied(mdef)`. In js/: `mondied` = throwing stub (makemon.js), `mondead` = **silent no-op stub** (mklev.js:9593, inventory falsely calls it "ported-private"), `corpse_chance` unported, `lifesaved_monster`/`m_detach`/`logdeadmon` absent. A faithful monkilled alone plateaus at 0/30.

**Lever:** monkilled's 30 records carry 34-deep `rng_consumed` + `state_after_diff` + `fmon_after` spanning the whole callee subtree ⇒ the per-fn sweep is a STRONG *transitive* oracle. Same pattern as [[project_meatmetal_decomposed_missing_callee_cluster]] and [[project_mlevel_tele_trap_decomposed_missing_callee_cluster]]: register a green_count cluster-gate wrapping the caller sweep (NO new oracle) + co-port the 0-capture callees INSIDE the caller's records-backed packet.

**Delivered on branch decomp/monkilled-1784364548160:**
- `tools/monkilled-cluster-diff.mjs` — Gate-0 instrument, subsystem `mondeath`; monotonic `progress.matchedRecords` 0→30; anti-vacuity = green mon.c canaries (mfndpos 500/0, can_touch_safely 273/0) + synthetic RED→GREEN flip. `instrument-first-check --subsystem mondeath` = PASS.
- `tasks/generated/port-monkilled-cluster-001.yaml` — single records-backed packet (routable), co-ports leaf-first: lifesaved_monster/logdeadmon/m_detach/corpse_chance → mondead → mondied → monkilled. Supersedes retired bare packet.
- `tasks/generated/plans/monkilled-cluster.plan.json`, `docs/DECOMP-monkilled.md`.

**Why NOT harness-infra-gaps.json:** the 6 callees are 0-record COVERAGE gaps (not schema-fixable); that ledger is schema-only and explicitly excludes coverage gaps. **Why one packet not seven:** 0-record fn packets are un-routable (lane-coverage-audit) → co-port inside the caller. Lane = **packet** (not coordination; caller sweep is a complete oracle).
