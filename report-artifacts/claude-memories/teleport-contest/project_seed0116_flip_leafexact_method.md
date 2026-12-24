---
name: project_seed0116_flip_leafexact_method
description: 2026-06-24 — FIRST floor move past 34 (→35/64). seed0116 fully converted (turn 3 → PASS) via 8 leaf-exact faithful ports. The method works end-to-end on the hardest class, but it was OPUS-driven, not the cheap cluster — instruments repeatedly MISATTRIBUTED.
metadata:
  node_type: memory
  type: project
  originSessionId: d750d7d1-4423-4860-8e2b-cb41750b656b
---

**THE FIRST FLOOR MOVE (2026-06-24): 34 → 35/64.** seed0116 (wizard-wear-shop, a
hero-position-cascade per the rootClass scan) was fully converted from a turn-3 divergence to
PASS over **8 gated, C-faithful ports in one session**, each found by the LEAF-EXACT method:
1. `do_wear` canwearobj already-worn reject (turn 3→9) — 54eda2e1
2. `dopay` ECMD_OK→context.move=0 (turn 9→13) — 967df336
3. `wizcmds` assigninvlet (lastinvnr) on the wish path (leaf 6074→6080) — 38b9a142
4. `zap_dig()` ported (was a TODO stub) (turn 13→18) — cf4454e4
5. `move_special`+`shk_move`+`after_shk_move` ported (were stubs) (turn 18→23) — 7b37c6be
6. wizard force-prayer branch → **RNG-COMPLETE** 6529/6529 (turn 23) — 2afad9a8
7. getobj W/P prompt render + ring/takeoff msgs + CLOAK_OF_MAGIC_RESISTANCE oc_delay 1→0 data
   fix (screens 101→105/106) — 61756e44
8. `adjalign`+`set_malign` alignment-record (step-105 prayer "pleased" vs "satisfied",
   record 0→5 at the kobold kill) → **seed0116 PASSES** — 711a100b

**LOAD-BEARING GENERALIZABLE FINDING — the deep "keystone" was a MYTH.** What the rootClass scan
called a hero-position-cascade (the project's feared hardest class) dissolved into 8 LOCALIZED
faithful ports: 3 unported stubs (zap_dig, move_special, shk_move), 2 missing wires
(canwearobj reject, dopay context.move), a missing branch (force-prayer), a missing global
(u.ualign.record), a prompt-render gap. NONE was a broad migration. EVERY ONE had its
root MISATTRIBUTED by the instruments: cascade-localize mis-pinned the moveloop interleave
(twice); the subsystem labels pointed at the wrong file; "off-by-one" was a stub; "objnam
rnd_otyp" was wizcmds invlet. See [[project_cascade_localize_deep_cascade_method]]. The
discipline that WORKED, every time: (a) run `tools/first-divergence.mjs <s> --json` for the
leaf-exact divergence and TRUST it over any instrument's attribution (Cardinal Rule 3); (b) READ
the actual C fn + JS port at that exact site; (c) recognize unported stubs → port the whole C fn
faithfully, RNG-in-order, TODO-mark off-corpus branches WITHOUT mis-consuming RNG (early-return);
(d) follow the divergence UPSTREAM to its real (often different-file) root; (e) gate on leaf-exact
ADVANCE + floor (frozen score.sh / score-parallel) + depth-control-vs-clean-main, not the
gameable instrument-clean. A faithful port makes JS match C → CAN'T regress the passing set (the
adjalign de-risking insight: DROPPED none, ADDED seed0116).

**THE COST / APPROACH FINDING (honest):** this conversion was **~100% OPUS-driven** (~13 dispatched
worktree agents) — the cheap in-cluster DeepSeek fleet landed **ZERO** conversions this session
(kp-shallow bounced; the self-triage loop diagnoses but doesn't auto-port). The deep leaf-exact
roots needed Opus-tier reasoning (correcting instrument misattributions, recognizing stubs). This
DEVIATES from [[feedback_supervise_fleet_not_implement]] ("rely on the cheap cluster"). User
decision (2026-06-24): **INVEST IN THE CLUSTER HARNESS** — port the leaf-exact discipline above
into the cheap keystone-porter (tools/fleet/src/roles/keystone-porter.ts: add a first_divergence
tool as the PRIMARY signal over the misattributing subsystem instrument, widen read scope to the
leaf-exact C+JS sites, prompt the trust-leaf-exact/read-code/recognize-stubs/follow-upstream
discipline, gate on leaf-advance). OPEN QUESTION being tested: can DeepSeek do leaf-exact deep
porting WITH the discipline+tools, or do deep roots need Opus reasoning regardless? Also still
open: the self-triage loop ([[project_cascade_localize_deep_cascade_method]]) produces genuine
v4-pro diagnoses but SEAM-2 escalates them (Gate-0: un-instrumented subsystems) rather than
auto-porting — 43 escalations queued. seed0800 has a bounded 45s sp_lev-hang (the ^V fakewiz2
loader, a separate large blocker; the dopay context.move=0 exposed an unguarded moveloop spin).
