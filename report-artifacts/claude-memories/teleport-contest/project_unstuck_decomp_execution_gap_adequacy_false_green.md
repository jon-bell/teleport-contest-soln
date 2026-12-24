---
name: project_unstuck_decomp_execution_gap_adequacy_false_green
description: unstuck DECOMPOSED — decomposition already existed on disk; true blocker = un-run harness node (execution gap); capture-adequacy-gate FALSE-GREENS guard-blind void fns
metadata: 
  node_type: memory
  type: project
  originSessionId: ba8147e7-8459-4d44-85ab-7c6a552303ba
---

`unstuck` (mon.c:3424) re-routed to the decomposer as "exhausted" (5 models,
98/100 diverged). RE-VALIDATION found a **correct leaf-first decomposition
already existed on disk** (2026-07-06): instrument
`tools/equiv-test/unstuck-capture-adequacy.mjs` + 4 sub-packets
(harness-unpark-unstuck-recapture, port-attacktype-001, port-set_ustuck-botl-001,
port-unstuck-rescoped=task_id port-unstuck-002). The true blocker is an
**EXECUTION GAP**: `harness-unpark-unstuck-recapture` was NEVER RUN
(`grep ustuck unstuck.jsonl` = 0; instrument still exits RED on the 100-record
capture). One harness-unpark dispatch unblocks the whole chain.

**LESSON 1 (generalizable):** before re-decomposing an "exhausted" packet, grep
`tasks/generated/` + `docs/DECOMP-<fn>.md` for existing artifacts. A packet can
stay exhausted because its decomposition's harness node was never executed, not
because it lacks a plan. Don't duplicate — re-validate and make the execution
gap loud.

**LESSON 2 (NEW, meta lever):** `tools/equiv-test/capture-adequacy-gate.mjs --fn
unstuck` returns GREEN "clear to port" but the oracle is unsatisfiable — it does
NOT model a **void fn whose guard reads a GLOBAL absent from state_before**
(here `u.ustuck`; harness/capture.c state table has hero.ux but no hero.ustuck).
That false-green is why 5 models were dispatched. Mechanical proof it's the
guard: rng-consuming record count (98) == diverging count (98); the 2 rng-empty
records both match. Follow-up: teach capture-adequacy-gate this class. Related
false-green family: [[project_shk_move_decomposed_transitive_map_level_tiles_blind_oracle]],
[[project_set_wounded_legs_decomposed_boundary_artifact_botl_falsegreen]].

Doubly-blind: also OUTPUT-blind (sole rnd sink `mtmp->mspec_used` never in
state_after_diff; only display.botl boundary artifact). Two confirmed callee
blockers still open: js/dog.js:483 attacktype STUB (real=js/mhitm.js:1935);
js/mklev.js:9579 set_ustuck OMITS SET_BOTL() (C mon.c:3416 calls it) = sole
source of the botl diff — recapture alone is NOT sufficient. Branch:
decomp/unstuck-1784444333445 @ 4d4ece31.
