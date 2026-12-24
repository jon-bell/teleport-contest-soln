---
name: clear_level_structures-fmon-stairs-count-bridge-gap
description: "clear_level_structures packet un-greenable — fmon.count/stairs.count are dead-placeholder bridgeSlots; harness thread, not a porter task"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6c68fb49-a1d1-44ff-a575-865ddc401662
---

clear_level_structures (js/mklev.js:3595) is ALREADY correctly ported: the call sets
`game.fmon = null` and `game.stairs = null` (verified — both go obj→null). The
`port-clear_level_structures-001` packet still shows RED_DIVERGED 5/5 (fleet ladder
exhausted, then claude-lane) purely because of a REPLAY-BRIDGE gap, NOT a port defect.

**Root:** the record's `state_after_diff` tracks only `fmon.count` (4→0) and
`stairs.count` (2→0). In `js/mapstate_game_bridge.js` (~lines 377/381) both are plain
`bridgeSlot('fmon.count')` / `bridgeSlot('stairs.count')` — dead placeholders that read
back the apply-time value and NEVER walk the live chain. So `extractAllGameToMapstate`
gives before==after (still "4"/"2") → the port's clearing is invisible → MISSING →
diverged, every record. Also not in `BRIDGE_SHADOWED_SCALARS` (only `hero.multi`).

**Fix = harness/bridge, out of porter scope.** These are the 7th/8th members of the
fmon/fobj/invent/traps/stairs count-slot family. Thread `fmonCountSlot()` walking
`game.fmon` via `.nmon`, and `stairsCountSlot()` walking `game.stairs` via `.next`,
exactly like `fobjCountSlot`/`inventCountSlot`/`trapsCountSlot` already do (see
[[project_gamemap_bridge_plainobj_fix]] and the "fobj threading + invent.count slot"
commit). seedFmonFromCapture builds `.nmon`; seedStairsFromCapture builds `.next` — the
chains exist, only the count slots are unthreaded.

**Secondary (note for the eventual bridge fix):** the port does `g.level = new GameMap()`,
which also wipes `game.level.traps` → traps.count shows EXTRA(0). C's clear_level_structures
does NOT free traps (they're freed separately, e.g. freedynamicdata), so once fmon/stairs
are threaded, traps.count and fobj.count EXTRA writes may surface as real over-clears — but
likely a capture-boundary/seeding artifact (state_before fobj.count=0 yet 3 floor objects
seeded). Re-check after threading.

**UPDATE 2026-07-10 (WS-DECOMP, branch decomp/clear_level_structures-1783693160523):**
the 9 tracked records diverge on ONLY `fmon.count`+`stairs.count` (NOT fobj/traps — those
aren't in this capture's state_after_diff, so the secondary concern above is MOOT here). Built
the Gate-0 instrument `tools/equiv-test/clear-level-structures-oracle.mjs` (subsystem
`level-clear`, registered): proves `port_faithful 9/9`. **CORRECTION to the fix above — the
two slots are NOT symmetric:**
- **stairs.count = clean bridge thread** (stairsCountSlot walking `game.stairs.next`). The
  stairs side-channel reconstructs the count (seed_len==state_before.stairs.count 9/9). ✓
- **fmon.count = NOT a bare slot.** The `fmon` side-channel is INADEQUATE: 0/9 records seed to
  the C count (2/4/559); it carries 0-1 garbage out-of-map entries (x=21938). So
  `seedFmonFromCapture` seeds game.fmon to len 0/1, and on empty-seed records `game.fmon` is
  already null before the port → the port's `fmon=null` is a NO-OP → before==after==0 → still
  MISSING even after threading. Needs a SEEDING reconciliation (pad game.fmon to
  state_before.fmon.count in tools/equiv-test/lib/replay-core.mjs:446) BEFORE fmonCountSlot can
  see it. Instrument metric `fmon_seed_len_matches_count` (0/9→9/9) gates it.
Emitted: 2 harness-lane sub-packets (`harness-clear_level_structures-{stairs-slot,fmon-seed}.yaml`),
gap-ledger `weak-oracle` entry, retired the porter packet, `docs/DECOMP-clear_level_structures.md`.
Lane = coordination/harness, NOT porter. Instrument runs green: `--require stairs|fmon|both`.
