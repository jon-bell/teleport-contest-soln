---
name: project_mixed_shape_corpus_marshal_throw_blind_oracle
description: "unsortloot decomp — mixed-shape capture corpus (some records struct-fields, some opaque-ptr) makes the baked-single-plan sweep miscount marshal-stage throws as port divergences; sweep-side per-record guard fixes the whole class"
metadata: 
  node_type: memory
  type: project
  originSessionId: bb4b85ee-141c-4c79-b9c8-56f1b1db3644
---

Decomposed the exhausted `unsortloot` packet (5 models: deepseek-pro×2/glm/sonnet/opus,
all 4/506 diverged). Root blocker = WEAK/BLIND ORACLE (sweep-side), not a port defect.

**The class (generalizable):** a capture corpus can be MIXED-SHAPE — the same struct-pointer
arg captured under the Wave-6 struct-fields shape (`<name>_value`) for most records and the
legacy opaque-ptr shape (`<name>_ptr`) for a few. `auto-replay-sweep.mjs` + the generated
fixture BAKE ONE marshal plan from a single sample and apply it to ALL records. The minority
records whose shape differs get force-marshalled and THROW at the marshal stage (applyPlan →
reconstructFlat → `stale_capture_pre_wave6`) — BEFORE the port runs — and the per-record
try/catch counted that throw as a port DIVERGENCE. Result: a fully-correct port is un-greenable.
Tell = identical diverge count across the whole model ladder (three models wrote the identical
faithful port, all 4/506) — the same-count-across-ladder blind-oracle signature ([[project_null_front_loaded_corpus_blind_oracle]]).

**The fix (landed b5f98842 on decomp/unsortloot branch):** sweep-side per-record replayability
guard — re-run `planMarshal(params, record.args)` (the SAME predicate that picks the sample) per
record; if it skips, count `records_skipped` + `record_skip_reasons`, NOT a divergence. Green→red
impossible by construction (guard only removes records from the run path; a real divergence happens
AFTER a successful marshal). Validated on full 2194-fn sweep: 9 fns / 708 records reclassified, ZERO
green→red, two BONUS red→clean unblocks (mapfrag_free, selection_getbounds) that were red solely
from this class. Corpus-wide backlog now surfaced honestly: `struct_pointer_args_not_dereferenced=618`,
`scalar_arg_field_missing=90`.

**Trap to remember:** the harness-unpark-0716 lane had already marked unsortloot `resolved`
("506 records live, stale carry-over") — a FALSE POSITIVE, because a sample-based check inspects
only ONE record's shape and cannot see a mixed-shape minority. Recapture is NOT the reliable unblock
for this class; the sweep-side guard is. When a park is `resolved` but the packet still fails at a
small fixed count, suspect a mixed-shape minority the unpark lane missed.

Deliverables: docs/DECOMP-unsortloot.md, tasks/generated/port-unsortloot-rescoped.yaml (leaf packet,
ships the 3-line port), reopened harness-infra-gaps.json entry. Lane = packet.
