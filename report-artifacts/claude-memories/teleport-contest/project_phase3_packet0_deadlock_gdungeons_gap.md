---
name: project_phase3_packet0_deadlock_gdungeons_gap
description: "Phase3 Packet 0 (tutorial-entry trigger) LANDED 2026-07-08 on branch phase3/entry-trigger-ws5 (sha 03973e3d) — the ladder-record deadlock was a latent g.dungeons single-entry bug, not a replay-driver issue."
metadata: 
  node_type: memory
  type: project
  originSessionId: cf545214-fd57-4c7b-b108-b699ac0a286a
---

Resolves the WS5-escalation deadlock noted in [[project_phase3_sp_lev_wiring_spec]]'s
Packet 0 ladder record (pro r1/r2/r3, glm r1 landed-but-deadlocked). Landed for
real on branch `phase3/entry-trigger-ws5` @ `03973e3d`, propose-only (not
merged to main yet — needs supervisor gate+integrate).

**The deadlock was NOT in the replay driver** (`tools/first-divergence.mjs` /
`rng-slice-diff.mjs` themselves are fine) and NOT 0% CPU as the ladder record
assumed — verified via `ps` on a live hang: 100% CPU, state `R` (a real
synchronous infinite loop, not an unresolved Promise/stuck-on-input wait).

**Root cause**: `js/allmain.js:183` hardcoded `g.dungeons` to exactly ONE
entry (`{dname:'The Dungeons of Doom', depth_start:1, num_dunlevs:30}`, no
`ledger_start`) — safe only because every session before Packet 0 kept
`u.uz.dnum === 0` forever. The moment schedule_goto/deferred_goto correctly
move the hero to `dnum:8` (Tutorial), `ledger_no_cmd()` in `js/cmd.js` reads
`game.dungeons?.[8]` → `undefined` → falls back to `ledger_start=0`,
producing ledger 1 for tut-1 dlevel 1 — colliding with the main dungeon's
own ledger 1. `goto_level()` then reads `isNew=false` (thinks the never-
visited tutorial level already exists), **skips `mklev()` entirely**, and
the post-arrival collision-avoidance search (`enexto_core` in the
`u_collide_m` block) spins forever against the stale, wrong-shaped main-
dungeon level object.

**Fix** (in `js/allmain.js`, the only file the packet touched besides the
`schedule_goto` export in `js/cmd.js`): build `g.dungeons` from
`game._dungeons_full` (already computed RNG-faithfully by
`fastforward_pre_mklev()` → `js/dungeon_rng.js`, which explicitly documents
at dungeon_rng.js:460-466 that it deliberately does NOT write the legacy
`g.dungeons` to avoid clobbering it) with C-faithful cumulative
`ledger_start` (`dungeon.c:1076-1085`: dungeon 0 starts at 0, each next
dungeon's ledger_start = prior's ledger_start + prior's num_dunlevs).

**Non-obvious supporting fact**: `js/dokick.js`, `js/mklev.js` (×3 sites),
`js/o_init.js`, `js/makemon.js` already index `game.dungeons?.[dnum]`
expecting the full per-dungeon table (one site, `o_init.js:45`, even reads
`.ledger_start` already) — this was silently-correct-for-dnum-0-only dead
code waiting for exactly this fix, not a new invention.

**Result**: seed0500/seed0777 first-divergence moved from `getbones`
(bones.c:643, JS never even calling schedule_goto) to inside the sp_lev
Lua-loader's shuffle call (nhlib.lua:8) vs JS's still-stubbed `Is_special`
ordinary-room-gen fallback — exactly the spec's §3.3 prediction for
"Packet 0 alone, without Is_special/load_special wiring." Score floor
verified unchanged at 35/64 (same 29 failing sessions, diffed explicitly,
not just count-matched).

**How to apply**: Packets A/B/C (`Is_special`/`load_special`/`makelevel`
wiring, [[project_phase3_sp_lev_wiring_spec]] §6) can now proceed — the
prerequisite (tutorial entry actually reaching mklev()) is real. Also:
when a future packet moves any session's `u.uz.dnum` off 0 for the first
time (Mines, Sokoban, Quest, etc.), re-check this same class of bug isn't
still lurking elsewhere — this fix only widens `g.dungeons`, it doesn't
audit every other `dnum`-implicitly-0 assumption in the codebase.
