---
name: project_use_defensive_decomposed_missing_callee_stub_miscount
description: "use_defensive DECOMPOSED — MISSING_CALLEE_CLUSTER; gen-port-tasks counts throwing stubs as 'ported'; new callee-readiness gate"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2db4a49a-d654-4952-853d-835f2613a7d0
---

use_defensive (muse.c:796) DECOMPOSED on branch decomp/use_defensive (2026-07-19).
Verdict = **MISSING_CALLEE_CLUSTER**, lane = coordination.

**Why 5 models failed (333/333 RED, structurally guaranteed):** it's a ~425-LOC
dispatcher-handler keystone, not a leaf. Every red-corpus arm (has_defense
1,4,9,11) calls a throwing-stub/absent helper, so the --direct-fn oracle dives
into `throw new Error('not yet ported')`. Root cause of the mis-scope: **gen-port-tasks.mjs
counts an existing `export function X(){throw 'not yet ported'}` STUB as ported**
in `calls_ported`. It told every model the 13 leaf callees were ready when they
weren't. GENERALIZES: any dispatcher packet whose `calls_ported` list looks full
may be lying — grep the export bodies for `not yet ported` before trusting it.

**New instrument:** `tools/port-fleet/callee-readiness.mjs` — mechanical
keystone-portability gate. `--corpus` GROUNDED mode restricts blockers to the
switch arms the corpus exercises (embedded DISPATCH_ARM_MAP keyed by
m_has_defense) → monotonic `blockedCalleeCount` (13→0 = portable). Message/panic
helpers excluded (find_misc-green is 120/120 GREEN with pline stubbed). Use it as
the PRE-DISPATCH gate for any stubbed-callee-cluster keystone.

**Lane = coordination** because precheck/mreadmsg/mquaffmsg/m_tele are **staticfns**
(internal linkage → can't be `--wrap` captured → no per-leaf capture ever). They
co-port in the keystone bundle, validated by the existing muse-dispatch
command-replay `--direct-fn use_defensive` oracle (no new SUBSYSTEM_INSTRUMENTS
entry — muse-dispatch already registered + green-canaried). NOT filed in
harness-infra-gaps.json (that ledger excludes coverage/staticfn gaps).

Packets: `port-use_defensive-keystone.yaml` (supersedes held auto-packet)
depends_on 7 capture leaves; new leaf packets splitobj/monflee/migrate_to_level;
existing enexto/random_teleport_level/obfree/makemon reused. use_defensive sits
DEEP in the DAG (its leaves makemon/enexto/m_tele/migrate_to_level are themselves
unported keystones) — no fast land; the win is the pre-dispatch gate that stops a
6th wasted attempt. Related: [[project_random_teleport_level_decomposed_topology_index_sentinel_blind]]
[[project_enexto_gpflags_level_tiles_null_blind_oracle]] [[feedback_instruments_for_everything_goal]]
