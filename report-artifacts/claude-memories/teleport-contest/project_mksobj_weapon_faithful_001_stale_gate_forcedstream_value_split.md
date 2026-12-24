---
name: project_mksobj_weapon_faithful_001_stale_gate_forcedstream_value_split
description: "port-mksobj-weapon-faithful-001 STALE — WEAPON branch faithful+byte-identical; forced-stream value coincidence at curse gate, gate unsatisfiable"
metadata: 
  node_type: memory
  type: project
  originSessionId: 76c2eab2-43d9-4559-ba8f-9d4d50c5f922
---

**port-mksobj-weapon-faithful-001** (WITHDRAWN in-file 2026-07-08) is UNSATISFIABLE by any
faithful `js/mklev.js` edit — the packet premise (unfaithful blessorcurse/erosion draws) is WRONG.

**Proof (probe of `tools/lspo-assembly-diff.mjs --lua tut-1.lua --forced-stream`, object opcode seq=36):**
- C values: rn2(11)=2, rn2(10)=**2** (the WEAPON `else if(!rn2(10))` gate) → nonzero → `blessorcurse(otmp,10)` → rn2(10)=0,rn2(2)=1.
- JS values: rn2(11)=5, rn2(10)=**0** (same gate, JS 0x1234 stream) → 0 → enters `curse(otmp); otmp.spe=-rne(3)` → rne(3) draws rn2(3)=1 internally.
- The whole shape split (C `rn2(10),rn2(2)` vs JS `rn2(3),rne(3)` + the two erosion rn2(80)) is a DOWNSTREAM
  consequence of ONE value difference at the `!rn2(10)` gate: C's stream gives 2, JS's gives 0.

`js/mklev.js` mksobj_init WEAPON block (1099-1123), blessorcurse (570), mkobj_erosions (788), curse (2800)
are all **faithful to mkobj.c** and **byte-identical since b7a1b241** (the commit that hit assembly 85/114).
The regression 85→36 is NOT a port bug: upstream sp_lev/nh_state landings shifted the 0x1234 free stream so
object #36's curse-gate value flipped nonzero→0. The 85 was a VALUE COINCIDENCE, not correctness.

**Root cause = the tool's own assumption breaks here.** lspo-assembly-diff header asserts per-opcode rng SHAPE
is "seed-independent … determined purely by the loader control flow." FALSE for the WEAPON opcode: its body has
a value-dependent branch (`!rn2(10)`), so its shape depends on stream VALUE. This is the exact class the WITHDRAWN
note names ("handler draws ride each side's own stream") — same as the percent() problem, inside opcode bodies.

**The real fix is the instrument, not the port:** run with `--force-handlers` (the tool's `installRngResultTape`
value-tape, which aligns handler bodies to C's recorded values) — but the packet's validate_cmd uses bare
`--forced-stream`, so the gate can only be greened by (a) changing the oracle to --force-handlers, or (b) unfaithfully
hacking the WEAPON branch to dodge the value split (forbidden — CR5 + anti-scaffold). RETIRE the packet or rewrite
validate_cmd to --force-handlers. Same family as [[project_lspo_corpse_packet_stale_gate_matchedcalls85]]
(which already named this "separate upstream WEAPON mksobj regression 85→36, WEAPON block byte-identical").
