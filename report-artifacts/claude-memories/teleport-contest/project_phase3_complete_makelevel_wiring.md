---
name: project-phase3-complete-makelevel-wiring
description: Phase 3 sp_lev/Lua loader wiring fully landed (2026-07-08); loader is LIVE end-to-end; discovered game.gc shared-ownership hazard between cmd.js and sp_lev.js
metadata: 
  node_type: memory
  type: project
  originSessionId: cabecb6e-04a8-426b-a6c2-fb8d22c1217c
---

Phase 3 (the sp_lev/Lua special-level loader wiring campaign — see
[[project_phase3_sp_lev_wiring_spec]] and [[project_phase3_packet0_deadlock_gdungeons_gap]])
is now FULLY LANDED as of 2026-07-08, branch `phase3/makelevel-wiring-ws5`
(commit 7eec46e2), tagged `[claude-lane, ladder-exhausted]` per the WS5
amendment — this was packet C, the final packet (0/A/B already landed:
8ea9c94a, 3e89a729, bd084091/d623876e).

**What landed:** `Is_special()` wired into `makelevel()`'s dispatch cascade
(checked FIRST, per mklev.c:1275-1298) + `js_makemaz()` in js/mkmaze.js
(mkmaze.c:1127-1196, `*s`-non-empty branch only — maze-fallback explicitly
out of scope per the spec). The loader is now reachable end-to-end for
tut-1/tut-2 (LOADER_READY-gated).

**Result:** first-divergence for both target sessions (seed0500, seed0777)
moved from level-generation setup (leaf 2603, falling through to the wrong
regular-room-gen path) all the way PAST the special-level loader into
movemon (leaf 2736/2891) — further than the spec's own prediction (which
expected landing "inside the loader body" at a door/stair opcode; instead it
sailed through the loader's ~5 real handlers into per-turn monster
movement). **35/64 floor held exactly, byte-identical failing set vs
origin/main** — zero regressions. seed0500/seed0777 still fail (expected;
full PASS needs the door/stair/region/non_diggable/teleport_region/
engraving `lspo_*` handler bodies — the next campaign frontier, per spec
§3.4/§5).

**Latent bug found and fixed (in cmd.js, technically outside the packet's
declared js/mklev.js+js/mkmaze.js scope, but required — documented as a
deviation in the commit):** `game.gc` is NOT exclusively owned by cmd.js.
sp_lev.js's `create_des_coder()` also creates it (to hold `.coder`).
cmd.js's `cmdq_peek`/`cmdq_pop`/`cmdq_add_ec`/`cmdq_clear` all had a fragile
`if (!g.gc) g.gc = {command_queue:[null,null]}` guard that assumed sole
ownership — once `create_des_coder()` ran BEFORE cmd.js's own lazy-init (only
possible via this packet's new Is_special->load_special path), the guard
silently skipped, `command_queue` stayed undefined, and the next `rhack()`
call crashed with "Cannot read properties of undefined (reading '0')".
Fixed by checking `g.gc.command_queue` specifically, matching
create_des_coder's own idiom. Verified zero-risk to the other 35 sessions
(create_des_coder is unreachable without LOADER_READY gating). **Any future
packet that touches sp_lev.js's `gc`/`.coder` state and cmd.js's
command-queue state in the same session should watch for this shared-object
hazard pattern** — it's a general "two modules independently lazy-init the
same shared bag object" smell, not specific to this one fix.

**Root-cause tool note:** `tools/first-divergence.mjs` (via
hero-trajectory-diff.mjs) reports `"js": null / "(JS ran out)"` in its
HERO-TRAJECTORY section when the JS replay child crashes mid-run — the
summary swallows the real stack trace into a one-line `jsErr` field. To get
the actual crash site, replicate the runner's `gameFromSession(session)` call
directly in a throwaway script (see the reproduction in this session) rather
than trying to read the crash cause from the tool's own JSON output.
