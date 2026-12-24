---
name: project_merged_struct_obj_ptrptr_pointee_not_captured
description: "merged (invent.c) un-greenable — struct obj ** args capture only pointee o_id (value), not obj struct-fields; blind oracle, needs harness channel"
metadata: 
  node_type: memory
  type: project
  originSessionId: b8725208-dd8b-4710-aafb-2907d4822d82
---

`merged(struct obj **potmp, struct obj **pobj)` (nethack-c/src/invent.c:813,
packet port-gen-merged-001 → js/cmd.js) is a BLIND ORACLE — un-greenable by a
faithful port. WS5/claude-lane escalation confirmed the fleet's 500/500
RED_DIVERGED.

**Root cause:** the `struct obj **` marshal class (STRUCT_FIELDS['struct obj **']
= ['value'], struct_reconstructor.js:178) captures ONLY the pointee's
canonicalized o_id as `value`. The reconstructed arg is a strict Proxy over
`{value:o_id}` that throws `field '<x>' was not captured` on ANY other access
(verified: `.deref` and every obj field trap). The obj structs themselves are
absent from the record: `objects:[]`, `invent:""`, `fobj.count:0` — so the o_id
is not even resolvable against loaded game state. Corpus: 493/500 return 0
(mergable=false), 7 return 1 (state_after_diff = objs_deleted.count only).

**Two nested walls:** (1) `mergable`, `obj_absorb`, `pudding_merge_message` are
unported (one-fn-per-task ⇒ stubbed ⇒ throw); (2) even ported, mergable + the
merge body read otyp/oclass/quan/blessed/cursed/spe/age/lamplit/globby/known/
bknown/rknown/owornmask/where/how_lost — none captured. Also the `oname`
reassignment writes back `*potmp` (needs a deref/writeback setter the proxy
lacks). So this is NOT a portable packet.

**Fix = harness task, not a js edit:** give `struct obj **` in/out params a full
obj struct-fields side-channel — reconstruct the pointee `*potmp`/`*pobj` as a
real `struct obj *` (all STRUCT_FIELDS) with writeback, same as `struct obj *`
args get today. Only then can merged (and mergable) be ported. Generalizes to
every `struct obj **` / `struct monst **` / `Loot **` packet (same value-only
pseudo-struct shape). Sibling of the level_tiles=null / mw_o_id blind-oracle
classes. Do NOT fudge/fit — a faithful port MUST be able to pass or we owe the
seed the capture channel. See [[project_capture_adequacy_gate_levl_class]],
[[feedback_instruments_for_everything_goal]].

**2026-07-15 re-decomp (decomp/merged branch, still un-greenable):** re-verified
post-schema1 — the `objects` side-channel does NOT rescue it (it snapshots FLOOR
objects/fobj; for ALL 7 merge(ret=1) records neither pointee o_id resolves in it,
0/7). Sweep-count inversion PROVES oracle-not-port: degenerate return-0 port =
deepseek 7/500, faithful port (calls mergable/reads fields → throws on proxy) =
sonnet+opus 500/500 → oracle REWARDS non-faithfulness. `struct obj **` is
`['value']` BY DESIGN (generate-auto-trampolines.mjs:1275-1280), so a PLAIN
RECAPTURE will NOT unlock it — needs a SCHEMA PROMOTION to pointee-deref (nested
`struct obj *` STRUCT_FIELDS before+after + `*potmp` writeback). Existing RED→GREEN
oracle already exists: `tools/equiv-test/capture-adequacy-gate.mjs --fn merged`
= RED/PROVEN_BLIND now, self-flips GREEN post-recapture. Deliverables landed:
harness-infra-gaps.json `merged` entry + `docs/DECOMP-merged.md` + leaf-first
packets (H0 harness / P1 mergable / P4 merged; globby branch never hit on corpus
so obj_absorb/pudding_merge_message stay stubbed). Class also covers obj_absorb
(mkobj.c:3706), zhitm.
