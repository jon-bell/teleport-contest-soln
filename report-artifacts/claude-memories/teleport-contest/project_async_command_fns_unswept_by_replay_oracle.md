---
name: project_async_command_fns_unswept_by_replay_oracle
description: "gen-port-tasks mints replay-sweep packets for async input-driven command fns (do_play_instrument) the oracle SKIPS by design → structurally un-greenable, waste fleet ladder"
metadata: 
  node_type: memory
  type: project
  originSessionId: 452379d1-c4b7-4d78-9cfe-bb9adb51cc3b
---

do_play_instrument (music.c, packet port-gen-do_play_instrument-001, WS5-escalated
2026-07-15) is **structurally un-greenable via the replay-sweep gate**, for reasons no
faithful port can overcome:

1. **async_not_replayable (primary, infra).** `tools/equiv-test/auto-replay-sweep.mjs:492`
   SKIPS any `AsyncFunction` (same class as do_attack/getdir/rhack) — the sync fixture
   calls `do_play_instrument(...)` without await, so an async fn returns a Promise / a
   sync throw becomes an unhandled rejection that crashes the sweep. do_play_instrument
   MUST be async (awaits ynq/getlin/pline/You per the TOPLINE rule). So `replay-sweep-green`
   can NEVER register clean for it. Stripping async to force a sweep is UNFAITHFUL (breaks
   the screen gate on real sessions) — don't.
2. **Unported do_improvisation subsystem.** 55/64 records reach `return do_improvisation(instr)`
   (drums skip the ynq → c='y'; horns/harp answer 'y'). 20 of them ASSERT do_earthquake's
   effects in state_after_diff (traps.count 2-9, fobj.count, uluck, context.ident) — no stub
   can produce these. do_improvisation + do_earthquake/do_pit/awaken_*/charm_* (music.c
   502-731 + helpers) is a whole unported subsystem, not a one-fn packet.
3. **Supporting gaps:** `can_blow` (makemon.js) is a throwing STUB though the inventory lists
   it "ported"; `ynq` (eat.js) is a hardcoded `return 'y'` stub, NOT replay-input-driven
   (getlin IS, via nhgetch tape); castle `svt.tune` isn't stored in JS at all.

**Lever (not a port).** This is a mis-scoped-packet / missing-instrument signal, not a
porting failure. gen-port-tasks.mjs should NOT mint replay-sweep packets for async
input-driven command fns (the oracle's own async_not_replayable skip list is the filter).
These need the command-replay-oracle path (tools/equiv-test/command-replay-oracle.mjs), not
the per-fn capture-replay sweep. A faithful async do_play_instrument skeleton (stubbing the
5 unported deps) was left at js/music.js as the WS5 transcriber deliverable; it wires up once
the do_improvisation subsystem lands AND an async-capable oracle exists. See
[[project_subsystem_first_pivot]], [[project_fleet_run_failure_signatures]].
