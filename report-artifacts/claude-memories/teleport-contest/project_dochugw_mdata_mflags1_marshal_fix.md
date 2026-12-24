---
name: dochugw-mdata-mflags1-marshal-fix
description: "dochugw/m_move sweep marshalling error fixed (branch harness/dochugw-marshal, c7deedd5); real residue is 1 genuine RNG divergence out of 500"
metadata: 
  node_type: memory
  type: project
  originSessionId: d49b53ca-73cc-40ba-9344-eae4c0339b8e
---

dochugw sweep (269/500 diverged) rec#0 error "struct monst * field
'mdata_mflags1' was not captured" was a PHANTOM harness gap, not a real
capture-schema hole. Root cause: js/monmove.js, js/priest.js, js/trap.js
read `mtmp.mdata_mflags1` (flattened accessor) instead of `mtmp.data.mflags1`
(the correct nested path, used correctly elsewhere in the same files).
`mdata_mflags1` is not a real C struct member and is never emitted by the
capture trampoline.

Fix (js/struct_reconstructor.js only, branch harness/dochugw-marshal,
c7deedd5, pushed): after reconstructMonst materializes `fields.data` from
data_mndx via permonstTemplate, also populate `fields.mdata_mflags1` from
`fields.data.mflags1` before the strict Proxy — same value, different
accessor name. Mirrors DERIVED_ALIASES (mndx←mnum) but inlined since it
needs fields.data already built.

Also added opt-in `DIAG_ALL_DIVERGENCES=1` env var to
tools/equiv-test/auto-replay-sweep.mjs — logs every diverging record's
key/kind (not just first_divergence), no behavior change when unset. Useful
for classifying residue composition on any multi-hundred-record sweep.

**Real dochugw/m_move verdict after the fix**: 267/500 diverged (down from
269), but composition is almost entirely known capture-schema noise:
- 180 records: mon.mtrack not captured (per-record side-channel gap)
- 85 records: mon.mextra not captured (the KNOWN eshk/mextra gap already
  tracked for shk_move — see [[project_shk_move_eshk_capture_gap]] — dochugw/
  m_move also touches it on isshk-adjacent paths)
- 1 record: obj.globby not captured (separate obj capture-schema gap)
- 1 record (index 105, seed0360-wizard-world-tour): GENUINE divergence —
  `rng_result_tape_oor: rn2(1) got 2` partway through rng_consumed
  [0,0,2,0,1,1,0,4,1,5,7,0]. JS's internal RNG call order inside
  dochugw/m_move has drifted from C's for this one record.
233/500 pass cleanly.

**Why:** the phantom marshalling bug made dochugw/m_move look like it had
a huge (269/500) divergence footprint; once it's fixed the CODE-level
divergence rate (excluding known capture gaps) is 1/500 — a single
call-order mismatch on seed0360, not a broad m_move keystone problem.

**How to apply:** don't re-diagnose dochugw/m_move as broadly broken —
the mtrack (180) and mextra (85) counts are capture-side noise, not
porting signal. The mtrack capture gap (180/500, largest slice) is not yet
tracked anywhere else in memory — worth a harness-unpark ticket if
mtrack-dependent fns keep surfacing as blocked.

**CORRECTION (2026-07-09, branch spec/rec105, cddfc3fb) — see
[[project_dochugw_rec105_capture_artifact]]:** the "1 record (index 105):
GENUINE divergence" line above is WRONG. Independently replaying
seed0360-wizard-world-tour through the plain (non-capture) recorder and
diffing NETHACK_RNGLOG proved record 105's captured rng_consumed
([0,0,2,0,1,1,0,4,1,5,7,0]) has ONE SPURIOUS EXTRA VALUE at index 1 vs the
real C sequence ([0,2,0,1,1,0,4,1,5,7,0]) — a capture-tape artifact, not a
JS call-order bug. Once stripped, the existing unmodified JS replays it
identically to C up through 10 calls, then hits the SAME already-known
mtrack gap as the other 180 records. Net for this subsystem: 0 genuine JS
divergences, not 1. Also: the "named root of the seed0003 cascade (leaf
8857)" claim attached to record 105 in a later dispatch did not hold up —
seed0003's actual root is unrelated (dual dog_goal call, tame-pet path;
see [[project_seed0003_dogmove_umovement_repro]]), and record 105's
monster is non-tame (mtame=0), so it cannot be that root. Do not dispatch
a porter against record 105; the open item is a harness investigation
(tasks/generated/harness-investigate-rec105-rng-tape-artifact.yaml) into
why the capture pipeline spliced the extra value in.
