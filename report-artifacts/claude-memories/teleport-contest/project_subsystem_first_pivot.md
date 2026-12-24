---
name: subsystem-first-pivot
description: "2026-07-13/14 subsystem-first pivot: instrument roadmap to full oracle coverage, recapture-harvest lever, ladder-reset doctrine, combat/trap oracle results, dispatched lanes"
metadata: 
  node_type: memory
  type: project
  originSessionId: 8f39e988-92b8-424a-83fa-bde47a0c3329
---

**User directive (2026-07-13):** prioritize porting whole subsystems behind strong
component-direct oracles (fuzz the component) over chasing per-seed divergences.

## Instrument roadmap to full coverage (computed 2026-07-14 from inventory)

2,177 unported fns decompose into oracle classes:
- **256 records-now** — no instrument needed; mint packets (gen-port-tasks --fn).
- **500 cross-TU no-records** — recorder already wraps them; need corpus/seed
  growth (recapture-harvest + wish/synthetic seed lane), NOT instruments.
- **998 intra-TU** — M2 dispatcher-hook class (--wrap DEAD for intra-TU calls,
  harness/INTRA-TU-CAPTURE.NOTES.md M3 verdict). Done: uhitm(76)+trap(43)+apply(34)
  ≈153. Remaining ~12–16 builds; best next (few entrypoints × fns): read.c 29,
  eat.c 27, pray.c 29, spell.c 16, zap.c 24, pickup.c 29, invent.c 26, do.c 15.
- **404 cmd-table/no-caller** — existing command-replay --extcmd road; registry
  rows + seeds, no new instruments (+init cruft, likely inert).
- **~8 schema unpark batches** (uprops 29 fns, objects side-channel ~221-fn class,
  eshk/mextra, migrating chain, buried chain, level.flags, datetime).

Total ≈20–25 builds ≈ days IF BATCHED: N hooks per ONE recorder build + ONE
64-session recapture (CAPTURE_FNS takes a list). Parallel hook agents COLLIDE
(shared capture_trampoline.c + 32-core recapture box) — parallelize by LANE
(hooks / seeds / schema), not by hook.

## Proven levers (each validated this pivot)

1. **Recapture-harvest** (repeatable, cheap): full-corpus recapture with
   recorder-capture-multi-auto (maxDlvl 29, 990 fns) → refresh empty/thin
   fixtures → mint packets. Yield 2026-07-13: 58 fixtures + 10 packets;
   findgold 3→409 recs CLEAN hi-conf; mon_break_armor 0→185 RED oracle.
   Landed next batch: mkmap, set_residency, rloc_to (floor 36 held).
2. **Ladder-reset doctrine**: attempts burned vs a dishonest/stale oracle don't
   count — reset fleet:attempts:<fn> (+ escalation markers) when the oracle is
   fixed, with an audit note in Redis (fleet:note:*). CONFIRMED:
   trapeffect_slp_gas_trap diverged=0 on FLASH post-reset after repeated
   pre-reset bounces. Also applied: mtele_trap/mlevel_tele_trap (exhausted vs
   missing-callee oracle; mover cluster rloc_to/relmon/migrate_to_level/rloc
   now all live → honest oracle).
3. **M2 dispatcher recipe** (twice proven — trap, combat): hand trampoline on
   the cross-TU dispatcher keyed by discriminator (ttyp/adtyp/otyp) →
   side-tagged recorder → all-64 capture → per-key falsifier-clean fixtures →
   command-replay-oracle mode (direct-call, reconstructMonst, rng-tape wall) →
   RED canaries that localize + non-vacuous GREEN canary → Gate-0 register →
   oracle-gated packets.

## Combat (uhitm) oracle — COMPLETE 2026-07-14

Commits 08cd1a55/33ecd344/7a74789b/22e3212f/8d0618ce/283400fa/64e167fb.
- Hooks: mhitm_adtyping (208 recs; keyed adtyp; covers ~28 mhitm_ad_*) +
  do_attack (123 recs, hero melee chain). hmon wrapped but 0 recs (thrown-hit
  seeds filed).
- Modes: --mhitm [--adtyp n], --do-attack. Canaries: do_attack-green-evade
  GREEN 12/12 (non-vacuous), REDs localize (__missing_export__ baseline).
- Gate-0 'uhitm' registered, re-verified live (exit 0).
- 6 packets minted+shipped: mhitm_ad_phys/blnd/elec/drli/stck, hmon_hitmon.
- Honest residuals: ~22 zero-adtyp classes filed combat_corpus_thin w/
  per-adtyp wizgenesis recipes; damageum hero-arm intra-TU-blind (M1
  structural companion needed).

## Trap subsystem

subsystem-trap.plan.json committed (84 unported/41 leaves). 20 packets from
plan (10 new leafs: fill_pit seetrap selftouch mselftouch sokoban_guilt
count_traps trap_ice_effects into_vs_onto clamp_hole_destination
launch_in_progress). trapeffect_* ladder reset (see lever 2).

## Weak-oracle 43 lesson

They need seed VARIETY (wish/synthetic), not more session replays: the 58-fn
recapture harvest overlapped the 43 weak-oracle holds by exactly 1 (and it
deduped to 1 unique input). The capture-growth seed lane owns them.

## Integrator dispatcher-gate fix (2026-07-14, fda5dda5) — CRITICAL PRECEDENT

integrate-batch sweepGreen hardcoded the doapply-era invocation
(--dispatch --target-otyp --only-fired); trap (--trap-ttyp) and combat
(--mhitm --adtyp) rows got garbage flags → oracle exit 2 → EVERY trap/combat
landing excluded on 'sweep' at the LAST gate while pods gated green
(class-3 + pod/integrator asymmetry). Fix mirrors packet-porter
runDispatcherOracle (row.oracle_args generic + merged RED-dominant mintrap
gate). Also cleared fleet:integrate:tried:* markers for the victims. RESULT:
next cycle landed mhitm_ad_stck — FIRST combat handler on main. LESSON: when a
new oracle mode ships, grep EVERY gate that invokes the oracle (pod + integrator
+ any lane) for hardcoded flags — the pod gate and integrator gate must share
one invocation source (row.oracle_args). Duplicate-dispatch RESOLVED (e12ddd5d):
root cause = feed loop ran at interval=300/min=8/wave=16 while never-attempted
status only clears at PROPOSAL time (~12min) → same fns re-waved 2-3×. Fix =
fanout claimDispatch() SETNX fleet:dispatch:claim:<fn> EX 2700 (fail-open,
racer exempt) + feed-loop kubectl-flake skip-cycle. Verified live: first wave
post-restart skipped the pre-claimed in-flight fn, launched only the new one.
NOTE: when restarting porter-feed-loop, pkill pattern matches your own command
line — relaunch in a separate call; loop knobs were operator-raised to
interval=300 min=8 wave=16 (kept).

## disp5 batch COMPLETE (2026-07-14, commits 383d357b/46679b1d/ba2a4afb/86b4c35d)

5 families in ONE recorder+recapture: read (doread+study_book; seffects intra-TU
0-rec), eat (doeat+eat_brains; floor-food blind spot filed), pray (unmul
afternmv-bracket cracks the fn-pointer wall — prayer_done = the ~29-fn chain),
spell (study_book GREEN 17/17 = non-vacuous gate; spelleffects deferred,
needs spells-known side-channel), zap (dozap spe_delta key; weffects cast-lane
RED 6/6; bhitm intra-TU). Cross-cutting: --direct-fn generic oracle mode +
invent-delta discriminator (per-otyp splitting of void-arg item commands).
Gate-0 ×5 (read/eat/pray/spell/zap-dispatch). FINDING ledgered:
doeat-green-cookie RED 8/8 on main (rnz nutrition tape) = doeat_green_regression,
needs triage. Cleaner hazard fixed (void-return combat records misread as bails).
Combat scale-out: 16 more mhitm_ad_* registry rows (per-adtyp, from seed-lane
823-rec growth) + 30 packets minted+shipped (16 combat + 14 disp5). Registry-row
generation from canary fixtures = mechanical supervisor data work (script in
session 2026-07-14).

## Capture-growth seed lane COMPLETE (2026-07-14, e04894aa)

tools/fuzzing-pool/capture-growth-lane.mjs --class combat-adtyp|hero-trap|
thrown-hit|wander-deep + 4 seed-gen modes (genesis/trap-wish/throwhit/wander).
GOTCHAS (empirical, in tool): rest adjacent-hostile must be m+. (bare s/. refuse);
trap oscillation must be m-prefixed (paranoid_confirm:trap default-ON);
land mine/beartrap need --trap-apply. Yields: mhitm 208→823 (16 adtyps 0→30),
hmon 0→23 VACUOUS→RED (packet minted fe4d65ea), dotrap 500→1039 (hole 0→43
— DISCOVERY: hero hole-fall already ported faithful → dotrap-green-hole
non-vacuous PASS canary), mintrap web 0→320. Blocked-filed: AD_SGLD (gold-less
flee), AD_CURS (needs night NETHACK_FIXED_DATETIME knob), AD_STUN/CONF/ACID
(no active-melee attacker — gaze/breath bypass mhitm_adtyping), mkroll_launch
(wrap maketrap = M2). dotrap falsifier DIRTY pre-existing (2 sqky_board
collisions in old base, ledgered). wander-deep run launched vs 36 weak-oracle
fns (/tmp/wander-deep.log).

## disp6 batch COMPLETE (2026-07-14, 0e8ff96f..8145aeb4)

6/6 families: pickup (effect-scoping guard = C's !OBJ_AT bail; is_pool throw-stub
single-class unblock), invent (addinv 500 recs; guarded-import = missing module
reads RED not crash), do_wear (worn_* owornmask delta key; dressing-delay
contract composes w/ disp5 unmul), muse (gm.m side-channel INJECTION-PROVEN:
musePre installs game.defensive vocabulary, find_misc GREEN 120/120; find_
defensive 494/500 red=Is_knox live-buggy), detect (do_mapping GREEN 6/6;
5 *_detect 0-rec — wish recipes filed), do.c (dodown/doup safe despite ef_funct
ptr-compares; dropz intra-TU). 18 seed recipes ledgered. 13 packets minted
(bdb36324). Instrumented dispatcher families now ~14/16 — remaining: cmd.c
(--extcmd road), shk.c (cross-TU/corpus), + ~8 schema batches. BONUS: dosit
landed externally mid-session (docmd-red-dosit went GREEN 40/40).

## wander-deep verdict (2026-07-14, 7362e905) + schema1 batch dispatched

9/36 grew: 5 CLEAN (in_rooms 959→2153 = LIVE-BUGGY RED 2153/2153, minted;
maybe_unhide_at 2130, more_experienced, setuwep, monstunseesu), 4 falsifier-
DIRTY (immune_to_trap/stairway_at/set_wear/t_at = identical-args collisions =
uncaptured state → reclassified to schema queue per falsifier doctrine).
27 flat = wander-seeds don't reach triggers; targeted recipes stand. GOTCHA:
pgrep -f self-match made the lane look RUNNING for 2h after it finished —
check the results-*.json mtime, not pgrep. schema1 unpark agent DISPATCHED
(objects side-channel 221-fn class, uprops 29, level.flags, the 4 DIRTY fns,
+ eshk/migrating/buried/datetime as capacity allows; one rebuild + one
recapture, injection-proof-first, purge-first, cascade regression).

## schema1 unpark batch COMPLETE (2026-07-14, a07543d4..bdba6cd5)

One rebuild + one recapture over 6 changes, ALL additive (no positional-SCHEMA
cascade). Sweep: diverged 38,822→36,455 (−2,367), clean 579→586, zero
regressions. KEY: objects side-channel + uprops were ALREADY RESOLVED (memory
was stale — verify ledger classes against live sweep before batching them).
Shipped: level_flags (noteleport_level 67/67 honest RED, unblocks mtele_trap
readers), buried (unearth_objs 198/199, 1 RED=HEAVY_IRON_BALL const), 
migrating_objs (deliver_obj_to_mon 75/90, 15 RED named obj_extract_self—LIVE,
so chain-wiring suspect), datetime echo (friday_13th/moon CLEAN), uhist
(losexp thin 6-rec). stairway_at falsifier collision was REAL: +u_traversed
→ 500/0 CLEAN vs EXISTING port. 3 of 4 wander-DIRTY were falsifier artifacts
(args-only run): capture-determinism now has --side-fields all; wander-deep
pipeline must use it. COLLATERAL: replay-core dotted-return-key fix cleaned
selection_new 584→0 + selection_clone/filter vs existing ports;
build-recorder-multi-auto.sh comment-grep FATAL fixed (BEGIN-marker count).
5 packets minted+shipped (30bba863). Residue: mstatusline widening,
flags.explore (positional — needs its own cascade-budgeted batch), losexp
corpus thin, On_stairs* 0-rec.

## cmd-rows survey COMPLETE (2026-07-14, 46fcbded/099d4b95/ae618a46) — honest thin yield

Only 1 row minted (doquiver_core, RED 3/3 → dofire empty-quiver bail; --include-cancel
load-bearing). CORRECTION to the "144 do* paved road" memory: the ROAD (oracle modes)
exists but EVIDENCE mostly doesn't — 10 ledger rows with recipes/blockers. 4 precise
oracle gaps filed: (1) item-less path lacks getdir-key derivation (blocks dochat/
dobreathe/dospit); (2) no per-record post_keys (blocks dowrite — keys recoverable from
session keystreams); (3) hero.umonnum/Upolyd/u.mh scalars absent (whole #monster
family bridge-blind = the Upolyd blind-oracle class); (4) extcmdlist handlers defined
IN cmd.c are same-TU with the table address-take — NEVER wrappable; evidence must come
from wrapped inner fns. disp7 batch dispatched to close gaps 1-4 (+ dorub/dosacrifice/
doorganize trampolines). Vacuous display/menu do* commands are not fixture-able by
construction (no-op bail) — don't re-survey them.

## disp7 COMPLETE (2026-07-14, 00d5caaa..9d713dc9) — all 4 cmd-road gaps closed

(1) --derive-dir on item-less path (dochat: staticfn intra-TU — ledger claim
falsified; dotalk SHELL trampoline instead, 32 recs RED 32/32); (2) per-record
post_keys + --boundary-artifact (dowrite RED-localizes; keys recovered from
session keystream); (3) dorub 21/dosacrifice 20/doorganize 21/dotalk 32 recs —
all crafted lanes fired FIRST attempt (generator gained wishes/prewalk/genesis/
dirRotate row fields); doorganize walled: strict-return vacuous, needs item-less
invent_delta post-compare (disp6 post() pattern, records ready); (4) umonnum/
Upolyd/u.mh scalars ADDITIVE, injection-proof 14/14 two-sided (upolyd bridges
via u.mtimedone) — Upolyd blind-oracle class + #monster family unblocked;
domonability residue = polyself seed lane. dodrop-green-pin clean→diverged
EXONERATED two-sided (concurrent dodrop landing, dosit-flip precedent).
4 packets minted+shipped (b4dc7bf0): dowrite/dochat/dorub/dosacrifice.
WATCH: mtele_trap export_missing skip signature (candidate produced but gate
can't see export; 1 rung so far — if pro repeats, commission diagnosis;
mlevel_tele_trap same wave confirms/breaks pattern).

## dochat FLOOR-REGRESSION incident RESOLVED (2026-07-14, 7cd3c994+9eef9080) — the LIVE-CONTEXT class

FIRST live catch by the floor gate: 4 component-green (32/32) dochat candidates
all regressed 36→34 (seed0013+seed0105 = exactly the passing sessions that press
#chat). THREE layered class-(c) defects invisible to the component oracle:
(1) unguarded g.youmonst.data deref — bridge-seeded only, live tree lacks it →
TypeError on first #chat; (2) prompt routed via js/lock.js getdir() which DROPS
its prompt arg ("In what direction?" vs C's "Talk to whom? (in what direction)")
— oracle asserts rng/state/return but NOT toplines, contest gate does; (3)
shared _helpless() edited because seedFmonFromCapture marshals only 8 monst
fields (no mcanmove) — bridge gap filed __bridge_fmon_creation_defaults__.
FIXES: tools/fleet/live-canary-smoke.mjs pre-land gate (finds baseline-passing
sessions pressing the command, replays only them, ~20s; wired as integrate-batch
step 4b; passlist persisted only on floor-met runs); LIVE-CONTEXT CONTRACT in
gen-port-tasks for ALL dispatcher packets (18 regen'd; dochat/doturn keep richer
hand versions); dochat ladder reset + warm-start guidance (component-green seed
1784004918372). At-risk today: doturn (seed0501 presses #turn). Non-extcmd key
handlers need --sessions until a key→session index exists. Follow-ups filed:
lock.js getdir prompt-drop (fleet-portable), oracle topline assertion axis.

## Dispatched lanes (2026-07-14, background agents)

- disp5 batch agent: read/eat/pray/spell/zap hooks in ONE build+recapture,
  oracle modes + Gate-0 + registry rows; supervisor mints packets on report.
- capture-growth-lane agent: tools/fuzzing-pool/capture-growth-lane.mjs
  (ledger-driven seed executor); first runs = combat thin adtyps + hero-trap
  pit/hole/fire/web.

Related: [[fleet-run-failure-signatures]], [[breadth-coverage-blocked-seed-corpus]].
