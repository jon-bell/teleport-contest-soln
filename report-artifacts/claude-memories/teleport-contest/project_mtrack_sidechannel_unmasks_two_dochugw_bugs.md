---
name: mtrack-sidechannel-unmasks-two-dochugw-bugs
description: "monst.mtrack capture fix (branch harness/mtrack-sidechannel, cf65c4a0) closed the 180/500 dochugw mtrack-skip class but unmasked 24 genuine JS bugs, not capture artifacts — two named and pinned"
metadata: 
  node_type: memory
  type: project
  originSessionId: e462593c-9be6-4b07-b071-176c2e0e9d2d
---

Task: add the monster's own `mtrack[MTSZ]` (mon.h) to the capture
side-channel for `dochugw`/`dochug`/`m_move`/`dog_move` (the fields the
m_move oracle was missing per [[project_dochugw_mdata_mflags1_marshal_fix]]'s
"180 records: mon.mtrack not captured"). The C-side encoder
(`capture_mon_mtrack`) and JS reconstruction (`parseMtrack`/
`reconstructMonst` in js/struct_reconstructor.js) already existed (built
for mon_track_add/mon_track_clear) — the fix was purely wiring the same
`ARRAY_ARGS` before-side capture onto the four functions in
`tools/generate-auto-trampolines.mjs` (mirrors the `should_displace`
precedent exactly). **Zero js/ changes needed** — `reconstructMonst` is
generic over the arg name.

**Rebuild gotcha**: `generate-auto-trampolines.mjs` needs
`harness/build/obj/nethack` to exist (from a prior plain `make -f
recorder.mk` build) to unblock `static_not_extern` via objdump — in a
fresh worktree with no build cache, `captureable_total` silently drops
from 3083 to 1972. Build the plain `recorder` target FIRST, then
re-run the generator, then the canonical multi-auto build.

**Sweep result (dochugw, 500 records, before -> after):**
pass 233->361, mtrack-skip 180->0 (closed), mextra-skip 85->112,
globby-skip 1->3, genuine divergence 1->24.

**The important finding: the 24 genuine divergences are NOT capture-tape
artifacts.** [[project_dochugw_rec105_capture_artifact]] predicted "0
genuine" once mtrack unmasked the residue (rec-105's own record was a
one-off spliced-RNG-value artifact). That prediction was WRONG for the
general case. Traced two records against independently-reproduced C
ground truth (same method as the rec-105 spec: replay through plain
`harness/build/recorder`, grep `NETHACK_RNGLOG` for the matching
turn/monster tag) and found real JS call-order bugs:

1. **js/monmove.js `m_move`'s appr-zero check (~line 1002)** only tests
   `PM_STALKER_MV` for C's `(PM_STALKER||S_BAT||S_LIGHT) && !rn2(3)`
   (monmove.c:1895). `S_BAT_MV`/`S_LIGHT_MV` constants exist (lines
   409-410) but hold WRONG values (11/10 — real defsym.h ordinals are
   S_BAT=28, S_LIGHT=25) and are never referenced in the condition. Any
   S_BAT/S_LIGHT monster that isn't also PM_STALKER silently skips a
   real `rn2(3)` call. Confirmed via dochugw.jsonl[156] (PM_VAMPIRE_BAT,
   seed0360-wizard-world-tour turn 27, m_id=3950). Accounts for >=10/24
   (all mlet=28 records in the residue).
2. **js/dochug.js's PHASE THREE "undirected spell cast" block (~line
   187, C monmove.c:910-925 `castmu()`/`choose_magic_spell()`)** is
   stubbed with a comment claiming "no RNG" — false. `choose_magic_spell`
   (mcastu.c:73) fires `rn2(4)` at minimum before any spell is even
   chosen. Confirmed via dochugw.jsonl[180] (PM_BARROW_WIGHT,
   seed0360-wizard-world-tour turn 35, m_id=3937). Accounts for >=5/24
   (all mlet=49 records).

Remaining 9/24 (mlet 19/45/53/32) not individually traced — likely one
of the same two roots or adjacent, flagged for triage/porter follow-up.

**rec-105 ticket status**: re-parked, not closed. No evidence found that
`harness/capture.c`'s RNG-window bookkeeping itself is buggy — what
looked like "extra tape values" in the newly-unmasked records turned out
to be either legitimate captured-but-JS-never-reaches trailing values
(the established "10-of-11" post-move-distfleeck-recalc pattern) or
tape-position drift caused by the two real bugs above. Record #105
itself no longer appears in the recaptured/re-deduped 500-record corpus
(dedup selection shifted), so its specific splice could not be
re-verified in this pass — [[project_dochugw_rec105_capture_artifact]]'s
verdict for that one record stands on its own evidence, just isn't the
general explanation.

**Did not port** the two named bugs (harness role, WHO PORTS hard rule).
Did not re-sweep dog_move's own corpus (mtrack gap closed for future
recaptures but not re-swept this pass).

Branch `harness/mtrack-sidechannel` @ `cf65c4a0`, worktree kept at
`/tmp/mtrack-wt`.
