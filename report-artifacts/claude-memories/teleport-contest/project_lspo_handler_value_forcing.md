---
name: project_lspo_handler_value_forcing
description: lspo-assembly-diff forced-stream stalls at value-dependent handler branches; fix = installRngResultTape from per-opcode C rngLeaf VALUES (values ARE in the fixture).
metadata: 
  node_type: memory
  type: project
  originSessionId: 32016c25-678b-47e5-839a-bfec1a008139
---

`tools/lspo-assembly-diff.mjs --forced-stream` stalls at the first opcode with a
value-dependent handler branch (tut-1 #36, a WEAPON via mksobj_init). Root: forced-stream
only aligns the LUA-LAYER nh.* draws; handler-internal draws (mksobj_init/blessorcurse/
mkobj_erosions on js/rng.js) free-run, so C and JS split branches (C blessorcurse-bless vs
JS curse) and per-opcode rng SHAPES legitimately differ. Verified #36 IS a real value-driven
split, not a port bug — js is faithful. (Separate downstream issue: UNPORTED-CALLEE montype
object at lspo_object line 261 — a genuine port gap.)

KEY FACTS (verified 2026-07-08):
- The coordseq fixture's per-opcode `rngLeaves` DO carry values+moduli:
  `"rn2(10)=8 @ blessorcurse(mkobj.c:1847)"`. Parse `=N` for the post-mod value.
- nhl_rn2/nhl_random records ALSO carry {args,arg,retval} now (recapture harness/nhl-rng-values-001
  merged; the tool's stale CAPTURE-GAP comment says otherwise — it's wrong, values exist).
- recorder records rne/rnz/d as SINGLE outer-value leaves (`rne(4)=1`,`rnz(25)=21`,`d(1,8)=8`)
  — exactly one pop per call = the `installRngResultTape` contract (js/rng.js).
- js/rng.js `installRngResultTape(values)` replays post-mod C returns with BUILT-IN honest
  divergence: `rng_result_tape_oor` (JS asks rn2(M), C value>=M) + `rng_result_tape_underrun`
  (JS over-draws). No fabrication.
- In FORCED mode nh.* is diverted off js/rng.js, so js/rng.js is drawn ONLY inside des.*
  handler spans (measured: depth-0 js/rng.js draws = 0). ⟹ a CONTINUOUS concatenated result-tape
  of all opcodes' leaf-values (opcode order) aligns perfectly for a faithful port.

DESIGN: handler-value forcing = install the concatenated per-opcode leaf-value tape via
installRngResultTape after the nh.* overrides. Faithful port follows C's branches → full opcode
comparable (matchedCalls advances past false splits); unfaithful port → oor/underrun/shape-mismatch
= honest divergence. Gate measures rng-modulus SHAPE only (same limitation as before: same-modulus-
wrong-outcome stays invisible). Branch: instrument/lspo-handler-values-001.
