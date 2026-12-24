---
name: project_mksobj_at_downstream_helper_divergences
description: "mksobj_at packet is STALE — fn already faithfully ported; all 24/500 sweep divergences live in downstream helpers (mksobj SPE_NOVEL + mksobj_init rng-tape-oor), not in mksobj_at."
metadata: 
  node_type: memory
  type: project
  originSessionId: 2b45639f-c530-4dc6-bde2-de1cfb512961
---

WS5 claude-lane escalation of `port-gen-mksobj_at-001` (fleet failed 3x). Finding: the packet is **stale/already-ported**. `mksobj_at` (js/mklev.js:1413) is a faithful 3-line pass-through (`mksobj` → `place_object` → return), identical to C mkobj.c:238-250. It is NOT `export_missing`; the sweep runs it end-to-end and the 24/500 divergences all originate in downstream already-ported helpers — out of scope for a one-function packet.

Divergence breakdown (`DIAG_ALL_DIVERGENCES=1 auto-replay-sweep.mjs --filter mksobj_at --quiet`):
- **22 recs**: `rng_result_tape_oor` (rn2(N) got out-of-range) inside **mksobj_init** on init=1 CORPSE(265)/STATUE(476) records — RNG-order/capture-gap class (same family as [[project_mkobj_at_downstream_capture_gaps]]: current_fruit, svm.moves/in_mklev, oc_dir).
- **2 recs**: `__return__.corpsenm` — otyp 408 = **SPE_NOVEL**. JS **mksobj** (js/mklev.js ~line 992) is MISSING the C SPE_NOVEL case (mkobj.c:1247-1249: `novelidx=-1; oname(noveltitle(&novelidx))`; novelidx #defines to corpsenm). C consumes rng [2,30], sets corpsenm=30; JS leaves NON_PM=-1. The JS comment claiming "no capture record exercises this otyp" is FALSE (rec#94 does). Needs noveltitle() ported first.
- **1** `oeroded2` (mkobj_erosions), **1** `objs_deleted` side-channel.

Action: STOPPED, no edit. Correctly-scoped follow-ups = (a) harness recapture for the mksobj_init rng-tape-oor gap, (b) a `port noveltitle` + wire SPE_NOVEL-into-mksobj packet. A "port mksobj_at" packet can never green this sweep. See [[project_mkobj_at_downstream_capture_gaps]].

**DECOMPOSED & MECHANIZED 2026-07-10 (branch decomp/mksobj_at-1783721872538, docs/DECOMP-mksobj_at.md).** Extended tools/equiv-test/capture-adequacy-gate.mjs with a THIN_WRAPPER closure scan (CLOSURE_CHANNELS: svm.moves/gi.in_mklev/svc.context.current_fruit; registered wrappers mksobj_at+mkobj_at only — zero blast radius, selvar canary still PASS). Now `--fn mksobj_at` = PROVEN_BLIND exit 1 (was false-ADEQUATE — the machine bug that burned 5 models); new `--self-test --subsystem objcreate` canary flips RED→GREEN monotonically. **Hard gate before ANY porter re-dispatch: capture-adequacy-gate --fn mksobj_at MUST exit 0.** Packets (leaf-first): harness-unpark-mksobj_at-channels (harness recapture, 22-24 recs) ∥ port-noveltitle (packet, own capture) → port-mksobj-spe-novel (surgical SPE_NOVEL branch on live mksobj, 2 recs) → verify-mksobj_at-green (no-port close). Original packet PARKED blocked_on_capture. Gap-ledger entries filed. Lane = hybrid; mksobj_at itself never edited.
