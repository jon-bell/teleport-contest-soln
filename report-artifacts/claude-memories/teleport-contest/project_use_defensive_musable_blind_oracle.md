---
name: project_use_defensive_musable_blind_oracle
description: "use_defensive (muse.c) is un-greenable — gm.m (musable: has_defense/defensive) + gt.trapx/trapy dispatch selectors are NOT captured into state_before; blind oracle, needs harness side-channel"
metadata: 
  node_type: memory
  type: project
  originSessionId: 034500cb-09e6-41a6-ac33-ca21475d8cdc
---

`use_defensive` (nethack-c/src/muse.c:795, target js/makemon.js) is a **blind-oracle
capture-schema gap**, NOT a porting defect. Fleet reported VACUOUS 3x; a full faithful
sonnet port hit 333/333 diverged; claude-lane escalation confirmed the root cause.

**Why no faithful port can pass:** use_defensive dispatches entirely on the global
`switch (gm.m.has_defense)` and reads `gm.m.defensive`, `gt.trapx`, `gt.trapy`. These
globals are set by the *caller* (`find_defensive()` runs immediately before). The
capture never snapshots the `musable gm.m` struct nor gt.trapx/trapy into `state_before`,
and NO side-channel in replay-core `loadGameFromMapstate` seeds them. Empirically, after
the bridge loads every one of the 333 records, `game.has_defense/defensive/trapx/trapy`
are all `undefined` (probe: build helpers → loadGameFromMapstate → read gstate.game).
So the switch falls to `default`→`impossible`→`return 0`, but every record's captured
return is 2 → 333/333 diverge. The current precheck() throw is only the FIRST wall;
removing it still leaves the dispatch selector uncaptured.

**Not fixable by the porter** (all fraud/unfaithful): calling the already-ported
`find_defensive(mtmp)` inside use_defensive is (a) unfaithful — C's use_defensive never
calls it, gm.m is caller-set — and (b) consumes RNG use_defensive didn't → divergence;
reading the mtmp Proxy's minvent to re-derive has_defense is a second function + RNG;
fitting has_defense per-record from the expected return is anti-scaffold-check fraud.

**DECOMPOSED 2026-07-14 (branch decomp/use_defensive-*):** instrument + packets now
exist — do NOT re-diagnose. (1) `tools/equiv-test/capture-adequacy-gate.mjs` extended
with a `musable` SIDE_CHANNEL (matches `switch (gm.m.has_defense|offense|misc)` only, so
finders aren't false-flagged); `--fn use_defensive` is RED now (musable + level_tiles
both unpopulated — the WAN_DIGGING branch reads levl[][] too), self-flips GREEN when
`rec.musable` is populated; selvar+shk canaries still PASS. (2) gap-ledger entries filed
for use_defensive + use_offensive (`missing_side_channel:musable(gm.m)`). (3) leaf-first
packets: `harness-use_defensive-musable-sidechan-001` (build channel + recapture) →
`port-gen-use_defensive-002` / `port-use_offensive-002` (gated by capture-adequacy-green).
(4) callee leaves (m_useup/obfree=161 recs objs_deleted; migrate_to_level=65 recs
fmon/migrating) derived DATA-DRIVEN from post-recapture sweep residual, not speculative.
Doc: docs/DECOMP-use_defensive.md; plan: tasks/generated/plans/subsystem-muse-use_defensive.plan.json.

**USE_OFFENSIVE DECOMPOSED 2026-07-14 (branch decomp/use_offensive-1783992143569, sibling
to the above — CONVERGED, not duplicated).** That branch's base did NOT contain the
use_defensive decomp's commits (09467219/8d3bf85b), so it re-derived the class and
deliberately matched the SAME file + reason vocab: it added a `musable` SIDE_CHANNEL to the
canonical `tools/equiv-test/capture-adequacy-gate.mjs` (match `/gm\.m\.has_(offense|defense|misc)/`,
reason `missing_side_channel:musable(gm.m)`), validated RED on use_offensive (flags BOTH
musable + levl — the MUSE_SCR_EARTH branch reads levl[][]) AND use_defensive; `--self-test`
canaries still PASS. Ledger entries realigned to that reason for use_offensive/defensive/misc.
Leaf-first packets: `harness-musable-capture-001` (build musable + level_tiles channels,
recapture) → `build-instrument-muse-coordination-001` (muse is capture-POOR: 25/28 fns
noCapture → coordination lane) → 10 callee packets (mzapwand/mbhit/mbhitm/precheck/mplayhorn/
mreadmsg/m_useup/drop_boulder_*/singular; buzz already LIVE) → re-scoped `port-gen-use_offensive-001`.
Doc: docs/DECOMP-use_offensive.md; plan: tasks/generated/plans/subsystem-muse.plan.json.
When merging both decomp branches, expect a trivial converging conflict in the gate's
SIDE_CHANNELS table (same musable entry) — take either.

**Fix = harness capture-schema change (lever 1):** add a side-channel that snapshots
the `musable gm.m` struct (has_defense int, defensive/offensive/misc as o_id refs) and
`gt.trapx/gt.trapy` into `state_before` for muse.c dispatch fns (use_defensive,
and by the same shape use_offensive/use_misc — same musable dispatch class). Then seed
them in `loadGameFromMapstate` (like seedStairsFromCapture/seedFmonFromCapture). Same
blind-oracle pattern as [[project_saving_grace_scalar_global_blind_oracle]] and the
Upolyd/u.mh blind-oracle cluster. Belongs in tasks/generated/harness-infra-gaps.json.
