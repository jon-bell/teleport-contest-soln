---
name: project_dodown_leaf_frozen_const_dir_enum_swap
description: "dodown-leaf packet diagnosis was wrong — frozen const.js swaps DIR_UP/DIR_DOWN vs C, so dodown MUST force dz=1 (packet said \"don't force dz\")"
metadata: 
  node_type: memory
  type: project
  originSessionId: bb875379-05ba-40d9-8265-311ccd724c58
---

port-dodown-leaf-rescoped-001 landed GREEN (claude-lane), but the packet's fix
recipe was subtly WRONG and cost an extra iteration. The packet + docs/DECOMP-dodown.md
claim: "add set_move_cmd(DIR_DOWN,0) as first statement; do NOT force dz — zdir[DIR_DOWN]=1
is already correct (only doup needs the -1 override)."

**Why it's wrong:** C's enum (hack.h:642) is `DIR_DOWN=8, DIR_UP=9`, so C zdir[DIR_DOWN]=zdir[8]=1.
But JS's **frozen** const.js (line 120-121) SWAPS them: `DIR_UP=8, DIR_DOWN=9`. zdir stays the
C literal `[...,1,-1]`. So in JS `set_move_cmd(DIR_DOWN=9)` → zdir[9] = **-1**, not 1. The oracle
expects hero.dz=1 → RED (DIVERGED hero.dz expected=1 got=-1).

**The actual fix** (js/cmd.js dodown, ~line 4212): `set_move_cmd(DIR_DOWN, 0); u.dz = 1;` —
force dz=1, EXACTLY mirroring how doup forces `u.dz = -1` for the same swapped-enum discrepancy.
Also had to add DIR_DOWN to the const.js import on line 40 (DIR_UP was imported, DIR_DOWN wasn't).
C-faithful: C's dodown produces dz=1 (down); we achieve that despite the frozen enum swap.

**How to apply:** const.js is de-facto frozen (isaac64/const/terminal/game_display) — the DIR_UP/DIR_DOWN
swap CANNOT be fixed at source; any command using set_move_cmd with DIR_UP/DIR_DOWN must force dz
to the C-correct value. See [[feedback_structural_faithfulness_gate]]. If DECOMP-dodown.md gets
re-used for the descend-chain campaign, correct its "don't force dz" line first.
