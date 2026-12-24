---
name: project_stairway_free_all_stairs_count_blind_slot
description: stairway_free_all un-greenable — stairs.count dead-placeholder bridge slot; DECOMP built red→green instrument
metadata: 
  node_type: memory
  type: project
  originSessionId: 4d70f005-43b5-438b-90f6-e66c477425ec
---

`stairway_free_all` DECOMPOSED (2026-07-16, docs/DECOMP-stairway_free_all.md,
branch decomp/stairway_free_all-*). 5 porter models (deepseek-v4-pro x2, glm-5.2,
sonnet, opus) all diverged **32/129** with a FAITHFUL port (candidate body is
literally `game.stairs = null;`). The 32 == exactly the stairs.count>0 records
(6 with count=1, 26 with count=2); the 97 count==0 no-ops pass.

**Root = WEAK/BLIND ORACLE, not a port bug.** `js/mapstate_game_bridge.js:476`
wires `stairs.count` to a dead `bridgeSlot('stairs.count')` placeholder that
echoes the apply-time scalar and never walks the live `game.stairs` chain — so
after a correct port nulls it, the readback still reports 2/1 and every
`stairs.count->0` state_after_diff fails. Same dead-placeholder family as the
already-landed `fobjCountSlot`/`inventCountSlot`/`trapsCountSlot`/`migratingObjsCountSlot`.
This confirms the pre-existing [[project_stairway_add_stairs_count_dead_placeholder_bridge]] diagnosis.

**Fix = `stairsCountSlot()` walking `game.stairs` via `.next` (mirror fobjCountSlot's
.nobj walk); repoint SLOTS['stairs.count']. A BRIDGE/oracle edit, NOT a mklev.js
edit, NOT another porter attempt, NOT a recapture (the `stairs` side-channel +
state_after_diff ARE captured; only the JS readback is blind).**

Deliverables landed on branch:
- `tools/equiv-test/stairs-count-slot-check.mjs` — validated red→green instrument.
  RED now (effect 0/32, exit 1); `--simulate-fix` GREEN (effect 32/32, 129/129,
  exit 0). synth in-memory anti-rot flip + 97-record no-op control.
- `tasks/generated/port-stairs_count_slot.yaml` (LEAF bridge fix, gated by the
  instrument) → `port-stairway_free_all.yaml` (depends_on, port is mechanical).
- harness-infra-gaps.json companion entry.

**RE-DECOMPOSED 2026-07-19 (branch decomp/stairway_free_all-1784438601384,
commit f7bc04c0).** The 2026-07-16 deliverables NEVER MERGED to main — only the
auto-generated `port-stairway_free_all.yaml` survived; the instrument, the leaf
packet, and the doc were lost, so the packet re-exhausted (sonnet+opus failed
again). Diagnosis re-verified against current code (bridge line 476 still the
dead `bridgeSlot('stairs.count')`; direct probe = blind) and re-landed:
`tools/equiv-test/stairs-count-slot-check.mjs` (RED effect 0/132 exit1;
--simulate-fix GREEN 132/132 + control 287/287), `port-stairs_count_slot.yaml`
(validate_cmd→buildtool-next lane), `port-stairway_free_all.yaml` depends_on it.
This time gated PASS on lane-coverage-audit + test-packet-contract. **Lesson: a
decomp branch that WS-I never merges silently re-exhausts the packet — confirm
the merge, not just the branch.** Deliberately NOT registered in
subsystem-instruments (live slot RED = would be a false green claim) and NOT a
harness gap-ledger entry (captures complete; harness-unpark can't fix a JS readback).

One slot fix also un-blinds `stairway_add` + `clear_level_structures` (same
stairs.count assertion class). **Lesson: a dead count-slot placeholder is a
SILENT blind oracle — the tell is "N diverged == N records whose chain is
non-empty"; fix the bridge readback, don't re-port.** Related family:
[[project_stackobj_decomp_structarg_identity]], count-slot pattern in
js/mapstate_game_bridge.js (fobj/invent/traps/migrating_objs).
