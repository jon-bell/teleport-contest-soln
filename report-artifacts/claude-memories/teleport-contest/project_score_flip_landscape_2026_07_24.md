---
name: project_score_flip_landscape_2026_07_24
description: "Full flip-landscape of the 28 failing sessions (2026-07-24): near-complete sessions are ALL the #22 tty-paging/display family (need display-subsystem ports: farlook/paging/blocking-pline), the rest are long RNG chains; NO quick single-fix flips exist; fleet deliverables = farlook port-architect decomposition + recorder obj_resists disambiguation + paging keystone"
metadata: 
  node_type: memory
  type: project
  originSessionId: 2132831f-35dd-4795-8d14-4f64af8160bb
---

**Score 36/64, exhaustively characterized 2026-07-24 (~6 claude-lane divergence investigations).
There are NO quick single-fix flips.** Two categories, both needing substantial work:

**CATEGORY A — near-complete by RNG%, but blocked on DISPLAY subsystems (the #22 tty-paging
family: seed4200/2200/0600/5500/0368).** High RNG% is MISLEADING — the divergence is in a
ZERO-RNG display subsystem, so RNG stays aligned while SCREENS mismatch. Rank by MIN(rng%,screen%):
- **seed5500** rng 96% / screen 86% — root `input-desync`@step832 (MISSING-CONSUME C=MORE vs
  JS=COMMAND); another missing `--More--`, likely same display/paging class.
- **seed4200** rng 100% / screen 86% — the SHELVED render keystone (C-recorder tty-flush artifact,
  see [[project_issue25_display_timing_floor_safe_instrument]]).
- **seed2200** rng 100% / screen 20% — the `/`-FARLOOK display subsystem (INVESTIGATED, precise
  decomposition below).
- **seed0600** rng 96% / screen 38% — paging.

**seed2200 FARLOOK — the concrete fleet deliverable (port-architect decomposition, leaf-first).**
JS's `do_look_moreinfo` (js/cmd.js:12490) is an OVERFIT partial port (only self/stairs/dot-quartet
terrain); a corridor `#` returns null → JS emits no describe and no `--More--`, so the dismiss key
leaks into rhack → input desync → ~23 screen frames mismatch. Hand-coding more terrain cases =
the overfit anti-pattern (CLAUDE.md warns). FLEET port-architect leaf-first plan:
`do_screen_description` (pager.c:1247-1627, ~380 lines, cmap-class resolver) → `auto_describe`
(getpos.c:640-662) → getpos autodescribe loop wiring (getpos.c:859-891; js/getpos.js is an EMPTY
scaffold) → `putmixed` glyph prefix (pager.c:1272, prepends map symbol + `\x1b[8C` pad) → dowhatis
menu accelerators (pager.c:1732-1745, `/`+`?` vs JS's y/n). JS surface: js/cmd.js:12490 +
12660-12858 (do_look `/` branch), js/getpos.js.

**CATEGORY B — long RNG chains (seed0002/0003/0005/036x).** Each needs MANY fixes (one per ~40-min
porter pass). seed0003 harvested 2 fixes this session (utrack, mimic-skip), advanced 8845→9114 of
9404, still not flipped. seed0002 hit the movemon/umovement keystone after assigninvlet (recorder
CANNOT disambiguate the diverging rn2(100) between xkilled and the adjacent pet's dog_goal →
**fleet deliverable: recorder instrument emitting >fn/<fn> brackets to disambiguate the caller**).

**WHAT LANDED THIS SESSION (all floor-safe, main): 7 faithful fixes** — trap armcat_to_wornmask
(9fe21d18), mkobj mksobj zero-init 2241→237 (dd69a8bc), HEAVY_IRON_BALL (b21bff2d), vault 24 const
refs (3354fa2e), assigninvlet rolling (0be8f60e), utrack level-exit (73ae3868), mimic-skip in
movemon (357bd95b) — + tools/undefined-const-lint.mjs (ffb4e312, 84 latent bugs) + baseline
refresh. Generalizable ones (assigninvlet/utrack/mimic-skip) advance MANY sessions but flip none
alone. See [[project_leaf_porter_lane_and_undefined_const_lint]].

**NEXT-SESSION LEVERS (fresh focus; the score-movers):**
1. **FARLOOK port-architect decomposition** (unblocks seed2200 + any farlook-using session) — the
   precise leaf-first plan is above; commission via a plan_subsystem task the DeepSeek fleet executes.
2. **PAGING/blocking-pline** — seed5500/0600 need the missing-`--More--`/paging port (may share the
   async-movemon keystone with seed4200, shelved). Check if seed5500's step-832 is a tractable
   specific `--More--` or the async keystone before dispatching.
3. **Recorder obj_resists disambiguation instrument** (harness lever, unblocks seed0002 movemon).
4. **Continue Category-B chains** (seed0003 at 97% RNG) — productive but slow; lower priority than
   the near-complete Category-A once their display subsystems are ported.

**PAGING CLASS REFINED (2026-07-24, peer + porter): the missing-`--More--` class = 13 sessions
but the JS PAGING MODEL IS CORRECT** (js/display.js `_topl_split_for_more`, 71-col reserve fires
per C's overflow rule). NOT one systematic rule — 3 mechanisms: (1) **content-divergence** (JS
emits wrong/missing message so nothing to page — seed0003 coin-pickup [FIXED 1081e1a9], seed0002
scroll msg); (2) **level-transition message-join gap** (JS emits the CORRECT plines but a flush
separates them so they don't join+overflow — seed0361/0364/0370, "You materialize..." +
"You are suddenly in familiar surroundings.", do.c:2056 maybe_lvltport_feedback — the cleanest
generalizable target, porter dispatched); (3) **async combat keystone** (seed5500/0360, shelved
#22). Content/join fixes are faithful+floor-safe but DON'T FLIP (deeper blockers remain).
**CORRECTION (level-transition mechanism #2 FALSIFIED): it is NOT a display message-join — it is
an RNG divergence from the UNPORTED `goto_level` level-teleport arrival sequence.** C consumes
`rn2(3)+rn2(2)` (nhlib.lua top-level `shuffle` during splev arrival message delivery) that JS
omits. JS's goto_level (js/cmd.js:3513) never calls `maybe_lvltport_feedback` (it plines late in
`deferred_goto` cmd.js:3865), `deliver_splev_message`+`deliver_by_pline` (js/objnam.js:2567-2575)
THROW not-yet-ported, and read the wrong field (`game.lev_message` vs `game.level.lev_message`).
Real fix = PORT the arrival sequence (relocate maybe_lvltport_feedback into goto_level @do.c:1868 +
port deliver_splev_message/deliver_by_pline + reproduce the arrival Lua-shuffle RNG w/ Gate-0
instrumentation) — a subsystem port, NOT a display tweak. seed0361 (touch_artifact rn2 arg) +
seed0364 (rndmonst_adj/makemon) have SEPARATE earlier roots. → fleet/instrument target.

**SESSION-LIMIT NOTE: the productive single-fix claude-lane vein has THINNED** — 3 consecutive
STOPs (seed2200 farlook subsystem, seed0002 xkilled/dog_goal sticky, level-transition unported
goto_level). Tractable single-fixes largely harvested (8 landed). Remaining = subsystem ports
(goto_level arrival, farlook, mon_death, mthrowu) + the movemon/position instrument. All
fresh-focus/fleet-scale. Do NOT keep dispatching single-fix porters at diminishing returns; the
next lever is INSTRUMENT-BUILD (movemon/position) or FLEET DECOMPOSITION.

**THE KEY SCORE-GATE for the RNG-chain sessions = a per-turn MOVEMON/POSITION Gate-0 instrument.**
seed0003's real blocker (after 4 fixes) is a turn-173 `dog_invent udist` divergence (C udist=2 vs
JS udist=4 → hero/dog squared-distance differs → different rn2 arg); seed0005 = hero-position;
seed0002 = movemon interleave. These hero/dog TRAJECTORY/POSITION divergences recur across the
Category-B chains and are the true score-gate. `heroTrajectory` is noted UNRELIABLE;
`monster-movement-trace --probe-hero` exists. **Build a RELIABLE per-turn hero+monster (mx,my)
diff-vs-C Gate-0 instrument** (umovement precedent: mechanize the position judgment) → makes the
trajectory divergences mechanically portable. This is the highest-value supervisor lever-1 build
for the next fresh session.

**DEFINITIVE CONCLUSION (2026-07-24, after ~25 claude-lane investigations + 14 landed fixes):
EVERY remaining failing session bottoms out at the MOVEMON TURN-ACCOUNTING keystone** (when
pets/monsters/hero move relative to the hero's turn — the umovement-class coupled keystone). Proven
end-to-end on seed0600: chain-fixed to RNG-COMPLETE (assigninvlet→utrack→mimic-skip→run-stop-paging
→OBJ_DESCR naming→tool naming→intro-Pw→wish-naming = 8 fixes), leaving ONE render cluster =
MAP-GLYPH×217 = the PET-MOVE-TIMING divergence (JS pet logically 1 tile ahead; `distfleeck`
monmove.c:539; fleet task port-tty-paging-petwait-more-0600-rescoped-001 EXISTS). The RNG matches
(5107/5107) yet the pet POSITION renders differently → no RNG feedback → the differential oracle
says rngComplete while the screen differs. Same keystone class blocks seed0002 (dog_invent udist),
seed0003 (dog trajectory), seed0005 (hero-position), and couples with the tty-paging family
(seed4200/2200/5500). This keystone is beyond BOTH cheap-fleet single-passes AND claude-lane
faithful-transcription (per the blocking-pline lesson: a coupled multi-file async/timing restructure;
ZADD-ing to fleet:keystone:priority just burns budget). It needs the umovement-precedent approach:
a dedicated multi-pass coupled effort once its per-turn move-timing judgment is fully mechanized
(the movemon instruments exist — monster-movement-trace/movemon-pass-diff/turn-diff — but the PORT
is the hard part, like seed4200 post-#25). **THE tractable claude-lane single-fix vein is now
DEFINITIVELY EXHAUSTED for flips; the score-gate is the movemon turn-accounting keystone (fresh-focus
/ dedicated multi-pass) + the display subsystems (farlook/goto_level-arrival, fleet port-architect).**
14 faithful generalizable fixes banked this session (floor 36 held throughout) — real capability +
the port materially improved (naming/paging/tools/vault/mkobj), but no flip: flips require the
keystone, not more single-fixes.

**★★ DEFINITIVE KEYSTONE CHARACTERIZATION (2026-07-24, the culmination — precise fix spec):
the score-gate for the near-complete family (seed4200/2200/5500/0600/0368) is the BLOCKING-PLINE
DISPLAY-SNAPSHOT keystone.** Proven on seed0600 (RNG-complete, dog moves 148/148 byte-identical):
JS's non-blocking pline FREEZES ONE painted frame per multi-turn `--More--` window —
`js/display.js:1451 _maybe_snapshot_painted_screen` (`if(!g._inMovemonBlock||g._paintedSnapshot)
return;`) captures the frame at the FIRST topline overflow and serves it for the whole window. So a
monster/pet that advances mid-window (seed0600 dog (44,15)→(44,16) at step 139) renders STALE →
MAP-GLYPH×217 (all 217 = the one dog glyph). C's `win/tty/topl.c more()` freezes the PHYSICAL
screen at EACH overflowing pline instant, so C's frozen frame advances per paginated turn.
seed4200's "tty-flush artifact" is the SAME mechanism (frozen-snapshot pacing).

**THE FIX SPEC (concrete, for a dedicated effort):** (1) a PER-TURN painted-frame log during
multi-turn movemon `--More--` windows (extend the existing `js/display.js:1517 run_page_frame_tick`
/`_runPageFrames`/`_run_page_frame_select` machinery — today scoped to accumulated-single-topline
RUN paging, keyed by topline char-offset; needs a variant keyed to the message-queue TURN); (2)
associate each queued `--More--` message with its producing turn/frame; (3) the pager selects the
right frame per page. Window anchor: `js/allmain.js:667 faithful_moveloop_turn` (`_inMovemonBlock`).
FLOOR-RISKY (the shared `_paintedSnapshot`/message-queue spine backs occupation+run+level-transition
in all 36 passing sessions) → MUST iterate against #25's `display-timing-diff --gateability`
(dual-channel RNG+render neutrality across 64). needs-its-instrument: build a per-paginated-turn
painted-frame DIFF (Gate-0, validated zero-divergence on a PASS canary) FIRST, then the fix is
mechanical per-frame selection, floor-gated. **5-session flip potential; THE culmination lever for a
dedicated fresh-focus effort (NOT a 30-min claude-lane — prior async iterations floor-regressed).**

**Method note (validated):** classifier root-labels (hero-phase-short/hero-position-cascade) were
WRONG 3×; ALWAYS trace via first-divergence.mjs (canonical, index-aligned) + turn-diff + per-monster
markers, NOT the classifier tag. The claude-lane investigate+fix+propose→supervisor-cherry-pick loop
works well (cheap, faithful, floor-safe); it just can't one-shot the display subsystems.
