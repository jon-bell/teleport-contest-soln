---
name: project_contained_gold_const_has_contents_chainnode_throw
description: "contained_gold DECOMPOSED — 5-model failure was js/const.js Has_contents (guard-less) throwing on strict cobj chain-node proxies, NOT a blind oracle"
metadata: 
  node_type: memory
  type: project
  originSessionId: 85ffedf6-ea20-4e8a-a2ef-d140c2fb5b3f
---

`contained_gold` (shk.c:3046) exhausted both porter ladders (deepseek/glm +
sonnet/opus, 72/72 diverged). Decomposed 2026-07-18 on branch
`decomp/contained_gold-*` (commit 7e4eb7c9).

**Root blocker = WIRING_CONTRACT, not blind oracle.** A faithful port scores
**72/72** through the real marshaller (proven by new canary
`tools/equiv-test/contained-gold-reference-canary.mjs`, GREEN). Two traps killed
the models:
- **TRAP 1 (70/72 — == deepseek-v4-pro recordsDiverged=70):** `js/const.js`
  exports `Has_contents(obj) = obj?.cobj != null` — it **omits C's `Is_container`
  short-circuit** (`Has_contents(o) = Is_container(o) && (o)->cobj`). The marshaller
  reconstructs `obj->cobj` nodes as STRICT proxies (only ~19 encoded chain fields,
  NO `.cobj` key — `OBJ_CHAIN_FIELD_ORDER` in `js/struct_reconstructor.js`), so a
  guard-less `.cobj` read **throws**. Faithful port never reads it (Is_container
  false first). 70/72 records have a non-coin node → throw.
- **TRAP 2 (6/72):** `COIN_CLASS` inconsistent in js/ — `js/eat.js` has `3` (wrong);
  correct objclass.h value is `12` (`js/pickup_container.js`, `js/dogmove.js`).

**Fix delivered:** spec-injected leaf packet
`tasks/generated/port-contained_gold-rescoped-001.yaml` (inline `COIN_CLASS=12` +
`Is_container=otyp[214..220]` + **guarded** `Has_contents`; do NOT import const.js
Has_contents). Lane = packet. shk already Gate-0 registered (no
subsystem-instruments edit). Full write-up: `docs/DECOMP-contained_gold.md`.

**Generalizes (fleet-prompt lever):** ANY chain-iterating leaf that reaches for a
shared `js/const.js` predicate is at risk — a strict chain-node proxy exposes only
its encoded fields; any predicate dereferencing a non-encoded pointer field
(`.cobj`, etc.) must carry the C macro's own short-circuit guard, or inline it.
Warn porters that const.js `Has_contents` is guard-less and throws on chain-node
proxies. Related: [[project_merged_struct_obj_ptrptr_pointee_not_captured]],
[[project_stop_donning_afternmv_fnptr_blind_oracle]].
