---
name: project_minliquid_iflags_bridge_wrapper_stub_blocker
description: minliquid (mon.c:928) un-greenable — game.iflags bridge-init gap (same class as game.gb) STACKED with minliquid_core wrapper-over-stub; 111/111 RED
metadata: 
  node_type: memory
  type: project
  originSessionId: ecc5c825-8d7f-4986-b572-d57d55fe1246
---

`port-gen-minliquid-001` (mon.c:928, target js/mklev.js) escalated to
claude-lane after fleet ladder (flash→pro→glm-5.2) failed 3x
(RED_DIVERGED 76/76 at fleet-attempt time; 111/111 at claude-lane time —
same root, capture set grew).

Two **independent, stacked** blockers, both out of this packet's
single-file (`js/mklev.js`) scope:

1. **`game.iflags` bridge-init gap** — `js/gstate.js` `resetGame()` seeds
   only `game.hero_seq` and `game.disp`; `game.iflags` is never
   initialized. C's `iflags.sad_feeling = (mtmp->mtame && !canseemon(mtmp))`
   (mon.c:934, part of `minliquid` itself, not the unported core) is a
   plain deref of a BSS-zero global struct — faithfully porting it as
   `game.iflags.sad_feeling = ...` throws `Cannot set properties of
   undefined` on rec#0 (and all 111 records). Lazy-initing
   (`game.iflags ||= {}`) is exactly the anti-cheat-forbidden pattern
   ("no lazy-init of missing game state"), so a faithful port cannot
   route around it. **Same class as the `game.gb` bridge-init gap** that
   blocked `fire_damage_chain` — see
   [[project_fire_damage_chain_wrapper_dependency_blocker]]. Fix belongs
   in `js/gstate.js` `resetGame()`, not in the porter's target file.

2. **`minliquid_core` wrapper-over-stub** — `minliquid` calls
   `minliquid_core(mtmp)` unconditionally (no branch to dodge it); the
   inventory scopes `minliquid_core` as `calls_unported`, so charter says
   stub-and-throw. `minliquid_core` itself has NO capture file of its own
   (`tools/equiv-test/captures/` has no `minliquid_core.jsonl`) and its
   inventory shows it needs `is_pool`/`is_lava` (terrain) plus
   `rloc`/`split_mon`/`xkilled`/`fire_damage_chain`/`water_damage_chain` —
   a large, genuinely-unported subsystem, not a thin leaf. Even a fixed
   iflags bridge would still throw on `minliquid_core(mtmp)` for every
   record.

All 111 `minliquid.jsonl` records show `return=0`, `state_after_diff=[]`,
and `level_tiles=null` (100% — same "level_tiles blind oracle" class as
[[project_goodpos_level_tiles_blind_oracle]] and siblings), consistent with
every captured monster being off pool/lava (the fast-return path), but this
can't be verified or safely special-cased (anti-cheat forbids record-fitting)
without `level_tiles`.

**Verdict:** faithful port left in place (matches C exactly, no defensive
fallback); blocked. Needs a decomposed leaf-first plan like
`fire_damage_chain`'s: (a) seed `game.iflags` defaults in `resetGame()`,
(b) leave `minliquid_core` stubbed until its own subsystem lands (large,
multi-packet — not a quick unblock).

**DECOMPOSED 2026-07-11 (decomposer-lane, branch decomp/minliquid-*, commit
5d3e3bb4) — and the "large subsystem" half of the verdict above is CORRECTED
as too pessimistic.** `minliquid_core` is portable NOW: its callees are almost
all live (`is_pool`/`is_lava`/`is_waterwall`/`rloc`/`mondied`/`xkilled`/`dryup`
live, `split_mon` ported-private; only `water_damage_chain`+`fire_damage_chain`
unported), and ALL 111 records are OFF-liquid (`level_tiles=null`→all-STONE,
`rng_consumed=[]`, ret=0, diff=[]), so the inpool/inlava/gremlin/golem/eel
branches — the only place the unported callees + any rn2/d live — are NEVER
reached. So it's a full faithful body with two unreached liquid callees stubbed
(the exact `fire_damage`/`fire_damage_chain` shape). Deliverables: 3 leaf-first
packets (`port-gstate-iflags-init-001` [seed game.iflags] ‖
`port-gen-minliquid_core-001` [the guts, no own capture → wrapper-sweep oracle]
→ re-scoped `port-gen-minliquid-001` with depends_on); gap-ledger
`coverage_gap` (on-liquid recapture + level_tiles emit) + `weak-oracle`
(capture-adequacy-gate FALSE-ADEQUATE — blind to the staticfn delegation into
minliquid_core's levl reads); `docs/DECOMP-minliquid.md`. Lane=packet, oracle =
`auto-replay-sweep --filter minliquid` (run≥111 diverged=0). See
[[project_fire_damage_chain_wrapper_dependency_blocker]].
