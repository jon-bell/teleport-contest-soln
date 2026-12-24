---
name: project_losehp_decomp_upolyd_death_oracle_gap
description: losehp packet was WEAK/BLIND ORACLE — 5/40 records (4 Upolyd + 1 death) un-replayable by ANY faithful port; gate now partitions them out. Symlink-farm trick validates out-of-tree candidate ports.
metadata: 
  node_type: memory
  type: project
  originSessionId: dc10fe40-c8e5-48bf-86bd-7c711e5d3f8a
---

`port-gen-losehp-001` exhausted 5 models (deepseek-flash/pro, glm-5.2, sonnet,
opus) chasing `auto-replay-sweep --filter losehp => 0/40 diverged`, which is
**UNREACHABLE by a faithful port, not a port bug**. 5 of 40 captured records
exercise branches whose C ground truth the capture schema doesn't record:
- **4 UPOLYD** (recs 9,23,25,32): C runs `if (Upolyd) u.mh -= n`, leaves u.uhp
  untouched (state_after_diff = display.botl only). Schema records hero.uhp/uhpmax
  but NOT hero.mh/mhmax/umonnum, so the bridge reconstructs Upolyd=false → a
  faithful port mutates u.uhp → diverges.
- **1 DEATH** (rec 21): u.uhp<1 → done(DIED) (large unported subsystem) → stub throws.

The opus candidate port is byte-faithful yet still shows exactly these 5. Weaker
models broke clean-plain records too (mainly by not doing `SET_BOTL()` →
`game.disp.botl = 1` — that missing line is the ENTIRE live-tree RED, because the
sweep resolved `losehp` to an incidental **js/dokick.js** partial export, not the
js/cmd.js target; js/sit.js also has a no-op `losehp` stub).

FIX (decomp/losehp branch, committed): `tools/losehp-replay-gate.mjs` (subsystem
`hp-loss`, registered in [[project_tooling_principles]]'s subsystem-instruments)
partitions the corpus mechanically into 35 replayable / 5 unreplayable and gates
on 0/35, not 0/40. Rescoped packet `port-losehp-rescoped.yaml` + wiring follow-up
`wire-losehp-callers.yaml` + harness-infra-gaps entry (hero.mh/mhmax/umonnum
recapture widens 35→39). Same class as [[project_calc_capacity_invent_chain_capture_gap]]
/ find_ac (Upolyd/polyform blind spot recurs).

REUSABLE TRICK — validating an out-of-tree candidate port (in /tmp/fleet/out/…)
that imports sibling js/ modules: build a **symlink farm** — symlink every `js/*`
into a temp dir (ESM realpath identity keeps the port and the replay bridge on the
SAME gstate instance), then replace `cmd.js` with a real copy of the candidate;
point the gate `--module <farm>/cmd.js`. This is how the self-test proves the
GREEN canary without writing js/. (cf [[reference_instrument_fitness_farm]].)
