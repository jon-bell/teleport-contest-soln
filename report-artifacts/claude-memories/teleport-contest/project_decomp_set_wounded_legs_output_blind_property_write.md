---
name: project_decomp_set_wounded_legs_output_blind_property_write
description: "set_wounded_legs DECOMPOSED — OUTPUT-blind oracle (uncaptured macro property-write, only display.botl visible); fix=capture-adequacy Gate-0 subsystem 'wounded_legs' + *_after scalar recapture leaf, NOT a 6th port"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1f6e0da9-bd64-437c-9b53-6ff0f03979ca
---

`set_wounded_legs` (do.c:2451) exhausted 5 models (deepseek-flash/pro, glm-5.2,
sonnet, opus) with ZERO port bugs = WEAK/BLIND ORACLE, un-greenable by any port.
Root: writes HWounded_legs (u.uprops[26=WOUNDED_LEGS].intrinsic), EWounded_legs
(.extrinsic |= side) and ATEMP(A_DEX)-- through MACROS the inventory extractor
can't see (globals_written:[]); only captured effect is SET_BOTL()->display.botl.
state_after_diff has NO u.uprops/u.atemp _after snapshot, so recs 3-4 (already-
wounded hero) have an EMPTY diff and a SET_BOTL-only stub passes all 5 recs. The
reconciler's "oracle non-weak (E1-E3 fell through)" was a FALSE non-weak — it saw
display.botl and passed it. Callees set_itimeout (js/potion.js) + encumber_msg
already ported ⇒ GENUINE LEAF, not missing-callee/miscall. Identical class to
[[project_decomp_make_stunned_hstun_blind_oracle]].

**Fix (branch decomp/set_wounded_legs-*, committed 91922e1d):**
- capture-adequacy-gate.mjs: new SIDE_CHANNELS entry matching the property write
  (/EWounded_legs\|=|set_itimeout\(&HWounded_legs/), requires *_after scalars
  hwounded_legs_after/ewounded_legs_after/atemp_dex_after; CANARIES.wounded_legs
  RED=set_wounded_legs GREEN=selection_filter_percent; simulated recapture flips
  SUSPECT_BLIND→ADEQUATE. ATEMP(A_DEX) excluded from regex so heal_legs/apply.c
  stay ADEQUATE.
- SUBSYSTEM_INSTRUMENTS.wounded_legs registered; instrument-first-check PASS.
- Leaf harness-set_wounded_legs-output-scalars-001 (harness_change): emit 3
  *_after scalars END of SCHEMA[], rebuild recorder, recapture (plain scalars, NO
  STRUCT_FIELDS widening → no wsv-V7 cascade). Gated port-gen-set_wounded_legs-002
  depends_on it. Retired blind -001 (git rm). Ledger entry filed.

**Do NOT re-dispatch a porter until capture-adequacy-gate --fn set_wounded_legs =
ADEQUATE** — the harness leaf must land first (decomposers commission, wave-
supervisor executes, per [[project_harness_commission_execution_bottleneck]]).
Blind-oracle sig: [[project_null_front_loaded_corpus_blind_oracle]]. GENERALIZES:
any u.uprops[]/u.atemp macro-writer surfacing only via SET_BOTL is OUTPUT-blind.
