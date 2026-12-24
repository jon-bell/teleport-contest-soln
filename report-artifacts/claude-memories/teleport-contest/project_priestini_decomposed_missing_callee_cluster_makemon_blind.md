---
name: project_priestini_decomposed_missing_callee_cluster_makemon_blind
description: "priestini DECOMPOSED — MISSING-CALLEE cluster; linchpin = makemon oracle SKIPPED (permonst ptr_idx no mons[] resolver); 5 models diverged 18/18 as cascade"
metadata: 
  node_type: memory
  type: project
  originSessionId: a79d2a5a-a21d-4198-935c-b672bbfe96e3
---

`priestini` (priest.c:219) exhausted all 5 porter models (deepseek flash/pro, glm-5.2,
sonnet, opus), each diverging **18/18** records. Decomposer verdict (2026-07-18):
**MISSING-CALLEE CLUSTER masked by STALE INVENTORY**, not a priestini logic bug.

**Lever:** priestini emits only 3 own RNG callsites but its captured stream is 43 draws
— the rest is consumed inside callees. The FIRST divergence is at `makemon`'s first
internal `rn2`, and **makemon's own capture-replay oracle is SKIPPED**
(`table_index_no_js_table_resolver`): makemon's `struct permonst *` arg is captured as
`ptr_idx` (index into `mons[]`) and `tools/equiv-test/lib/marshal-plan.mjs` (~L63) skips
any `_idx` pointer because no generic JS `mons[]` resolver exists. So every model ported
priestini against an RNG stream it could not validate. Inventory `calls_ported` LIED:
`curse`=throwing stub in js/cmd.js, `mongets`=ported-private w/ injected mksobjFn arg,
`makemon`=unevaluable. **When a caller diverges 100% and its RNG-dominant callee's own
sweep is SKIPPED/blind, the bug is the callee oracle, not the caller.** Grep declared-
ported callee bodies for `not yet ported` + run each callee's `auto-replay-sweep --filter`.

**THE LINCHPIN FIX (reusable, high-class):** add a `permonst ptr_idx` resolver to
marshal-plan.mjs (`-1→null`, `>=0→js/monst.js mons[ptr_idx]`; PM_* align via
pm.generated.js). Un-blinds makemon AND every fn taking `struct permonst *`. Filed as
gap-ledger `makemon/struct_type_not_captured:permonst` + packet
`harness-makemon-permonst-resolver-001`.

**Instrument built:** `tools/port-fleet/priestini-callee-gate.mjs` — monotonic
`blocking_green/N` cluster gate; `--canary` (on_level, already-green callee) validates
green-detection; RED 1/3 today. Registry entry deferred to instrument-builder
(build-instrument-priest-cluster-registry-001) since cluster is RED (registry forbids
green claim w/o clean canary). Plan doc: `docs/DECOMP-priestini.md`. Re-scoped caller
packet `port-priestini-cluster-001` blocked_until gate green; supersedes
`port-priestini-001`. Cascade callees (mkobj/which_armor/curse/mongets) = mint-on-surface
per Cardinal Rule 3, NOT pre-fixed. Lane=packet (all callees capture-rich).

Same family as [[project_mtele_trap_decomposed_missing_callee_cluster]],
[[project_monkilled_decomposed_missing_callee_cluster]],
[[project_mpickstuff_decomposed_stale_inventory_missing_callee]].
