---
name: seed0006-umonnum-eatcorpse-spec
description: seed0006 eatcorpse dietary-flag miscall root cause — u.umonnum never initialized; game.urole.mnum is a trap (unreliable in replay)
metadata: 
  node_type: memory
  type: project
  originSessionId: 9383bced-54cc-4c20-a4f1-abca3df69c5a
---

Diagnosed 2026-07-09 (branch `spec/frontier-seed0006`, commit `81e59ed9`,
pushed to origin, propose-only). seed0006 (elf Ranger — filename
"seed0006-wizard-sepra" is a misnomer, confirmed via the session's own
`pick_role rn2(13)=8` trace and "Sepra the Tenderfoot" screen text)
first-diverged at eat.c:1988 `eatcorpse` `rn2(10)` vs JS `rn2(5)`
(SAME-FN-WRONG-ARG).

Root cause: `js/u_init.js`'s `u_init_misc()` never ported
`u.umonnum = u.umonster = gu.urole.mnum;` (u_init.c:991). `js/eat.js`'s
`_hero_carnivorous()`/`_hero_herbivorous()` (already correct) read
`u.umonnum` unset → always false → wrong for every role except Monk (every
other class monster, e.g. PM_RANGER/PM_WIZARD/PM_SAMURAI, is M1_OMNIVORE =
both carnivore+herbivore bits set; monflag.h `M1_OMNIVORE = M1_CARNIVORE |
M1_HERBIVORE`).

**Trap for the next agent**: `game.urole.mnum` (set by `roles.js`'s
`role_init()`) looks like the obvious fix source but is a silent no-op —
`role_init()` is never called by the actual replay drivers (`jsmain.js`
calls `genlPlayerSetupRandomPicksForY()`, `fastforward.js` calls
`resolveRandomChargenInit()`; neither sets `game.urole`). Confirmed live via
instrumented replay: `game.urole` is `undefined` at `eatcorpse` time on
every session. The correct source is `g.flags.initrole`, mapped through a
local PM-index table (role.c `roles[]` order: 331..336, 337(Priest,
special), 339(Rogue), 338(Ranger), 340(Samurai), 341, 342, 343) — reliably
resolved by this point (`u_init_skills_discoveries()` already depends on
the same guarantee).

Also flagged: `tools/equiv-test/captures/u_init_misc.jsonl`'s sole-seed0006
record reports `role.mnum=340`/`flags.initrole=9` (Samurai) —
contradicts the session's own RNG trace and screen text (Ranger). Likely a
capture-attribution bug; didn't block the fix (proved independently from
the session's own trace) but worth a harness look — see
[[project_mfndposdata_capture_landed]]-style capture-gap class.

Validated in-worktree then reverted (diagnosis agent doesn't land ports —
[[feedback_supervise_fleet_not_implement]]): floor held 35/64, byte-identical
failing-session set, seed0006's divergence moved turn 5 (eat.c) → turn 17
(attrib.c:509 `exercise()`). Packet delivered:
`tasks/generated/port-u_init-umonnum-seed0006.yaml` (type build_tool, one
target file `js/u_init.js`, patch-apply hunks included) +
`tasks/generated/keystone-spec-seed0006-frontier.md`.

Next frontier after this lands: `exercise(attrib.c:509)`, turn 17. Gate-0
capture exists (`exercise.jsonl`). `seed0002-healer-reflection-drummer`
(independently failing, unrelated to this fix) hits the SAME C site
(`rn2(19)`/`rn2(2)` at attrib.c:509) — worth checking for a shared root
across roles before per-session ladder rounds.
