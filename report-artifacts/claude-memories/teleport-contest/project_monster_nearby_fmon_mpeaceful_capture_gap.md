---
name: project_monster_nearby_fmon_mpeaceful_capture_gap
description: monster_nearby un-greenable — fmon side-channel lacks mpeaceful (+mundetected/mcanmove/m_ap_type) and undercaptures roster; port faithful.
metadata: 
  node_type: memory
  type: project
  originSessionId: 55dbb466-7c95-4325-a448-d06df6f1415f
---

`monster_nearby` (hack.c:4021 → target js/cmd.js) is un-greenable by any faithful
port edit: it is a **capture-schema gap on the fmon side-channel**. WS5 claude-lane
escalation 2026-07-11 diagnosed 118/500 diverged, split cleanly:

- **114/118 (exp=0 got=1):** an adjacent monster is **tame** (`mtame>0`). In C a tame
  monster always has `mpeaceful=1`, so C's `!mtmp->mpeaceful` excludes it → returns 0.
  The fmon side-channel (`seedFmonFromCapture`, tools/equiv-test/lib/replay-core.mjs)
  seeds only `{x,y,mnum,m_lev,mtame,mtrapped,wormno,mhp}` — **mpeaceful/mundetected/
  mcanmove/msleeping/m_ap_type are NOT captured**. Port reads `mtmp.mpeaceful`
  (undefined→falsy→hostile) → returns 1. Reading `mtame` as an mpeaceful proxy would be
  NON-faithful (introduces a real bug for peaceful-non-tame mons: shopkeepers, priests,
  coaligned) and is oracle-fitting — do NOT.
- **4/118 (exp=1 got=0):** `fmon.count`≥4 in state but the `fmon` side-channel array is
  **empty (len 0)** — the monster C saw is absent from the seeded roster (undercapture).
  recs 337/385/386/389 (seed0070/seed0368/seed0371).

Point that forces STOP: even the (rejected) mtame hack leaves the 4 undercapture records
red, so **no port-only change makes the sweep green**. Port in js/cmd.js is already
faithful (reads mpeaceful, mundetected, helpless=msleeping/!mcanmove, M_AP_TYPE,
canspotmon, noattacks_mndx, is_hider; onscary stubbed). Works in real gameplay; only the
replay bridge starves it.

Harness fix (unblocks the packet): extend the fmon capture schema + `seedFmonFromCapture`
to carry `mpeaceful, mundetected, mcanmove, msleeping, m_ap_type`, and fix the 4-record
roster undercapture. Same class as [[project_shk_move_eshk_capture_gap]] /
[[project_make_stunned_hstun_capture_gap]] (body-field-not-captured).

DECOMPOSED 2026-07-12 (branch decomp/monster_nearby-*, commit b32f50bd). Confirmed on
the current 500-rec capture: 118/500 diverged = 114 field-gap (array-fmon, adjacent
`mtame>0`, exp=0/got=1) + 4 roster-emission gap (`fmon:null` yet C returned 1 — an
adjacent monster the recorder never snapshotted; NOT empty-array). The port in
js/cmd.js is faithful AND exported (sweep resolves it and runs it, not EXPORT_MISSING).
Gate-0 instrument NOW EXISTS: extended `tools/equiv-test/capture-adequacy-gate.mjs` with
a field-level `body_field_not_captured` channel on the *populated* fmon roster (new
class vs whole-channel levl/rooms) + registered subsystem `hack` in
tools/lib/subsystem-instruments.mjs. Mechanical RED→GREEN readout:
`capture-adequacy-gate --fn monster_nearby` (RED now, GREEN post-recapture),
`--subsystem hack` PASS, `instrument-first-check --subsystem hack` exit 0. STATIC flags
the missing mpeaceful; DYNAMIC proves the 4 null-roster records blind; synthetic
rot-proof `fmonFieldFlip` proves monotonicity. Four fix sites: harness/capture.c
{struct fmon_cell ~L2105, snapshot_fmon ~L2124, emit_fmon_json ~L3291} + replay-core.mjs
seedFmonFromCapture ~L446. Lane = **harness-unpark** (port is done); leaf packet
`harness-fmon-decision-fields-001` → verify `port-monster_nearby-verify-001` (supersedes
exhausted port-gen-monster_nearby-001). Doc: docs/DECOMP-monster_nearby.md. Siblings
freed by the same recapture: dochugw, notice_mon, spoteffects, check_special_room.

Duplicate-export hazard (non-blocking follow-up): monster_nearby is ALSO exported in
**js/allmain.js:916** with a DIFFERENT partial body (synthetic `mtmp._is_hider`, no
canspotmon/helpless parity); the fixture + contest resolve the js/cmd.js export.
