---
name: project_blocking_pline_botl_schedule_instrument
description: "Issue 22 Gate-0 instrument LANDED: tools/botl-schedule-diff.mjs (subsystem blocking-pline) + shared scaffold tools/lib/keystone-instrument.mjs; makes the async blocking-pline keystone fleet-doable via monotonic matchedBotlFrames"
metadata: 
  node_type: memory
  type: project
  originSessionId: 750818fd-d28d-4eff-8f82-7ea91d761238
---

**GitHub issue 22** (blocking-pline / async-movemon interleave, tty-paging family
— the score frontier: seed4200/2200/0600/5500/0368). Supervisor lever-1
deliverable BUILT (propose-only, tools/+tasks/ only, NO js/ or frozen/ edits, zero
floor risk). The async port itself is FLEET work (DeepSeek/GLM); do NOT port it
from the supervisor.

**What landed:**
- `tools/lib/keystone-instrument.mjs` — NEW additive shared scaffold extracting the
  boilerplate every keystone instrument re-implements: `parseCStream` (flatten
  recorded `steps[].rng[]` marker stream), `runJsReplay` (independent
  gameFromSession subprocess replay, same pattern as more-pagination-diff),
  screen accessors (`readBotlHP`/`readBotlLine`/`readTopline`/`frameHasMore`),
  `monotonicMatch`, `runCanaryGate` (0/1/2 exit contract + anti-vacuity +
  positive-flag), `tripleModeMain`. Does NOT retrofit existing green instruments
  (no regression risk). Next keystone instrument = ~100 lines not ~700.
- `tools/botl-schedule-diff.mjs` — the Gate-0 instrument (first scaffold consumer).
  Per PAGED frame (topline ends `--More--`) reads displayed BOTL `HP:cur(max)` off
  status rows 22-23 from BOTH recorded C `steps[].screen` and the independent JS
  replay `getScreens()`; monotonic **matchedBotlFrames**; first divergence
  classified **PAGE-LAG-BOTL** (combat page, C HP > JS HP = the keystone) vs
  BOTL-MISMATCH-OTHER. Each frame annotated with overflow-trigger pline site +
  mdamageu-applied count (the internal hitmu ordering fact the two falsified
  snapshot heuristics couldn't see). Modes: `<session>`, `--gateability`
  (per-session page-lag readout), `--subsystem blocking-pline` (Gate-0 gate).
- Registered subsystem `blocking-pline` in `tools/lib/subsystem-instruments.mjs`
  (canaries seed0016/seed0300/seed8000 clean+non-vacuous, positive-flag seed4200).
  `instrument-first-check.mjs --subsystem blocking-pline` = PASS (exit 0).
- Fleet dispatch: `tasks/generated/keystone-spec-blocking-pline.md` (spec-injection
  w/ exact JS call chain + anchors) + `port-blocking-pline-async-movemon-001.yaml`.

**Signal proof (seed4200 ettin-mummy volley steps 636-639):** C page-HP schedule
118→114→114→107 (running HP, blocking pline); eager JS shows 107 across all
(volley applied before turn-end flush pages). Instrument fires PAGE-LAG-BOTL at
step 636, **matchedBotlFrames 46/47** — the fleet drives this to 66/66. The signal
is ENTIRELY in existing recordings (`^botl[mdamageu]`, `>bot @ mattacku(mhitu.c:935)`,
`>more @ topl.c:212`, `>pline @ hitmsg/mhitm_knockback` markers + screen rows
22-23) → NO harness change / recorder rebuild / recapture.

**Port shape (for the fleet, see spec §3):** (1) mdamageu (js/mhitu.js:129) set
`disp.botl` at the HP decrement (port mhitu.c:1904); (2) volley plines BLOCK
(await more()) with bot() on dismiss; (3) thread `await` through
hitmsg_je→hitmu_je→mattacku(volley loop js/mhitu.js:1149)→dochug→
ff_movemon_one_pass→ff_movemon_phase→the do{}while at js/allmain.js:725. Faithful
ONLY — no HP-snapshot rule (falsified, anti-scaffold-rejected). RNG byte-identical.

**FLEET FOLLOW-THROUGH (2026-07-22) — cheap keystone-porter CANNOT execute this
keystone; capability gap found.** Pushed instrument+scaffold+registry+spec+packet
to main (9cdb46c3/1c1828f3/e8748260), re-shipped fleet-tools.tgz (S3 — pods fetch
tools/ from there, not the image), ZADD fleet:keystone:priority 300 blocking-pline.
The :45 keystone-porter cron DID select blocking-pline — but `autoPickSessionUnified`
is **leaf-exact-FIRST** (instrument axis only as fallback), so because cFiles
included allmain.c, it leaf-exact-owned seed0004's UNRELATED moveloop RNG bug
(rn2(64)C vs rn2(67)JS @ js/fastforward.js:650) and drove THAT — never reached
seed4200's botl-page-lag (rngComplete → no leaf-exact → invisible to the preferred
axis). Made ZERO progress (leaf 4037→4037), budget-exhausted 607k/600k, landed:false.
ZREM'd blocking-pline from the queue to stop the per-cron budget burn.

**Two structural reasons the cheap keystone-porter is mis-suited to blocking-pline:**
(1) leaf-exact-first routing hijacks to any RNG divergence its cFiles own (shared
allmain.c is a magnet) — a screens-only keystone is only reachable when cFiles own
NO live leaf-exact divergence, which conflicts with needing allmain.c editable;
(2) editableJsModules derives edit scope as cFiles X.c→js/X.js, but the async
cascade needs js/dochug.js + js/fastforward.js (no 1:1 C file). So it's a coupled
multi-file async restructure — the claude-lane (WS5) class, per the umovement
precedent (needed claude-lane/human-in-loop even AFTER its instrument existed).
The instrument is done + gates that rung; EXECUTION lane is the open item.

**FIXED the cheap keystone-porter (2026-07-22, user chose this over claude-lane;
commit fa7dcd2e).** 3 additive OPT-IN fixes to keystone-porter.ts (defaults
unchanged for every other subsystem) — the generalizable lever for screens-only /
multi-file keystones:
1. RegistryEntry gains `selectionAxis?`/`preferSession?`/`extraJsModules?`.
   `autoPickSessionUnified`: selectionAxis:'instrument' runs the INSTRUMENT scan
   BEFORE leaf-exact (fixes the leaf-exact hijack); preferSession points at the
   clean target.
2. `editableJsModules` appends `entry.extraJsModules` (JS-only modules with no 1:1
   C file — js/dochug.js, js/fastforward.js).
3. `isRender` widened to treat `botl-schedule-diff.mjs` as a render-family lane →
   reuses the proven render machinery (rngComplete leaf-STUB so the benign trailing
   over-draw can't MISCALL-bounce it + the monotonic `v.raw.matchedRenderScreens`
   gate). botl-schedule-diff now emits `matchedRenderScreens`/`authoritativeScreens`
   aliases (:= matchedBotlFrames/comparedPages).
blocking-pline entry: selectionAxis:'instrument', preferSession:'seed4200',
extraJsModules:[js/dochug.js, js/fastforward.js].
VERIFIED via `runner.js keystone-porter --subsystem blocking-pline --dry-run`:
session=seed4200, progressAxis=render, **bounced=false**, jsTargets=[mhitu,display,
allmain,dochug,fastforward], matchedRenderScreens baseline 46/47. fleet-tools.tgz
re-shipped; ZADD fleet:keystone:priority 300 blocking-pline. The :15/:45
keystone-porter cron now DRIVES the botl-HP schedule (matchedRenderScreens 46→…)
across all 5 cascade files. Whether deepseek-v4-pro LANDS the full async cascade in
one pass is the open question; if not it rotates / escalates, but it now attempts
CORRECTLY. (Pods fetch tools/ from s3://nethack/fleet-tools.tgz — always re-ship
after a keystone-porter or registry edit.)

**LIVE RUN (22:45 cron, pod fleet-keystone-porter-29746005-vknr5):** confirmed the
fix end-to-end — priorityPick "instrument divergence found in seed4200",
progressAxis=render, leafExactBaseLeaf=MAX (leaf-stubbed, no bounce), jsTargets=all
5 cascade files, checks=2. But landed:false, budget-exhausted (35 calls, $0.056),
NO matchedRenderScreens advance — deepseek-v4-pro cannot land the coupled 5-file
async restructure in one pass (predicted hardest-class outcome; wiring correct,
MODEL capability is the limit). Set steady-state priority 120. Cheap-lane exhaustion
now DOCUMENTED across 2 runs (seed0004 mis-route pre-fix + seed4200 correct-attempt-
no-land post-fix) → qualifies for WS5 claude-lane. Next levers to LAND: (a) lever-2
inject the async-cascade spec (keystone-spec-blocking-pline.md §3) into the
keystone-porter render-axis prompt (today it gets the generic render prompt); (b)
WS5 claude-lane (capable multi-file model); (c) M-tier keystone escalation.

**LEVER-2 SPEC-INJECTION done + VERIFIED reaching the model (commit 12693833);
cheap model STILL cannot land it — genuine capability ceiling.** Added `specHint?`
to RegistryEntry + the prompt builder prepends `entry.specHint` (precedence: registry
specHint → session spec file → subsystem spec file). CRITICAL: the keystone-porter
pod fetches ONLY fleet-tools.tgz + fleet-js.tgz, NOT tasks/ (verified: /app/tasks is
the stale baked image, 181 files, missing new specs) — so a tasks/generated/*.md spec
NEVER reaches the pod; the recipe MUST ride in the registry (specHint), which ships in
fleet-tools.tgz. blocking-pline.specHint = the full PORTER DIRECTIVE (mdamageu SET_BOTL
→ block volley plines → thread await hitmsg→hitmu→mattacku→dochug→ff_movemon→moveloop).
DEFINITIVELY verified the S3 fleet-tools.tgz carries both the specHint registry AND the
injection dist (tar xzOf grep = 1/1). The cronjob pipes stdout `| tail -8`, so the
`[spec-injection]` log line is dropped — can't confirm via pod log, but confirmed by
code path (monolith `invokeSafe(agent, specPrefix+basePrompt)`, no --pipeline) + the
S3 tarball contents. 02:45 run WITH the recipe: still landed:false, 2 checks,
budget-exhausted (638k/600k — the larger prompt + thinking ate the budget), NO
matchedRenderScreens advance. **CONCLUSION: every supervisor wiring/prompt lever is
done + verified (instrument, scaffold, routing, edit-scope, drive-axis, spec-injection);
deepseek-v4-pro given the correct target + all 5 files + the render gradient + the
explicit async recipe STILL cannot advance a coupled 5-file async cascade.** This is
the model-capability ceiling (matches umovement precedent: needed claude-lane even
after its instrument). Priority set to 100 (rotation). Path to LAND: model escalation
(GLM-5.2) or WS5 claude-lane (now fully qualified: 3+ documented cheap-lane runs +
spec-injection + instrument gate).

Related: [[project_seed4200_botl_page_lag_blocking_pline_keystone]] (the diagnosis
this instrument mechanizes), [[project_seed4200_hp_damage_boundary_pacing_evidence]],
[[feedback_instruments_for_everything_goal]], [[project_umovement_keystone]] (the
precedent: keystone falls in one agent pass once its instrument exists).
