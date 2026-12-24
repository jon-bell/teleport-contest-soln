---
name: project_losexp_uhpinc_ueninc_capture_gap
description: "losexp un-portable — reads per-level u.uhpinc[]/u.ueninc[] arrays absent from capture schema; recapture, not a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: 3d471782-941e-42b6-aea9-737d27b59708
---

`losexp` (nethack-c/src/exper.c:212, packet port-gen-losexp-001) is a capture-gap
STOP, not a porter bug. It computes its HP/EN decrement as
`num = (int) u.uhpinc[u.ulevel]` and `num = (int) u.ueninc[u.ulevel]` — per-level
increment ARRAYS. These arrays are in `globals_read` but appear in **0 of 164**
capture records; `js/mapstate_game_bridge.js` only has scalar slots for
uhp/uhpmax/uen/uenmax/ulevel (no uhpinc[]/ueninc[]). A faithful port loads a fresh
game where they default to zeros → num=0 → no state change → diverges on exactly
the 160/164 records with non-zero num (the other 4 have empty state_after_diff =
num-0 no-ops). 1:1 match with the fleet's RED_DIVERGED 160/164 — the cheap ladder
was right to bounce it.

Secondary blocker: `resists_drli` (called every non-`#levelchange` record) is an
unported throwing stub in js/mhitm.js:2165, despite the packet inventory listing it
under `calls_ported`. gen-port-tasks inventory over-reported it as ported.

**Fix = harness recapture** (side-channel or SCHEMA add for u.uhpinc[]/u.ueninc[]
across the level range), then re-port. blocker_class: state_not_captured:u.uhpinc,u.ueninc.
Same class as other array/chain gaps: [[project_calc_capacity_invent_chain_capture_gap]],
[[project_objects_side_channel_capture_gap]], [[project_capture_adequacy_gate_levl_class]].

DECOMPOSED 2026-07-10 (branch decomp/losexp-1783646637573, commit 750b3f40): the
decomposer packet already built the fix substrate — do NOT re-derive. Deliverables:
`tools/reviewer/losexp-capture-ready.mjs` (RED→GREEN readiness gate; RED now,
reproduces 160/164, `--self-test`), a harness-infra-gaps.json ledger entry, three
leaf-first sub-packets (`port-losexp-recapture-001` harness + `port-resists_drli-001`
fleet in parallel, then `port-gen-losexp-002` gated by the readiness gate; supersedes
`port-gen-losexp-001`), plan `tasks/generated/plans/losexp.plan.json`, and diagnosis
`docs/DECOMP-losexp.md`. Next step is the harness-unpark recapture, NOT another porter.
