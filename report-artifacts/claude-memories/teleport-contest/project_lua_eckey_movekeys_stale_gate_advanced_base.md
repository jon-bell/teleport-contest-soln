---
name: project_lua_eckey_movekeys_stale_gate_advanced_base
description: "port-lua-eckey-movekeys-001 STALE — objective landed on main, gate unsatisfiable because divergence advanced past the engraving"
metadata: 
  node_type: memory
  type: project
  originSessionId: 93aeb3a7-2df6-4439-b939-7aae56e8c067
---

port-lua-eckey-movekeys-001 (add 8 movement ecnames to ECKEY_DEFAULTS in
js/lua/nh_state.js) is ALREADY LANDED on main (no diff vs main; lines ~115-122)
and its truncation dependency port-cmd-engr-text-trunc-001 also landed
(js/cmd.js reveals full `_et`, not `ep.text[0]`).

The validate gate is STALE / unsatisfiable on the advanced base. Gate requires
`node tools/first-divergence.mjs seed0500 ... jsPromptFrame.includes('b u n y')`.
But the fix WORKS, so first-divergence no longer stops at the engraving — it
advances to a later web-trap frame ("Really run into that web? [yn] (n)" at
step 103, leaf 3217). The gate's jf-check can ONLY be true when the engraving IS
the first divergence, i.e. when the fix is absent/broken.

Proof the fix is load-bearing & correct (measured 2026-07-17):
- WITH movekeys (main):    leaf 3217, matchedKeystrokes 103, jsPromptFrame=web-trap
- WITHOUT movekeys:        leaf 2836, matchedKeystrokes 26,  jsPromptFrame=
  `You read: "Move diagonally with #movesouthwest #movenortheast ...".` (#ecname fallback bug)

RETIRE the packet. Making the gate green would require reverting working
C-faithful code (Cardinal Rule 5). Real next blocker = seed0500 web-trap frame
at step 103 (leaf 3217), a separate divergence. Same stale-gate class as
[[project_lspo_corpse_packet_stale_gate_matchedcalls85]] and
[[project_lua_nhstate_stubs_001_stale_gate_vs_real_wiring]].
