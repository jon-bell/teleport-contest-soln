---
name: level-tiles-class-unparked
description: level_tiles blind-oracle class UNPARKED 2026-07-13 (goodpos/dfeature_at/altarmask_at validatable, move_special sweeps clean); corpus was silently depth-capped at dlvl 1-6 by a teardown SIGSEGV, now fixed (maxDlvl 29)
metadata:
  type: project
  originSessionId: 8b0e400e-951f-4eb9-a885-197696de5d13
---

**harness-unpark level_tiles batch COMPLETE (2026-07-13, commits e07ef9f5 / 03e7ecd6 /
83823b8a / e0a16674 / a7df6918).**

- **Unparked with real records** (reprobe markers set, packets regenerated):
  goodpos (500/500 non-null tiles, 100% replayable), dfeature_at (298), altarmask_at
  (16). **move_special now sweeps 0/4 CLEAN** (blanket-RED → genuine signal — the
  end-to-end proof of the channel). boulder_hits_pool honest-clean (writer pattern,
  before+after tiles).
- **Still held**: doorlock + set_mimic_sym — the 64 sessions produce ZERO records
  for them; trampolines now emit tiles, so a scoped `afl-capture-watcher --fns` /
  wish-lane capture completes them (ledger entries filed). noteleport_level was
  MIS-CLUSTERED (never reads levl[][]; real gap = svl.level.flags SCHEMA scalars).
  clear_level_structures needs fmon/stairs count side-channels too.
- **★ CORPUS DEPTH FIX (the sleeper win):** `snapshot_level_objects` SIGSEGV'd on
  freed obj chains during save/teardown, silently capping EVERY capture at
  maxDlvl 1-6. Fixed (83823b8a, program_state guards). Post-fix 64-session
  recapture: 671,297 records, **maxDlvl 29**, 0 crashes. The AFL-derived fixture
  corpus predates the fix — re-deepening it is a standing lever (more variety →
  more validatable packets everywhere).
- **Emission cap** (03e7ecd6): `NETHACK_CAPTURE_MAX_PER_FN_DLVL` / `--emit-cap`
  (default 60) bounds raw capture growth — REQUIRED since hot fns × the
  unconditional side-channels ≈ 18.5KB/record filled the 98G volume (seed0005 hit
  28G alone). /home/researcher is 98G, NOT the 661G the harness-unpark skill
  assumes; keep raw output in /tmp.

Related: [[recorder-generator-drift-blocker]], [[fleet-run-failure-signatures]].
