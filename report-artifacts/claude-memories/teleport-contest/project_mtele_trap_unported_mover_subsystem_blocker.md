---
name: project_mtele_trap_unported_mover_subsystem_blocker
description: mtele_trap (teleport.c) un-greenable — thin dispatcher delegating to unported RNG-movers rloc/rloc_to_core + blind-oracle noteleport_level.
metadata: 
  node_type: memory
  type: project
  originSessionId: ea31e8cb-0999-4812-8d5a-cb5665c9cf4a
---

WS5 claude-lane escalation packet port-gen-mtele_trap-001 (teleport.c:1961-2003,
380 records). Fleet ladder exhausted RED_DIVERGED 380/380; my faithful port
reproduces exactly that: rec#0 ERROR "not yet ported: noteleport_level".

`mtele_trap` has 0 direct rng calls — it is a pure dispatcher. Every branch
delegates to an unported helper:
- `noteleport_level(mtmp)` — FIRST line, throwing stub in js/makemon.js AND a
  blind oracle (level.flags.noteleport / stasis_until / moves NOT captured in
  mapstate; the "flags.*" mapstate keys are HERO flags initrole/initrace, not
  level flags). Kills record 0 immediately.
- `rloc` / `rloc_to_core` — the RNG-consuming teleport movers (unported;
  rloc is a throwing stub in makemon.js). They do the rejection sampling that
  produces the 0–70 rng draws per record (346/380 records consume rng; the
  distribution 2,4,6,…,70 IS rloc's goodpos retry loop). Porting them is a
  whole subsystem, out of one-function scope.
- `teleport_pet` (mleashed/steed logic), `mvault_tele`, `seetrap` unported;
  `m_at`/`u_at` need the monster grid (blind oracle).

The sweep can't SEE the teleport: monster mx/my is not a mapstate key, so
state_after_diff is empty (only 1 record touches display.botl), and leftover
rng tape is not asserted. So a "green" is achievable ONLY by skipping the
movers and leaving the tape unconsumed — that drops the teleport's rng draws
and desyncs real session replay = the forbidden fake-green. STOPPED is correct.

**DECOMPOSED 2026-07-12** (branch decomp/mtele_trap, 3 commits). Root re-classed
WEAK/BLIND ORACLE + MISSING CALLEE CLUSTER. Key proof: 350/380 records take the
`else rloc(RLOC_NONE)` branch; rloc's 50-try loop (rnd(COLNO-1)+rn2(ROWNO), 2
draws/try) makes the 2..70 tape, STOPPING at first goodpos-accept; goodpos reads
levl[x][y] (terrain) AND m_at/MON_AT (monster grid), both null → tape length
non-replayable. **Instrument finding: the per-fn capture-adequacy gate
false-ADEQUATEs mtele_trap AND rloc** (no literal `levl[` in their own bodies —
blindness is one frame down in goodpos). Fixed by registering a `mtele` SUBSYSTEM
readout (goodpos = PROVEN_BLIND RED canary) in capture-adequacy-gate.mjs +
SUBSYSTEM_INSTRUMENTS; added a `monoDriver` field (goodpos needs 2 channels so a
level_tiles-only flip can't drive monotonicity). instrument-first-check
--subsystem mtele = PASS.

**Plan** (tasks/generated/plans/mtele_trap.plan.json): Layer0 harness-unpark
(level_tiles + NEW mon_grid channel + level_flags + moves) = HARD prereq;
Layer1 capture-rich leaf packets goodpos(500)/noteleport_level(114)/seetrap(8);
Layer2 root port-mtele_trap-002 bundling capture-POOR helpers (rloc/rloc_pos_ok/
rloc_to_core/teleport_pet/mvault_tele, 0 records each) validated TRANSITIVELY via
mtele_trap's 380-rec sweep. Lane=packet (not coordination). Gap-ledger entries:
goodpos/teleds/mtele_trap/noteleport_level. Gate next porter on
`capture-adequacy-gate --subsystem mtele` GREEN. Related:
[[project_goodpos_level_tiles_blind_oracle]], [[project_capture_adequacy_gate_levl_class]].
