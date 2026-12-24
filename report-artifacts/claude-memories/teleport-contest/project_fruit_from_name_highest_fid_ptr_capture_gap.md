---
name: project_fruit_from_name_highest_fid_ptr_capture_gap
description: "fruit_from_name port faithful+green on 26/78; other 52 = int* highest_fid recorded as _ptr not _value, marshaller throws pre-call. Recapture needed."
metadata: 
  node_type: memory
  type: project
  originSessionId: c71a344e-c7e4-4010-81a5-d45bd79d5bb6
---

Packet port-gen-fruit_from_name-001 (js/objnam.js, objnam.c:442-520). WS5
claude-lane escalation after cheap fleet exhausted (flash→pro→glm, "52/78
diverged").

**Port is faithful and correct.** Faithfully transliterated incl. the C
`fname_k >= k` singularization compromise-bug. On all 26 REPLAYABLE records:
returns null (C returns null — gf.ffruit/game.ffruit empty in every capture) and
writes `highest_fid.value = 0` matching C's `args_after`. Zero mismatches.

**The 52 "diverged" are a CAPTURE GAP, not a port bug** — same class as
[[project_find_drawbridge_coordxy_ptr_capture_gap]]. Those records carry
`highest_fid_ptr:1` (raw address) instead of `highest_fid_value:N`. `applyPlan`
(marshal-plan.mjs) → `reconstructStruct('int *', …, 'highest_fid')` finds no
`value` field → extractFields returns `stale:true` → **throws
`stale_capture_pre_wave6` BEFORE fruit_from_name is ever called**. No faithful
port can green them. The sweep rolls the function up as diverged=52 because the
first throw is classified ERROR at rec#26.

**Fix = recorder side-channel** (not a porter task): the `int *highest_fid`
OUTPUT pointer must be captured as Wave-6 `_value` for the 52 stale records (the
26 combo-1 records already carry `highest_fid_value`). Once recaptured, the port
greens all 78 as-is. Harness/harness-unpark task, `_ptr`→`_value` for int*
output params. STALE-ONLY (schema deployed): `int *` in STRUCT_FIELDS + registered
at generate-auto-trampolines.mjs:1349 — NO schema edit, plain recapture.

**DECOMPOSED 2026-07-11 (branch decomp/fruit_from_name-*):** built the instrument
+ packets so the fix is mechanical.
- INSTRUMENT: extended `tools/equiv-test/capture-adequacy-gate.mjs` with a
  `STALE_ARG_CAPTURE` verdict — detects scalar output-ptr args
  (`int */coordxy */boolean */long *`) captured as `<arg>_ptr` w/o `<arg>_value`.
  Was the blind spot: gate said "GREEN clear to port", burning 5 models. Run
  `node tools/equiv-test/capture-adequacy-gate.mjs --fn fruit_from_name` (RED now,
  GREEN after recapture); `--stale-self-test` proves monotonic. Flags 20 fns in
  this class (fruit_from_name, find_drawbridge, get_mon_location, title_to_mon,
  …) — one recorder rebuild clears all.
- PACKETS: `tasks/generated/harness-fruit_from_name-recapture.yaml` (leaf, harness-
  unpark, gated by the instrument) → `port-gen-fruit_from_name-002.yaml`
  (depends_on recapture + blocking pre_dispatch_gate). Ledger entry added.
- Full diagnosis: `docs/DECOMP-fruit_from_name.md`. Lane = harness-unpark then
  cheap packet-porter. Same class as [[project_find_drawbridge_coordxy_ptr_capture_gap]].
