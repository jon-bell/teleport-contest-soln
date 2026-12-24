---
name: project_moveloop_keystone
description: moveloop_core/fastforward TURN ACCOUNTING is the keystone root behind the
metadata: 
  node_type: memory
  type: project
  originSessionId: a37d90ee-94d1-4d2d-9c2b-1302d1b51d11
---

Investigation 2026-05-28 (orchestrator session) of the two closest-to-PASS
sessions converged on one keystone: **the per-turn accounting in
`js/allmain.js moveloop_core` + `js/fastforward.js`**.

- **seed1900-wizard-quaff-zap** (gap 23): NOT a missing zapyourself port
  (dozap/zapyourself correct in isolation). JS emits an EXTRA fastforward
  per-turn block (distfleeck `rn2(5)`) where C runs the `dozap` command —
  a turn double-count when a turn-consuming command is followed by
  getobj/getdir sub-prompts. Fix-existing in fastforward/moveloop gating.
- This is the **mirror image** of the bug-board #1 `distfleeck` cluster
  (14 sessions): there JS fires `rn2(12)` where C fires distfleeck `rn2(5)`.
  Same wrong-turn firing → one root unifies ~15 sessions.
- **seed0077-rogue-chargen** (gap 23): NOT a missing monster (fmon roster
  correct). JS never advances past moves=1 because the player applies a
  lock-pick and JS has **NO occupation machinery** — `doapply` is a stub;
  no pick_lock/picklock/set_occupation; moveloop has no `go.occupation`
  driver (C allmain.c:543). Latent occupation cluster ~17 sessions
  (0002-4200). port_function, multi-file coupled, ONE task.

**Run-commands also fold in (found 2026-05-28 Round 2):** uppercase vi-key run
commands `H/J/K/L/Y/U/B/N` (C `cmd_runth`/`do_run`) are UNIMPLEMENTED in
js/cmd.js — they fall through to unknown-command (context.move=0), so the
hero takes a turn at the wrong step and downstream pet code (dog_move/dog_goal)
reads the wrong hero position. A Sonnet porter implemented them and got +16 on
seed0004 but **−8 regression on seed0060** from the SAME per-turn-block timing
(context.move=1 shifts g.moves; welcome-message nhgetch/pline_with_more
alignment). So run-commands CANNOT be ported correctly until the
turn-accounting is fixed — it is part of this keystone. (dog_move seed0004 is
this class — bounced; dog_goal seed0005 is a SEPARATE genuine-local branch bug,
not this keystone.)

**ROOT CONFIRMED 2026-05-28 (Opus keystone diagnosis):** seed1900's per-turn
double-count is the **space key**. With `rest_on_space=Off` (corpus default),
C routes top-level space through `bad_command` (cmd.c:4502 — context.move=0,
prints "Unknown command ' '."); JS js/cmd.js (`else if (ch===' ')` ~line 2083)
wrongly sets context.move=1 (treats space as wait) → fires a spurious per-turn
block (distfleeck) before the next command. C-faithful fix (space→bad_command
unless flags.rest_on_space→donull) advances seed1900 +5, RNG matches C tail
completely. **The "distfleeck = mfndpos cnt 6-vs-8" framing is SUPERSEDED** —
distfleeck fires on the WRONG TURN, it's not a neighbor-count bug.
BUT the space fix alone causes **8 regressions** (seed0060 −8, seed0361-0367,
seed0362 −207): in those sessions spaces are `--More--`/welcome/level-up
dismissals that should be consumed INSIDE the command via nhgetch/more() but
LEAK to rhack; the old wrong move=1 coincidentally RNG-matched C there.
**NEW BLOCKER (do FIRST):** fix the `--More--`/welcome-message space-leak —
(1) welcome "Hello X, welcome to NetHack!" pline must more()/consume its space
(allmain.c newgame / js/allmain.js); (2) `#levelchange`/`pluslvl` loop
(js/wizcmds.js:105 → js/exper.js:273) must consume one space per level-up
--More-- so none leak. THEN land the space fix in js/cmd.js. Also coupled:
moves++ timing (C increments at TOP of moveloop_core allmain.c:295 before rhack;
JS increments AFTER rhack js/allmain.js:337).

**REFINED 2026-05-29 (2nd Opus keystone attempt, clean-stopped):** The space
fix is C-faithful and yields seed1900 +5, seed0005 +49, seed0314 +51 — but it
shifts global turn-parity and exposes a PRE-EXISTING per-turn divergence in
`js/fastforward.js` (the per-turn monster-RNG stub, lines ~75-259:
mcalcmove/dochug/distfleeck rn2(13);rn2(12);…rn2(5)) ONE TURN EARLIER → 7
cascade regressions (seed0361-0367, seed0362 −207). So space CANNOT land alone.
The coupling point is **moves++ timing**: C increments `svm.moves++` at the TOP
of moveloop_core (allmain.c:295) BEFORE rhack; JS increments AFTER
(js/allmain.js ~337). Reconciling that is what lets the per-turn block fire on
the correct turn under move=0 semantics. Also REFINED: the welcome `--More--`
is **tutorial-gated** — C welcome() is a plain pline (no more()); a dismissing
space is consumed only when ask_do_tutorial() runs (its menu flush eats the
topline). Fix = gate welcome's pline_with_more on
`willAskTutorial = !g.tutorial_set_in_config && !chargenIncomplete`. pluslvl
already consumes its spaces correctly — NOT the blocker.
**MUST land as ONE fused coupled change** (strict-gate the union). The validated
welcome conditional + space bad_command fix are drop-ins (handoff §4); predicted
payoff seed1900 +5, seed0005 +49, seed0314 +51, + distfleeck-14.

**3rd attempt 2026-05-29 — moves++ DISPROVEN, real coupling root found:**
- **moves++ timing is NOT the fix.** Implementing it (increment at top of
  moveloop_core before rhack, per C allmain.c:295) was CATASTROPHIC: 35
  regressions, PASS 7→3. C's seer/clairvoyance check (allmain.c:464) uses the
  post-increment `moves`, but JS's seer logic + `seer_turn` baseline are
  calibrated to the pre-increment value; flipping shifts rn1(31,15) scheduling
  by a turn across ~35 sessions. DROP the moves++ idea unless a future
  divergence shows a genuine moves-VALUE mismatch.
- **REAL coupling root: unported armor commands T/W/P.** The 7 regressors
  (seed0361-0367, all playmode:debug quest sessions) regress because the
  C-faithful space→move=0 fix un-masks a pre-existing hole: js/cmd.js rhack has
  NO handlers for 'T' (dotakeoff), 'W' (dowear), 'P' (doputon) — they fall to
  bad_command (move=0), but C consumes a turn (move=1) and fires the next
  per-turn block (C cmd.c:2478/2557/2560 → do_wear.c:1834/2433/2455). The old
  wrong space→move=1 coincidentally re-aligned turn-parity past these holes.
  js/do_wear.js exists but exports only find_ac(); dotakeoff/dowear/doputon are
  UNPORTED.
- **CONVERGED CONCLUSION (4th attempt, 2026-05-29) — THE keystone is the
  multi/occupation moveloop port.** T/W/P dispatch is trivial; the real blocker
  is that `js/allmain.js moveloop_core` (lines 229-344) is a strict
  ONE-key-per-call, AT-MOST-ONE-per-turn-block model with **NO `gm.multi` loop**
  (grep multi/nomul/afternmv/occupation in js/allmain.js + js/fastforward.js =
  nothing). Proof: seed0362 step 41 'T' → C `dotakeoff→armoroff` schedules a
  multi-turn occupation `nomul(-5)` (multi=-5, multi_reason="disrobing",
  afternmv=Armor_off); the per-turn engine (distfleeck rn2(5)@monmove.c:539)
  fires **26× across the 5-turn multi<0 countdown** before unmul(hack.c:4095)
  completes it. JS can't fire the per-turn block 26× in one moveloop_core call.
- **THE ACTUAL KEYSTONE (re-scoped, do FIRST):** port the `gm.multi`/occupation
  machinery into js/allmain.js moveloop_core — C allmain.c:295 (`do{}while(multi>0)`
  repeat-count loop) + :543-569 (`go.occupation` driver) + the `multi<0`
  nomul/afternmv countdown that fires the per-turn engine ONCE per delayed turn
  and runs afternmv on completion (unmul hack.c:4095). This is a FOUNDATIONAL
  engine capability (multi-turn actions). ONLY THEN port dotakeoff/dowear/doputon
  (+ their armoroff/nomul/afternmv=Armor_off chain) and seed0077's lock-pick
  (set_occupation(picklock)). Unblocks a whole CLASS: T/W/P, run-commands,
  occupations, multi-turn delays. Validated drop-ins (welcome+space, handoff §4)
  attach AFTER the multi/occupation port lands. 4 agents converged on this — it
  is the bedrock, no longer a moving target.

**RUN-KEY CLUSTER — DEEPEST ROOT FOUND 2026-05-29 (5 agents, all clean-stop):**
The 7 run-key sessions (seed0004,0017,0060,0900,0011,0013,0003) were diagnosed
through 5 layers: dog_move branch → hero pos wrong → uppercase run-keys
H/J/K/L/Y/U/B/N unimplemented → run timing/moves++ → **upstairs hero-placement
off-by-one (THE first divergence).** CORRECTION: a follow-up investigator DISPROVED the "placement −1" — both C and JS
place the hero at (25,15); the run-command porter mis-measured (C's ux=26 was
AFTER the run's first eastward step, not a placement bug). **Root is purely the
unimplemented uppercase run-commands**, and the cluster is **25 sessions** (the
single biggest in the project: seed0017,0004,0006,0011,0013,0060,0116,0500,0900,
0209,0003,0005,0002,+12 more). The run-command port additionally needs
input-queue-peek (input.js scope) for head-block suppression + a bit-exact
lookaround (mon_visible/canspotmon/trap deps unported). Run mechanics (reverse-engineered): uppercase L = run, sets gm.multi=80,
context.mv=TRUE, repeats domove + full per-turn block per turn until lookaround
nomul(0) at a feature (seed0017 'L' = 3 turns, seed0004 'L' = 2 turns — NOT
single-turn as Stage-5 wrongly assumed). The moves++/seer calibration was NOT the
blocker. This cluster is a deep multi-component morass — sequence it, don't
one-shot it; likely needs human-in-loop focus.

**RUN-COMMANDS LANDED (Stages A+B, 2026-05-29) + the remaining blocker:**
Stage A (c7466de) ported lookaround + predicate tree; Stage B (e7f258b) wired
uppercase H/J/K/L/Y/U/B/N + the multi>0 run loop (sibling to the <0 countdown,
context.move=0 head-suppression, NO input-queue peek) — 0 regressions, 4 sessions
advanced (seed0004 +55, 0017 +32, 0011 +12, 0006 +3). SINGLE-step runs complete;
MULTI-step runs advance but aren't fully aligned. Stage C clean-stopped: the
multi-step blocker is **u.umovement hero-speed accounting** (NOT snapshot grouping
— each 'L' is an independent re-armed short run, Stage B handles that). Fast hero:
u_calc_moveamt (allmain.c:129) fires rn2(3); on ==0 adds a 2nd NORMAL_SPEED
(umovement→24) → a DOUBLE hero-move within one world-block. JS does the rn2(3)
(js/fastforward.js:465) but never tracks u.umovement (stays 0) → unconditional
domove per run iteration → hero one tile ahead (seed0017 step2 blocks: C 26,27,27
vs JS 26,27,28) → m_move sees wrong hero pos → rn2(16)/cnt=4 (C) vs rn2(32)/cnt=8
(JS) at leaf ~2818. **The fix = port u.umovement accounting through moveloop_core,
which COUPLES to the head-block umovement increment (allmain.c:245) — the
moves++/head-timing landmine (a naive change broke 35 sessions).** This is THE
deferred central infra item (avoided since Stage 1). Needs a staged plan +
the 35-session canary set + instrumented-C dry-run of per-turn umovement
(seed0017 step2 block-entry umv = 12,12,24) — NOT a quick porter. See
docs/plan-umovement.md (being authored).

**umovement Stage 2 INERT + real blocker = mfndpos cnt (2026-05-29):** the Fast
double-move gate (Stage 2) is correct/safe but advances NOTHING — no Fast
session's first divergence is a banked turn (the bonus rn2(3)=0 rolls AFTER the
real divergence). Reverted Stage 2 (kept Stage 1 scaffold b101749 as harmless
correct umovement tracking). The REAL blocker for seed0017 (run-cluster
continuation) AND the broad pet/monster-AI cluster is the **mfndpos cnt parity**
bug = the original [[project_movemon_unblock]] keystone resurfaced: seed0017 leaf
2711, monster #10 @(16,5), JS mfndpos cnt=8 vs C cnt=4 → JS rn2(32) vs C rn2(16)
@m_move (monmove.c:1987 / js/monmove.js:440). JS counts MORE open adjacent cells
than C. **EXACT ROOT FOUND 2026-05-29: `PM_GRID_BUG` is hardcoded 102 in
js/monmove.js (TWO places: PM_GRID_BUG + PM_GRID_BUG_MV) but the real value is
116 (js/pm.generated.js).** So NODIAG(116) = (116==PM_GRID_BUG) is FALSE in JS
(grid bug allowed diagonals → mfndpos cnt=8) vs TRUE in C (no diagonals → cnt=4).
The 1-constant fix (import PM_GRID_BUG/PM_TENGU/PM_STALKER from pm.generated.js)
is trivially C-faithful AND fixes the 2711 divergence — BUT alone it **regresses
30 sessions / loses 3 PASS (seed0012,0100,8000)** because correcting grid-bug
movement shifts monster positions → changes the pet's dog_goal decision, and the
still-STUBBED pet AI (dog_goal/distfleeck) was coincidentally RNG-aligned with the
BUGGY grid-bug ordering. **COUPLED — must land WITH the dog_goal (dogmove.c:621
rn2(8)/rn2(4)) + distfleeck per-turn-sequence port** (the distfleeck-14 keystone /
[[project_perturn_stub_root]]). seed0017 canary; seed8000 MUST re-verify PASS.
This is the deepest frontier: the coordinated pet-AI per-turn port (grid-bug +
dog_goal + dog_move + distfleeck together), not piecemeal.

**seed0017 deep chain (2026-05-29) — the per-turn movement-point engine, layer
by layer (all landed 0-regression except where noted):** run-cmd Stage B →
grid-bug (mfndpos cnt) → umovement Stage 2 (hero Fast double-move RNG/seer) →
Stage 2b (hero banked domove ordering, +11→2746) → Stage 2c head-path
(clean-stop, not the root) → **NEXT: monster-side multi-move.** Pinned: the
speed-18 pet dog enters seed0017 step 3 with movement=12 (JS) vs 24 (C); C's
movemon RE-LOOPS via `somebody_can_move` so a fast monster (movement>=NORMAL_SPEED
after a move) is dispatched AGAIN in the same turn (2nd distfleeck rn2(5)); JS's
movemon (fmon_dochug_dispatch) dispatches each monster ONCE → the dog falls to
dog_move→obj_resists rn2(100) instead. CORRECTION: movemon's somebody_can_move re-loop is ALREADY correctly
implemented (js/fastforward.js fmon_dochug_dispatch, the do/while + movement>=
NORMAL_SPEED decrement; the speed-18 dog DOES double-dispatch). The ACTUAL
seed0017 leaf-2746 root is **dog_move's dogfood/obj_resists object scan**: inside
dog_move's candidate-square loop, JS fires rn2(100)@obj_resists (js/dogmove.js:155
via dogfood) evaluating an edible object on a candidate square (~29-30,15) where
C's dog_move (cnt=6, goal 30,15) finds NO edible object on its candidates → fires
no rn2(100), proceeds to distfleeck-recalc rn2(5). So it's a dog_move
candidate-square / level-object-placement / dogfood-eligibility mismatch in
js/dogmove.js. NOTE: seed0017's divergence re-rooted repeatedly within the pet-AI
cluster (2735→2746) across ~4 Opus clean-stops (head-double-move + monster-multi-
move were red herrings) — it's a deep coupled canary. The deep rabbit hole
exercises the WHOLE Fast+run+per-turn engine; each layer pins the next. The head-path banked double-move (Stage 2c) IS a real but downstream
defect (umv accumulates from moves>=8) — separate task, probe a session whose
FIRST divergence is a head bonus.

**seed1900 space-fix status (2026-05-29, closest failing session gap 23):** the
space→bad_command(move=0) fix (rest_on_space=Off; cmd.js rhack space branch) is
C-FAITHFUL and advances seed1900 +5, BUT regresses 5 sessions (seed0060 −8,
seed0362 −41, seed0364 −29, seed0366 −23, seed0367 −4). The level-up --More--
leak hypothesis was DISPROVEN (the wizmode pluslvl(incr=FALSE) path IS ported +
consumes its spaces; no scored session's first divergence is in the level-up
path; seed0362 diverges at next_ident step 61, seed0060 at obj_resists step 3).
The regressions are **Cardinal-Rule-5 coupled cascades**: move=0 removes a
COINCIDENTAL RNG alignment that the buggy move=1 provided, exposing a DIFFERENT
session-specific downstream bug per session. So the space fix must land only
AFTER those 5 downstream bugs are independently fixed (multi-session effort) —
NOT a quick win. (The natural newexplevel(incr=TRUE) path IS genuinely unported
but is not yet any session's first divergence — defer until upstream clears;
note: incr=TRUE prints only "Welcome to level N", not "You feel more experienced".)

The occupation driver lives IN moveloop_core, so occupation work and the
turn-accounting fix are **COUPLED** — do NOT parallel-dispatch
([[feedback_parallel_subsystem_collision]]). One Top-tier agent must own
moveloop_core. **Reconcile** against the older
[[project_movemon_unblock]] mfndpos-cnt(6-vs-8) hypothesis for distfleeck —
they may be different sessions or a superseded framing. MANDATORY strict
re-gate ([[feedback_baseline_tamper]], [[feedback_porter_validation_false_positives]]):
this code is load-bearing for all 7 passing sessions. Reports:
tools/investigate-seed0077-mcalcmove.md, tools/investigate-seed1900-zapyourself.md.

**pluslvl --More-- leak PINNED 2026-05-29 (next_ident investigation):** the
keystone's "pluslvl must consume its level-up --More-- spaces" blocker is
precisely: js/exper.js pluslvl (~:273) calls nhgetch ONCE per iteration, but C
TTY fires more()→nhgetch TWICE (two plines occupy the topline: "You feel more
experienced." + "Welcome to level N."). Fix = add the second nhgetch in pluslvl
(js/exper.js:319). The deficit leaks surplus spaces → rhack → context.move=1 →
extra fastforward_step, which is ALSO the root of the next_ident OFFSET
cluster's 5 wishing sessions (0366,0369-0372) — a shared keystone+next_ident
win. See tools/investigate-next_ident.md.
