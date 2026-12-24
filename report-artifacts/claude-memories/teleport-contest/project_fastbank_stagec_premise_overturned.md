---
name: fastbank-stagec-premise-overturned
description: "hero-run-fastbank-diff.mjs validated clean; Stage-C hypothesis for seed0003 overturned, root traced to Gate-0-blocked m_move; 6-session distfleeck cluster falsified as shared fastbank root"
metadata: 
  node_type: memory
  type: project
  originSessionId: e1f151a9-2716-4507-a9a6-10a8602bec89
---

Branch `spec/fastbank-fix` (2422fbf2, off d7d3cd64, diagnosis-only, no js/
changes) delivers `keystone-spec-fastbank-fix.md` +
`investigate-mmove-cascade-cluster-001.yaml`.

**Instrument validated**: `tools/hero-run-fastbank-diff.mjs --subsystem
fastbank` PASS on all 3 canaries (seed0016/seed0100/seed0012).

**seed0003 Stage-C premise OVERTURNED**: `js/allmain.js`'s multi>0 run loop
(Stage C, ~1663-1832) is structurally faithful — turns 3-169 (incl. 2
run-driven banked windows) match C exactly (`matchedTurns: 169/180`). The
actual turn-171 position lag lives in the plain per-keystroke path
(`moveloop_core_faithful`, not Stage C) and — one RNG-value hop earlier —
traces to the **already-known, still-RED** `m_move` Gate-0 capture gap
(`capture-adequacy-gate.mjs --fn m_move` → BLIND, `level_tiles` not
captured; leaf 8857/turn167). This is cascade fallout, not a new allmain.js
bug. Do not dispatch a Stage-C patch task — no evidence it's broken.

**Cluster census falsified**: of the 6 "distfleeck(monmove.c:539)" census
sessions (seed0005/0363/0369/0600/1100/5500, see
[[project_seed0002_makeknown_frontier_spec]] sibling
`keystone-spec-exercise.md`), **3 (seed0369/seed0600/seed1100) diverge with
zero hero-banked turn before their divergence** — fastbank cannot be their
mechanism. Same "coincidental common RNG landing site" pattern as
`exercise(attrib.c:509)`. The other 3 (seed0005/seed0363/seed5500) have a
banked turn preceding divergence — unconfirmed hypothesis, routed to the
companion triage packet (not yet run).

**Why:** the dispatch prompt assumed Stage C's 1:1 world-block:domove
pairing was the bug (per the pre-hardening
`keystone-spec-seed0003-frontier.md`). Once the instrument was hardened and
given real ground truth, the evidence didn't support it — an 8th premise
overturned by follow-the-first-divergence discipline on this project.

**How to apply:** before dispatching ANY fastbank/Stage-C porter task, check
this memory + the spec doc first. The next real lever is `m_move`'s
`level_tiles` capture gap (harness-unpark, not yet in
`tasks/generated/harness-infra-gaps.json` as of 2026-07-09 — recommend
adding it, remedy = `LEVEL_TILE_FNS` in
`tools/generate-auto-trampolines.mjs`), and separately, running
`first-divergence.mjs` on seed0005/seed0363/seed5500 to check whether they
share the m_move/levl[][] cascade class before assuming so.
