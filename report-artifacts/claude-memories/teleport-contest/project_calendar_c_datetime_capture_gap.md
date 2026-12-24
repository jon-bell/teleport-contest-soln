---
name: project_calendar_c_datetime_capture_gap
description: "calendar.c subsystem (phase_of_the_moon, friday_13th, and any future getlt()-derived fn) is un-greenable via replay: NETHACK_FIXED_DATETIME is never threaded into game.env by the replay bridge, even though it's present per-session in sessions/*.session.json."
metadata: 
  node_type: memory
  type: project
  originSessionId: ce650157-d71c-4629-a165-e11d5d3a78bf
---

Generalizes [[project_friday_13th_datetime_capture_gap]]: the SAME root cause hit
`phase_of_the_moon` (calendar.c:199 → js/allmain.js) on 2026-07-12, escalated to
claude-lane after fleet ladder exhausted (170/170 RED_DIVERGED, rec#0 exp=1 got=-1).

**Verdict: STOPPED, not a porter task.** js/allmain.js already has a faithful,
exported `phase_of_the_moon()` (landed fde2ea30, alongside `friday_13th()` — both
part of the same calendar.c subset port: getnow/getlt/phase_of_the_moon/friday_13th).
No edit was made; the function was already correct.

Evidence:
- All 170 capture records: `args:null`, `rng_consumed:[]`, zero datetime/env keys
  anywhere in `state_before` (checked every key across every record).
- Expected returns vary by session (64 distinct sessions, returns spread over
  {0,1,3,4,5,7}) — proves the true input (getlt()'s struct tm, driven by
  `NETHACK_FIXED_DATETIME`) genuinely determines the result; not a
  constant-fits-all/oracle-fraud shortcut.
- `tools/equiv-test/lib/replay-core.mjs` `loadGameFromMapstate` never sets
  `game.env`, so `fixedDatetimeTm()` (js/allmain.js) always returns null during
  replay → phase_of_the_moon always returns -1 while C varies → divergence on
  100% of records, uniformly at `__return__`.
- The datetime DOES exist, just one layer up: `sessions/<name>.session.json` has
  `.env.NETHACK_FIXED_DATETIME` (e.g. seed0013 → `20001013090000`). The capture
  pipeline for this fn simply never threads it into the per-record state channel
  or a side-channel the replay bridge restores.

**Lever (harness, not porter):** recorder must capture getlt()'s struct tm (or the
raw `NETHACK_FIXED_DATETIME` env string) as a per-record side-channel, and the
replay bridge (`loadGameFromMapstate` or a sibling helper) must restore
`game.env.NETHACK_FIXED_DATETIME` before invoking any calendar.c-derived fn.
blocker_class: `state_not_captured:NETHACK_FIXED_DATETIME`. Until that harness fix
lands, EVERY calendar.c fn that depends on getlt() (phase_of_the_moon, friday_13th,
night, midnight, hhmmss, yyyymmdd when called with date=0) will show the same
uniform-divergence signature on first escalation — don't re-diagnose each one from
scratch, check this memory first.

**DECOMPOSED 2026-07-12 (branch decomp/phase_of_the_moon-<ts>, commit ff57a6db).**
No longer just "STOPPED" — now a mechanical Gate-0 gate + a harness packet:
- `calendar` registered in `tools/lib/subsystem-instruments.mjs`;
  `node tools/reviewer/instrument-first-check.mjs --subsystem calendar` = PASS.
- `capture-adequacy-gate.mjs --fn phase_of_the_moon` = PROVEN_BLIND / route
  harness-unpark (RED); flips ADEQUATE once datetime is threaded. Canary set:
  RED phase_of_the_moon/friday_13th, GREEN hhmmss/yyyymmdd (arg-determined, date!=0).
  Added a NARROW env_datetime SIDE_CHANNELS entry (matches unconditional
  `struct tm *lt = getlt()` only, so it does NOT false-positive hhmmss/yyyymmdd).
- Packets: `tasks/generated/harness-phase_of_the_moon-datetime-capture.yaml`
  (LANE A bridge-only preferred: thread NETHACK_FIXED_DATETIME from
  `sessions/<representatives[0]>.session.json` in loadGameFromMapstate — a
  deterministic input like the RNG tape, anti-scaffold safe; LANE B = recorder
  `env_datetime` side-channel + recapture) → `port-phase_of_the_moon-002.yaml`
  (re-verify only; port already faithful). Gap-ledger entries filed. Full write-up:
  `docs/DECOMP-phase_of_the_moon.md`. WS-I: run the harness node, then the port node.
