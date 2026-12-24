---
name: project_mstatusline_capture_schema_gap
description: "mstatusline port packet is un-portable — capture records carry only 12/~30 monst fields it reads; needs recapture, not a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: 0b373df5-332d-442a-a2d5-7a9834b6c3fb
---

The `port-gen-mstatusline-001` packet (insight.c mstatusline → js/cmd.js) is
blocked by a CAPTURE SCHEMA GAP, not a porting difficulty. The cheap fleet
failed it 3× (flash→pro→glm) and it escalated to local Opus on 2026-07-08;
the escalation also cannot pass, correctly.

**Root cause:** all 32 `tools/equiv-test/captures/mstatusline.jsonl` records
capture only 12 monst fields (m_id, mnum, mx, my, mhp, m_lev, mpeaceful,
minvis, mundetected, wormno, mtrapped, mtrapseen) — the pre-wsv-V56 subset.
mstatusline reads ~20 MORE: mtame, malign (via mon_aligntyp), data/data_mndx
(+ data->msize), cham, meating, m_ap_type, mcan, mconf, mblinded, mcansee,
mstun, msleeping, mfrozen, mcanmove, mstrategy, mflee, mspeed, mleashed,
mhpmax. The reconstructStruct strict Proxy throws `field '<x>' was not
captured` on the FIRST such read (`if (mtmp->mtame)`), so every record
diverges regardless of the JS body. Those fields ARE in
STRUCT_FIELDS['struct monst *'] today (wsv-V56/V89 batch) — the records just
predate them.

**The oracle for this fn is weak anyway:** return is void/null and
state_after_diff is [] for all 32 records (pline writes game._pending_message/
_topline, outside the 48-key schema). So even with fields captured, the sweep
only checks "doesn't throw + no extra schema write" — it never validates the
status string. See [[feedback_structural_faithfulness_gate]].

**Correct fix = HARNESS task, not porter:** re-capture mstatusline with the
full monst STRUCT_FIELDS set (rebuild recorder + recapture). Until then the
packet is mis-scoped; do not re-escalate it to a porter. Blocker_class:
body_field_not_captured (mtame + ~18 others). Related: [[project_live_buggy_leaf_lane]].

**RE-EXHAUSTED + RE-DECOMPOSED 2026-07-18 (branch decomp/mstatusline-1784367312975,
commit c1003934).** The packet re-exhausted (deepseek-v4-pro 71/71 diverged). Root
cause of the RE-failure: of the 2026-07-08 decomp, ONLY the field-recapture landed
(32→71 records, full monst STRUCT_FIELDS present) — the ORACLE half (the `statusline`
pline side-channel + the comparator tool) NEVER merged. So the sweep is STILL BLIND:
void return + `state_after_diff:[]` on all 71 + NO `statusline` channel (confirmed by
`statusline-oracle.mjs --audit --filter mstatusline` => BLIND exit 3). Corpus branch
histogram (71 recs): hidden/worm/steed/stuck/wizard branches ALL 0/71 — the only live
path is the flag-Strcat branches + final pline; the only unported live callees are
trivial leaves `align_str`+`size_str` (co-port inline, no capture) + `x_monnam` export
wiring (already ported in mhitm.js, not exported). Re-decomp deliverables: (1) rebuilt
`tools/equiv-test/statusline-oracle.mjs` (compareStatusline/assertStatusline + --audit
+ --self-test 7/7 green); (2) enriched harness-infra-gaps.json[mstatusline] with the
exact side-channel fix (message effect channel, NOT STRUCT_FIELDS); (3) re-scoped
`tasks/generated/port-mstatusline-002.yaml` blocked_until audit=STRONG, retired
port-gen-mstatusline-001. Run order: harness-unpark the `statusline` side-channel FIRST,
then dispatch port-mstatusline-002. See docs/DECOMP-mstatusline.md. LEVER: any `void`
pline-formatter fn (statusline family) is blind by empty-effect-channel — needs a pline
string side-channel + string comparator, never another porter attempt.

**(superseded) DECOMPOSED 2026-07-08 (branch decomp/mstatusline-1783472708060, commit 00b7f193).**
Schema is CURRENT (fresh mon_aligntyp.jsonl proves the recorder captures all ~48
monst fields) — so it's the WS6e STALE-recapture-drain class (plain recapture, NO
schema edit), not a schema add. Deliverables landed: (1) gap-ledger entry
harness-infra-gaps.json[mstatusline] = recapture + additive `statusline` pline
side-channel (routed to harness-unpark). (2) tools/equiv-test/statusline-oracle.mjs
= the string-aware comparator that closes the blind-oracle gap; compareStatusline
proven by `--self-test` (11/11), live mode = PENDING(no-side-channel) today →
RED/GREEN after recapture. (3) 4 leaf-first packets port-fix-{align_str,size_str,
mon_aligntyp,mstatusline}-001 (mstatusline supersedes port-gen-mstatusline-001;
align_str/size_str/mon_aligntyp are unported insight.c/priest.c leaves the status
string embeds). Run order: harness-unpark the gap FIRST, then dispatch packets.
Retire port-gen-mstatusline-001 from the pool. See docs/DECOMP-mstatusline.md.
