---
name: project_select_rwep_chainnode_cursed_gap
description: "select_rwep port faithful (259/286, 0 value-diverge); residual 27 = obj-chain nodes omit `cursed` → mwelded/will_weld throws. Also: MON_WEP-via-owornmask closes mw_o_id gaps."
metadata: 
  node_type: memory
  type: project
  originSessionId: 99046ef1-bbe0-4ac5-8735-5c8032b8404c
---

WS5 claude-lane port of `select_rwep` (weapon.c:532 → js/uhitm.js). Ported
faithfully incl. oselect inlined (file-static helper). Result: **259/286 clean,
0 value divergences** — the logic is correct on every replayable record.

**Two capture gaps, both obj-chain-node schema (not logic bugs):**

1. **`mw_o_id` absent in 58 records** (seed3100-wizard-polyself x50, etc.). Fixed
   IN-PORT without the synthetic field: `MON_WEP(mon)` ≡ `mon->mw` ≡ the minvent
   node whose `owornmask & W_WEP (0x100)` is set (game invariant). Walk minvent
   for that node instead of reading `mtmp.mw`. **Verified identical to the
   captured `mw_o_id` on all 228 records that have it (0 mismatches).** This is a
   reusable pattern for any port hitting `field 'mw' was not captured`. `owornmask`
   IS a captured chain field (OBJ_CHAIN_FIELD_ORDER). Closed 49 → 27.

2. **`cursed` absent on obj-chain nodes** (blocks final 27). OBJ_CHAIN_FIELD_ORDER
   (struct_reconstructor.js) is 16 fields — `cursed` is in top-level
   STRUCT_FIELDS['struct obj *'] but NOT in the chain encoder. select_rwep calls
   `mwelded(mwep)` (mweponly) → cmd.js `will_weld(obj)` reads `obj.cursed` on the
   **wielded weapon**, which is a minvent chain node. The 27 blocked records are
   EXACTLY the 27 whose monster has a W_WEP wielded weapon. Unavoidable/un-guardable
   (anti-cheat forbids `?.`/fallback; cursed is intrinsic, no proxy). **Harness fix
   = add `cursed` to `capture_obj_chain_encode` (harness/capture.c) + append to
   OBJ_CHAIN_FIELD_ORDER, recapture → all 27 flip green.** One-field harness task.
   Generalizes: ANY port calling mwelded/welded/will_weld on a monster's wielded
   (minvent) weapon hits this. Related: [[project_add_to_container_cobj_chain_mergable_gap]].

Note: state_after_diff is EMPTY for all 286 records; gp.propellor write is not
captured → modeled as a local sentinel. Parity rests entirely on the return
(obj-chain-node o_id compare). No polearm/aklys/loadstone in any record, so
pwep/arwep/couldsee/oc_bimanual paths never affect a captured return.

**DECOMPOSED 2026-07-12 (WS12, branch decomp/select_rwep, commit 6c9367be).**
Confirmed the 27 are CRASHES (uncaptured `cursed`), not value diffs — both
sonnet+opus candidates identical. Deliverables: gap-ledger entry
(`body_field_not_captured:cursed`, scope OBJ_CHAIN_NODE) + task
`harness-obj-chain-cursed-capture-001` (append cursed as field 17 to
OBJ_CHAIN_FIELD_ORDER + BOTH capture.c chain encoders — ADDITIVE, no wsv-V7
cascade) + re-scoped `port-select_rwep-002` (depends_on the harness task) +
`tools/decomp/select_rwep-probe.mjs` (RED ran=286 crashed=27 → GREEN
crashed=0/diverged=0). Fix validated RED→GREEN in a zero-js-edit sandbox: both
candidates go 286/286. See docs/DECOMP-select_rwep.md.
