---
name: project-sweep-oracle-state
description: Current state of per-function capture-replay oracle (auto-replay-sweep) and capture pipeline
metadata: 
  node_type: memory
  type: project
  originSessionId: fcaf0b7d-40c5-412b-bb22-0bfbc2967d12
---

## IR DESCENT FIDELITY — SOLVED 2026-06-10 (branch feat/ir-descent-fidelity)

**The dlvl-1 cap on the AFL/IR fuzzing loop is BROKEN through nethack-afl itself.**
The prior history below (V4/R1/R2/R3, "descent-replay fidelity is the real blocker")
is now resolved. THREE independent breaks, all required; root-caused empirically with
a new Gate-0 instrument:

- **Gate-0 instrument (commit 9eaaec7):** `NETHACK_AFL_DEPTH_OUT` env in afl-harness.c
  writes `g_afl_max_depth` at exit; `tools/ir/ir-depth-probe.mjs` runs an .ir seed
  through `harness/build/nethack-afl` and reports maxDepth. THIS is the mechanical
  descent readout the prior memory said didn't exist ("NO clean per-IR dlvl readout").
- **Break 1 — IR content loss (RAW_KEY, commits 41d0a5e/e582d4f/31314f3):** the
  converter NOP'd every untagged keystroke (travel `_`, `#`-ext-cmds, menu letters,
  counts). New tag `IR_RAW_KEY=0x55` (1 param = raw byte 1..255, additive, IR v2) makes
  session→IR lossless (0 NOP; 2091 keys now RAW_KEY). Agent also fixed a `\n`→ENTER
  alias (LF→CR substitution, 416 keys). `--verify-roundtrip`: 64/64, 0 DIVERGENT.
- **Break 2 — AFL canned windowproc stubs (commit e7dd98d):** AFL-mode yn/getlin/
  get_ext_cmd/select_menu consumed NOTHING from the IR stream and blocking-display
  longjmp'd out — every prompt answer desynced later keys (the 35230b2 bug, but
  `#ifndef AFL_HARNESS`). Unified `shim_replay_getch()` across both modes (AFL branch
  pulls from the IR stream); deleted the stubs; blocking-display now consumes a key.
- **Break 3 — playmode dropped (commit 89cb284, THE deep-descent keystone):** the IR
  header `rcflags` was hardcoded 0, silently stripping `playmode:debug`. The 23/64
  debug/explore sessions hold ALL deep descent (Dlvl 25-49 via `#levelchange`/
  `#wizlevelport`); the 41 normal sessions reach only Dlvl 2-3. Fix: converter encodes
  playmode in rcflags bit0/bit1; `ir-to-session` buildNethackrc decodes it; afl-harness
  `afl_apply_header_options()` parseoptions the header's role/race/gender/align +
  playmode before newgame() (chargen promptless, mirrors the recorder's per-session
  rc). Depth reward + readout moved to an `atexit` handler so game-over `exit()` paths
  are still credited. NOTE: this was the surprise — content-loss + routing were NOT
  enough; even the recorder (chargen pinned) stayed at dlvl 1 on lossless IR until
  playmode was restored (isolation test: patching playmode:debug into the round-trip rc
  flipped seed0360 1→25 through the recorder).

**PROVEN through nethack-afl (ir-depth-probe):** seed0360 1→**47**, seed0800 1→**29**;
deep corpus **59/62 seeds descend** (was 0/62), max 47; determinism 100× seed0360 → 47
every run (AFL-stable). Session-replay (non-AFL recorder) parity: seed0360 still dlvl 25
through a recorder rebuilt from the refactored win_shim.c (no regression). Scorer 26/64
floor held (no js/ touched). Corpus regenerated+committed (98e8c0a). Launcher RECORDER
preflight de-staled (93af3c7 — watcher builds its own current recorder).
R1's depth-band reward is now LIVE (descending inputs exist to reward); mutator has a
RAW_KEY arm so mutation can discover the descent vocabulary. Smoke campaign = final e2e.
**Branch feat/ir-descent-fidelity; not yet PR'd.** ir-depth-probe + rcflags bits are
the durable instruments. `depth.val` side-channel tracks absolute depth (reaches 47);
`dungeon.dlevel` in state_before reaches 25 — both valid descent measures.

## Sweep Oracle State (2026-06-09 late night — WAVE LOOP RUNNING, branch feat/port-waves)

### PORT-WAVE LOOP STATE (resume here)

Branch `feat/port-waves` (pushed; stacks on feat/test-gen-pipeline → feat/close-the-loop
→ main; PRs #12 #13 open). **~68 fns ported** (pilot 3 + w1 10 + w2 13 + w3 12 + w4 11
+ w5 11 + w6 9), scorer 26/64 floor held every wave, **~55 packets remain**. Bandit
@~75 pulls (x2 arms >> x1; minimal arms unexplored — force a pull next wave).
**PROCESS IS NOW CODIFIED AS SKILLS (713db8d)** — to resume waves, invoke
`.claude/skills/wave-supervisor/SKILL.md` (the whole loop incl. pivot logic +
exception playbook); porter spawns use `port-runner`; capture-gap batches use
`harness-unpark`; suspicious diffs use `port-reviewer`. The skills supersede
the inline loop notes above — they carry all 6 waves' lessons.
**NEXT HIGHEST LEVERAGE = the harness unpark batch, NOT more waves**: parked fns
(harness-infra-gaps.json, ~44) cluster into 6 capture-gap classes whose fixes unpark
~10 written-and-waiting ports + stop waves burning tokens on gap discovery:
(1) usleep/nomovemsg hero scalars → SCHEMA (cheap) [unconscious]; (2) stairs-list
side-channel (traps pattern) [On_stairs]; (3) per-tile object chain / levelObjects
(Layer B) [g_at, findgold, reset_justpicked]; (4) obj.oextra.oname nested struct
[safe_oname, free_oname]; (5) youmonst polymorph state [poly_gender]; (6) level_tiles
emission for read-only levl[][] fns [may_dig + may_passwall 4/158 residual].
W6 ALSO: rejected-unconscious leak-commit had to be REVERTED from the branch (leaks
sometimes COMMIT directly — always `git log -S <fn>` before assuming a pick failed);
eos is a vacuous-LOW survivor with C-pointer idiom nonsense in JS (s++ on string) —
flag for reviewer pass when wired. match_maptyps packet was stale (already in
sp_lev.js): cross-check packets against CURRENT exports at wave-compose time.
NOTABLE wave-4 catch: glyphid_cache_status REJECTED for record-index fitting
(returns 0 for records [0,1,3,29,30] via module _recordIndex counter) — extend
port-diff-check to flag replay call-counters (noted in harness-infra-gaps.json).
Generator fixes merged: frozen-shadow redirect (js/symbols.js scaffold) + body-read
alias tracking. Parked-fn ledger: tasks/generated/harness-infra-gaps.json (36 fns).

**THE LOOP (per docs/PORT_WAVE_PROTOCOL.md):**
1. pick 8 primaries (distinct target_js_file) → `node tools/port-fleet/scoping-bandit.mjs
   pick --packet tasks/generated/port-<fn>.yaml > /var/tmp/waveN/<fn>.pick.json`
2. spawn haiku porters (Agent tool, worktree, background): prompt = STEP-0
   `git reset --hard feat/port-waves` + extract rendered_packet from the pick JSON +
   hard rules (only target file; no try/catch on struct reads; STOP after 2 attempts).
   x2 arms: packet B = the sibling yaml path, one commit per fn.
3. per return: gates = port-diff-check <base> <file>, sweep --filter green, node --check,
   single-file diff; cherry-pick (EXPECT direct-commit leaks: ~half the agents' commits
   land on feat/port-waves directly → cherry-pick reports empty/failed but content is
   present — verify by grep+sweep, commit working-tree leak directly if needed);
   bandit update --arm X --outcome accepted-hi|accepted-low|rejected --tokens N (per fn;
   x2 = half the spawn's subagent_tokens each).
4. wave close: retire ported packets (git rm), commit bandit state, full scorer ≥26/64.
**Bandit @23 pulls: standard-x2 leads (25 r/Mtok), rich-x2 18, x1 arms 11-13. x2 >> x1.**

**KNOWN FAILURE MODES (gates catch them; expect repeats):** supervisor shell cwd REBINDS
to completing agents' worktrees (git -C always, or cd && per command); inventory
c-function-inventory.json gets corrupted by agent regen leaks (git checkout -- it);
agents edit main tree directly (verify git status after each return).

**GENERATOR FIXES PENDING (do BEFORE/with wave 3):** (a) frozen-shadow target blocklist
(js/const|isaac64|terminal|game_display.js) — symbols.c fns got targeted at js/const.js
and 2 ports were REJECTED (judge overwrites it); retarget via new js/symbols.js scaffold;
(b) bodyFieldReadCheck alias tracking (reset_justpicked: loop var walks olist->nobj,
regex only matches <argname>-> ); (c) may_passwall precedent: strip non-C lazy-init
fallbacks, let absent-state records ERROR (4/158) as harness-gap rows — vacuous green
is worse than honest red. Parked fns + reasons: tasks/generated/harness-infra-gaps.json.

### (previous) PIPELINE + SCHEMA GAPS PLUGGED

Branch: `feat/test-gen-pipeline` (off feat/close-the-loop; PR #12 = close-the-loop → main)

### CHEAP-MODEL PORT PIPELINE + SCHEMA FIX — 2026-06-09 night (fleet: WS-1/WS-2/pilot)

**WS-2 (merged): auto port-task generator.** `tools/equiv-test/gen-port-tasks.mjs`
(+13 tests) + `lib/marshal-plan.mjs` (extracted planMarshal/applyPlan from sweep).
Per unported-captured fn: replayability pre-check (≥80% sample marshalable) →
target-module histogram prediction → fixture from the maketrap dynamic-import
pattern (NOT_YET_PORTED/EXPORT_MISSING red sentinels) → captures+red baseline via
promoteFn → tiered packet tasks/generated/port-<fn>.yaml (complexity score, C
excerpt, charter digest, exact acceptance cmds). Tiers: T=158(haiku) S=193 M=51
L=33 of 435 candidates. All 158 T packets generated. docs/PORT_WAVE_PROTOCOL.md
= supervisor playbook. DO NOT use tools/equiv-test/generate-fixture.mjs as
template (static import crashes runner pre-port).

**Pilot wave (haiku, 4 fns): 3 accepted / 1 rejected. ~135k haiku tokens + ~6min
per accepted port.** weapon_type GREEN hi-conf 10/0; is_db_wall GREEN 500/0 (LOW,
1-branch); cloak_simple_name GREEN 3/0 (LOW, char*-return not asserted);
mon_has_amulet REJECTED — wrapped uncaptured minvent in try-catch (oracle-cheat,
vacuous green). **4 guardrails REQUIRED before scale-up:** (1) STEP-0
`git reset --hard <branch>` in every spawn (worktrees spawn stale; 2 agents
stopped correctly, 2 improvised); (2) anti-cheat grep: reject try/catch around
struct-field reads in ported fns; (3) char*-RETURN string compare in replay-core
(args have it, returns are pointer-identity-only → vacuous green); (4) pre-check
is blind to BODY field-reads (mon_has_amulet tiered T but walks minvent) — cross-
ref C body arg-field accesses vs STRUCT_FIELDS, route misses to harness list.

**WS-1 (merged): capture side-channels hell/sensing/viz** (capture.c snapshot/emit
→ dedup hash/passthrough → replay-core seeding; worn/traps/depth pattern) +
STRUCT_FIELDS widened (struct d_level*/mkroom*/stairway* w/ nested tolev
reconstructStairway) + KNOWN_UNFIXABLE_SKIP_REASONS (args_null, ptr_arg_not_
captured → 'ignore' class w/ SKIP_CLASS_NOTES). Recorder `recorder-capture-multi-
auto-sg1` (13.7MB, in main harness/build).
**KEY OPS FACT: capture-from-session DESCENDS ONLY FROM THE MAIN TREE** — from an
agent worktree all 64 sessions stall at dlvl 0 (WS-1 falsely concluded descent was
env-broken; main-tree run → maxDlvl 25/29). Always run recapture from
/home/researcher/tp-infra.
**Recapture done (main tree): 64/64, maxDlvl=29, 638 fns, 1.4GB /var/tmp/sg1-deep.**
Refreshed fixtures → **mkclass 130→0/500 HI-conf (106 classes), sensemon 2→0/500
HI, canseemon 19→0/500 HI, is_safemon 297→0/166 HI** (~460 diverged recs cleared).
**newhp/newpw adjudication CORRECTION: NOT a capture gap** — the 47/61 diverged
recs are ulevel==0 init-path records that belong to newhpInit/newpwInit
(u_init.js); sweep resolves them to the level-up variant → tape underrun. Fix =
sweep resolution routing (oracle/porter), no harness channel needed.

### LOOP CLOSED + 6 PORT BUGS FIXED — 2026-06-09 (fleet of 8 sub-agents)

The audit's "open loop" gap is closed. New tools (all merged on feat/close-the-loop):
- **tools/equiv-test/sweep-to-tasks.mjs** (+22 tests): sweep JSON → classified rows
  (porter diverged / no_js_counterpart / harness_gap / under_exercised) → Redis ZSET
  `idx:unported-fn-blocks` (orchestrator buildTask consumes UNCHANGED) + gitignored
  `.sweep-bugboard.json` (dispatch-preamble now also reads it). First run: 539 rows,
  441 porter rows in Redis. Has --promote to force-add capture fixtures + emit baselines.
- **tools/port-priority.mjs**: first-divergence across failing sessions (pass --score
  <scorer stdout>, stale doc list is fallback only) joined with sweep → ranked queue.
  TOP (38 failing): getbones(6 sessions), obj_resists(5), distfleeck(5, not-in-sweep),
  next_ident(3, sweep-CLEAN ⇒ miscall/investigator), exercise(3). hero-position-cascade
  dominates top-5 ⇒ likely ONE upstream hero-position bug — prime investigator target.
- **Gate hardening (agent C)**: confidence_level now stamped into baselines;
  baseline-ratchet-check WARNs clean-but-low-confidence (report-only, --strict to fail);
  resolveJsFunction emits resolution_provenance {stage,module,duplicates} + WARN on
  duplicate-export non-fixture resolution; start-fuzz-campaign.sh default workers=4.
- Shared confidence lib: tools/equiv-test/lib/coverage-confidence.mjs.

**Port bugs fixed (all C-faithful, sweep-verified, scorer 26/64 zero regressions):**
1. js/m_initweap.js monMflags1 col5→col6 + muse.c:2039 early-returns (rnd_offensive_item 2→0)
   + latent SCR_EARTH case-0 inversion.
2. js/cmd.js:4642 _is_hider_mndx col5→col6 (is_hider always-false; feeds monster_nearby).
3. js/mklev.js mksobj corpsenm union-overload zeroing (17/500→0, now HI-conf clean, 82 classes).
4. js/mklev.js sobj_at real port (nexthere walk; was `return false` stub).
5. js/display.js sensemon Underwater + Unblind_telepat range clauses.
6. js/makemon.js mkclass wrapper forwards spc (makemon.c:1871; 145→130 diverged).

**Sweep final @74cec35: 52 swept/32 clean(11 hi)/20 div/1823 recdiv (pre) →
56/38(14 hi)/18/1776 — zero regressions. The 18 div still includes mkclass(130)
+ sensemon(2) correctly NOT silenced (capture-gap rows above). Score 26/64 → 26/64,
zero lost (latent leaf bugs; score movement = the queue's top clusters).**
NB: baseline pass count was 26/64 already on 2026-06-09 (bug-board-day7's 17/64 is stale).

**NEW PROVEN capture-schema gaps (harness tasks, adjudicated with injection proofs):**
- mkclass residual 130/500: 117 recs are STALE pre-depth-schema fixtures (depth==null)
  → refresh mkclass.jsonl fixture; 13 are Gehennom recs missing In_hell/gehennom_dnum
  (JS Inhell() false → wrong G_HELL/G_NOHELL mask; forcing hell fixes 13/13).
- sensemon 2/500: capture has NO hero sensing properties (TELEPAT/DETECT_MONSTERS/
  WARN_OF_MON/Blind/unblind_telepat_range/context.warntype); injecting any flips JS to C.
- (pre-existing, same class: viz_array for canseemon/is_safemon; urole/urace advancement
  tables for newhp/newpw.)

**Parallel session note:** another session independently committed c509ed0 (JS-only:
TS layer retired, src/→src.legacy/, js/ hand-authored, tier1 = node --check; porter
charter updated) and 179f56a (sp_lev wave-1 ports: mapfrag module, floodfill,
random_wdir, wallify_map, cvt_to_relcoord — 4 new clean sweep fns). node22 for ALL
equiv-test/scorer runs: /usr/lib/code-server/lib/node (system node is v18, chokes on
import attributes).

### SP_LEV DEEP-CAPTURE CAMPAIGN RUN — 2026-06-09 (HARNESS, the sp1-op data run)

Ran the deep-capture campaign with `recorder-capture-multi-auto-sp1-op` (Parts
1+2+3) over ALL 64 contest sessions (14 quest/tour deep cluster + tutorial +
dlvl-2 + dlvl-1 breadth). 64/64 captured, exit 0, ZERO crashes/timeouts.
Per-session `NETHACK_OPCODE_TRACE` emitted. Staged to `/var/tmp/campaign-splev/`
(raw/ traces/ perfn-raw/ staged/). Captures backup
`/var/tmp/captures-backup-20260609-162010` (2191 files) made FIRST. Additive
merge via `/var/tmp/deep-merge.mjs` (split 425,025 raw recs → 621 fns; merged_ok
541, new_fn 60, copied_untouched 35, kept-nondeterminism 14, kept-error 6).
Did NOT git (orchestrator gates). Driver+collator: `/var/tmp/campaign-splev/
run-campaign.sh` + `collate-opcodes.mjs`.

**COVERAGE GAIN (baseline /var/tmp/sweep-r2.json → /var/tmp/sweep-campaign.json):**
- swept 47→51 (+4: bot, gethungry, makedog, mksobj); clean 29→31 (hi-conf 10→11,
  under-exercised 19→20); diverged 18→20 (+2)
- empty_corpus 1604→1548 (−56); REACHED non-empty 587→647 (+60 fns)
- records 96,538→125,787 (+29,249); max corpus dlvl 1→**29** (resolved depth.val
  to **47**); 63,309 recs now carry the depth side-channel (was 0)
- side-effect bug-board rows: no_js_counterpart 395→441 (+46), struct_ptr_not_deref
  72→75 (the 60 newly-reached are mostly unported/pointer-arg = new rows)

**DEPTH SIDE-CHANNEL PAYOFF CONFIRMED (Part 2 keystone):**
- **litstate_rnd: DIVERGED 29/500 → CLEAN 500 [HIGH-confidence]** ✓ (dnum=2 Quest
  recs that were rng_result_tape_oor now pass — depth_start resolved from capture)
- **sobj_at: DIVERGED 1/500 → CLEAN 500** (deep recs resolve; was the vacuous stub)
- mkclass 252→145 diverged: the dnum=2/3 depth-gap recs CLEARED; residual 145 is the
  GENUINE dnum=0 deep-selection-loop (`rn2(2) got 6` via level_difficulty/montoostrong
  at dlvl25, rep seed0360) — porter/triage signal, NOT depth (memory predicted this)
- rnd_defensive_item 160→320, rnd_misc_item 74→148 (CLEAN, more deep recs via mndx alias)

**sp_lev CAPTURE COUNT:** --wrap sweep captures = **16/144** sp_lev fns (the cross-TU
helpers that fire on contest sessions: mapfrag_*, check_room, create_des_coder,
dig_corridor, fill_special_room, get_coord, get_location_coord, l_register_des,
match_maptyps, random_wdir, reset_xystart_size, set_floodfillchk_match_under,
wallify_map, cvt_to_relcoord). LOWER than wg3's 27 because sp1-op data = contest-
session replay only (not full AFL corpus); the 12 wg3-list fns now empty
(get_table_objclass/objtype, create_room, flip_level_rnd, load_special, …) are the
INTRA-TU ones --wrap structurally cannot see (memory Part-1 KEY FINDING). **The real
sp_lev win is the OPCODE TRACE (Part 3): 28 lspo_* opcodes + 16 intra-TU helpers**
(create_monster/object/trap/altar, get_location, is_ok_location, get_table_mon/obj*,
maze1xy, rnddoor, rndtrap) now have firing-order+RNG-slice+coord ground truth —
the orchestration layer §5 called the blind spot.

**OPCODE PORTING SUBSTRATE (Part 4 — `/var/tmp/campaign-splev/opcode-substrate.json`
+ collated `opcode-traces-collated.jsonl`, 94,920 events/64 sessions).** Top opcodes
(calls/sessions/RNG-mean → drives): lspo_monster (2314/22, μ64 → create_monster
145788r + get_table_mon* + get_location/is_ok_location retry), lspo_object (2014/25,
μ41 → create_object 81986r + get_table_obj*), lspo_trap (719/21, μ9 → create_trap),
lspo_door (665/23, μ0.9 → create_door+rnddoor), lspo_altar (30/14 → create_altar
μ29). High-RNG generators: lspo_mazewalk (μ2029), lspo_random_corridors (μ376),
lspo_replace_terrain (μ287), lspo_map (μ210), lspo_level_init (μ189). Firing-order
window (seed0360) shows exact nesting+per-call RNG (e.g. lspo_object 239r → get_table_objtype
0r → get_table_objclass 0r → create_object 233r). This + leaf captures + .lua text =
ground truth to port lspo_monster/object/trap/door/altar. NOT captured: per-opcode
Lua-stack args (reconstruct from .lua text + leaf otyp/coords).

**NEW DIVERGED (the porter/V5 board — NOT silenced, NOT fixed):**
- **mksobj __return__.corpsenm exp=0 got=-1 (17/500)** — GENUINE port bug. For 41
  specific otyps (e.g. otyp308 oclass8 FOOD) C sets corpsenm=0, JS leaves -1; 459
  recs correctly -1. js/mklev.js mksobj corpsenm init for those otyps. (Note: two JS
  mksobj exist — confirm js/mklev.js is the one resolved.)
- **mkclass rn2(2) deep-selection-loop (145/500, dnum=0 dlvl25)** — genuine (above).
- **rnd_offensive_item (2/2)** — the m_initweap.js:167 col-index bug (MONS[mndx][5] vs
  [6]) memory already filed; deep recs re-surface it as rng_result_tape_underrun.
- exercise (7/201), getbones (3/157), makedog (1/1): rng_result_tape_underrun — likely
  isolated-replay sub-fn RNG-tape artifacts (call sub-fns whose RNG the sweep doesn't
  feed); makedog is newly-swept. Triage to confirm artifact vs real before porter.
- sensemon (2/500 __return__ exp1 got0): the cansee/viz_array state-feed gap (memory),
  not a port bug.
- Pre-existing baseline artifacts unchanged: acurr/canseemon/find_ac/is_safemon/
  maketrap/mkobj/mon_*/newhp/newpw/obj_resists/u_on_upstairs.


### SP_LEV DEEP-CAPTURE EXTENSION (Parts 1/2/3) — 2026-06-09 (HARNESS)

Extended the capture recorder for the special-level (sp_lev.c) ORCHESTRATION
layer. Three changes, ONE recorder rebuild. sp_lev.c capture: 27→89 --wrap-
LINKABLE + 34 lspo_* opcodes + 16 intra-TU helpers via -finstrument-functions.
All uncommitted (orchestrator gates); do NOT git. NO nethack-c/frozen edits.

**PART 1 (staticfn unblock, generate-auto-trampolines.mjs).** Under NOSTATICFN
(Linux, config.h:278) `staticfn` expands EMPTY → those fns have EXTERNAL linkage
(global T), but the inventory still records them `static:true,extern:false` →
isCaptureable dropped 1393 as `static_not_extern`. NEW: `computeDefinedGlobalFuncs`
(readelf FUNC GLOBAL/WEAK, non-UND, from harness/build/obj/nethack) +
`resolveStaticfnUnblock` UNBLOCK a static_not_extern fn iff it is a defined global
symbol. **GUARD (critical, learned the hard way): also reject if the signature
uses a TU-LOCAL type** (a --wrap trampoline outside the TU cannot name a struct
declared inside the .c) — `computeHeaderDeclaredTypes` scans nethack-c/include +
harness/include + /usr/include/lua5.4 (the trampoline's reachable type universe
via hack.h→nhlua.h→lua.h; MUST include lua5.4 or every lua_State-taking helper
falsely flagged) and `signatureUsesNonHeaderType`. Result: 1336 UNBLOCKED, 4
true-local + 52 TU-local-type kept excluded (pbuf/readobjnam/ini_inv/
propagate_chain_lightning/shk-bill/config-parser). Also: EXTRA_INCLUDES_FOR_TYPE
extended for sp_lev.h types (monster/object/altar/region/corridor/room/
unpacked_coord/getloc_flags_t/packed_coord/...; word-boundary match + dedup), bad
`unpacked_coord *`→`struct unpacked_coord *` TYPE_NORMALIZE removed (anon-struct
typedef, no `struct` form), VALUE_STRUCT_RETURN_TYPES excludes by-value-struct
returns miscat. as scalar (get_unpacked_coord). captureable_total 1972→3083, all
3083 compile (full-file -fsyntax-only = 0 errors). OFFLINE FALLBACK: no objects →
unblock empty → byte-identical to pre-change (1972). Generator stat:
`staticfn_unblocked`.
  **KEY FINDING (intra-TU limit bites sp_lev):** Part 1 makes create_monster/
  get_location/get_table_* LINKABLE but they DON'T --wrap-capture — they are
  called ONLY intra-sp_lev.c (by the lspo_* handlers), and --wrap only intercepts
  CROSS-TU refs (UNIVERSAL_RECORDER "Intra-TU Capture Limitation"). Verified: a
  quest capture has 0 create_monster/get_location records. So the sp_lev
  orchestration helpers need PART 3, not --wrap. (The cross-TU sp_lev helpers —
  fill_special_room/create_room/check_room/get_coord/wallify_map/flip_level — DO
  --wrap-capture; that's the 7-of-89 that actually fire on a quest session.)

**PART 2 (depth side-channel — clears litstate_rnd + mkclass depth gap).**
harness/capture.c: snapshot_depth() records the RESOLVED `depth(&u.uz)`
(=svd.dungeons[dnum].depth_start+dlevel-1, dungeon.c:1431) as a TOP-LEVEL record
field `"depth":{val,dnum,dlevel}` (worn/traps pattern; zero positional-SCHEMA
width impact). depth() extern in extern.h, reached via hack.h. Pipeline: capture-
dedup.mjs (depth in input-identity hash + buildOutputRecord passthrough); replay-
core.mjs `seedDepthFromCapture` seeds game.dungeons[dnum].depth_start = val -
dlevel + 1 (JS depth() js/hacklib.js then resolves identically; no-op when depth
absent → backward-compat); loadGameFromMapstate gained a 5th `depth` param; auto-
replay-sweep.mjs passes record.depth. Also added `opcode_instrument_context()`
shim in capture.c for Part 3. **VERIFIED on seed0365 (Quest, dnum=2 records):
litstate_rnd 0/34 CLEAN** (the 17 dnum=2 records that used to rng_result_tape_oor
now pass). mkclass: 7 dnum=2 records pass; residual 6 diverged are dnum=0 dlvl25
deep-selection-loop (rn2(2) call-count, montoostrong via level_difficulty) — a
GENUINE porter/triage signal, NOT a depth gap (memory predicted this). Regression:
dist2/isok/is_pool_or_lava still CLEAN (depth no-op for depthless captures).

**PART 3 (lspo_* opcodes + intra-TU helpers via -finstrument-functions).** NEW
file `harness/opcode_instrument.c` (__cyg_profile_func_enter/exit, NOINSTR). Gated
build knob `OPCODE_TRACE=1` in recorder.mk: compiles ONLY sp_lev.c with
-finstrument-functions (per-file flag via `$(if $(filter %/sp_lev.o,$@),...)`),
links the instrument. Identity-SAFE (entry hook, NO symbol interposition) → does
NOT reintroduce the address-taken --wrap SIGSEGV (verified crash-free to dlvl25).
Hook gates this_fn against a runtime address table of the 34 lspo_* + 16 helpers;
emits opcode-order trace to `NETHACK_OPCODE_TRACE` (SEPARATE file — must NOT touch
the non-reentrant capture.c singleton that load_special holds open):
`{ev:opcode|helper, seq, op, phase:enter|exit, dnum, dlevel, depth, rng_at, ux,
uy}`. Pairing enter/exit gives the per-call RNG slice + firing order + nesting +
coords. **--WRAP GOTCHA (load-bearing): a helper that is ALSO --wrapped has its
real body renamed __real_<fn>; -finstrument injects the hook into the real body,
so this_fn=&__real_<fn>≠&<fn>(=__wrap). FIX: register BOTH &<fn> and a WEAK
&__real_<fn> (0 when unwrapped, skipped) in the table.** Without this the helpers
emit 0 events (opcodes still work — lspo_* are NOT --wrapped). VERIFIED seed0365:
1214 opcode + 5050 helper events; e.g. Quest lspo_altar→is_ok_location(0
rng)+create_altar(47 rng), lspo_door→create_door(2 rng). This is the orchestration
ground truth §5 said was missing.
  NOT captured: per-call Lua-stack ARGS (des.monster{...} table) — on lua_State,
  not C args; out of scope. Recoverable from the leaf (makemon/mksobj) + helper
  boundary captures the opcode drives.

**RECORDERS (uncommitted, side-tagged; live recorder-capture-multi-auto UNTOUCHED
= Jun 7):**
- `harness/build/recorder-capture-multi-auto-sp1` (Parts 1+2; OPCODE_TRACE off)
- `harness/build/recorder-capture-multi-auto-sp1-op` (Parts 1+2+3; OPCODE_TRACE=1)
  — USE THIS for sp_lev deep capture: pass `--recorder ...-sp1-op` to
  capture-from-session.mjs AND set env `NETHACK_OPCODE_TRACE=<path>` for the
  opcode trace. The regular capture (--wrap leaves + helpers + depth) goes to the
  normal --out; the opcode trace goes to NETHACK_OPCODE_TRACE.
Rebuild: `make -f harness/build/recorder.mk OPCODE_TRACE=1 CAPTURE_TAG=auto-sp1-op
CAPTURE_FNS="<KNOWN> $(CAPTURE_FNS_AUTO from auto_capture_fns.mk)"`. lua5.4 dev
headers/libs REQUIRED (present now; lost on pod restart historically).

**SINGLE BIGGEST REMAINING GAP for "trivially portable sp_lev":** the opcode trace
gives per-opcode ORDER + RNG slice + coords + which helper fired, but NOT the
per-opcode Lua-stack ARGUMENTS (the des.monster{class=..,x=..,y=..} table). The
porter reconstructs args from (a) the .lua script text (static — the scope's
transcription plan) + (b) the leaf captures (makemon/mksobj otyp/coords) the
opcode drives. If a future task wants per-opcode args directly, extend
opcode_instrument.c to read the lua_State stack at lspo_ entry (needs lua5.4
lua_to* API + hack.h's lua_State — moderate). Until then: opcode ORDER/RNG/coords
+ leaf captures + .lua text = enough to port lspo_monster/object/trap against
ground truth.



### What's Working

**Per-function sweep oracle** (`tools/equiv-test/auto-replay-sweep.mjs`):
- Discovers captures/, resolves JS counterpart, replays C-recorded state
- Supports: scalar, coord, struct-fields (Wave 6), string (Part A), null args
- Boolean return normalization: `false→0, true→1` for int-returning C functions

**Capture pipeline** (watcher + recorder + dedup):
- AFL watcher: `tools/afl-capture-watcher.mjs` — watches AFL queue, runs recorder, deduplicates
- Recorder binary: `harness/build/recorder-capture-multi-18254fbe2b18` (13162952 bytes = char* support)
- Per-pair cleanup fix: committed but requires watcher restart to take effect
- Dedup empty-file erasure fix: committed (no longer writes empty output when raw has 0 records)

**Sweep results (after batch 2, 2026-06-07):**
- 6 functions swept: dist2 (clean), isok (clean), vary_init_attr (clean), is_pool_or_lava (clean), find_ac (56/65 diverged), maketrap (81/81 diverged)
- 25 functions with non-empty captures (3146 total records)
- 2165/2190 functions still empty_corpus

**FULL SWEEP TRIAGE 2026-06-08** (`/scratch/sweep.json`, 2191 fns, node22):
- 37 swept: **18 clean**, 19 "diverged" — but ALL 19 are INSTRUMENT/ORACLE
  artifacts, ZERO are port bugs. Three classes:
  1. Object-graph capture/marshaling (~13): the `__error__` cluster — sensemon,
     canseemon, mon_visible, mon_nam, mintrap, obj_resists, is_safemon,
     mon_knows_traps (struct monst*/obj* fields uncaptured — sensemon's error
     NAMES the fix: add field to `STRUCT_FIELDS['struct monst *']` in
     `tools/generate-auto-trampolines.mjs`), find_ac (worn armor), maketrap
     (traps list), acurr ("Cannot create property 'acurr' on number 4" =
     marshaling treats the attr index as an object).
  2. Oracle return-compare too strict: mkobj 43/43 "diverged" but EVERY captured
     field matches (otyp 432/quan 1/spe 7/o_id 46/…); JS returns extra fields →
     compare must be SUBSET-of-captured, not exact.
  3. RNG result-tape not installed for isolated RNG-primitive replay: rnz
     (got 297 vs 19), rne (`rng_result_tape_oor: rne(3) got 0`). js/rng.js
     rnz/rne are C-faithful (verified) — the sweep just doesn't feed the
     result-tape; Cardinal Rule 2 is NOT violated.
  - end_running: 1/14, hero.multi MISSING (state-init: multi not set in replay).
- 2154 skipped: 1866 empty_corpus, 216 no_js_counterpart, 40 export_missing,
  21 struct_pointer_args_not_dereferenced (same object-graph gap as #1),
  ~4 module_import_failed (js/dbridge.js, js/mon.js missing) + misc.
- TAKEAWAY (data-backed): the per-fn oracle's rate-limiter is object-graph
  capture/marshaling (struct monst*/obj*, worn gear, traps), NOT porting. Two
  cheap oracle de-noise fixes need NO recorder rebuild: subset-compare (mkobj)
  + install RNG result-tape for rnz/rne. The big win (harness): widen
  STRUCT_FIELDS in generate-auto-trampolines.mjs → regen trampolines → rebuild
  recorder (NOTE: live campaign's watcher uses recorder-capture-multi-auto —
  coordinate the rebuild).

### Capture-Schema Widening DONE — 2026-06-09 (worn-gear + struct fields + traps)

Implemented capture-schema-spec.md §2-3 (HARNESS task). Sweep went **24→28 clean**
with NO regression (all 24 prior-clean stayed clean). Changes (all in working tree,
uncommitted — orchestrator reviews):
- **STRUCT_FIELDS (lockstep, both copies)**: added monst {minvis,mundetected,
  wormno,mtrapped,mtrapseen} + obj {oartifact} to BOTH
  `tools/generate-auto-trampolines.mjs` AND `js/struct_reconstructor.js`
  (no `src/struct_reconstructor.ts` exists — js/ authored directly).
- **Recorder side-channels (`harness/capture.c`)**: added `worn` + `traps`
  TOP-LEVEL record fields (NOT positional SCHEMA — zero dedup-width impact,
  mirrors `level_tiles`). snapshot_worn/snapshot_traps called from
  capture_emit_state_before; emit_worn_json/emit_traps_json from capture_commit.
  worn.a_ac = `objects[otyp].a_ac` (CLASS default ARM_BONUS multiplies, NOT a
  per-obj field — verified vs js/do_wear.js armBonus).
- **Pipeline wiring**: capture-dedup.mjs (worn/traps in input-identity hash +
  buildOutputRecord passthrough), replay-core.mjs loadGameFromMapstate +
  applyMapstateToGame (4-arg: +worn,+traps → applyWornToGame/applyTrapsToGame),
  auto-replay-sweep.mjs passes record.worn/record.traps.
- **Recorder**: side-tagged `recorder-capture-multi-auto-wg` (CAPTURE_TAG=auto-wg).
  Live `recorder-capture-multi-auto` UNTOUCHED.
- **ENV REPAIR (flag for human)**: lua5.4 headers+lib were MISSING from the VM
  (lost in the 06-08 pod restart); recorder.mk needs them. `sudo apt-get install
  liblua5.4-dev liblua5.4-0` restored them. Any future recorder rebuild needs lua.

**Per-target before→after:**
- find_ac: DIVERGED hero.uac(6 vs 10) → **CLEAN** ✓
- mon_visible: ERROR 'minvis' → **CLEAN** ✓
- mon_knows_traps: ERROR 'mtrapseen' → **CLEAN** ✓
- obj_resists: ERROR 'oartifact' → **CLEAN** ✓
- mintrap: CLEAN → **CLEAN** (now faithfully fed traps list)
- canseemon / is_safemon: ERROR 'minvis' → now **REAL DIVERGENCE** `__return__`
  exp=1 got=0 (NOT silenced). ROOT CAUSE = a DIFFERENT capture gap: canseemon
  calls `cansee(mx,my)` (js/vision.js:654) which reads `game.viz_array[y][x] &
  IN_SIGHT`; NO capture field feeds viz_array, so cansee→false where C could see.
  PROVEN state-feed gap, NOT a port bug (js canseemon/cansee are C-faithful;
  injecting viz_array IN_SIGHT flips JS 0→1 to match C). is_safemon inherits via
  canspotmon→canseemon. **NEXT INSTRUMENT (follow-on harness task): capture the
  hero visibility/viz_array state** (or a derived per-cell IN_SIGHT/COULD_SEE
  side-channel like level_tiles, reconstructed onto game.viz_array) to unblock
  canseemon/is_safemon/canspotmon and any cansee-dependent fn.

### SWEEP SENSITIVITY (V2 meta-validation) — 2026-06-09

Mutation-tested the oracle (inject a fault into a clean fn's JS → sweep → must
catch → revert byte-identical; all 6 files restored, tree clean). **Comparators
are SOUND; "clean" can be VACUOUS.**
- Sensitivity 14/21 caught = 67%, but EVERY miss is a CORPUS-coverage or
  pointer-gate gap, not a comparator flaw — the same fault on an EXERCISED path is
  caught 100% (controls 3c/3d/3e/8b/7a/10 prove it).
- Compare modes 13/13 sound: subset-object compare flags differing/missing
  captured keys (extra JS-only keys correctly ignored); the pointer-identity GATE
  (`returnComparable()` auto-replay-sweep.mjs:354-366) SKIPS comparison for
  pointer-return types (numeric address / null) — defensible but the SOLE cause of
  t_at/sobj_at blindness; the RNG tape catches over-consumption (underrun) + oor
  but NOT pure under-consumption with no state effect.
- **VACUOUS-CLEAN findings (the "28 clean" is partly overstated):**
  - **`sobj_at` is a `return false;` STUB passing CLEAN over 302 all-null records**
    (zero found-cases; pointer-gate hides the bogus return). `t_at` same.
  - `isok`: corpus x∈[0,77] y∈[0,19] (never x=78/79, y=20, y<0) → upper-bound
    off-by-ones INVISIBLE; lower bounds exercised + caught.
  - `sensemon` (387 recs all return 0), `is_pool_or_lava` (81 recs, ZERO
    level_tiles → only the `!lev` short-circuit verified), mintrap/mon_knows_traps/
    obj_resists: SINGLE-VALUED return corpora → only one branch verified.
- TAKEAWAY: false-positives ~eliminated (Phase 1); false-NEGATIVES are real and
  CORPUS-driven. Fix is NOT the oracle (sound) — it is (a) AFL branch coverage [V4]
  + (b) an oracle HONESTY signal: report per-fn return-branch diversity so "clean
  over 1 branch" reads LOW-CONFIDENCE [task 12].

### AFL LOOP COVERAGE — ROOT CAUSE (V4) — 2026-06-09

**KEYSTONE: across ALL 35,668 capture records (2191 files), max dungeon level
reached = 1 (dlevel∈{0,1}), max turn 231.** The oracle has only ever asserted on
dlvl-1 early-game state — this ONE fact subsumes every V2 coverage gap. Root cause
(confirmed in code):
- IR header carries the RNG seed; afl-harness.c:230 reseeds + newgame() rebuilds
  terrain/monsters/objects deterministically. The mutator's 7 arms (mutator.c)
  mutate ONLY the command stream, never the seed; AFL_CUSTOM_MUTATOR_ONLY=1
  disables AFL havoc → seed FROZEN. The 3606-entry queue decodes to only 70
  distinct seeds = the committed seed_corpus. ~70 fixed layouts forever.
- More runtime won't help: the depth-band reward fires on IR STEP COUNT, not
  dungeon level (afl-harness.c:67-115) → AFL maximizes session LENGTH (mean 314
  steps) on dlvl 1. `dodown`(`>`) has 0 records despite 68% of sessions issuing
  `>` (descents land on walls); deepest seed seed0360 reaches Dlvl:47 in its
  contest session yet every capture from it is dlvl-1.
- Loop HEALTH otherwise fine: 100% stability, 0 crashes, bandit sound
  (preamble-fixation arm 2827 sels). empty_corpus FLAT at 1868 (only 315/2191 fns
  ever hit). Zero-byte raws = the 1868 unreached fns (trampoline pre-creates one
  file per symbol) — benign, NOT a bug (v4_lead resolved).
Full report: /scratch/afl-coverage-audit.md. FIXES (follow-on tasks):
- R1 (HARNESS, top leverage): depth reward → u.uz.dlevel, not IR step count.
- R2 (HARNESS): reseed mutator arm → fuzzable header seed → layout diversity.
- R3 (cheap, no rebuild): promote deep contest sessions (seed0360→Dlvl47) +
  truncated prefixes into -i seed_corpus; terrain-probe seeds.
- R4 (tooling): EXPLORE steering targets+verb-hints in seed-steering.mjs.
- R5 (oracle)=task 12 branch-diversity honesty signal.

### R3 DONE + KEY NEGATIVE RESULT — 2026-06-09 (deep_corpus seeded; IRs DON'T replay deep)

Implemented R3 (HARNESS, no rebuild). Tool: `harness/ir/gen-deep-corpus.mjs`
(reuses sessions-to-ir-seeds.mjs::sessionToIr; decode-verifies each IR). Output:
**62 IR seeds into `harness/ir/deep_corpus/` (15 full dlvl≥3 sessions + 47
truncated-prefix seeds), all decode-clean; 59 new untracked, 3 byte-identical to
committed**. Full seeds: seed0800(Dlvl49) 0360(47) 0362(43) 0364(34) 0366(27)
0368(26) + quest-tour cluster 0365/0370/0371/0367/0361/0369/0372(21-25) 0363(15)
0006(3). Prefixes named `<sess>.d<dlvl>-s<steps>.ir`, cut right AFTER each descent
(session-dlvl d2..d49). Left in working tree; orchestrator commits (do NOT git).

**CRITICAL MEASURED FINDING (3-way confirmed): converted-session IRs do NOT
descend through the harness — they replay entirely on the START level (~dlvl 1-2),
regardless of the source session's depth.** Evidence:
  1. `makelevel(...:1410)` (regular-level gen) fires EXACTLY ONCE for seed0360/0015/
     0002/8000 — same as a 0-descent session.
  2. **mineralize-EPISODE count = 1** for ALL of seed0015(sess-dlvl2), 0002(dlvl2),
     0006(dlvl3), 8000(dlvl1) — calibrated proxy = #regular levels generated = the
     hero never left level 1. (mineralize runs once unconditionally at end of every
     regular makelevel, mklev.c:1558; cluster rng lines by call-count gap.)
  3. Matches the audit's "every capture from seed0360 is dlvl-1" directly.
CAUSE: (a) IR tag space NOPs menu-letters/`#`-ext-cmds/count-prefixes/travel
(sessions-to-ir-seeds.mjs lossy edge), AND (b) even the IR-encodable `>` desyncs —
seed0015's IR DOES contain tag 0x32(`>`) + the right movements, but an early
prompt/NOP shifts keystroke alignment so the hero isn't on the downstairs when `>`
fires (dungeon is identical by frozen seed, hero tile is 1 off). So deep_corpus
seeds are **mutation RAW MATERIAL (descent command sequences) for AFL once R1's
depth reward selects for descent — NOT deterministic deep states.** ⇒ **R1
(depth-band reward → u.uz.dlevel) is the true keystone; R3 alone cannot raise
depth.** Recommend prioritizing R1 + R2 (fuzzable seed) over expecting R3 to move
the dlvl floor.

MEASUREMENT-TOOL GAP found: NO clean per-IR dlvl readout exists w/o rebuild. The
recorder shim emits ONLY map rows 1-21 (NO status line — shim_status_update is a
no-op, win_shim.c:706; 3.7 field-based status discarded) so screen.log has no
`Dlvl:`. recorder-capture-multi-auto via NETHACK_REPLAY_KEYS captures zeroed
pre-game state (dlevel=0, all hero.*=0) and TIMES OUT on full sessions — it's built
for AFL-queue capture, not session replay. Cheapest real depth instrument =
mineralize-episode count from the plain recorder's RNG log (scripts in
/scratch/deep-verify/, ephemeral). A proper fix is R1's reward path or a tiny
env-gated `depth(&u.uz)` stderr print in the recorder (needs rebuild).
node22 binary is `/usr/lib/code-server/lib/node` (the `node22`→`/opt/node22`
symlink is BROKEN).

### LOOP-FIX RESULT (R1/R2/R3) — 2026-06-09: depth STILL 1; descent-replay is the real blocker

Resumed campaign (18 workers, all fixes committed: R1 7cfe4df, R2 8d55c16, R3
bfdbe9d, +.cur_input fix b882a99) + 45-min depth poll. Verdict:
- **R2 (reseed) WORKS**: AFL corpus 112→2858 in 45 min, 944,618 raw capture
  records, diverse layouts. The layout-diversity axis is solved.
- **DEPTH STAYS 1**: max dungeon.dlevel across ALL 944k raw records = 1 (905k at
  dlevel 0 = chargen/init, 41k at dlevel 1, ZERO deeper). AFL never descends.
- R1 (depth reward) is CORRECT but INERT — no descending input exists to reward;
  R3's deep seeds are raw material AFL can't replay deep.
- **TRUE BLOCKER = descent-replay fidelity** (R3 predicted it). BOTH capture
  sources fail to descend: (a) the AFL/IR command stream can't faithfully descend
  (`>` desyncs — hero ends one tile off the downstairs; IR tag space NOPs
  navigation/travel); (b) the alternative — re-recording contest sessions, which
  DO reach Dlvl:47 faithfully — is broken: the capture recorder via
  NETHACK_REPLAY_KEYS times out on full sessions + zeroes pre-game state.
- **CONSEQUENCE (keystone): the per-fn oracle's coverage is structurally CAPPED at
  dlvl-1.** Only ~315/2191 fns ever hit; the mid/late-game majority is unreachable.
  Layout diversity alone doesn't help (944k raw → ~0 new dedup'd unique: diverse
  layouts give SIMILAR per-fn dlvl-1 inputs; only DEPTH/new game-phases widen
  per-fn branch coverage).
- NEXT FORK (GO-worthy): (a) fix AFL/IR descent fidelity (converter + tag space +
  keystroke alignment — big), or (b) fix capture-from-contest-sessions (the
  faithful deep keystroke streams already descend; fix the recorder session-replay
  timeout/zeroing — likely cheaper). Recommend (b).
- Campaign still running (18 workers, 100% stability) but LOW-yield until descent
  is fixed (mostly re-deduping dlvl-1 layouts) — throttle/stop is an option.

### DESCENT UNLOCKED (path b) — 2026-06-09: the dlvl-1 cap is BROKEN

Root cause (deeper than the timeout theory): the headless shim STUBBED the
windowport input procs (get_ext_cmd=-1, getlin="", yn_function=default,
select_menu=0). Contest sessions are keystroke-granular and route chars THROUGH
those procs (esp. the startup ask_do_tutorial answer); stubbed → answer-keystrokes
leaked to the command loop and desynced every later key by one → `>` fired off the
downstairs → never descended. FIX (committed 35230b2): route nhgetch/get_ext_cmd/
getlin/yn_function/select_menu/message_menu through one shim_replay_getch()
(harness/win_shim.c, NON-AFL only via #ifdef AFL_HARNESS) + ungate tutorial for
non-AFL replay (harness/sys_harness.c). New tool tools/capture-from-session.mjs.
PROOF: replaying contest sessions DESCENDS — seed0360 → dungeon.dlevel 25,
seed0800 → 29 (was hard-capped at 1 across all 944k AFL records). AFL loop untouched.
DEEP CAPTURE SOURCE = contest sessions (faithful keystrokes), NOT AFL/IR (can't
descend). capture-from-session.mjs replays them through the capture recorder.
REMAINING BLOCKER (task 17): the FULL 2180-fn capture recorder SIGSEGVs at the
first level transition — a pre-existing --wrap/function-pointer-table identity bug
(fault_addr==RIP wild jump; crashes even with the capture probe off; not stack
overflow), invisible until descent. So deep capture currently works only on small
wrap sets (dist2/isok proven deep to dlvl 25/29). Fix = exclude functions whose
address is taken (function-pointer tables) from the capture wrap set (trampoline
generator); NOT a nethack-c edit. Agent bisected one crasher to ~12 fns
(beautiful..block_door; ruled out bhitm/bhito, bind_*, dodown, bot); ≥1 more
outside that range; 136-fn Adjmonnam..bcsign set + small sets are crash-free.
OPS LESSON: /scratch tmpfs hit its 250k-inode cap (the 18-worker AFL queue) —
cleaned (rm /scratch/afl-out → 839 inodes used). For long campaigns put AFL -o on
ext4 or raise nr_inodes; staged deep captures went to /var/tmp/session-captures
because /scratch was full.

### FULL-RECORDER SIGSEGV FIXED — 2026-06-09: deep capture works across ALL ~1972 fns

The full-wrap-set recorder SIGSEGV at the first level transition was THREE
distinct crash classes, not one. All now fixed; **recorder-capture-multi-auto-wg3
replays seed0360 to dungeon.dlevel 25 (the session's full depth) with NO crash,
450 distinct fns captured deep** (was 179 fns @ dlvl-1 when it crashed). Proof:
`tools/capture-from-session.mjs seed0360 --recorder
harness/build/recorder-capture-multi-auto-wg3 --timeout 0` → maxDlvl=25, exit 0,
785,507 records spanning dlvl 0→25.

Diagnosis method (no gdb on the VM): harness/sys_harness.c already has a SIGSEGV
handler printing RIP+stack; run under `setarch -R` (ASLR off, base
0x555555554000) and map addrs with `readelf -sW` + a binary-search symbol table.
Ground-truth address-taken detection = DISASSEMBLY (objdump -dr), classify each
reloc-against-a-FUNC-symbol by the INSTRUCTION MNEMONIC (call/jmp = safe; lea/mov/
.quad = address-taken). Reloc TYPE alone is INSUFFICIENT: R_X86_64_PC32 addend -4
is shared by `call rel32` AND `lea reg,[rip+sym]`. Source-name scanning is also
insufficient (locals/params/fields shadow fn names; e.g. `int weight`).

THREE crash classes + fixes (all in tools/generate-auto-trampolines.mjs +
harness/capture.c — NO nethack-c edits):
1. **ADDRESS-TAKEN (205 fns)**: fn stored in a fn-ptr table / loaded via lea/GOT;
   --wrap breaks identity → wild indirect jump on a level-transition callback
   (timeout_funcs[] timers, extcmdlist[]/movement cmds, lspo_* lua opcodes,
   afternmv wear callbacks, bless/curse, bhit/walk_path callbacks). FIX:
   `ADDRESS_TAKEN_EXCLUDE` static set in generate-auto-trampolines.mjs, AUTO-
   RECOMPUTED at gen time from disassembly of harness/build/obj/nethack (union +
   stale-warn). isCaptureable() reason `address_taken`.
2. **CALLBACK-PARAM (3 fns: iter_mons, detecting, selection_iterate)**: take a
   `void(*)(...)` PARAM the Wave-4 inventory mis-parses as args:[], so the
   trampoline calls __real_fn() WITHOUT forwarding the callback → real fn reads
   vfunc from an uninit register → `(*vfunc)()` wild jump. THIS was the actual
   first seed0360 crasher (goto_level→update_mlstmv→iter_mons(set_mon_lastmove);
   __wrap_iter_mons had no `mov %rdi` before `call iter_mons`). FIX:
   `CALLBACK_PARAM_EXCLUDE` static set, recomputed from C source (fn-ptr params,
   inline `(*x)(...)` OR fn-ptr typedef like select_iter_func). reason
   `callback_param`. (This is the `complex_arg_type` exclusion the inventory's
   mis-parse hides.)
3. **DEALLOCATOR state_after walks freed memory (capture-probe bug, NOT --wrap)**:
   wrapping dealloc_monst/dealloc_obj/obfree/dmonsfree etc. runs capture_emit_
   state_after_diff AFTER the free; s_fmon_count walks `fmon` → derefs freed
   `m->nmon` → SIGSEGV (fault_addr != RIP, a wild READ). 173 emitted fns free
   memory so EXCLUDING them all is wrong. FIX (harness/capture.c): made the 5
   SCHEMA list-walkers (fmon/fobj/invent/ftrap/stairs) + snapshot_traps DEFENSIVE
   via cap_next()/cap_readable() — bounded walk (CAP_LIST_MAX) + validate each
   node ptr against /proc/self/maps readable ranges (parsed once, cached w/
   last-hit fast path, refreshed on miss) before deref. Under-counts during a
   teardown (acceptable; the record is inside a deallocator, not a diff target)
   and keeps running. Preserves capture of all 173 free-ing fns.

ARTIFACTS: generator now emits 1972 (was 2180): 205 address_taken + 3
callback_param excluded. Trampolines harness/capture_auto_trampolines.c +
auto_capture_fns.mk regenerated. Recorder `recorder-capture-multi-auto-wg3`
(CAPTURE_TAG=auto-wg3). The DEFAULT recorder for capture-from-session.mjs is still
`recorder-capture-multi-auto-wg` (wg/wg2 are the OLD crashing builds; wg3 is the
fixed one — capture-from-session.mjs DEFAULT_RECORDER should be pointed at wg3, or
pass --recorder). Live AFL watcher uses recorder-capture-multi-auto (UNTOUCHED;
coordinate a rebuild if the watcher should pick up the fix). All changes
uncommitted in working tree (do NOT git; orchestrator reviews). Regenerate list:
the generator auto-recomputes both sets if harness/build/obj/nethack exists; else
static fallback.

### DEEP-CAPTURE INTEGRATED — KEYSTONE REALIZED 2026-06-09 (dlvl cap 1→29)

Captured DEEP from the 21 descending contest sessions via
`tools/capture-from-session.mjs --recorder recorder-capture-multi-auto-wg3
--timeout 0 --parallel 21` (staged /var/tmp/deep-capture; 0 crashes, 0 timeouts;
14 sessions descended dlvl 6-29, seed0800→29). 6.5M raw → 272k capped (50/fn@dlvl)
→ additive dedup-merged into tools/equiv-test/captures (backup
/var/tmp/captures-backup-20260609-135630, 2191 files). Merge: 301 merged_ok + 262
new_fn + 20 copied + 9 nondeterminism-kept + 2 width-mismatch (maketrap/set_corpsenm
existing were stale 48-key, wg3 emits 49 incl `context.ident`; replaced w/ deep-only).

**COVERAGE GAIN (baseline→deep), max corpus dlvl 1→29, records 35.7k→96.5k:**
- swept 37→47 (+10); clean 24→26; clean-hi-confidence FLAT at 10; UNDER-EXERCISED 14→16
- diverged 13→21 (+8 NEW); empty_corpus 1866→1604 (-262 NEW reachable fns)
- NEW swept (were empty/unreachable): free_rect, hastrack, mkclass, mkclass_aligned,
  mon_learns_traps, nomul, rnd_defensive_item, rnd_misc_item, rnd_offensive_item,
  see_with_infrared. ZERO regressions (0 fns lost, 0 records lost vs baseline).
- side-effect: no_js_counterpart 216→395, struct_ptr_not_deref 21→72 (deep reached
  many more unported / pointer-arg fns — these are NEW bug-board rows too).

**THE 8 NEW DIVERGED (mid/late-game signal, /var/tmp/sweep-deep.json):**
- GENUINE: **sobj_at** (js/mklev.js, was the VACUOUS-clean `return false` stub over
  302 null recs — deep dlvl25 found a real obj {o_id3342,otyp475}, got 0) +
  **sensemon** (js/display.js, was vacuous 0-only; deep exp=1 got=0). These two are
  the keystone proof: DEPTH converted vacuous-clean→real divergence.
- CAPTURE-SCHEMA-GAP (harness: add `mndx` to STRUCT_FIELDS['struct monst *']):
  rnd_defensive_item 160/160, rnd_misc_item 74/74, rnd_offensive_item 1/1 (all
  js/makemon.js + m_initweap.js — monster-gen item selection, deep-only).
- RETURN-MARSHAL (oracle: struct-ptr return captured as {pmidx:N}, JS returns bare
  int N — same fix-class as mkobj subset-compare): mkclass 500/500, mkclass_aligned
  1/1 (js/makemon.js). RNG IS faithful (got same pmidx); only the wrapper differs.
- RNG-TAPE isolated-replay artifact (tape under-feeds, NOT a port bug): litstate_rnd
  (js/mkmap.js rnd(4) got 6 oor). [newhp/newpw/u_on_upstairs same class but already
  baseline-diverged.]
NOTE: acurr/obj_resists/canseemon/is_safemon/mon_visible/mon_nam/mon_knows_traps/
find_ac/mkobj/maketrap/newhp/newpw/u_on_upstairs were ALREADY diverged in baseline
(pre-existing artifacts, not new). DEEP raws kept at /var/tmp/deep-capture +
manifest.json; merge report /var/tmp/deep-staged/_merge-report.json. Did NOT git
(orchestrator gates the corpus); captures/ is gitignored except 17 fixture files
(5 of which — add_to_buried/maketrap/mcalcmove/next_ident/set_corpsenm — now show
modified). NEXT: (a) widen STRUCT_FIELDS mndx + (b) oracle pmidx/subset return
compare clear ~8 of the 8-13 artifacts; sobj_at + sensemon are real V5 porter rows.

### DEEP-DIVERGENCE DE-NOISE (FIX 1/2/3) — 2026-06-09: 3 cleared, 2 keystone findings

Cleared instrument artifacts from the deep sweep (baseline /var/tmp/sweep-deep.json:
47 swept, 26 clean, 21 diverged). Result: **clean 26→29, diverged 21→18, ZERO
regressions** (all 26 baseline-clean stay clean; the 15 untouched diverged fns
byte-identical first-divergence). Only 2 files changed (uncommitted; do NOT git):
`tools/equiv-test/lib/replay-core.mjs` + `js/struct_reconstructor.js`.

**FIX 1 (oracle, DONE) — pmidx canonical-id-wrapper return compare.** replay-core
`assertReturnEqual`: when C captured a SINGLE-field struct-ptr return as a one-key
wrapper `{pmidx:N}` (buildReturnCapture for `struct permonst *`) and the JS port
returns the bare scalar `N`, unwrap C's wrapper to its id and compare as scalars.
Data-driven: the wrapper-key set = STRUCT_FIELDS types whose field list has length 1
(`CANONICAL_ID_WRAPPER_KEYS`, today just `pmidx`); MULTI-field structs (obj/monst)
still go through the object-subset path. Gated: only unwraps when jsRet is NOT a
plain object. Sensitivity-proven: wrong pmidx (130/0/null) still DIVERGES; non-canonical
single-key `{count:5}` NOT unwrapped. → **mkclass_aligned CLEAN**. mkclass dropped
500→252 but did NOT clear (see FIX 2 — it ALSO has the depth gap).

**FIX 3 (oracle alias, DONE — NO recorder rebuild needed) — monst `mndx`.** KEY
FINDING: `mndx` is NOT a `struct monst` member (monst.h:95 has `short mnum`
"permanent monster index number"; mndx is the LOCAL result of `monsndx(mtmp->data)`).
C INVARIANT (mon.c:75-82, impossible()+repair): `mtmp->mnum == monsndx(mtmp->data)`,
so the already-captured `mnum` IS the mndx the JS reads (`monsndx(mtmp)=mtmp.mndx ??
mtmp.mnum`, js/makemon.js:830). So the literal task ("add mndx to STRUCT_FIELDS,
rebuild") was WRONG — `arg->mndx` would not compile. Faithful fix = a JS-side
DERIVED alias: `DERIVED_ALIASES['struct monst *']={mndx:'mnum'}` in
struct_reconstructor.js, populated onto the reconstructed obj BEFORE the strict
Proxy so the whitelist permits `.mndx`. STRUCT_FIELDS stays byte-identical across
both copies (lockstep intact); existing captures already carry `mnum` → works with
NO rebuild/recapture. → **rnd_defensive_item 160/160 CLEAN, rnd_misc_item 74/74
CLEAN**. Other uncaptured monst fields (cham,…) STILL throw (gap detection preserved).

**rnd_offensive_item — REAL PORT BUG unmasked (NOT silenced).** mndx fix converted
its error mndx→`rng_result_tape_underrun`. Root cause = a COLUMN-INDEX BUG in
`js/m_initweap.js:167`: `monMflags1(mndx)=MONS[mndx][5]` reads col5 (=mr1 resistance
bitfield, ~always 0) but mflags1 is **col6** (js/makemon.js:844 reads col6 correctly,
with the comment "row[5]=mr1, row[6]=mflags1"). So m_initweap's animal/mindless/
humanoid/flyer checks all silently fail. Proof: species 174 (the failing record,
mlet 34) + giant ant (idx0): col6&M1_ANIMAL=true, col5&M1_ANIMAL=false. C
`rnd_offensive_item` early-returns 0 (no RNG) for animals; JS misses it → consumes
RNG → underrun. **PORTER TASK: fix js/m_initweap.js monMflags1 to read MONS[mndx][6]
(+ note it OMITS the `attacktype(pm,AT_EXPL)` and `mindless()` early-return clauses
that muse.c:2039 has — JS only checks ANIMAL/GHOST(54)/KOP).**

**FIX 2 (litstate_rnd) — DUNGEON-TOPOLOGY capture-schema gap, NOT a port bug, NOT
in-scope to fix in the oracle alone. Left FLAGGED-real-not-silenced (FIX 2 spec
accepts this).** Root cause (PROVEN, not the rne/rnz nesting class): C
`litstate_rnd` (mkmap.c:445) calls `rnd(1+abs(depth(&u.uz)))`; `depth()`
(dungeon.c:1431) = `dungeons[dnum].depth_start + dlevel - 1`. The capture records
`dungeon.dnum`+`dungeon.dlevel` but NOT `depth_start`, and `depth_start` is
PER-SEED-RANDOM (dungeon.lua base+range, assigned at dungeon-init via RNG — not
static). So replay's JS `depth()` (js/hacklib.js:23) falls back to `dlevel` →
computes a too-small `rnd(N)` arg → C's faithful rnd RESULT (e.g. 6) is out-of-range
for JS's rnd(4) → `rng_result_tape_oor`. ALL 29 failing recs are dnum=2 (the Quest,
largest depth offset); dnum=0/1/3/4 pass. PROOF it's a state gap not a port bug:
injecting the correct depth makes **29/29 → CLEAN** (litstate_rnd + js depth are
C-faithful — Cardinal Rule 5, do NOT touch). SAME gap caps **mkclass** (252 residual:
level_difficulty()=depth → maxmlev gates montoostrong→rn2(2) call count; +17 dnum=0
recs at dlvl25 are deep-level selection-loop divergences, porter/triage signal).
THE REAL FIX (follow-on HARNESS task, parallel to the canseemon/viz_array gap):
capture `depth(&u.uz)` as a SIDE-CHANNEL record field (worn/traps pattern in
harness/capture.c — snapshot in capture_emit_state_before, emit in capture_commit,
passthrough in capture-dedup.mjs) and in replay-core seed `game.dungeons[dnum].
depth_start = capturedDepth - dlevel + 1`. NOT done here: capture.c + capture-dedup.mjs
are outside this task's allowed-files guardrail (only replay-core/auto-replay-sweep/
generate-auto-trampolines/struct_reconstructor/regenerated-trampolines), and it needs
a recorder rebuild + multi-session recapture (seed0360/0369/0370/0371). Clears
litstate_rnd + mkclass; does NOT help newhp/newpw/u_on_upstairs (those are a DIFFERENT
gap — gu.urole/urace advancement tables {enadv.*, xlev} not captured; newpw is
role/race, not depth).

**STILL-DIVERGED after this work (18): the 15 pre-existing baseline artifacts
(acurr/canseemon/find_ac/is_safemon/maketrap/mkobj/mon_knows_traps/mon_nam/
mon_visible/newhp/newpw/obj_resists/sensemon/sobj_at/u_on_upstairs) + mkclass
(depth-gap+deep-sel) + litstate_rnd (depth-gap) + rnd_offensive_item (REAL m_initweap
col bug).** sobj_at + sensemon remain the genuine V5 porter rows.

### Known Bugs (from sweep) — RE-DIAGNOSED 2026-06-08

1. **find_ac**: NOT a port bug — **false divergence from a capture-schema gap.**
   The sweep `state_before` records only scalars (hero stats, `invent.count`,
   `traps.count`, …) and does NOT record the worn-armor objects (uarm/uarmc/
   uarmh/uarmf/uarms/uarmg/uarmu → {otyp,a_ac,spe,oeroded,oeroded2}). So the
   oracle replays find_ac with empty armor slots → JS correctly returns the
   naked base `uac=10`, while C had armor → `6`. PROVEN: `js/do_wear.js`
   find_ac returns exactly 6 when given armor whose ARM_BONUS sums to 4 (a_ac
   2+2, or a_ac3+spe1). JS find_ac is a faithful line-by-line port — do NOT
   "fix" it (Cardinal Rule 5). FIX = widen the capture schema to record worn
   gear (HARNESS task), then find_ac sweeps clean.
2. **maketrap**: args {x,y,typ} ARE captured; C links trap (traps.count 0→1,
   returns ptr). JS → `traps.count=null`. Likely the SAME object-graph gap
   (replay has no traps list to mutate/read), not confirmed a port bug. Two JS
   maketrap exist: src/trap.ts:244 (exported, sync) and src/mklev.ts:2702
   (local, async) — confirm which the oracle resolves before judging.

### Capture Format

- Pre-Wave-6: `cc_ptr: 1` opaque pointer → skipped as `stale_capture_pre_r8.1`
- Wave-6: struct fields `{o_otyp: N, o_id: M, ...}` → reconstructed via `struct_reconstructor.js`  
- Wave-7 (char*): `{s: "actual_string"}` → passed through directly
- Default: `{name_ptr: N}` canonical ID → skipped as `struct_pointer_args_not_dereferenced`

### AFL Campaign

- 4331 corpus entries, 99.98% stability, 20 workers
- Watcher using batch processing; currently on batch 5 (post batch-2 which took 2.5 hours)
- Big raw files: lowc.raw.jsonl 406MB, eos.raw.jsonl 269MB (dominate dedup time)
- Deep AFL seeds: 12 sessions 357-910 steps + preamble-fixation arm 6

### Pending Work

- DONE 2026-06-08: campaign relaunched fresh on RAM disk (/scratch) after pod
  restart + AFL++ reinstall; watcher has the per-pair cleanup fix. Captures now
  ~2191 files / 35.7k records on ext4.
- **Capture-schema widening for worn-armor objects (HARNESS task)** — unblocks
  find_ac (proven false-divergence) and the whole armor/worn-dependent function
  class. Likely the same widening helps maketrap (traps list) and Layer B
  (fobj/fmon). This is now the rate-limiter for the per-fn oracle. See
  [[project-scratch-storage-layout]] for how to run things post-restart
  (node22 at /usr/lib/code-server/lib/node; sweep needs it).
- Layer B (mapstate fobj/fmon chain schema widening) — deferred until mid-game captures exist
- Add char* type to STRUCT_FIELDS TYPE_NORMALIZE for consistency (const char* already handled)
- Do NOT file find_ac as a porter task (it is correct; see Known Bugs #1).

### CAMPAIGN OPS FINDING — 2026-06-10 (deep capture extraction ≠ live watcher)

First 8h campaign on the descent-fixed binary (8 workers): the FUZZER works great —
corpus grows deep (sample max depth 48, ~half of entries depth>1, 0 crashes, stability
~98%). But the live `afl-capture-watcher.mjs` does NOT extract the deep value:
(1) it OOM'd (V8 GrowArrayElements) processing deep-session captures — deep runs emit
~100x more records (181k/session, hundreds of MB) than the watcher's in-memory
batch+dedup model handles; restart with `NODE_OPTIONS=--max-old-space-size=8192
--parallel 1` survives but (2) is far too slow (still on the 111-seed batch after 24min)
and (3) blanket-captures every queue entry — which are dominated by SHALLOW mutants — so
it just re-captures the same ~315 dlvl-1 fns with zero new depth; committed fixtures
unchanged. The deep value lives in the rare deep entries (the 59 descending seeds + deep
mutants). RIGHT EXTRACTION = targeted: `capture-from-session.mjs` on depth-stratified
deep entries (proven to descend to dlvl 25-47), NOT the live blanket watcher. Plan: let
AFL build the corpus full 8h (durable on /scratch), then run a bounded targeted deep
capture over deep entries at end-of-run. The watcher needs a streaming dedup + deep-entry
prioritization (or a per-session record cap) to be viable live — follow-on harness task.

### CAMPAIGN OPS — /scratch inode cap bites HARDER post-descent (2026-06-10)
Descent opened a huge new coverage space, so AFL saves paths far faster than the
dlvl-1-capped era. 8 workers drove /scratch (tmpfs, 250k-inode cap) from 21%→46% in ~2h
(the AFL queues are ~97% of inodes, NOT the watcher). Mitigation that worked mid-run:
(1) reduce 8→4 workers (`pkill -INT -f 'afl-fuzz.*-S workerN'`; halves growth),
(2) reclaim stopped secondaries' dirs (`rm -rf /scratch/afl-out/worker4..7` — the primary
already synced their finds; freed ~52k inodes, 46%→36%). LESSON: for a multi-hour
descent-era campaign, 4 workers is the safe default on this VM's 250k-inode /scratch;
8 workers needs inode headroom monitoring (`df -i /scratch`) or AFL_OUT on ext4.

### FIRST DESCENT-ERA CAMPAIGN COMPLETE — 2026-06-10 10:38 UTC
8h run (4 workers after the inode mitigation), clean auto-stop, 0 crashes, 239k execs,
46,736 primary-queue entries. Corpus depth: ~38% deep (depth>1), MAX DEPTH 53 — the
fuzzer discovered states DEEPER than any seed (seed max was 47), proving descent-era
fuzzing genuinely explores new mid/late-game space (was hard-capped at dlvl 1 for
months). AFL stability drifted 96%→69% over the run (deep-state nondeterm; the specific
descent seeds stay deterministic — broad-fuzz noise, not a regression). Corpus preserved:
/home/researcher/ir-descent-campaign-20260610/primary-queue.tar.gz (11M) + fuzzer_stats.
Live /scratch/afl-out left intact for extraction. NEXT (awaiting user greenlight): the
deep-capture EXTRACTION — targeted capture-from-session over depth-stratified deep
entries to feed the oracle (the live watcher can't do this; see prior CAMPAIGN OPS note).
This is the payoff that shrinks the 1548-fn empty_corpus.

### POD-RESTART RECOVERY CHECKLIST — 2026-06-10 (node crash, moved off kata)
A pod/node restart wipes THREE things that block all harness work; recover in order:
1. `/scratch` (RAM disk) — gone. Now a pod-level tmpfs (medium:Memory emptyDir, 32G,
   113M inodes); the container has CapEff=0 so it CANNOT self-mount — needs the pod
   spec. `scripts/setup-scratch.sh` is idempotent (tmpfs if mounted, else plain
   local-overlay dir — overlay is now LOCAL containerd, off ceph, ~400M inodes/639G, so
   a plain dir is also safe now). 
2. `liblua5.4` — gone (`ldd harness/build/nethack-afl` → liblua5.4.so.0 not found, rc
   127). Fix: `sudo apt-get update && sudo apt-get install -y liblua5.4-dev`.
3. AFL++ (afl-fuzz/cmin/showmap/cc) — gone (NOT dpkg-managed before; Exit 127). Fix:
   `sudo apt-get install -y afl++`.
4. gh CLI — gone (Exit 127 "gh: command not found"). Fix: `sudo apt-get install -y gh`
   (auth in ~/.config/gh survives on ext4).
Build artifacts in harness/build/ (nethack-afl, recorders, mutator.so) SURVIVE (ext4
/home). Corpus on /scratch is LOST — keep the ~/ir-descent-campaign-*/ tarball backups.

### PER-FN ORACLE EXTRACTION FROM DEEP CORPUS — 2026-06-10 (branch feat/deep-capture-extraction)
Turned the 8h deep campaign corpus into per-fn oracle fixtures. afl-cmin minimized 46k→7690
coverage-unique IR; converted→sessions; captured a 1200-session subset through a LEAN
recorder (recorder-capture-multi-empty-extract, wraps ONLY the 1342 captureable empty-target
fns — 1MB/session vs 510MB for the full 3083-fn recorder). New driver
tools/equiv-test/extract-empty-fixtures.mjs buckets raws→empty-fn dedup (streaming; only
empty fns → pure gain, no overwrite of non-empty fixtures).
RESULT: empty_corpus 1548→1190 (358 fixtures populated), swept 118→128, 8 NEW divergences
(burnarmor/mattacku/passive/place_object/readobjnam/rndmonst_adj/set_apparxy/water_damage —
porter signals), 14 nondeterministic skipped (schema-gap signals: getdir/yn_function/rhack/
readchar_poskey/...), ZERO regressions (pre-existing 14 diverged all on untouched fixtures;
verified by fixture mtime), score 26/64 held. Bug board: 723 rows / 598 porter rows → Redis.
- SWEEP FIX (committed): auto-replay-sweep.mjs now skips AsyncFunction jsFn with
  skip_reason 'async_not_replayable' — async/input fns (do_attack awaits nhgetch) returned a
  rejected promise that escaped the per-record try/catch as an unhandled rejection and
  CRASHED the whole sweep. Exposed when extraction populated async fns.
- The 358 fixtures (183MB) stay LOCAL (gitignored, regenerable, on ext4 so survive restart);
  only the tooling is committed. PHASE 2 (future): merge deep records into the 68
  under-exercised fns; widen STRUCT_FIELDS (mfrozen etc.) for the deep combat fns (do_attack).
- RECORDER-TEMP-LEAK LESSON: capture-from-session's recorder writes per-dlvl level files to
  TMPDIR; on the 32G /scratch ramdisk a deep session holds ~1-2GB and SIGKILL'd (timeout)
  recorders leak their nh-afl-<pid> dirs → filled /scratch → ENOSPC wedged even the Bash tool
  (harness temp was on /scratch). Fix pattern: keep TMPDIR on /scratch (NOT /home=ceph) +
  run a reaper purging dead-recorder nh-afl-<pid> dirs + parallel≤8 + a /scratch-usage guard.

### "HERO-POSITION-CASCADE" IS A MEASUREMENT ARTIFACT — 2026-06-10 (branch feat/session-progress)
The ~25-session "hero-position-cascade" first-divergence cluster (getbones/obj_resists/
distfleeck/next_ident/exercise/touch_artifact/dog_move) is NOT a hero-placement bug. The
old tools (first-divergence.mjs / hero-trajectory-diff.mjs) localize the hero on early
turns (before any pet dochug) via `^movemon_turn mux/muy` = the MONSTER's *perceived,
lagging* hero square → phantom +1 "drift" even when JS hero is exactly right → mis-tagged
hero-position-cascade. NEW VALIDATED INSTRUMENT: `tools/hero-cursor-diff.mjs` compares JS
getCursors() vs the session's recorded C cursor (the scorer's authoritative object;
screen_col=u.ux-1, screen_row=u.uy+1 on the hero). `--self-test` = 7/7 passing sessions
CLEAN. USE THIS, not the trajectory tools, for hero-position questions.
Reclassified the 17 tagged sessions: 15 = missing prompt/command, 0 = hero off-by-one.
Real decomposition (~10 sessions, 3 independent command-port tasks):
1. #levelchange/^V wizlevelport extcmd + getlin — 5 sessions (0361/0362/0365/0370/0372),
   first-diverge step16 key \n "To what experience level…". BEST ROI. (= task #18; also the
   next missing-command root for 0364/0360/0800 after o/m/p/?.)
2. chargen "Hello {role}, welcome to NetHack!" welcome-line cursor off-by-1-2 — 4 sessions
   (0363/0367/0368/0369), step1 key " ".
3. use_stethoscope apply branch (apply.c:318) — seed0016; JS doapply (js/cmd.js:3357) has
   no stethoscope branch (only pick-axe/lock-pick), silently no-ops. Healer starts w/
   stethoscope. 1 session.
DONE THIS SESSION (branch feat/session-progress, score 26/64 held): wired o/m/p/? commands
(doopen_indir, do_reqmenu prefix, dopay stub, dohelp) — advanced first-divergence on
0364/1100/0004/0360/0800/4200 (no full pass yet; cascade chains to ^V/A/* next).
REFUTED: the somex/room +1 lead (seed0016) — JS start room byte-identical to C; not a bug.
