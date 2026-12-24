---
name: project_null_front_loaded_corpus_blind_oracle
description: "Blind-oracle CLASS — a pointer-arg fn whose capture front-loads >10 null records bakes a kind:'null' marshal plan and silently fails every correct port by a fixed small count"
metadata: 
  node_type: memory
  type: project
  originSessionId: f61cbaad-daf0-462e-be54-50cbd76f15e9
---

**NULL-FRONT-LOADED CORPUS = SILENT BLIND ORACLE (fixed 2026-07-13, decomp/mwelded).**
`auto-replay-sweep.mjs` bakes ONE marshal plan per fn from a *sample* record. A pointer
arg that is NULL in the sample is planned `{kind:'null'}` → `applyPlan` passes `null` for
EVERY record → the fn is invoked as `fn(null)` and can never match a non-FALSE return on
its non-null records. The old sample scan capped at the **first 10 records**; a corpus
that front-loads >10 null records before its first non-null one baked the null plan and
went BLIND to the fn's entire non-null behavior.

**Diagnostic signature:** every model attempt (whole ladder) fails by the SAME small fixed
count (mwelded: 2/639 across deepseek-flash/pro/glm/sonnet/opus). That plateau-across-all-
models == the oracle is blind, NOT "model can't port." The port is usually already correct.
Sibling of [[project_fleet_run_failure_signatures]] (check the oracle before escalating).

**Fix (sweep-side, tools/**, in decomposer/WEAK-ORACLE scope):** scan the WHOLE corpus,
early-break on the first zero-null-ptr sample, to prefer a struct-capable sample. A `struct`
plan is STRICTLY more correct than a `null` plan whenever any record is non-null, because
`applyPlan` already honors the per-record `<name>_null` sentinel under `kind:'struct'`
(null records still marshal to null). Genuinely null-only ptr args fall back to null,
correctly. Pin: `tools/equiv-test/tests/null-front-loaded-sample-scan.test.mjs`.

**mwelded outcome:** live js/cmd.js port was ALREADY bit-exact vs C; fix made the sweep
truthful → 0/639 CONF hi with NO re-port. Packet `port-gen-mwelded-001` marked
`resolved_by_oracle_fix` — DO NOT re-dispatch. See docs/DECOMP-mwelded.md.

**Class blast radius (11 fns had null/skip-planned ptr args): mwelded (fixed), mapfrag_match
(real stale-capture surfaced → recapture ledgered), mkcorpstat/set_ustuck (unchanged reds —
the null→struct change was verdict-neutral; their reds come from OTHER fields, matching the
"mkcorpstat +473 attributable reds" note), attack_checks (one of 4 blockers cleared —
[[project_attack_checks_transient_global_and_paranoid_input_blocker]]), check_capacity,
inaccessible_equipment, maybe_reset_pick, o_on, passive, shade_miss.** So the fix cleared a
real masking blocker on several already-tracked classes.

**Fleet-tool follow-up (lever 1):** add a sweep-time WARN when a baked plan is `kind:'null'`
for a ptr arg whose corpus contains ANY non-null record — catch this at generation, not
after 5 wasted model attempts. Related: [[project_capture_adequacy_gate_levl_class]],
[[project_identical_args_falsifier_uncaptured_state]].
