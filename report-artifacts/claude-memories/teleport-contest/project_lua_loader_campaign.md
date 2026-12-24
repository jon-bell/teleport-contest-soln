---
name: project_lua_loader_campaign
description: "Lua/sp_lev loader campaign. PHASE 1 (interpreter layer) COMPLETE 2026-07-03: hand-written Lua-5.4-subset interp in js/lua/ runs real tut-1/tut-2 end-to-end, RNG bit-faithful (fleet-authored, gated). Phase 2 = wire interp into sp_lev.js + des.* real bodies. CAVEAT: seed0500's FIRST divergence is getbones, not the loader."
metadata: 
  node_type: memory
  type: project
  originSessionId: 2af06a9b-257f-4eb1-a268-615b12af42bd
---

**PHASE 1 COMPLETE (2026-07-03) — the Lua interpreter layer runs real level files, RNG-faithful.**
All fleet-authored (deepseek-v4-pro + thinking, ~$0.005 each, 1 check each), gated + integrated by
the Opus supervisor behind the 35/64 floor (WHO-PORTS-clean). js/lua/ is ISOLATED infra — nothing in
the scored js/ imports it, so ZERO floor risk. Commits 5b7b3915..f5dfcafa. What works now:
- js/lua/{lexer,parser,patterns,interp,nh_bindings,nh_state}.js — a Lua-5.4-subset VM that runs the
  REAL nethack-c/dat/tut-2.lua (27 lines) AND tut-1.lua (347 lines) END-TO-END via
  createLevelLuaState() (loads nhlib.lua + registers nh/des/selection/u).
- **RNG bit-faithful at the Lua layer**: tut-1's nh.rn2(range) sequence == the analytical nhlib model
  [100,100,5,4,3,2,100,100,100,100,50,21,21,31,31,100] (16 draws). percent→rn2(100), shuffle(N)→
  rn2(N..2) Fisher-Yates, math.random(a,b)→rn2(b+1-a), loop unrolling, source order — ALL correct.
  nhlib.lua is the identical file C's liblua runs, so this range seq IS C's; VALUES follow from the
  proven isaac64 parity (js/rng.js). Phase-1 exit met WITHOUT needing the C opcode trace.
- 3 interp/state bugs the pilot surfaced + fleet-fixed: (1) defineGlobal didn't marshal plain-object
  values into LuaTables (blocked createLevelLuaState's des/selection/u stubs); (2) evalMethodCall
  threw on string-base method calls (s:match/s:sub → must dispatch to the string lib); (3) nh_state's
  des/selection stub lists were incomplete (missing selection.area + singular des.stair) + no nh.* helpers.
- **Gates (tools/, supervisor-owned):** lua-{pilot,definestub,strmethod,tut1}-validate.mjs +
  the pre-existing lua-{lexer,parser,patterns,interp,vararg,bindings,nhstate}-validate.mjs (11 total, all green).
- **NEW REUSABLE LEVER: the build_tool fleet lane is now EDIT-capable** (tools/fleet/src/roles/
  build-tool-porter.ts): when target_js_file already exists it seeds the candidate FROM it + switches to
  a surgical apply_edit systemPrompt (was fresh-file-only). This + a PRECISE eval-site spec (exact
  fn/line + the fix shape referencing existing helpers by line) landed each interp fix in ONE check.
  Invoke: `cd tools/fleet && npx tsx src/runner.ts build-tool-porter --packet <id> --model deepseek-v4-pro
  --max-checks 8 --thinking`; candidate at /tmp/fleet/out/.../<file>; cp→js/ + full-suite-gate + commit atomically.
- Known-deferred interp gap (NOT a tut blocker): `function t:m(x)` colon-method-DEFINITION unsupported
  (tut files use only plain `function Name(...)`). Add a packet if a Phase-3 file needs it.

**PHASE 2 (next) = wire the interp into the game + des.* real bodies.** js/sp_lev.js is a 546-line partial
that does NOT reference createLevelLuaState/nh_state — the interp is built but NOT connected to level
loading. Phase 2: (a) wire createLevelLuaState into sp_lev.js's load path, (b) replace the des.*/selection.*
STUBS with real bodies that build the level structures (rooms/terrain/objects/monsters/traps) matching C.
This is the part that actually produces flips.

**CAVEAT (Cardinal Rule 3 — verify before assuming the loader is the payoff): seed0500-priest-elf-tutorial's
FIRST divergence is `getbones(bones.c:643)` (a fastforward.js:258 per-turn stub drawing rn2(12) where C
does getbones rn2(3)) at turn 1 — NOT the Lua loader.** So for at least seed0500 the loader is a LATER
blocker behind a getbones/fastforward-stub. BEFORE committing Phase-2 fleet cycles, run
`node tools/first-divergence.mjs <s>` across the ~12 quest/tutorial sessions and confirm which ones have
the LOADER as their first divergence (instrument-first). The Lua layer is necessary infra regardless, but
the 12-session payoff estimate needs this first-divergence re-validation. See [[project_perturn_stub_root]]
(the fastforward-stub root class) + [[project_getbones_level_transition_2026_06_09]].

--- (original plan notes below) ---

**User GO (2026-07-02): port the Lua/sp_lev SPECIAL-LEVEL LOADER** — the highest-count remaining
lever (~12 quest/tutorial sessions blocked; the last board lever besides the hero-position cascade).
Port-architect PLANNED it (plan-only, WHO-PORTS-clean, js/ untouched). Deliverables in
tasks/generated/plans/PHASE-PLAN-splev-loader.md + tasks/generated/port-lua-*.yaml (9 Phase-1 packets)
+ subsystem-{sp_lev,selvar,lua-bindings}.plan.json + build-instrument-sp_lev-coordseq-001.yaml.

**KEY DECISIONS (verified, not stale-memory-trusted):**
- Ground truth: js/sp_lev.js is a 279-line partial, Is_special is a stub, sp_lev.c 116/142 unported,
  NO Lua interpreter exists in the tree. (Port-architect RETRACTED a stale "loader is live" memory —
  its commit hash didn't exist.)
- **Lua-VM strategy = HAND-WRITTEN Lua-5.4-subset interpreter in js/lua/ (lexer→parser→interp),
  NOT fengari/npm.** Reason: no js/ file imports npm + frozen/score.sh never runs `npm install`, so an
  npm dep would crash EVERY session's module graph on a bare judge checkout. This is load-bearing.
- **RNG parity needs only 2 native bindings**: nh.rn2 (nhl_rn2, nhlua.c:1071) + nh.random (nhl_random)
  → route to js/rng.js. Everything else (percent/d/shuffle/math.random) is pure Lua in nhlib.lua which
  overwrites Lua's PRNG through those 2 natives. So no PRNG reimplementation.
- **PILOT: seed0500 tutorial** — tut-2.lua (27 lines, ZERO RNG, smallest of 131 files) as the
  interpreter-correctness smoke, then tut-1.lua (347 lines, exercises percent/shuffle/patterns/closures).
  Phase-1 exit criterion = the vm-pilot-validate packet green vs the C opcode+RNG trace
  (harness/opcode_instrument.c, already built).
- Phase-1 order (depends_on): lexer → patterns → parser → interp → {nhl_rn2, nhl_random} →
  nhlib-bootstrap → vm-pilot-validate. Phase 2 = sp_lev.c loader/opcode + des.* API. Phase 3 = per-.lua.

**EXECUTION MECHANISM GAP (blocks driving the fleet — build this FIRST):** the fleet's packet-porter
uses a CAPTURE-REPLAY SWEEP oracle (for C-fn ports); the Phase-1 packets are `build_tool` type
(implement a fresh js/lua/ file, gated by `node --check` + running tut-2.lua), which the sweep oracle
does NOT fit. So NEXT STEP (lever-1 infra, next fresh-context iteration): build a **build_tool fleet
lane** — a keystone-porter/packet-porter variant that reads a build_tool packet, has the DeepSeek/GLM
agent implement target_js_file per the packet spec, and gates by node-check + (for vm-pilot-validate)
running the .lua against the C opcode trace. Then drive the fleet through Phase 1 in depends_on order,
gating each. The Lua interpreter is SELF-CONTAINED + well-specified (not a cascade) → fleet-portable.
Multi-day effort; no score flip until the pilot (tut-2.lua) loads end-to-end. See
[[project_splev_loader_blocker_2026_06_09]], [[project_coordseq_largeport_instrument]] (the large-port
decomposer + coordseq verifier this uses), [[project_fleet_plateau_hard_residue]] (why this is the lever).
Floor 35/64; supervisor never edits js/ (WHO-PORTS); plan is tasks/ only.

## UPDATE 2026-07-08 — Phase 2 fuzz-oracle campaign (supervisor loop)

The sp_lev port is now driven by the DIFFERENTIAL FUZZ ORACLE, not captures
(112/116 sp_lev fns have none). Recipe, proven over one day:
1. Oracle tranche: instrument agent (Opus, propose-only branch) wires the next
   batch of fns into tools/equiv-fuzz.mjs + gen-equiv-oracle-dispatch.mjs
   (harness/equiv_map.{h,c} marshaling). Classes so far: grid, cell, coord,
   trapname, strarg, gridcoord, selection, gridlit, scalar-manual.
2. Port packet (type build_tool, target js/sp_lev.js) with EXACT C LINE
   WINDOWS inlined (cheap models read-loop-stall on 6500-line files without
   them — the single biggest convergence lever), validate_cmd = equiv-fuzz
   green + lua-pilot + Gate-0.
3. Fleet ports (deepseek-pro first; glm; Sonnet claude-lane rung after
   exhaustion). Supervisor splices fuzz-green SUBSETS as they appear
   (worktree only! integrate-batch checkouts js/ in the main tree) and
   re-scopes the residue with the DIVERGE repro hints.

State: board 34/34 fuzz-green (d989015e). ~15 loader/selvar fns landed via
this path incl. all layer-0 leaves + the selection engine. Cross-oracle check
CLEAN (capture-landed selvar ports hold under synthetic fuzz n=400).
Known deferred: RNG-consuming fns (selection_filter_percent, floodfill/
randline/grow, lvlfill_solid) need a SEEDED-RNG-STREAM oracle class next;
light_region needs region*+lit-plane serializer. Then up the layers to lspo_*
handlers where coordseq (registered, RED) becomes the assembly gate.
Watch: stale-base splice guard (91824fa3) protects these landings from
capture-lane batch wipes — see [[stale-base-splice-incident]].

## UPDATE 2026-07-08b — board CLOSED at 40/40 (fa16d2a5)

selvar.c fully ported (incl. RNG fns under the seeded-stream oracle with
draw-count equality). sp_lev layer-0 complete + sel_set_door/set_door_orientation.
5 oracle tranches, 4 cross-oracle agreements (capture-lane ports hold under
synthetic fuzz), 3 resolver gaps fixed, 1 oracle-vacuity bug found-and-fixed
(selection-class scalars never emitted; C key-defaulting masked it — found by a
Sonnet stop-and-report, NOT by the gates).

HARD-WON PACKET RULES (the convergence levers, in order of impact):
1. VERIFIED line windows for every fn AND callee (unverified hints are worse
   than none — two wrong hints each cost a round: "returns boolean" on a void
   fn; "check mklev.js" for a fn that lives in sp_lev.c).
2. Wire-format/calling-contract pointer.
3. Known-divergence repros inlined on re-scopes.
4. const.js-only constants; verbatim tables; C-odd no-ops preserved.
With all four, deepseek-pro converges FIRST CHECK almost every time.

NEXT FRONTIER (fuzz oracle solo reach is exhausted — tranche-5 skips prove
layer 1+ is croom/struct/lua-coupled):
(a) croom-mirror oracle class (careful; false-oracle risk highest here), or
(b) shift to coordseq assembly gate + e2e des.* handler validation for the
    lspo_* layer (the instrument is registered, RED, waiting), or
(c) lvlfill_solid's set_levltyp chain as its own mini-tranche.
Also: teach tools/equiv-test/gen-port-tasks.mjs / the packet emitters to
auto-include verified line windows (productize rule 1).

## UPDATE 2026-07-08b — lspo handler campaign + forced-stream LIVE

Assembly gate (tools/lspo-assembly-diff.mjs) drives the lspo_* port: tut-1
matchedCalls 0->1->13->26->27->34(forced), names 114/114 pinned. Landed real
handlers: lspo_level_init chain (splev_initlev/lvlfill_solid/get_table_*/
char2typ; game.x_maze_max convention), lspo_trap chain (create_trap/coord
helpers; general mktrap in js/mklev.js), eckey extcmdlist table, contents-
callback closure invocation. INFRA landed en route: async-aware Lua interp
(statement-order native execution — awaits per call site), getGlobal,
wrap-don't-replace gate delegation, in_mklev + GameMap preconditions in the
tool, forced-stream mode (Lua-layer nh.rn2/random consume C-recorded VALUES
via --wrap=lua_pushinteger capture; handler draws stay on js/rng.js).
KNOWN ISSUE: coordseq fixtures are recorder-build sensitive (~41-draw upstream
offset between same-box captures days apart) — re-baseline unforced number on
every fixture refresh; canonicalize the recorder build eventually.
NEXT: lspo_object (#34, the mkobj-chain heavy handler — mkobj is largely
ported for the capture lane; the handler mostly wires create_object/mksobj).
Ladder heuristic: single-fn packets w/ verified windows -> deepseek first-check;
multi-fn/cross-module chains -> Sonnet directly. potion.js set_levltyp latent
crash fixed (1f4bb1e9, full score gate 35/64 held).

## UPDATE 2026-07-08c — handler-value forcing; frontier 39/114

--force-handlers (54bebf18): per-opcode leaf-value tape through js/rng.js
installRngResultTape — gate is now VALUE-EXACT within handler bodies (honest:
JS picks moduli; oor/underrun surface unfaithful ports). Chain of corrections
that got here: supervisor mis-diagnosed #36 twice (blessorcurse unfaithful; a
capture gap) — BOTH falsified by agents with tools. #36 = legitimate value
split, weapon init faithful. Ladder-discipline event: a Sonnet porter REFUSED
a direct port dispatch on WHO-PORTS grounds (correctly); spec-injection 3-packet
chain executed it constitutionally (flash/Sonnet-after-exhaustion/flash).
Window-slicer landed (extractPacketWindows in build-tool-porter) — killed the
read-loop failure mode; flash now edits+checks on big-file packets.
lspo_object chain LIVE (routing over capture-validated mksobj machinery).
Frontier #39 = lspo_monster (stub vs C's 8-draw makemon chain) — makemon IS
ported (js/mklev.js:2978); likely another routing job. Names ceiling 86
(corpse+montype UNPORTED-CALLEE throw at tut-1:261).

## UPDATE 2026-07-08d — 61/114; windowing stack VALIDATED; integration-oracle era

Frontier climb this arc: 39(monster spec) -> 44(monster WS5 landed; C BUG FIND:
d_flags.align 3-bit truncation, ported per CR1) -> 51 (OC_NAME otyp off-by-one
— fixture-driven diagnosis, callsite-tagged leaves + direct probe; deepseek-pro
CONVERGED with full windowing: 13 reads/5 edits/6 checks on the packet class
that was 3x zero-attempt pre-slicer) -> 61 (oc_merge realign, two constants,
flash single-check). Names 62.
KEY SHIFT: recent frontiers are CONSISTENCY BUGS BETWEEN LANDED FLEET
CONTRIBUTIONS (each side individually gate-green) — the assembly gate is now
the integration oracle per-packet gates can't be. Fleet-tool stack complete:
window slicer + target_regions/outline + inlined constants + bodyRngValues +
callsite-tagged leaves. Diagnosis rule: fixture callsites + direct probes
BEFORE theories (supervisor was wrong 3x armchairing; fixture-driven = right
every time).

## UPDATE 2026-07-08e — MAP KEYSTONE CLOSED; 85/114

61 -> 73 (induced_align: SECOND C bug — UNCONNECTED bit aliases D_ALIGN_CHAOTIC
through the level-scope fallback; tutorial is chaos-aligned by accident,
C-probe proven) -> 74 (OC_NAME regenerated from fresh C dump via new
tools/dump-oc-name.c: TWO compensating table errors — spurious index-0
sentinel + missing SCR_MAIL(364)) -> 85 (lspo_map keystone via WS5 +
mazemax dependency; INTERPRETER BUG find beyond spec: lexer missing Lua 5.4
newline-after-[[ drop — maps read one row tall, silently capping the gate;
131-file corpus + full-suite verified). Region state (gx.xstart/ysize) now
real — placement class dissolved. Spec/port pipelining running (corpse spec
in parallel). Remaining tut-1 tail: #85 object variant, door/region/
engraving-body/non_diggable/finalize + corpse names-ceiling.

## UPDATE 2026-07-08f — PHASE 3 PACKET 0 LANDED; divergence INSIDE the loader

Tutorial entry trigger merged (8ea9c94a): GLM landed the faithful trigger body
(cheap fleet's FIRST critical-path landing), WS5 finished it — deadlock root
was NOT input: hardcoded single-dungeon g.dungeons ledger-collided at dnum 8
(goto_level skipped mklev, spun); fix wires _dungeons_full (already computed
by dungeon_rng.js) with cumulative ledger_start. seed0500/0777 first-div MOVED
past getbones INTO the Lua loader (nhlib.lua:8 shuffle / Is_special stub
fallback) at leaves 2603/2761. Floor 35/64, failing set diffed identical.
NEXT: packets A (Is_special+LOADER_READY allowlist), B (load_special), C
(makelevel wiring + full score gate). ALSO: all 19 GitHub workflows disabled
(user request — CI noise); every gate is local now.

## UPDATE 2026-07-08g — PHASE 3 COMPLETE; LOADER LIVE; sp_lev DONE for tut-1/2

All 4 packets + 2 flagged followups landed (4cad175b final merge): 0 entry
trigger, A Is_special+LOADER_READY, B load_special+post-load, varargs arrow,
lspo_level_flags, C makelevel wiring+js_makemaz (+cmdq/gc shared-object crash
fix). RESULT: tut-1 level generation is RNG-EXACT vs C in LIVE replay —
seed0500 first-div 2603 -> 2736 (movemon), seed0777 -> 2891 (movemon); the
divergence moved PAST the whole loader. Floor 35/64 byte-identical throughout.
The whole-subsystem method (fuzz-oracle components -> assembly instrument ->
spec-injected packets -> ladder w/ committed evidence -> WS5 -> supervisor
gates) is END-TO-END PROVEN. Constitutional artifacts from this arc: WS5
amendment in CLAUDE.md + tasks/generated/ladder-evidence/ mechanism (2 Sonnet
refusals, both correct, both improved governance).
NEXT FRONTIER: movemon at leaves 2736/2891 (distfleeck/mfndpos — an already-
instrumented subsystem, see project_movemon_unblock.md). Assembly-gate
force-handlers residue (corpse widening arbitration) can now potentially be
closed with REAL session state available in live replay.

## UPDATE 2026-07-08h — engraving keystone 3/3 LANDED; in-level play reached

Post-Phase-3 frontier march (all landed): rndmonst-adj align fix (3 flash
splits; closed the corpse-arbitration mystery — was a real bug, not tool
limitation), lspo_door dispatcher, teleport_region+u_on_rndspot arrival pair,
engraving triple (handler + arrival(12,6) + pickup(1) trigger; last one
landed from the WS5 agent's orphaned worktree after its timeout — check
/tmp/<task>-wt when a WS5 run times out mid-delivery, work often survives).
seed0500: RNG frontier leaf 2785, keystrokes 18/398, hero on C's square
reading C's engraving. Queue: 'You read:' second pline fast-follow,
lspo_eckey (exact text), then whatever in-level movemon/play divergences
surface. Fleet failure taxonomy grew: pro wrong-file rewrite, pro
phantom-symbol edit — both caught at supervisor gates; consider runner-side
module-header sanity check + defined-symbol check.

## UPDATE 2026-07-08i — paging model instrument LIVE (gateability pattern #3)

tools/paging-model-diff.mjs (20618633): 2957 labeled events from all 64
sessions; predicate 'not-last-or-pending-redraw' 99.22%, only candidate
passing both hand anchors (raw-accuracy winner failed one — rejected);
23 residuals honest; Gate-0 'paging' registered; --js mode localizes paging
divergences per session. Tutorial state: keystrokes 26/398, leaf 2786,
engraving text byte-exact; step-27 residue = JS over-pages the mid-walk
reveal (model predicts C plain) — packet next, gated on paging-model-diff.
NOTE: the model can now AUDIT the whole failing set for --More-- desyncs
(cf. seed0900 movemon-paging memory — possibly same class, now instrumented).
New supervisor gate procedures this arc: textual candidate-vs-spec hunk check
(transcription drift + stale-rewrite classes); cd-before-worktree-remove.

## UPDATE 2026-07-08j — PATCH-APPLY MODE landed (the port-per-dollar fix)

Cost analysis (user asked): fleet = ~20 cents/landed port ($3.37 today, ~16
landings), Sonnet lane 20-50x more; fleet 0-for-8 on cmd.js-class even with
exact diffs inlined. Fix landed: build-tool-porter PATCH-APPLY MODE —
```diff hunks from spec packets apply MECHANICALLY at seed time
(exactly-once context match; ambiguous/pure-addition left to model with a
PATCH PRE-APPLIED prompt section). VALIDATED: paging-fix packet 3/3 hunks
vs pre-fix tree = byte-identical to the WS5 landing. Expected effect: the
cmd.js class returns to flash cost; WS5 reserved for genuine diagnosis.
FIRST LIVE TEST: next spec packet with exact diffs (spec §4 third
read_engr under-paging occurrence is queued).

## UPDATE 2026-07-09 — WAVE 2 COMPLETE: 26/29 des.* handlers live

Handler wave (7d46883f final): 9 pre-wave + batch1 (5: selection-wiring,
drawbridge, levregion, message, random_corridors) + batch2 (gas_cloud, altar)
+ batch3 (exclusion, glm) + batch WS5 (9: stair, room[build_room REUSED from
mklev], gold, feature, wallify, replace_terrain, terrain, non_diggable,
mazewalk). Deferred: contents-closure trampoline + selection-dependent shapes
(wave-3), levregion non-table forms. INFRA hardened en route: pinned-REPO_ROOT
dispatch (stale-base race closed), 3-way concurrency cap, patch-apply mode,
canonical recorder build script, /home(98G!) vs /tmp overlay — recapture
output MUST go to /tmp (v4 running there now; two wedges: ENOSPC on /home,
then missing liblua/static-link archaeology). NEXT: LOADER_READY extension to
quest levels + quest coordseq fixtures (value-exactness) + wave-3
(contents-trampoline, selection shapes); tutorial frontier at 78/398 leaf 2786.

## HANDOFF 2026-07-09b — wide-net last mile: next-wave feeds from PACKET FILES

Seeded 58 porter rows into idx:unported-fn-blocks (REDIS_NO_AUTH=1 now in
~/.config/teleport/secrets.env — the connector predates passwordless
redis.nethack.svc). BUT porter-feed-loop's next-wave.mjs selects from
tasks/generated/port-<fn>.yaml FILES ("never-attempted" = packet exists, no
proposal, not integrate-tried) — Redis rows alone don't feed it. Remaining
step: emit/refresh port-<fn>.yaml packets for the 58 (check which already
exist vs excluded-by-tried; the audit command is in this session's log) OR
point next-wave at the ZSET. Also queued: 110 harness-gap rows (instrument
debt board), oracle-strength.json 54h stale (refresh audit).

## 2026-07-09c — WIDE-NET LOOP CLOSED AND OBSERVED: autonomous fleet porting

pp-fan pods running (16 across 2 waves) from the side-channel capture corpus:
captures -> sweep -> board -> 28 packets (gen-port-tasks) -> FIXED next-wave
(connector-based exclusions; kubectl-exec was RBAC-silently-broken with empty
catch = NO exclusion filtering) -> fanout -> cluster porters -> integrate-batch
floor gate. Env keys: REDIS_NO_AUTH=1 + REDIS_URL in
~/.config/teleport/secrets.env (cluster redis is passwordless at
redis.nethack.svc). Remaining instrument debt: 19 body_field_not_captured fns
(harness-infra-gaps), 110 harness-gap board rows, non-reentrant capture
harness (capture.c:2141), oracle-strength.json stale. Supervised campaigns:
quest Arc-strt 33/69 Sam-strt 18/49 (next: splint-mail + makemon-species
residuals), tutorial 78/398@leaf2786, floor 35/64 throughout.

## 2026-07-09d — FIRST FULLY-AUTONOMOUS LANDING: xcrypt (dc8e1a8e)

The complete circuit executed machine-end-to-machine-end: side-channel
capture -> sweep -> gen-port-tasks packet -> next-wave (connector-fixed) ->
pp-fan DeepSeek pod -> 30 records/0 diverged -> integrate-batch (floor>=35,
anti-cheat) -> main. Zero supervisor involvement in the port. Eight silent
infra gaps were flushed to get here (connector password, key format, RBAC
scan, four stale cluster tarballs, ENOSPC/OOM recapture modes) — all fixed
loudly + documented. Retry lane now re-feeds the burned first-wave fns;
queue continues on the 15-min cadence.
