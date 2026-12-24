---
name: project_process_audit_2026_07_20
description: 2026-07-20 process audit — output collapsed to 1-5 js-landings/day while orchestration machinery + diagnosis churn exploded; 3 root causes + FLIP_RED integrity bug
metadata: 
  node_type: memory
  type: project
  originSessionId: 5fb56e60-baf3-487d-bec3-a8c80029ee64
---

Process audit 2026-07-20 (score 36/64, flat). The platform has **inverted**:
orchestration machinery and diagnosis churn now dominate; actual score-bearing
output has collapsed. Evidence:

- **Output collapse:** js-file-touches/day from `fleet-integrate` commits: 75
  (07-14) → 41 → 21 → **3 → 3 → 1 → 5** (07-20). ~95% drop. Plan doc itself:
  P1 "18/day and falling", P2 "1/day at best, each flip heavy supervisor diag."
- **Churn dominates:** commit-type mix (last 200) rescope=44, fleet-intake=26,
  fleet-priorities=21, decomp=19 vs **fleet-integrate=15**. ~7:1 diagnosis:landing.
  Memory index is wall-to-wall MIS_SCOPED / BLIND-ORACLE / DECOMPOSED / stale-re-mint.
- **~12 concurrent loops** running (porter-feed, buildtool-feed, claude-lane,
  decomposer-lane, rescope-lane, instrument-commission, oracle-strength-cadence,
  seed-lane, tracer-walk, wsi-merge, integrate-batch, retry-wave).

**CONFIRMED ROOT CAUSE (sharper than the 3-cause framing below):** `next-wave.mjs:84`
excludes any fn with a `fleet:proposal:packet:*` marker regardless of whether the
branch integrated. **705 proposals made, ~351 landed** (reconcile-exhaustion) → ~350
red-on-main fns carry a STALE proposal marker; next-wave reports "pool fully drained"
while **219 red-on-main-WITH-capture fns (121 with packets: mkobj/mkgold/mpickobj/
find_defensive/feel_location/record_price_quote, all 500/500 diverged in mklev/makemon/
shk)** sit SUPPRESSED. The proposal-exclusion is never reconciled vs ground truth. NOT
hard residue. Tools built: `gc-stale-packets.mjs` (retired 370), `refeedable-portable-red.mjs`
(the 219-fn worklist → tasks/generated/refeedable-portable-red.json). FIX = Commission A
in docs/PROCESS-AUDIT-2026-07-20.md: make reconcile-exhaustion DEL the stale proposal KEY
for red/missing-on-main fns (it already computes FLIP_RED, only flips the HField, not the
key next-wave scans). Owner=supervisor (next-wave is feed-critical, canary before hot-edit).

**STATUS 2026-07-21: Commissions A + B LANDED (committed main).**
- **A (0e58081e) — un-suppress feed.** reconcile-exhaustion.mjs gained pass 2b
  `--clear-stale-proposals` (shouldClearProposal, unit-tested): archives+DELs
  fleet:proposal:packet:* keys for fns FLIP_RED/FLIP_MISSING + >6h old so next-wave
  stops excluding them. APPLIED once → **236 fns un-suppressed**, next-wave
  proposals-exclusion 705→472, "**10 selected, 157 never-attempted**" (was "pool fully
  drained"). Wired into porter-feed-loop.sh for durability — **ACTIVATION: the running
  porter-feed-loop (pid 1339177) has the OLD script; needs a clean restart to run the
  flag each tick (one-shot already applied, so no urgency).**
- **B (d4ae1230) — keystone stop-condition.** rescope-policy KEYSTONE_ROOTCLASSES=
  {interleave-hero-lag}; decideRescope routes that rootClass (umovement moveloop
  keystone, root js/allmain.js) to TRUE_RESIDUE (park+7d cooldown) instead of
  MIS_SCOPED leaf-remint. Live lane runs PHASE2=1 so this stops ACTIVE leaf-chase churn.
- Also DONE: gc-stale-packets (370 retired), refeedable-portable-red.mjs worklist.
- **C (FLIP_RED) SOLVED 2026-07-21** — NOT capture-conflation: IMPORT_SHADOW
  packet class (target file imports the fn → deterministic stale-base reject
  loop). See [[project_process_audit_2026_07_21]]; fix = packet-target-audit.mjs.

**Three contributing causes:**
1. **Stale packet pool.** 888 port-*.yaml; **42% target a fn already green-on-main**.
   FIXED: gc-stale-packets.mjs retired 370 → tasks/generated/retired-stale/ (git mv,
   reversible; curated guard excludes TOP/seedNNNN). See [[project_decomp_redispatch_stale_selectable_packet]].
2. **Keystone-residue → Opus escalation waste.** buildtool-feed full history:
   **264 porter launches → 10 landed:true (3.8%)**, incl **91 expensive local-Claude
   (Sonnet/Opus) escalations** + 19 "no diff/no edits". The Claude rungs are spent
   overwhelmingly on **tty-paging (seed0800/0600/0368/5500) + seed4200** packets —
   all diagnosed in memory as async-blocking-pline KEYSTONES that CANNOT land as
   single packets. WS5's 4-condition gate exists in comments but the loop
   auto-escalates keystone residue to Opus anyway (2× each, across -001/-rescoped
   variants). FIX (lever 3): park keystone-class packets OUT of the buildtool-feed
   selector so they stop burning escalations. See [[project_seed4200_botl_page_lag_blocking_pline_keystone]].
3. **Supply-starved feed.** buildtool-feed idle 73/344 checks; dry all night 07-20
   ("no RED validate_cmd packets ready"). Once stale+keystone residue is removed,
   real feedable supply is low → the true lever is SUPPLY (seed/capture coverage),
   not more orchestration lanes.

**Integrity bug (reconciler caught it):** proposals landed=true checked=3921,
OK=346, **FLIP_RED=2** — `set_utrap` (4/4 diverged on main) and `mon_learns_traps`
(96/412 diverged) are marked landed=true but are RED on main. False-landings /
regressions. Reconciler flags but does not auto-revert. Verify + fix.

**Meta-lesson:** this is the CLAUDE.md failure mode inverted — "if the agents are
doing more diagnosing than porting, the system is broken." The fix is NOT another
lane; it is GC the stale pool, park the keystones, and grow supply. Prior audits:
[[project_process_audit_2026_07_17]], [[project_process_audit_2026_07_16_fixes]].
Don't relitigate "plateau = hard residue" as an excuse — [[project_fleet_plateau_hard_residue]].
