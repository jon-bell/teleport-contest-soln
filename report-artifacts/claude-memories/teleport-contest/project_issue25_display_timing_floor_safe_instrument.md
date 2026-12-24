---
name: project_issue25_display_timing_floor_safe_instrument
description: "Issue 25 SOLVED: tools/display-timing-diff.mjs floor-safe Gate-0 instrument (subsystem display-timing) + --gateability dual-channel (RNG+render) neutrality readout; unblocks the tty-paging/async-movemon keystone (#22) so the port is floor-checkable per-iteration"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2132831f-35dd-4795-8d14-4f64af8160bb
---

**GitHub issue 25 (SOLVED, Phase A landed 2026-07-24 on branch
`issue25-display-timing-instrument`, commit 0a1e714f).** Supervisor lever-1
instrument-build (tools/ only; NO js/ or frozen/ edits; zero floor risk). The
enabling instrument for the tty-paging / async-movemon keystone (**#22**).

**Key reframing (verified):** `render-step-diff.mjs seed4200` ALREADY surfaces the
true frontier — `matchedRenderScreens 746/869, first divergence step 281 (TOPLINE)`,
C="What do you want to read?" (getobj PROMPT) vs JS="You begin to memorize the
runes.--More--" (RESULT), and seed4200 is **RNG-COMPLETE**. So issue-25 Part-1 (a
monotonic metric surfacing 281) was substantially already covered; the botl-schedule
instrument (#22) measures the DOWNSTREAM 636 botl page-lag. The genuinely-new,
load-bearing deliverable is **Part-2: the floor-safe all-64 dual-channel
`--gateability` readout** — nonexistent before, and exactly what sank both prior
claude-lane opus attempts (v1 seed0314 RNG, v2 seed0314 render/MAP-GLYPH), each caught
only post-hoc by a full scorer run.

**What landed:**
- `tools/display-timing-diff.mjs` (on `tools/lib/keystone-instrument.mjs`). 3 modes:
  - `<session>`: monotonic **matchedDisplayFrames** = leading nhgetch boundaries whose
    displayed-frame identity `(readTopline row0, frameHasMore, readBotlHP.hp)` agrees
    C(`steps[i].screen`) vs JS(independent `getScreens()[i]`). seed4200 → 281/282, first
    divergence step 281 class **PROMPT-VS-RESULT**. Classes: PROMPT-VS-RESULT /
    PAGE-SCHEDULE / RUNNING-VS-FINAL (combat page C hp>JS hp = the 636 signature) /
    TOPLINE-OTHER / BOTL-OTHER.
  - `--gateability [--sessions a,b,…]`: runs the FROZEN scorer across all 64 (full =
    `tools/score-parallel.mjs`; subset = per-seed `frozen/ps_test_runner.mjs
    --worker-session` with `PS_NO_EVENTS=1`), reads per-session `metrics.rngCalls`
    (RNG-neutral ⟺ matched===total) + `metrics.screens` (render-neutral), diffs vs the
    baseline passing-set, emits `{advanced, target, passingSessionsRegressed,
    regressedSessions:[{session,channel:RNG|RENDER,firstDivergence}], floorHeld}`. Exit 0
    iff floorHeld. NON-CHEATABLE (frozen scorer's own independent replay). The authoritative
    floor def is `frozen/ps_test_runner.mjs:341` `passed = rngMatched===total &&
    screenMatched===total` (PS_NO_EVENTS mode).
  - `--subsystem display-timing`: Gate-0 canary gate (seed0016/0300/8000 clean+non-vacuous,
    positive-flag seed4200 must fire PROMPT-VS-RESULT).
- `tools/reviewer/display-timing-floor.json`: baseline passing-set **36/64 @ 28cc0fd8** +
  `target.seed4200.matchedDisplayFrames=281`. Regenerate from a clean tree via score-parallel
  after any floor-moving landing.
- Registered subsystem `display-timing` in `tools/lib/subsystem-instruments.mjs` (distinct
  rootClasses display-timing/frame-timing/prompt-vs-result to avoid collision with
  blocking-pline's botl-page-lag; selectionAxis:'instrument', preferSession:'seed4200',
  extraJsModules:[js/dochug.js,js/fastforward.js], specHint = the async-cascade + floor-safe
  PORTER DIRECTIVE). `instrument-first-check.mjs --subsystem display-timing` = PASS (exit 0).

**ANTI-VACUITY PROOF (both halves pass):** clean tree `--gateability` → floorHeld:true,
passingSessionsRegressed:0 (36/36 floor sessions neutral); v2-diff-applied (scratch worktree)
`--gateability` → **BLOCKED, seed0314 RENDER @step16 JS="…<…"** (the exact MAP-GLYPH regression
that sank v2, now caught UP FRONT). Also proves v2 is non-advancing on the display-timing axis
(still 281) — it worked the wrong (downstream 636) symptom.

**Phase B (issue #22 port, "all local claude usage needed").** WS5 claude-lane porters
(local Claude, isolated worktree, propose-only, tagged [claude-lane, ladder-exhausted];
all 4 WS5 conditions met — see [[project_blocking_pline_botl_schedule_instrument]]).

**RUN 1 = DIAGNOSIS PASS (landed no code, correct STOP — instrument working as intended).**
It reframed seed4200 step 281 via the instrument: **NOT the combat/movemon spine** (v1/v2's
wrong target = the downstream 636 botl page-lag) but the **LONG-STUDY `learn`-OCCUPATION
completion-paging position.** C runs a long study SILENTLY across ~217 monster-turns (a
multi-turn occupation, like eating), so the getobj prompt persists and the completion `--More--`
fires ONE event-position later (step 282); JS runs `learn` SYNCHRONOUSLY inside the read
command's slice → always pages at post-selection → MATCHES a SHORT study (seed4200 step 321
stone-to-flesh ~12 turns) but MISMATCHES the long one. **Fix = port `learn` as a turn-by-turn
moveloop-interleaved occupation with silent (non-repainting) study turns** (model on
`eat_occupation_turn` js/allmain.js ~794; convert js/read.js `study_book`/`study_book_learn`
~:749/:772 + js/spell.js `learn`; C ref spell.c study_book occupation setup). **FLOOR-SAFE BY
CONSTRUCTION:** only seed0500+seed4200 execute `learn`, both non-passing — the learn driver can
be restructured freely; `--gateability` is the mechanical arbiter. **Canary:** matchedDisplayFrames
must climb PAST step 321 (short study must keep paging) — a blanket page-suppression is WRONG.

**RUN 2 = FALSIFIED run-1's recipe with C event-log evidence (landed no code, correct STOP).**
seed4200 runs **17 spellbook studies**; only **2 LINGER** the getobj prompt (turn-undead@281,
cone-of-cold@600), **15 show BEGIN-MORE** (incl. the short stone-to-flesh@321 canary). FALSIFIED
discriminators — DO NOT retry: (1) **turn count** — polymorph@166 and turn-undead@281 have
IDENTICAL delay(-48)/turns(49) but OPPOSITE display; (2) **"make study turns silent"** — study
turns are ALREADY more=0 in C; (3) **Fast/banking** — all studies run umv=12. **TRUE
discriminator:** whether the completion pline+more() (`learn`, spell.c:435) lands in the SAME
recorder-step as the begin pline (`study_book`, spell.c:633) → BEGIN-MORE, or SPILLS into the next
key's step → LINGER. For undead@281 the 281→282 boundary splits **MID-mattacku** (3 turns before
the study completes) — so the boundary is set by the **async-movemon/nhgetch/recorder interleave,
NOT study logic**. This is the SAME umovement/movemon coupling that floor-regressed v1/v2 (see
[[project_claude_lane_blocking_pline_floor_coupling]]). The faithful fix = drive `learn`
(js/allmain.js:1363) as a moveloop_core-interleaved occupation (model eat_occupation_turn
js/allmain.js:831) so recorder-step boundaries fall where C's do.

**CONVERGED VERDICT (2 diagnosis passes): this is the "needs-its-instrument" pattern
(umovement/g.moves precedent).** The display-timing gate is necessary but NOT sufficient — the
port needs a further **step-boundary-attribution Gate-0 instrument**: per study, does the
completion more() land in the book-keystroke's recorder-step vs the next, scored across all 17
studies as pass/fail (the `gmoves-convention-diff --gateability` analogue). Build THAT (lever-1),
then the async-movemon `learn` restructure is a red→green drive gated by BOTH it and
`--gateability`. **specHint corrected (commit dbbe8dfc)** to STATUS: not-yet-cheap-fleet-portable
+ the falsified-discriminators warning + the required-next-instrument spec — display-timing is a
DIAGNOSIS lever, NOT a dispatchable packet, until the attribution instrument exists. (NOT ZADD'd
to fleet:keystone:priority + fleet-tools.tgz NOT re-shipped → the cheap fleet won't burn budget on
it. The v2 combat-spine diff works the WRONG root — do not re-apply for the 281 flip.)

**RUN 3 = CONVERGED FINAL DIAGNOSIS (landed no code, correct STOP). Three claude-lane runs now
agree.** Decisive new facts: (1) the recorder is **nhgetch-only** (harness/win_shim.c:852
nmx_emit_screen fires only in shim_replay_getch, mirrors JS _preNhgetchHook) — the frame IS
reproducible; it's a boundary-ALIGNMENT issue, not uncapturable. (2) studies #2 (JS-correct
BEGIN-MORE) and #5 (JS-wrong) are **study-side IDENTICAL** (same delay −48/49 turns/keystrokes/
messages/getobj) — the ONLY difference is external monster world-state shifting #5's completion
pline into the NEXT recorder-slice ⇒ **no study-side or getobj lever exists**. (3) the 130-vs-281
asymmetry EXPLAINED: study #1 is LINGER-**masked-by-combat** (monster combat overflows the topline
and pages begin-More in-slice anyway, so JS reproduces it accidentally); #5/#12 are LINGER-**no-
combat** (C shows the prompt, JS shows begin-More). (4) the ONLY faithful fix = reproduce C's
per-nhgetch recorder-slice partitioning of the movemon passes, i.e. make the movemon/**mattacku**
pline at slice 281→282 BLOCK (clear the pending topline via an nhgetch) at C's instant — the
async-movemon spine change that floor-regressed v1 (seed0314 RNG) / v2 (seed0314 render).

**KEY META-POINT:** across 5 total attempts (2 opus v1/v2 + 3 claude-lane) NO ONE has actually
ATTEMPTED the async-spine change WITH the #25 --gateability instrument as an iteration guide —
v1/v2 flew blind (pre-instrument); runs 1-3 DIAGNOSED (my STOP framing made them risk-averse). The
instrument was built to make this attempt SAFE (catch+revert seed0314 regressions up front). So the
untried path is an AGGRESSIVE ATTEMPT: seed with v2's RNG-neutral spine plumbing + RUN 3's exact
intervention point (mattacku pline block @ slice 281→282), climb --study-attribution past #5 while
--gateability keeps seed0314 neutral; failing floor-safe is fine, landing a regression is not. This
is the umovement precedent ("keystone falls in one pass once its instrument mechanizes the
judgment") — now testable. If this attempt ALSO can't land, the next lever is a finer per-movemon-
pass coupling diagnostic (which pline@which pass) or shelving #22's port for a dedicated effort.
specHint updated with the intervention point. seed4200 is the highest-score-ceiling frontier
(#22 = seed4200/2200/0600/5500/0368).

**RUN 4 = THE ATTEMPT → PORT SHELVED (definitive; 6 passes converged).** First run to make CONCRETE
edits + measure each vs the instruments: (1) v2 async spine → seed0314 RENDER regression + no #5
advance; (2) frozen-getobj-prompt fix → advances #5/#12 but BREAKS same-step #1-#11
(matchedStudyAttributions 5→2). PROVEN root: study #2 (same-step, correct) and #5 (spill, target)
are IDENTICAL in EVERY JS-observable game-state (both 50 occupation turns, 1 more() page, 1
intra-occupation pline, byte-identical C event window around learn/spell.c:435). The delta is a pure
**C-recorder tty-flush timing artifact** (post-more toplin capture tagged at step vs step+1, driven
by movemon interleave) — NO discrete JS-game-state signal distinguishes them ⇒ **NO gateable
shortcut**; only a fully-faithful async-movemon spine (couples/regresses seed0314) can do it. SHELVED
as umovement-class (dedicated multi-pass async-spine effort only, NOT a packet). specHint→SHELVED
(commit 230dcc1e); GitHub issue #22 definitive-verdict comment posted. The #25 instrument's value:
it PROVED the keystone ungateable-by-shortcut + floor-coupled, saving the porter-hours 6 blind
attempts kept burning — a valuable NEGATIVE result.

**SESSION-END STATE (loop "drive the machine forward"):** #25 SOLVED+landed; #24 partial landed
(hmon thrown 0→6/60, floor 36 intact, remainder→mon_death+P_SKILL); #22 shelved. Cheap fleet
HEALTHY (fleet-integrate leaf ports landing, sweep diverged=0 — not stalled). Remaining keystones
(#23 mthrowu, mon_death, #24 P_SKILL) are HARNESS-CAPTURE-GATED. Highest-value systemic lever =
harness-batch-queue top batch: **82-fn recapture** (one recorder recapture unblocks 82 fns for the
fleet). Next: harness-unpark that batch (standing autonomous auth).

**Follow-through if routing via the cheap keystone-porter later:** widen keystone-porter.ts
`isRender` to treat `display-timing-diff.mjs` as render-family (like botl-schedule-diff), ZADD
`fleet:keystone:priority` display-timing, re-ship `s3://nethack/fleet-tools.tgz` (pods fetch
tools/ from S3, not git). Not required for the claude-lane path (drives the CLI directly).

Related: [[project_blocking_pline_botl_schedule_instrument]] (#22 downstream instrument),
[[project_claude_lane_blocking_pline_floor_coupling]] (the 07-23 opus floor-regression evidence
this instrument mechanizes), [[project_seed4200_botl_page_lag_blocking_pline_keystone]],
[[feedback_structural_faithfulness_gate]], [[feedback_instruments_for_everything_goal]].
