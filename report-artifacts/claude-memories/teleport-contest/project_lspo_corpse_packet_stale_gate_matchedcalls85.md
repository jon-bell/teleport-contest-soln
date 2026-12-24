---
name: project_lspo_corpse_packet_stale_gate_matchedcalls85
description: "port-lspo-corpse-001 objective already landed; its gate is unsatisfiable (stale matchedCalls>=85 vs upstream weapon regression) — retire, don't re-dispatch"
metadata: 
  node_type: memory
  type: project
  originSessionId: b6a1e85d-1195-48c5-8679-113837093416
---

`tasks/generated/port-lspo-corpse-001.yaml` (claude-lane, 5 attempts burned as of
2026-07-17) is a STUCK/STALE packet. Its actual objective — corpse montype→corpsenm
resolution in `lspo_object` + corpsenm forwarding in `create_object` — is **already
fully landed on main** (js/sp_lev.js:2727-2731 create_object corpsenm; :2928 STATUE/EGG/
TIN/FIGURINE throw; :2934 single-char montype throw; :2938+ MONS_PMNAMES linear search).
On clean HEAD the tool reports `matchedNames=114/114, firstNameDivergence=null,
jsError=null` — the corpse opcode dispatches and does not throw. Objective MET.

**Why the gate stays RED and re-dispatch is futile:** validate_cmd requires
`matchedCalls>=85`, but clean-main baseline is `matchedCalls=36`. First divergence is at
opcode idx 36 (a des.object WEAPON/mksobj path: C draws `rn2(10),rn2(2)` where JS draws
`rn2(3),rne(3)` plus extra `rn2(80),rn2(80)`). This is the "dagger" bug the packet's own
summary declares OUT OF SCOPE ("Do not 'fix' the dagger bug as part of this packet").

Two independent contradictions prove the gate threshold is stale, not the port:
1. The packet's OWN acceptance criteria say "matchedCalls does not regress below 36 (it is
   not required to grow)" — directly contradicting validate_cmd's `>=85`.
2. The `>=85` came from b7a1b241 (lspo_map keystone, "tut-1 85/114"). Between b7a1b241 and
   HEAD, matchedCalls REGRESSED 85→36. The coordseq fixture did NOT change; the WEAPON
   `mksobj_init` block in js/mklev.js is BYTE-IDENTICAL between the two revs. So the
   regression is UPSTREAM of the declared target region (a helper / different branch),
   introduced by one of ~48 post-keystone commits touching mklev.js — a SEPARATE subsystem
   regression, not corpse work.

Everything else in the gate chain is green (self-test tut-2 8/8, lua-pilot-validate PILOT-OK,
node --check both files).

**Levers (do NOT re-dispatch corpse porting):**
- Retire/close port-lspo-corpse-001 as objective-complete.
- File a SEPARATE regression packet: "restore matchedCalls 36→85 on tut-1 — bisect the
  post-b7a1b241 mklev.js commit that broke the opcode-36 WEAPON mksobj RNG shape." Its gate
  should target matchedCalls, and its fix is likely a revert, not a fresh port.
- If a corpse-specific gate is still wanted, its predicate must be
  `matchedNames>86 && matchedCalls>=36` (the packet's real acceptance), NOT `>=85`.
