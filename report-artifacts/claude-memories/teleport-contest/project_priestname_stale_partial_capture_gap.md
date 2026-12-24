---
name: project_priestname_stale_partial_capture_gap
description: priestname WS5 port is faithful+green on 153/156; blocked ONLY by 3 stale 34-field partial captures (idx 0-2) missing mon_isminion + mon_mextra
metadata: 
  node_type: memory
  type: project
  originSessionId: 9ba38ee2-7d8f-4e5d-a53c-a719a67b404e
---

port-gen-priestname-001 (WS5 claude-lane escalation, 2026-07-13). priestname
is a char* buffer-builder; sweep return-mode is `pointer-identity-only` (return
SKIPPED) and `state_after_diff` is EMPTY on all 156 records, so the ONLY sweep
gate is "does the port throw?" (anti-cheat separately needs 2+ distinct output
strings — satisfied by female→"the priest of X" vs "the priestess of X").

The faithful port (priestname + inline leaf mon_aligntyp, stubs for
rndmonnam/bogon_is_pname which only fire under Hallucination, false in-corpus)
is GREEN on 153/156. The 3 diverged records are **idx 0,1,2**
(reps seed0363-caveman-quest / seed0364-healer-quest / seed0365-knight-quest):
they are STALE PARTIAL captures carrying only **34 args** vs the full Wave-6
**70 args** of records 3-155. They lack `mon_isminion` AND `mon_mextra`, so the
faithful plain read `mon.isminion` at priest.c:343 (`if (mon->isminion && ...)`)
hits the strict-proxy "field 'isminion' was not captured" throw. NOT fixable in
the porter: a `?.`/fallback is anti-cheat-forbidden, and editing captures/ is
frozen. This is a **harness recapture/drop task** for those 3 partial records.

Reusable signal (extends [[project_fleet_run_failure_signatures.md]]): a corpus
can mix old 34-field partial captures with full 70-field Wave-6 captures; the
marshal plan does NOT mark the partials `stale` (enough fields present to
reconstruct), so they surface as genuine `diverged` on any field the partial
lacks — masquerading as a port bug. **Before treating a small-N divergence as a
port failure, check `Object.keys(record.args).length` per record** — a bimodal
arg-count (34 vs 70) = stale-partial contamination, not model-can't. mon_aligntyp
faithful read of EPRI(mon).shralign yields undefined (epri reconstruction carries
only {shroom,shrpos}, never shralign) but does NOT throw and output is unchecked,
so it's green — a second latent capture gap that only bites if shralign output is
ever gated. Related: [[feedback_falsification_reflex]].
