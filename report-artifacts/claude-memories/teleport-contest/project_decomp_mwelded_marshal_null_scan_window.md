---
name: project_decomp_mwelded_marshal_null_scan_window
description: mwelded false-red was a marshal-null blind oracle from a too-narrow sample-scan window; fixed sweep+generator sample selection (generalizes to any fn null for its first >10 records)
metadata: 
  node_type: memory
  type: project
  originSessionId: dcd58698-23e6-47a5-a425-459935132450
---

`mwelded` (wield.c:1071) DECOMPOSED 2026-07-21 — WEAK_BLIND_ORACLE false-red, NOT
a port bug. The fn is already correctly ported (js/cmd.js#mwelded @ 4f35134b);
all 5 model attempts (deepseek-flash/pro×4/glm×2/sonnet/opus) failed the same
2/639 residue.

**Root cause:** the replay marshal plan for the single `struct obj *` arg was
baked `{kind:'null'}`. The corpus is MIXED — obj is NULL for records 0–32
(`obj_null:1`), present (full `obj_*` fields) only from rec#33. Two sample
selectors both drew from the all-null prefix: `auto-replay-sweep.mjs`
(`SAMPLE_SCAN_LIMIT=10`) and `gen-port-tasks.mjs` ("first accepted record").
So the oracle fed `mwelded(null)`==FALSE for all 639 records → matched the 637
FALSE records, diverged only on the 2 TRUE ones (rec#142,#290, cursed weapon +
W_WEP), silently un-greenable. Same-residue-across-ladder = the
[[project_null_front_loaded_corpus_blind_oracle]] signature.

**Fix (applied, additive, no recapture):** both selectors now prefer the
FEWEST-null plan and scan past the first non-null record — sweep window
`10→min(len,2000)` break-on-zero-null; generator mirrors the sweep. mwelded
fixture MARSHAL_PLAN regenerated to `{kind:'struct'}`. `applyPlan`'s struct
branch already honors per-record `_null`, so struct is strictly safe for mixed
corpora. Sweep now 639/0 CONF=hi multi-branch. Non-regressing: gen-port-tasks
test 25/0, gold canary 74/74, any_obj_ok/breakarm unchanged, welded identical
A/B.

**Generalizes:** ANY fn whose pointer arg is NULL for its first >10 records was
null-planned + un-greenable. Re-sweep such candidates before dispatching — may
already be green. Commit aa804587 on decomp/mwelded branch; doc
docs/DECOMP-mwelded.md; ledger reason `resolved_marshal_null_scan_window`.

**Adjacent (separate packet):** the `welded` sweep now surfaces a real
pre-existing bug — js/cmd.js#will_weld derefs `obj->cursed` without a null guard;
corpus has null-obj welded records (rec#8 throws). Independent of mwelded
(identical A/B). Route separately.
