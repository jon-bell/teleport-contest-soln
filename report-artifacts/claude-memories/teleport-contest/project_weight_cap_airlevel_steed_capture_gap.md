---
name: project_weight_cap_airlevel_steed_capture_gap
description: inv_weight/weight_cap 1-record RED = Is_airlevel/u.usteed not reconstructed in replay; NOT levitation (prior packet misread prop idx 41)
metadata: 
  node_type: memory
  type: project
  originSessionId: 6fbecaf2-ea0b-45b5-b1d2-9184a2933c89
---

inv_weight packet (5 models exhausted, 1/151 diverged) DECOMPOSED 2026-07-10.
inv_weight is ALREADY PORTED FAITHFUL in js/weight.js (not cmd.js as the packet
said). The one red record (inv_weight rec#62 / weight_cap rec#0, both
seed0360-wizard-world-tour on The Elemental Planes dnum=3) is a CALLEE capture
gap in weight_cap(): C fires `carrcap = MAX_CARR_CAP(1000)` via
`Is_airlevel(&u.uz)` (hack.c:4289), which the replay bridge does not reconstruct
(air_level = svd.dungeon_topology.d_air_level, a d_level fixed at dungeon init).
js/weight.js:154-155 hardcodes `Is_airlevel=false`/`strongSteed=false`. Proof:
inv_weight_raw=390, 390-1000=-610 exact (got -260 from wc=650).

**NOT levitation.** uprops[LEVITATION]={0,0,0}. LEVITATION is prop index **48**
(nethack-c/include/prop.h:70), idx 41 = DISPLACED. The prior WS6g packet
`port-fix-weight_cap-001.yaml` MISREAD idx 41 as LEVITATION — a cautionary
misdiagnosis. Its Levitation/Upolyd/clamp branches DID land correctly; only the
air-level claim was wrong.

Fix = leaf-first: harness-unpark:weight-airlevel-steed (capture level_flags
{is_airlevel,is_waterlevel} + steed{present,strong} side-channels, mirror the
existing `hell` channel; bridge seeds game.Is_airlevel/game.u.usteed) →
port-weight_cap-airlevel-steed-002 (~4-line edit) → inv_weight green transitively.
Gate-0 oracle: `node tools/weight-encumbrance-diff.mjs` (I extended it with the
CARRCAP-BLIND metric; carrcapBlind must reach 0). Plan:
tasks/generated/plans/inv_weight.plan.json; doc: docs/DECOMP-inv_weight.md.

Sibling out of scope: calc_capacity RED on 3 records (exp=2 got=0) is a DIFFERENT
gap (burdened hero under-weighed, opposite direction — container/corpse/oeaten
cached-owt; port-fix-inv_weight-owt-001 territory). See
[[project_calc_capacity_invent_chain_capture_gap]].
