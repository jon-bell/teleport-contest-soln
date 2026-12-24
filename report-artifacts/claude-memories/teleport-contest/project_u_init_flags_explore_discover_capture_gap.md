---
name: project_u_init_flags_explore_discover_capture_gap
description: u_init_inventory_attrs explore-mode records un-greenable — flags.explore (discover) not in capture SCHEMA
metadata: 
  node_type: memory
  type: project
  originSessionId: 558dfaaa-4b1c-4960-9925-88ad4d316fbd
---

u_init_inventory_attrs (WS5 claude-lane, warm-start sonnet 7/149) STOPPED: capture gap.

The 7/149 diverged records are ALL AND ONLY explore-mode sessions (tourist/healer/caveman
-explore). C `u_init_inventory_attrs` runs `if (discover) ini_inv(Wishing)`, and
`#define discover flags.explore` (nethack-c/include/flag.h:32). That branch consumes
rn2(1)[trquan] + rnd(2)[next_ident] + rn2(17)[blessorcurse(WAN_WISHING,17)]. Because the
flag is absent, JS skips the block → RNG desync → first detected OOR is vary_init_attr's
`rn2(20)` popping an out-of-range tape value.

**Proof the port is faithful:** forcing `game.flags.explore = true` before replay greens
all 7 records (47,48,50,127,128,129,132). The warm-start port logic (`if (g.flags.explore)
ini_inv_rng(TROBJ_WISHING)`) is correct; only the input is missing.

**Root cause = SCHEMA gap.** harness/capture.c mapstate scalar table (~line 355-380 /
setters ~576) captures flags.initrole/initrace/initgend/initalign/female + uroleplay.blind
but NOT flags.explore. So replay's game.flags has no `explore` key. Non-explore records
pass perfectly (rec54 tourist-eat-throw = 108/108 clean), confirming the rest of the port.

**Fix = harness-unpark:** add `flags.explore` (bool → "discover") as a SCHEMA scalar in
harness/capture.c (snapshot s_ + set_ + both tables), rebuild recorder, recapture. Then the
faithful port goes green with NO js change. blocker_class: state_not_captured:flags.explore.
Anti-cheat forbids inferring explore from state_after / the "explore" representative label.

Same class as the other capture-gap entries (e.g. [[project_noteleport_level_flags_capture_gap]]
— level.flags scalars, [[project_saving_grace_scalar_global_blind_oracle]]).

**DECOMPOSED 2026-07-13 (branch decomp/u_init_inventory_attrs-*, commit 229b2a78):** after
5-model ladder exhaustion (deepseek-flash/pro, glm-5.2, sonnet, opus — sonnet+opus both
149-run/7-diverged), routed to decomposer. Deliverables landed (NO js/ touched):
(1) gap-ledger entry in tasks/generated/harness-infra-gaps.json (reason
`state_fields_not_captured:flags.explore`, precise capture.c line map mirroring flags.female);
(2) harness-unpark sub-packet `harness-u_init_flags_explore_capture-001`;
(3) re-scoped port packet `port-u_init_inventory_attrs-rescoped.yaml` (depends_on #1, warm-start
from opus candidate /tmp/fleet/out/packet-claude-u_init_inventory_attrs-1783981650146/u_init.js);
(4) docs/DECOMP-u_init_inventory_attrs.md. RED→GREEN gate = `auto-replay-sweep --filter
u_init_inventory_attrs => 0 diverged` (RED 7 now). No new oracle needed — sweep is adequate;
only the input field is missing. WS-I: run harness sub-packet FIRST, then re-dispatch port.
