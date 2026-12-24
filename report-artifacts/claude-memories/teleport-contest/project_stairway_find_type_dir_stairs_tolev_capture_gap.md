---
name: project_stairway_find_type_dir_stairs_tolev_capture_gap
description: "stairway_find_type_dir un-greenable — stairs side-channel lacks tolev_dnum/tolev_dlevel/u_traversed; port faithful, fix = recapture not js edit"
metadata: 
  node_type: memory
  type: project
  originSessionId: d122e53d-f192-4050-9933-e167e0911197
---

`stairway_find_type_dir(isladder, up)` (stairs.c:88-97 → js/mklev.js:418) walks
`game.stairs` matching `isladder && up` and returns the node. WS5 claude-lane
warm-start (14/19 diverged) port is **FAITHFUL** and selects the correct node in
every record — sx/sy/up/isladder all match the captured return.

**Blocker = capture gap, NOT a port bug.** The replay `stairs` side-channel carries
only `["sx","sy","up","isladder"]`. The return-compare asserts `tolev.dnum`,
`tolev.dlevel`, `u_traversed` — which cannot be reconstructed from sx/sy/up/isladder.
Seeded `tolev` defaults to `{dnum:0,dlevel:0}` → every non-null return diverges on
`__return__.tolev.dlevel` (e.g. rec#0 exp=1 got=0). The 5 clean records are the
`return:null` ones (no object to compare). blocker_class:
`missing_side_channel:stairs.tolev_dnum/tolev_dlevel/u_traversed`.

**Fix = plain recapture, not a js edit, and NOT even a recorder rebuild.**
`seedStairsFromCapture` (replay-core.mjs:383) reads `s.tolev_dnum/tolev_dlevel/
u_traversed` AND capture.c ALREADY emits them (snapshot_stairs ~:1528 +
emit_stairs_json ~:3927, schema1 2026-07-14). The deployed fixture is just STALE
(pre-schema1). PROOF the recorder is already schema1: sibling `stairway_at`'s
deployed capture is GREEN 605/605 on the new adequacy gate — it WAS recaptured;
stairway_find_type_dir's fixture simply never was.

**RE-DECOMPOSED 2026-07-19 (branch decomp/stairway_find_type_dir-1784435821938).**
The 2026-07-16 decomp below **never merged** — NONE of its artifacts exist on main
(no `stairs-channel-adequacy.mjs`, no packets, no doc), and the packet re-exhausted
(reconciled 2026-07-18: status=skipped skip=export_missing; js/mklev.js still has NO
`stairway_find_type_dir` export). Re-minted, and this time it must land via WS-I.
CONFIRMED still stale-fixture-only: capture regenerated 2026-07-19 STILL has 27/27
seed nodes with keyset `{isladder,sx,sy,up}` (no tolev), 14/19 diverge; sibling
`stairway_at` (634 recs, same recorder) is ADEQUATE 466/466 → recorder IS schema1,
this ONE fixture just never got recaptured. Deliverables on the branch: instrument
`tools/equiv-test/stairs-channel-adequacy.mjs` (RED 14/14 → GREEN post-recapture;
instrument-first-check --subsystem stairs PASS), registry entry `SUBSYSTEM_INSTRUMENTS.stairs`,
packets `harness-stairway_find_type_dir-recapture-001` (harness_change, NO rebuild) →
`port-gen-stairway_find_type_dir-rescoped-001`, gap-ledger reason→`stale_capture:schema1_stairs_widening`,
doc `docs/DECOMP-stairway_find_type_dir.md`. Lane=packet.

**DECOMPOSED 2026-07-16 (branch decomp/stairway_find_type_dir-1784209890570 — LOST, never merged):**
- Instrument: `tools/equiv-test/stairs-channel-adequacy.mjs` — Gate-0 RED→GREEN
  adequacy oracle for the stairway_* reader family (PRESENCE of schema1 keys +
  FAITHFUL walk reproduces recorded return + anti-vacuity). Validated RED 0/19 on
  stale, GREEN 19/19 on recaptured shape, GREEN 605/605 on stairway_at real data.
  Run: `node tools/equiv-test/stairs-channel-adequacy.mjs --fn stairway_find_type_dir`.
- Packets: `tasks/generated/harness-stairway-readers-recapture.yaml` (leaf
  recapture, no deps) → `port-stairway_find_type_dir-rescoped.yaml` (depends_on
  recapture, gated by the adequacy gate so the fleet never re-attempts the stale
  capture). Ledger: 6 reader entries reason=stale_capture:schema1_stairs_widening.
- Doc: `docs/DECOMP-stairway_find_type_dir.md`. Lane = packet.

Same family as the level_tiles blind-oracle pattern and
[[project_stairway_add_stairs_count_dead_placeholder_bridge]].
