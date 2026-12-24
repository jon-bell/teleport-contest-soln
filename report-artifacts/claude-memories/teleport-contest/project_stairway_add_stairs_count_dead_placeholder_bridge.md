---
name: project_stairway_add_stairs_count_dead_placeholder_bridge
description: "stairway_add un-greenable — stairs.count bridge slot is a dead placeholder (never walks game.stairs); port already faithful, fix is a stairsCountSlot() in the bridge"
metadata: 
  node_type: memory
  type: project
  originSessionId: cf30d82e-4b33-4199-9d2e-c42347c2d5be
---

`stairway_add` (js/mklev.js:365) packet is UN-GREENABLE by a js/mklev.js edit.
The port is already faithful (prepends `{sx,sy,up,isladder,tolev:{...dest},
u_traversed:false,next:game.stairs}` onto `game.stairs` == C `tmp->next=gs.stairs;
gs.stairs=tmp`). Sweep reports `stairs.count MISSING (exp=1 got=null)`.

**Root cause = dead-placeholder bridge slot** (same family as traps.count / fobj.count
/ fmon.count). `assertStateAfterDiff` reads the after-value via
`bridge.extractAllGameToMapstate()`, and `stairs.count` is wired to a plain
`bridgeSlot('stairs.count')` (js/mapstate_game_bridge.js:476). That placeholder reads
`__bridge__['stairs.count']` (frozen at the seeded apply-time value 0) and never walks
the real `game.stairs` linked list → even a perfect port shows "JS left unchanged".
Note js/mapstate.js:324-329 DOES count g.stairs correctly, but the sweep uses the
SLOT_TABLE bridge, not mapstate.js.

**Fix (harness/bridge, NOT a port):** convert `bridgeSlot('stairs.count')` →
a derived `stairsCountSlot()` in js/mapstate_game_bridge.js that walks `game.stairs`
via `.next`, exactly analogous to `trapsCountSlot()`/`fobjCountSlot()` already there.
Writing to `__bridge__` from inside stairway_add would be oracle-fitting scaffold
absent from C → auto-rejected by anti-scaffold-check. Fleet bounced EMPTY_DIFF
(candidate==base) precisely because there is no correct mklev.js change.

**RE-DECOMPOSED 2026-07-19** (branch decomp/stairway_add-1784434439177, commit 112f541e):
the 2026-07-16 decomp's instrument + harness-bridge packet + doc NEVER MERGED to
main — only its gap-ledger entries landed, so the fleet kept re-dispatching a porter
packet (347/347 diverged, reconciled 2026-07-18) for a harness-side blocker. All
three re-authored. **Decisive new finding:** the capture carries a `stairs`
side-channel and replay-core.mjs `seedStairsFromCapture()` (line 383) already
rebuilds game.stairs as a real linked list before the fn runs; every record has
after==before+1 (before dist 0:190/1:151/2:5/3:1) ⇒ a derived stairsCountSlot()
walking game.stairs is correct on ALL 347 records, NO recapture. Fix packet
tasks/generated/harness-stairsCountSlot-bridge.yaml (harness-unpark lane) carries
verbatim stairsCountSlot(); unblocks stairway_free_all too. Porter packet
port-stairway_add.yaml marked retired_as_porter_packet.

**(prior, superseded) DECOMPOSED 2026-07-16** (branch decomp/stairway_add): built Gate-0 instrument
`tools/equiv-test/dead-placeholder-count-audit.mjs` (registered SUBSYSTEM_INSTRUMENTS.stairs)
— installs an N-node chain, reads each `*.count` slot through the production path;
DERIVED=String(N)/GREEN vs DEAD-PLACEHOLDER=0/RED. `--fn stairway_add` = red→green oracle
(exit1→exit0 when slot converted); `--self-check` = registry gate. Filed gap-ledger entry
`weak-oracle:dead-placeholder-slot:stairs.count` + harness-bridge sub-packet
`tasks/generated/harness-stairsCountSlot-bridge.yaml` (carries verbatim stairsCountSlot()).
Audit flags **5 other latent dead placeholders** of this class: fmon.count, migrating_mons.count,
mydogs.count, billobjs.count, objs_deleted.count (deadPlaceholderCount 6→0). Lane = harness-bridge
(one-slot oracle fix, no recapture), NOT a porter packet. Diagnosis: docs/DECOMP-stairway_add.md.

Related: [[project_gamemap_bridge_plainobj_fix]], [[project_capture_adequacy_gate_levl_class]].
