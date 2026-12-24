---
name: project_phase3_sp_lev_wiring_spec
description: "Phase 3 sp_lev/Lua loader wiring spec (2026-07-08, branch spec/phase3-wiring, commit ef53c4de) — headline finding: seed0500/seed0777's real blocker is upstream of sp_lev entirely (discarded ask_do_tutorial return), not Is_special/load_special."
metadata: 
  node_type: memory
  type: project
  originSessionId: 32922145-5860-4f43-8269-b868b3d2b358
---

Diagnosis-only commission (no js/ edits), branch `spec/phase3-wiring` @
`ef53c4de` (pushed to origin), spec doc
`tasks/generated/keystone-spec-phase3-wiring.md` + 4 dependency-ordered
packets (`port-phase3-tutorial-entry-trigger-000` through
`-makelevel-wiring-003`).

**Headline finding, verified via `tools/first-divergence.mjs`, not assumed:**
seed0500/seed0777's actual first RNG divergence is NOT in sp_lev at all —
it's `js/allmain.js:480 await ask_do_tutorial();` discarding the boolean
return. C's `maybe_do_tutorial()` (allmain.c:637-655) uses that boolean to
call `schedule_goto()`+`deferred_goto()`, which is what moves the hero onto
`tut-1` and triggers `mklev()→getbones()→makelevel()→Is_special()`. JS never
makes that call, so `Is_special`/`load_special` (the presumed Phase-3 scope)
are never even reached by these two sessions' RNG streams — wiring them
alone provably cannot move the divergence. The C-recorded transcript's exact
missing "Entering the tutorial.--More--" message (queued by `schedule_goto`'s
pre_msg param) is the smoking gun. This is now Packet 0 — small, independent,
already-provably-safe (the general `goto_level`/`deferred_goto`/
`schedule_goto` machinery in js/cmd.js already exists and works, exercised by
passing session seed0116; only the tutorial-specific caller wiring is
missing).

**Corrects/refines** [[project_getbones_level_transition_2026_06_09]] with a
fully-traced mechanism and exact fix location, and **retracts** this
session's own earlier mid-investigation claim that `goto_level`/
`deferred_goto` don't exist in JS at all — they do, and are real, working
ports (js/cmd.js:2446/2679/2697).

**Also confirmed via two independently-reproduced methods**: of the current
35/64 passing sessions, ZERO ever reach any special level (34/35 never leave
Dlvl:1; the one exception, seed0116, only reaches Dlvl:2 — far short of any
special level's depth). So un-stubbing `Is_special()` (currently a hard
`return null` stub at js/mklev.js:2610, ignoring the ALREADY-correct
`game._sp_levchn` built by js/dungeon_rng.js at every dungeon init) is
empirically safe against today's corpus — but the spec still recommends
gating behind a `LOADER_READY = new Set(['tut-1','tut-2'])` allowlist inside
`Is_special` itself (single firewall point) rather than relying on the
corpus-empirical result, since 3 OTHER pre-existing (currently dead) call
sites of `Is_special` (Izchak shopkeeper naming, corridor/room typing,
mineralize gating — js/mklev.js:1721/2013/7227-8) become live the moment the
stub is fixed, and every special level besides tut-1/tut-2 still has ~29/34
`des.*` opcode handlers as record-only stubs (only level_init/map/trap/
object/monster are real).

**Tooling gotcha rediscovered the hard way**: `js/cmd.js` contains exactly
one literal NUL byte, which makes plain `grep` (no `-a` flag) silently treat
it as binary and skip/truncate matches — cost significant time
mid-investigation (a false "goto_level doesn't exist" reading, corrected only
after re-running with `grep -a`). See [[project_objects_side_channel_capture_gap]]
which already flagged this as a footnote — this session independently hit it
and confirms it's still true; use `grep -a` (or ripgrep) on js/cmd.js always.

See [[project_lua_loader_campaign]] for the broader Lua-loader campaign this
slots into, and [[project_splev_loader_blocker_2026_06_09]] for the original
blocker framing this spec supersedes with concrete packets.
