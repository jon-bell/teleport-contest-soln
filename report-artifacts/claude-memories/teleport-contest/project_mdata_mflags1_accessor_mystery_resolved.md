---
name: mdata-mflags1-accessor-mystery-resolved
description: 8/64 mystery resolved — mdata_mflags1 rename is C-faithful but blocked by a creation-side .data wiring gap in js/mklev.js + js/dog.js
metadata: 
  node_type: memory
  type: project
  originSessionId: 365c72b9-e758-422f-8fd1-fb7db0a97e12
---

`mtmp.mdata_mflags1` (read in js/monmove.js x3, js/priest.js, js/trap.js) is
C-faithful in VALUE (matches `perceives()`/`is_flyer()` exactly — same bits,
same semantics) but renaming it to the real `mtmp.data.mflags1` alone drops
the floor 35→8/64. Root cause: neither live monster-creation site
(`js/mklev.js` `makemon()` ~line 3076, `js/dog.js` `makedog()` ~line 132) ever
sets `mon.data` — C's `set_mon_data(mtmp, ptr)` (makemon.c:1254) was never
ported to either. So every non-tame monster crashes the instant `dochug`
reaches a `perceives(mtmp->data)`-style read (`distfleeck` has no tame-gate,
crashes even on the hero's own pet). `js/struct_reconstructor.js:539-544`
already aliases `mdata_mflags1 = data.mflags1` for exactly these 3 files —
that's why the porter's own per-function capture-replay tests never caught
it: the harness masks the exact gap that crashes the live sweep. Same
"falsely-quiet" pattern as the dochug spell-cast stub (commit 11e5c24d).

Validated fix (measured, NOT landed — diagnosis task only): wire
`data: permonstTemplate(mndx/pettype)` at both creation sites + rename all 5
`mdata_mflags1` reads to `data.mflags1`. Floor holds exactly 35/64, identical
FAIL/ERROR session list, zero regressions. Must land as ONE packet — splitting
reproduces the crash (verified twice: monmove.js-only rename → seed8000 crash
at set_apparxy; mklev.js-only wiring without dog.js → seed1500 crash at
distfleeck via the hero's own starting pet).

Separate non-blocking bug found in the same investigation: `js/trap.js:700`
`M1_FLOAT_T = 0x00000002` is invented — collides with C's real `M1_SWIM` bit.
C's `is_floater()` is actually an `mlet` check (`S_EYE`/`S_LIGHT`), not an
mflags1 bit at all. Currently masked (no floater/swim monster hits a floor
trap in the 64-session corpus) — no packet, just a follow-up note.

Delivered: `tasks/generated/keystone-spec-accessor-mystery.md` +
`tasks/generated/port-mdata-accessor-wiring-002.yaml` on branch
`spec/accessor-mystery` (sha fe126c39), propose-only per the WHO PORTS rule.

**How to apply:** before trusting any "obvious accessor rename" fix in this
codebase, check whether the read site's harness (capture-replay reconstructor)
has invented an alias that masks a live-engine wiring gap — see also
[[feedback_gate_claims_not_reverified]] and the general pattern in
[[project_dochugw_mdata_mflags1_marshal_fix]] (an earlier, narrower pass at
the same property name that mis-tagged it as a "phantom capture-gap").
