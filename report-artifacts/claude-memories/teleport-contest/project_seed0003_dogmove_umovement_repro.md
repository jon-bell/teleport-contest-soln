---
name: seed0003-dogmove-umovement-repro
description: "seed0003 turn-45 dog_goal fires 11 spurious rn2(100) calls because fastforward/real dual-invocation hands monster AI a wrong hero x-coordinate — new concrete umovement-keystone repro, NOT a narrow porter fix"
metadata: 
  node_type: memory
  type: project
  originSessionId: 6166c30b-d91e-4053-9c9a-6ca7c890990a
---

seed0003-monk-storebreaker's first-divergence (after commit 247a9a67 fixed the prior
corpse-timeout root) is at leaf 3388, turn 45: C's `dog_goal` (dogmove.c:621) computes
`appr=1` from a room-check using hero position (13,3) and never enters the
hero-inventory dogfood scan; JS calls `dog_goal` for the same monster TWICE while
`game.moves===45` (once with a stale hero snapshot (13,2), once with (14,3) — neither
matches C's true (13,3)), and the second call's wrong IS_ROOM/DOOR tile classification
lets `appr` stay 0, firing 11 extra `dogfood()`/`obj_resists()` (`rn2(100)`) calls C
never makes. Full derivation, live-instrumentation method, and evidence:
`tasks/generated/keystone-spec-seed0003.md` (2026-07-02 version).

**Why:** the ported `dog_goal`/`could_reach_item`/`can_reach_location` logic itself is
C-faithful line-by-line — the bug is which hero coordinate the fastforward-pre-compute
vs. real-per-key-replay pipeline hands to monster-turn evaluation, and why that
pipeline evaluates a monster's turn twice for what C treats as one turn. This is the
same subsystem as [[project_umovement_keystone]] (banked/multi-move hero-position
handoff), not an isolated dog_move/dog_goal bug — a single-function porter task cannot
fix it without touching shared fastforward/moveloop turn-sequencing machinery.

**How to apply:** do NOT file this as a `js/dogmove.js` porter task. It's a concrete,
narrower repro to hand to whoever next works the umovement keystone with
`tools/c-turn-spec.mjs` / `tools/turn-diff.mjs`. Also see
[[project_herotrajectory_tool_unreliable]] — the generic hero-position-cascade tag that
first flagged this leaf is not trustworthy on its own; this case was only confirmed
real by live console.error instrumentation (added to `js/dogmove.js` temporarily, then
reverted via `git checkout -- js/`) plus cross-checking the session's own captured C
event_log (`sessions/*.session.json` → `steps[N].rng[]`, already contains C's
`event_log()` lines — no C rebuild needed for this kind of ground-truth check).
