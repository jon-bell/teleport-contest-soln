---
name: project_noteleport_level_flags_capture_gap
description: noteleport_level un-greenable — svl.level.flags.noteleport/stasis_until never captured; faithful port stops RED at 704/1114 all exp=1 got=0
metadata: 
  node_type: memory
  type: project
  originSessionId: b80fd706-f1fe-4016-a4be-6becf5ab668e
---

noteleport_level (teleport.c:29) escalated to claude-lane after fleet ladder
exhausted (1114/1114 RED). Warm-start (sonnet, 685 diverged) was already
structurally faithful. Diagnosed as a **capture gap**, un-greenable without a
harness change.

**Root:** the fn returns TRUE via three branches. Only the demon-court branch
(`In_hell && get_iter_mons(m_blocks_teleporting)`) is derivable from captured
state (hell side-channel + fmon roster + permonstTemplate) — and it NEVER fires
in this corpus (0 dlord/dprince blockers in any roster; verified). The other two
branches read `svl.level.flags.noteleport` and `svl.level.flags.stasis_until`,
which are **not captured** and never reconstructed: `game.level.flags` (GameMap
default) has no `noteleport`/`stasis_until` key on any of 1114 records, and
`game.level` itself is undefined on 32 records. So every genuine noteleport level
is a false-negative. ALL 704 divergences are `exp=1 got=0` (no false-positives).

**Faithful port landed** (plain deref `game.level.flags.noteleport`, mirroring C;
removed warm-start's `?.`/`|0` scaffold per anti-cheat "let missing state ERROR").
Numeric cost: 685→704 (the 18 return=0 game.level-undef records now honestly error
instead of masking-false). This is the correct code — goes GREEN with zero rework
once the recorder captures the flags.

**Fix = harness-unpark:** capture `svl.level.flags.noteleport` +
`svl.level.flags.stasis_until` as SCHEMA scalars (side-channel), seed them onto
`game.level.flags` in replay-core loadGameFromMapstate. blocker_class:
`state_not_captured:level.flags.noteleport`. Same class as other level-flag /
[[project_level_tiles_class_unparked]] gaps.

**DECOMPOSED 2026-07-13 (branch decomp/noteleport_level-*):** Gate-0 instrument +
plan now LAND. `noteleport_level` is a genuine LEAF (get_iter_mons ported, branch
never fires; `svm.moves` already captured as key `turn`) → the two flag scalars
are the ENTIRE gap. Deliverables:
- Extended `tools/equiv-test/capture-adequacy-gate.mjs` with a `svl.level.flags.*`
  SCHEMA-scalar class (populated scans state_before, not a top-level channel) +
  `levelFlagsFlipTest` monotonicity proof; registered `teleport` in
  `tools/lib/subsystem-instruments.mjs`. `--fn noteleport_level`=SUSPECT_BLIND(RED)
  today, flips ADEQUATE on recapture; `instrument-first-check --subsystem teleport`
  PASS. Canary: noteleport_level RED / clean fn ADEQUATE / flip proven.
- Plan (packet lane, gated behind ONE unpark node):
  `tasks/generated/harness-noteleport_level-flags-capture.yaml` (harness_change,
  names BOTH sides: capture.c serializers+setters keys `level.flags.noteleport`/
  `level.flags.stasis_until` + `js/mapstate_game_bridge.js` numSlot routing rows)
  → then `port-gen-noteleport_level-001` (depends_on + precondition_gate).
- Enriched gap-ledger entry + `docs/DECOMP-noteleport_level.md`.
NEXT: run harness-unpark node, then the port is MECHANICAL. Same scalars unblock
[[project_mtele_trap_unported_mover_subsystem_blocker]].
