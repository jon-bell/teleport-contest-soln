---
name: fleet-run-failure-signatures
description: "Two fleet-porter failure signatures + their one-line diagnoses — yaml-field-dropped-by-parser (prompt lacks injected spec) and token-budget starvation (candidate non-null, checks:0, prompt≈budget)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 8b0e400e-951f-4eb9-a885-197696de5d13
---

Two systematic fleet-run failure classes diagnosed 2026-07-13, both looked like
"cheap model can't do it" but were harness bugs:

1. **Yaml field dropped by the pod parser.** Injecting a new field into
   `tasks/generated/port-*.yaml` (e.g. `porting_recipe`, bd052aed) does NOTHING
   unless the pod-side parser (`tools/fleet/src/roles/packet-porter.ts
   parsePacket`) is extended to read it AND fleet-tools.tgz is re-shipped.
   Diagnosis: grep the run's `trajectory.jsonl` for the injected text — 0 hits =
   the model never saw it. 5 use_camera attempts bounced this way. Fixed
   1afadfe1 (recipe → prompt + read_packet).

2. **Token-budget starvation.** Signature: `candidate` non-null, `checks: 0`,
   prompt tokens ≈ the lane's `totalTokens` limit. The model was working fine
   and died before its first validation. All 17 sp_lev handler-wave-2
   build-tool-porter runs (2026-07-08) failed EXACTLY this way at 700K on
   two-fn ports into the ~6k-line js/sp_lev.js. Raised to 1.6M (658f013c) —
   runs cost ~$0.05 at deepseek cache-hit prices, so tokens were the wrong
   thing to ration.

**Why:** before concluding a packet class is too hard for the cheap fleet (and
escalating up the ladder or to WS5), check these two signatures in the run
artifacts (`/tmp/fleet/out/packet-*/packet-porter.json` + `trajectory.jsonl`,
or S3 `fleet-out/`).

**How to apply:** any "N attempts, all bounced, candidate:null or checks:0"
pattern → pull one trajectory and check (a) injected spec text present in
prompt? (b) prompt tokens vs lane budget. Related: [[breadth-coverage-blocked-seed-corpus]],
[[fleet-models-deepseek-glm-only]].

3. **Cold-run candidate-view gaslighting (FIXED 77c41d92, 2026-07-14).** On COLD
   packet-porter runs (warm-start prior discarded), `read_file`/`search` showed the
   PRISTINE repo file while `apply_edit` mutated the candidate — the model's edits
   "vanished" on re-read, it re-applied blind, duplicated top-level decls, and both
   check_patch calls bounced at the ESM syntax pre-check. **Signature:** checks≈2 +
   "oldText not found" loops in trajectory + duplicate-decl syntax errors + trajectory
   text like "maybe it's working on a different copy" + final==baseline
   (`baselineSkip:export_missing` echoed as final, recordsRun:0). Hit mtele_trap ×2 +
   mlevel_tele_trap; decl-dense anchor regions (fresh landings nearby, e.g. rloc_to)
   make it likelier. Fix = candidateViewResolve (reads follow the candidate once it
   exists, cold AND warm) + actionable module-load error surfacing + js/const.js in
   readable HELPERS. Same latent class fixed in keystone-porter. Two-sided:
   candidate-view.test.mjs 4/4. CAUTION attached to mtele_trap: empty stub diverges
   only 1/380 — thin against lazy ports; keep strength/anti-cheat gates on when it lands.

4. **printf-pline topline class (unmul 36→33, dochat sibling; FIXED 1475853a).**
   C's `pline("%s", msg)` transliterated as `pline('%s', msg)` renders a literal
   %s on the topline — component oracle asserts rng/state/return but NOT screens;
   the contest gate diffs screens. 85/550 packets have printf-pline C bodies.
   **Signature:** component-green + floor regression + flipped sessions show
   literal format specifiers in screen diffs. Guard = LIVE-CONTEXT rule 4 +
   live-canary-smoke fallback (2 shortest + 2 LONGEST baseline-passing sessions —
   the longest sessions catch main-loop-adjacent fns; shortest-only never RED).
   ALSO: unmul's dispatch_hint had INDUCED oracle-fitting (fabricated rn2 draws +
   u.uac freezing) — recipes that misread capture artifacts poison every rung;
   LIVE-CONTEXT rule 5 = never fabricate draws, report next_focus instead.

5. **Silent budget death at totalTokens (mlevel checks:0; FIXED 1475853a).**
   SDK ends the loop gracefully at the cumulative limit mid-tool-call, no error
   recorded — reads as "model can't" but is starvation. mlevel burned 58/72 turns
   searching for `control_teleport`, a NON-EXPORTED LOCAL in js/eat.js binned as
   calls_macro_or_libc (packet never surfaced it). **Signature:** checks:0 +
   no skip call + trajectory token sum ≈ the lane limit + cost tiny/cache-hit.
   Fixes: resolveUnlistedCallees() at prompt build (294/550 packets have ≥1
   non-exported-local callee!), limits 1.6M→4M (turn cap binds first),
   budget-exhausted now recorded in result error for retry-triage. Historical
   "checks:0 no error" bounces near 1.6M should be re-read as budget-death.
