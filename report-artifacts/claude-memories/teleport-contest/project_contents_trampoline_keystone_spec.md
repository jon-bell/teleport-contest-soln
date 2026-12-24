---
name: contents-trampoline-keystone-spec
description: "des.object/monster/room contents-closure trampoline — mechanism, 3 packets, branch spec/contents-trampoline (144cb30b), measured gates + 4 parked follow-on bugs"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6c7fc3bc-35ad-4bb7-871a-f8c83394cb49
---

Diagnosis+spec delivered 2026-07-09 on branch `spec/contents-trampoline`
(144cb30b, pushed, propose-only — no js/ landed) for the wave-3 keystone:
des.object's `contents`, des.monster's `inventory`, des.room's `contents`
Lua closures all share ONE mechanism (C: re-entrant `nhl_pcall_handle` call
mid-handler, context threaded via module globals — `container_idx`/
`invent_carrying_monster`/room-nesting state). Full C anatomy + JS design +
measured results are in `tasks/generated/keystone-spec-contents-trampoline.md`;
3 dependency-ordered packets: `port-monster-custom-invent-001.yaml` (js/sp_lev.js),
`port-monster-invent-trampoline-002.yaml` (js/lua/nh_state.js),
`port-room-contents-trampoline-003.yaml` (both files); exact tested hunks in
`tasks/generated/patches/contents-trampoline-0{1,2,3}-*.diff`.

**Key reusable finding**: `js/lua/interp.js`'s `defineGlobal`→`marshalGlobal`
(interp.js:126-137) has no branch for a bare Lua closure value — it silently
flattens one into an inert `LuaTable` (falls into the generic-object branch),
destroying callability. Any future native→Lua closure-invocation trampoline
MUST route through an already-marshalled `LuaTable` (e.g. the args table
holding the closure as a field, called via `tbl.field()`), never
`defineGlobal` the raw closure directly. `des.object`'s pre-existing
trampoline already did this correctly (by luck/design); `des.monster`'s
first draft hit this bug directly (`attempt to call a non-function value`).

**Measured**: Sam-strt matchedCalls 17→18/49 (genuine verified movement).
Arc-strt stayed 33/69 but divergence moved 12 draws deeper (monster opcode
now matches C 11/12, was 0/12). Both needed a coupled prerequisite fix:
`inducedAlignLevelFlagTruthy()` in js/sp_lev.js was hardcoded `true`
(tut-1-only assumption, explicitly flagged as fragile in its own comment)
— generalized to a dnum-keyed table (`TUTORIAL`:true, `QUEST`:false, derived
from dungeon.lua's flags-bleed bug per dungeon). Without it EVERY
non-Tutorial des.monster call's first RNG draw mismatches C.

**4 parked follow-on bugs surfaced but NOT fixed (separate subsystems)**:
1. `park-makemon-lord-carnarvon-residual` — makemon.js missing 1 trailing
   rn2(100) draw for Lord Carnarvon specifically (species-specific gap).
2. `park-mklev-toplevel-room-placement` — js/mklev.js's `_create_room_impl`
   (top-level/random room placement, `mkr===null` path) throws "Cannot
   convert undefined to a BigInt" on ANY top-level `des.room()` call,
   closure or not — blocks a live gate for the room-contents packet.
3. `park-mksobj-erosion-splintmail-residual` — mksobj_at/erosion generation
   wrong for `eroded=-1` armor (Sam-strt's "splint mail": C rn2(50), JS
   rn2(40)+3 extra draws).
4. `park-tut1-web-trap-choose-trapnote-regression` — tut-1's matchedCalls
   gate stuck at 26/114 (masking the ALREADY-DONE box gate, matchedNames
   114/114) due to a `trap`/`choose_trapnote` divergence at opcode #26. **A
   git-history commit (b7a1b241, 2026-07-08) claimed "tut-1 85/114" and a
   LATER commit (393a438c, the door-positional merge) claimed "tut-1 85
   held" — but the actual measured value on 393a438c is 26/114, confirmed
   via `git stash` to be identical with/without this spec's changes.** This
   looks like a real regression between those two commits (or a claim that
   was never re-verified against the actual gate) — worth a bisect. See
   [[feedback_gate_claims_not_reverified]] if that memory exists, or treat
   this as a cautionary instance: a commit message's gate claim should be
   independently re-run, not trusted at face value, before building on it.

Also confirmed: `port-lspo-contents-callback-001` (des.object's `contents`,
landed earlier) is fully correct and complete — matchedNames 114/114 on
tut-1, no further work needed there.
