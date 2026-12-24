---
name: fleet-frontier-capture-bound-2026-07-12
description: "after ~54 landings, fleet is OUT of packet-able work — frontier is capture-gap-bound; next campaign = harness recorder-batch for struct_type (34) + body_field (18) classes"
metadata: 
  node_type: memory
  type: project
  originSessionId: 3a1de9ec-b79f-428d-a38a-d3404135c287
---

**State 2026-07-12 (end of the big sp_lev session, ~54 landings, floor 35/64):**
board11 sweep (commit c7616169) reconciled + reseeded the fleet queue. RESULT:
`gen-port-tasks --all-unported` = **0 new packets, 52 harness-gaps**. The cheap
fleet is OUT of packet-able work — every remaining unported function is
CAPTURE-GAP-BOUND (needs its recorder oracle before it can be ported/gated).

**The 52 gaps (tasks/generated/harness-infra-gaps.json) group into 2 batchable classes:**
- **34 `struct_type_not_captured`** — the bigger tranche; a struct type read by
  the fn body isn't in the recorder's STRUCT_FIELDS schema.
- **18 `body_field_not_captured`** — a struct field the body reads isn't captured
  (partially addressed by recorder-batch2; this is the remainder).

**NEXT DIRECTIVE-ALIGNED CAMPAIGN (fresh context — big effort): a harness
recorder-batch for the struct_type class**, same proven pattern as this session's
scalar batch (661ad202) + batch-2 (NHFILE/NhRect/mextra). Steps (see
scripts/build-recorder-multi-auto.sh + the recapture playbook in memory):
1. audit harness-infra-gaps.json struct_type entries → the missing struct types.
2. add them to STRUCT_FIELDS (tools/generate-auto-trampolines.mjs) + lockstep
   js/struct_reconstructor.js.
3. rebuild recorder, 3-canary recapture, then full 64-session recapture
   (xargs -P 4, NODE_OPTIONS=--max-old-space-size=6144, /tmp outputs) +
   scoped AFL-corpus recapture (tools/afl-capture-watcher.mjs, the 186-fn pattern).
4. merge captures (recapture-sidechan-merge.mjs), full sweep, sweep-to-tasks,
   gen-port-tasks → refills the fleet with the newly-observable struct_type fns.

**Why this over chasing quest-proto tails:** the sp_lev quest campaign's SHARED
subsystem work is DONE (3 protos through, [[splev-loader-quest-campaign]]); the
remaining quest-proto blockers are PER-PROTO control-flow (seed-divergence,
directive-de-prioritized). The muse.c rnd_* subsystem is already CLEAN. So the
highest-leverage directive-aligned work is EXPANDING THE ORACLE (harness batch)
to unblock the 52 capture-bound fns for the autonomous fleet — "strong oracles
built from fuzzing," the directive's core lever.

**Also pending:** board11 at /tmp/sweep-board11.json (reconcile already applied);
escalation queue cleaned to ~119 (this session's landings cleared). See
[[splev-loader-quest-campaign]] for the quest-proto per-proto tails if pursuing those.

**★ struct_type batch ATTEMPT (2026-07-12) — schema salvaged, rebuild is the follow-up:**
A harness agent added STRUCT_FIELDS for victual_info/def_skill/Loot** but its
recorder REGENERATION was BROKEN (trampoline count 2602→5585-ish garbage / naive
regen gives 1640 — LOST ~960+ fns of coverage). Salvaged the correct SOURCE
additions to branch **harness/struct-schema-source (6cfe98d0, propose-only,
source-only, inert until rebuild)**.
**★★ CRITICAL BUILD-PLUMBING FACT (cost real debugging): `node tools/generate-auto-trampolines.mjs`
ALONE regenerates only ~1640 trampolines, but the checked-in
harness/capture_auto_trampolines.c has ~2602 — because the REAL build
(scripts/build-recorder-multi-auto.sh) feeds the fuller fn list from
harness/build/auto_capture_fns.mk (CAPTURE_FNS_AUTO block) + manual __wrap_
symbols. NEVER naively `node generate-auto-trampolines.mjs` and commit the
result — it silently drops ~960 fns. The recorder rebuild MUST go through
build-recorder-multi-auto.sh's fn-list handling.** So the struct_type batch's
remaining work (rebuild recorder from harness/struct-schema-source USING the
proper script + full fn list, recapture, verify victual_info/def_skill fields
in raws, sweep the 2 fns) is a careful FRESH-CONTEXT harness task.
The struct_type class is ALSO heterogeneous: 34 fns = a few batchable-new
(victual_info/def_skill) + deferred NHFILE save/restore (rest_*/close_nhfile —
need the save/restore fuzz arm, breadth-only) + Lua-VM (l_selection_*/nhl_*) +
mhitm_* (may need only recapture since batch-2 added mhitm_data). Low yield vs
the earlier clean scalar/batch-2 batches — the clean oracle-expansion classes
are largely DRAINED; remaining is hard/heterogeneous residue.
