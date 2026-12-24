---
name: project_losehp_decomposed_callee_contamination_setbotl
description: losehp DECOMPOSED — sweep gated on a done(DIED) death record (callee-effect contamination) + live overfit stub missing SET_BOTL; fix=contract-scoped instrument + re-scoped leaf packet
metadata: 
  node_type: memory
  type: project
  originSessionId: cdc2660c-cb46-4c53-be0c-db7f431ed2cc
---

`losehp` (hack.c:4218) exhausted all 5 models with NO port bug. Two blockers,
now handled without capture growth:

1. **Callee-effect contamination.** 39/40 captured records are pure losehp
   arithmetic; the 40th (rec#4, seed1100 "fell into a pit", uhp=1 n=3) is the
   DEATH branch whose `state_after_diff` (objs_deleted.count/invent.count/
   fobj.count + uhp clamped 1-3=-2 → 0) is produced by `done(DIED)`, not losehp.
   The per-fn capture-replay sweep therefore could never reach 40/40 → packet
   escalated forever. Every model ported the arithmetic correctly and still
   showed a residual divergence.
2. **Overfit live stub + stale target file.** losehp LIVES in `js/dokick.js`
   (imported into cmd.js) as a kick-only stub that never calls `SET_BOTL`, so
   19/39 leaf records miss `display.botl`. Packet's `target_js_file: js/cmd.js`
   was stale → a porter would author a duplicate.

**Fix (landed on decomp/losehp branch):** new Gate-0 instrument
`tools/equiv-test/losehp-contract-diff.mjs` — contract-scoped state-diff
(asserts only losehp write-set {u.uhp,u.uhpmax,u.mh,u.mhmax,flags.botl}),
partitions 39 LEAF / 1 CALLEE(done). `--validate` self-canary GREEN now
(anti-vacuity: ≥1 botl 0→1 leaf + ≥1 uhp-decr leaf; anti-cheat: death record
must be present+attributed to done). `--js` porter gate RED now (20/39, ALL
misses = `display.botl MISSING`), flips GREEN at 39/39 on SET_BOTL wiring.
Registered `SUBSYSTEM_INSTRUMENTS.losehp`; instrument-first-check PASS.
Re-scoped `port-losehp.yaml` → port-gen-losehp-002 (target js/dokick.js, exact
SET_BOTL spec, death record scoped out, gated by the instrument). rec#4 routed
to `done(DIED)`. Residual `coverage_gap:losehp-Upolyd-branch` (no Upolyd/wail
record captured; rehumanize/maybe_wail stubs safe meanwhile) — non-blocking.

**Pattern:** superseded a 2026-07-18 rescope-lane "corpus-thin/seed-lane-deepening"
MISDIAGNOSIS. When a 0-RNG near-leaf fn diverges on exactly ONE record that
carries out-of-write-set diff fields, suspect callee-effect contamination
(a terminal callee like done/rehumanize), not corpus thinness. Contract-scope
the oracle to the fn's declared write-set and route out-of-contract fields to
the callee. See [[index_decomposed_diagnoses]]. Full detail: docs/DECOMP-losehp.md.
