---
name: project_poisoned_packet_losehp_botl_and_upolyd_blockers
description: "poisoned (attrib.c:316) ported faithful 111/216; 105 RED all external — losehp SET_BOTL gap (60, 1-line dokick.js lever), Upolyd/mh blind oracle (24), done() death path (21)."
metadata: 
  node_type: memory
  type: project
  originSessionId: dc81677d-f9fc-419d-8e9b-41bcafc3e319
---

port-gen-poisoned-001 (`poisoned`, attrib.c:316 → js/attrib.js) landed via WS5
claude-lane. Port is FAITHFUL (line-for-line incl. the u.uhp[max]-while-polyd
FIXME). Sweep: **111/216 clean, 105 RED — every RED is an external dep/harness
gap, none in poisoned's logic.** Buckets (via per-record replay-core driver):

- **60 = `display.botl:MISSING`** → JS `losehp` (js/dokick.js:118) omits C's
  `SET_BOTL()`. C hpdmg branch's botl comes ONLY from losehp; poisoned must NOT
  set it itself (compensation = forbidden). **1-line dokick.js fix flips 60
  records — highest-value lever here.** Also losehp lacks the Upolyd branch.
- **24 = `hero.uhp:EXTRA/DIVERGED`** → polymorphed hero (youmonst.mndx=114/232).
  C `losehp` reduces `u.mh` not `u.uhp` when Upolyd → C shows no uhp diff. Capture
  doesn't carry mtimedone/umonnum/mh so JS `Upolyd(u)` is blind and hits u.uhp.
  Same class as [[project_overexert_hp_upolyd_umh_blind_oracle]] /
  [[project_losehp_decomp_upolyd_death_oracle_gap]]. Needs harness-unpark
  (capture polymorph state) + losehp Upolyd path.
- **21 = death path** → u.uhp<1 → `done()` (unported; no-op stub). C's done/
  life-saving sets uhp→uhpmax(12-ish), multi=-1, context_move=0, clears botl,
  destroys amulet (invent.count/objs_deleted). Un-greenable without done port.

Passing set validates the port: poison-resist early-return (49, reads
u.uprops[POISON_RES]), attrloss (adjattrib), instasurv (setuhpmax+adjuhploss+
losehp+adjattrib chain — all green), botl-already-1 hpdmg survivors.

Notes for integrator: co-located RNG-neutral local helpers in attrib.js —
`adjuhploss` (faithful 6-line, keeps 4 instasurv green vs throw-stub masking),
and display no-ops `poisontell`/`shieldeff`/`pline_The`/`done` (RNG-neutral).
Deps imported: losehp (dokick), name_to_mon/monGeno/permonstTemplate (makemon).
The gate `replay-sweep-green` will NOT pass until losehp SET_BOTL lands.
