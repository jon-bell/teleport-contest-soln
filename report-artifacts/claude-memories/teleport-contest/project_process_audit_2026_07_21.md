---
name: project_process_audit_2026_07_21
description: 2026-07-21 audit — Commission A recovery confirmed (37 fns/day); Commission C solved as IMPORT_SHADOW packet class (packet-target-audit.mjs); supply is now the binding constraint
metadata: 
  node_type: memory
  type: project
  originSessionId: 2d2f6bf8-29cd-40fb-adb0-bb0e07ea956c
---

Process audit 2026-07-21 (score 36/64, last verified 07-20 commit c2eb6482).

**RECOVERY CONFIRMED:** Commission A (feed un-suppression) worked — landings
5→**37 fns/day** on 07-21 (20 fleet-integrate commits) vs 5-9/day during the
07-17→07-20 collapse. porter-feed-loop RESTARTED 07-21 19:40 (old pid 1339177
predated Commission A; proposals-exclusion had crept 472→612 in one day without
per-tick `--clear-stale-proposals`). See [[project_process_audit_2026_07_20]].

**COMMISSION C SOLVED — NOT capture-conflation. The "FLIP_RED integrity bug" is
the IMPORT_SHADOW packet class:** the packet's target_js_file IMPORTS the
target_function from another module (set_utrap: packet→js/trap.js but fn owned
by js/dig.js, trap.js imports it). The porter defines the fn locally in its
candidate, dropping the import decl → integrate-batch's additive-splice guard
rejects `stale-base` DETERMINISTICALLY, forever. Lane re-dispatches (Claude
rungs), sweeps green in-worktree, emits landed=true, rejected again →
false landed=true + red-on-main = FLIP_RED. Escalations queue was 47/155 on
just 3 fns: set_utrap(18), mon_learns_traps(17), dotwoweapon(12).

**Fix (landed f968d1d8):** `tools/fleet/packet-target-audit.mjs` — classifies
pool: IMPORT_SHADOW(8, auto-retargeted with --apply), SINGLE_OWNER(27) +
MULTI_OWNER(10) report-only (owner may be a local stub — decomposer triage).
Idempotent. **Run it whenever integrate escalations show repeated stale-base
for one fn.** dotwoweapon is the OTHER class: hot-file churn (14k-line
js/cmd.js moves between candidate base and integrate) — probabilistic, not
fixed by retarget.

**Supply is now the binding constraint:** never-attempted pool drained to 0
the SAME DAY it was un-suppressed (219 refeedables consumed); retry lane
grinding 170 benched (154 held infra/mis-scoped); buildtool lane dry most of
the day ("no RED validate_cmd packets ready"). Levers: seed-lane capture
growth, harness-batch capture-gap fixes, and the 27+10 report-only mismatches.

**seed2200 frontier verdict (2 rng calls from flip, 99.9%):** first-divergence
= INPUT-DESYNC @step 63, sub-class paging-model (rule not-last), fix surface
`_topl_record_join/_topl_split_for_more` — it JOINS the tty-paging keystone
family (seed0600/0800/0368/5500/4200). Correctly parked per Commission B;
do NOT leaf-chase it. [[project_seed4200_botl_page_lag_blocking_pline_keystone]]

**EVENING RE-RUN (validated end-to-end + 2 more root causes):**
- **IMPORT_SHADOW VALIDATED:** with corrected targets, deepseek-v4-pro landed
  set_utrap 0/4 in 2m05 and mon_learns_traps 0/412 in 2m22 (first attempt after
  18/17 failed escalations). mon_learns_traps INTEGRATED (858ac0ff, floor held).
- **OPENROUTER 402 OUTAGE (07-21 ~19-20h):** credits 450.13/450 → every glm rung
  a silent noop (calls=0) that still INCR'd fleet:attempts → fake exhaustion →
  Claude-lane escalations. FIX c7896c70: symmetric glmDown() probe
  (/api/v1/credits, remaining<=\$0.05) + healthyModel glm→deepseek-v4-pro;
  refunded 402-void rungs (6 fns), FLEET_GLM_DOWN=1 force override.
  **HUMAN ACTION: top up OpenRouter** (key …f7). Until then: single-provider.
- **STALE fleet-tasks.tgz CLASS:** pods read packets from s3://nethack/fleet-tasks.tgz
  (integrate-batch re-ships it), NOT git — an edited packet doesn't reach pods
  until re-ship. packet-target-audit --apply now auto-re-ships (229b6630).
- **set_utrap floor-regression → SPARSE UPROPS root cause:** faithful set_utrap
  calls float_vs_flight → crash `uprops[LEVITATION].intrinsic` undefined —
  js/jsmain.js:111 builds hero with NO uprops table (C: zero-init
  uprops[LAST_PROP+1]); seed0314 passed only via compensation (old set_utrap
  skipped float_vs_flight). MINTED port-uprops-full-init-001 (9b35d9c2, TOP
  validate_cmd for the starved buildtool lane): gate splices the S3 green
  set_utrap candidate + replays seed0314 PS_NO_EVENTS=1; probe-verified
  RED→GREEN (~3-line init fix). After it lands: DEL
  fleet:integrate:tried:fleet:proposal:packet:set_utrap:1784665569416 to
  re-splice. LESSON: any direct ps_test_runner gate MUST set PS_NO_EVENTS=1
  (contest mode) or every session "fails" on the events channel.
- noteleport_level 67/67→5/67 (budget-exhausted; warm-start retry likely
  finishes); in_rooms 500/500 no progress → decomposer candidate.

**Open supervisor items:** 2 btclaude propose-only branches await final-judge
gating: port-stairs-count-slot-001, port-cures_stoning-searches-cluster-001
(Redis fleet:btclaude:proposal:*). UNVERIFIABLE=126 landed-proposals in
reconciler unexamined.
