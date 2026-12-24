---
name: project_meatmetal_decomposed_missing_callee_cluster
description: meatmetal DECOMPOSED — MISSING CALLEE CLUSTER (m_consume_obj stub); faithful-port-plateaus-at-exactly-K/N == count of records reaching a throwing-stub callee
metadata: 
  node_type: memory
  type: project
  originSessionId: 82f6fb37-7b92-4a0f-89ed-816c47914dd7
---

meatmetal (mon.c:1450) exhausted 5 models (deepseek-flash/pro/glm + sonnet/opus).
Decomposed 2026-07-18 (branch decomp/meatmetal-1784361781191, commit 95f8090c):
root = **MISSING CALLEE CLUSTER**, NOT a port bug or weak oracle.

**The generalizable lever:** when a *faithful* port plateaus at **exactly K/N
diverged** and K == the number of capture records that reach a **throwing-stub
callee**, it is a missing-callee-cluster — decompose callee-first, do NOT
re-attempt the target. Here opus AND sonnet both floored at 7/81; the 7 == the
7 return-1 ("monster ate") records, all traversing the `m_consume_obj` stub.
The 74 return-0 records port fine. The oracle is STRONG (rejects via
objs_deleted.count/fobj.count), so re-porting is wasted spend.

**The meat* family shares one callee chain** (obfree is the deepest leaf):
`meatmetal / meatobj / meatcorpse -> m_consume_obj -> delobj -> delobj_core -> obfree`
- obfree (shk.c:1187, 446 caps, **0 rng**, objs_deleted-only diffs → simple-free
  dominated) — leaf; stub in 6 modules (dog/dig/steal/dokick/mklev/shk).
- delobj (invent.c, 30 caps) is a 1-liner `delobj_core(obj,FALSE)`; delobj_core
  has **0 caps (noCapture)** → co-port with delobj, validate via delobj's sweep.
  Land in **js/dokick.js** (canonical stub imported by zap.js) NOT cmd.js.
  delobj_core's lone rng=1 = obj_resists(obj,0,0) [PORTED].
- m_consume_obj (mon.c:1380, 13 caps) — corpus is ALL simple path; STUB the
  heavy branches (meatbox/newcham/grow_up/mon_givit/monstone/explode/...).
  healmon is REAL + module-local in mklev.js (~L10050); IGNORE stale dup
  healmon defs in mhitm.js (no-op) + monmove.js (throwing).

Lane = PACKET (capture-rich); each layer gated by its own auto-replay-sweep
(RED baselines verified live). Weak-oracle residue (meatmetal meating/mstun;
m_consume_obj mhp) filed to harness-infra-gaps.json as NON-blocking. Plan doc:
docs/DECOMP-meatmetal.md. Related: [[project_dmonsfree_dealloc_monst_throwing_stub_false_green]]
(grep declared-ported callees for `not yet ported` before dispatch).
