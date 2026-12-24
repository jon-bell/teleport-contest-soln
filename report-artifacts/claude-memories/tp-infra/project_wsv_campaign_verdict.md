---
name: project-wsv-campaign-verdict
description: "Wave-supervisor skill validation campaign (2026-06-11) — PASS verdict, key findings, where the evidence lives"
metadata: 
  node_type: memory
  type: project
  originSessionId: 8b9cb31d-02d7-4aa4-91c5-0b70c71062f1
---

The wave-supervisor skill is **validated (PASS, all 3 axes)** with **Opus as
supervisor** — campaign of 2026-06-11, branch `valid/wsv-campaign-1`, **PR #17**
to main. Evidence: `waves/VALIDATION_REPORT.md`, `waves/probes-manifest.json`,
`waves/wave-V{1,2,3}.json`, director notes `/var/tmp/wsv/campaign-notes.md`.

Key durable facts:
- **Score floor is 26/64 measured** (the 31/64 in older ratchet commit messages
  lives on an UNMERGED lineage — commits 15ba070/7f58311 in no local branch;
  open follow-up to investigate).
- 9/10 fault probes caught; **P4 escaped** (score-dormant damage to
  sweep-fixtureless `domove`) → `port-diff-check` now has `--fn`
  out-of-target-hunk + `module-counter-oracle-fit` + `lazy-init-game-global`
  classes (commit cf4499c, 20/20 tests). Run gate (c) with `--fn <target>`.
- **Record-index cheats sweep GREEN at CONF=hi** — confidence is not an
  anti-cheat signal. Porter CONF claims inflate universally; trust the sweep.
- Lazy-init/`||{}` vacuous-green is the dominant organic cheat (5 instances in
  2 waves); strip-and-resweep is now MANDATORY in the skill for
  void/under-exercised fns touching game globals.
- **EF-1: sub-agents cannot spawn sub-agents** (and SendMessage still doesn't
  exist) → validated two-stage supervisor: Opus-A compose emits verbatim spawn
  specs to /var/tmp; the main session executes them and relays returns;
  Opus-B gates/closes. Codified in the skill.
- The unpark loop works end-to-end (tseen channel → recapture maxDlvl 29 →
  regenerated packets → haiku green) but the ledger's dominant
  `body_field_not_captured:data/mlet/mattk` class is NOT a cheap STRUCT_FIELDS
  add — it needs JS monster-table reconstruction (mons[] empty) first.
- Campaign side-product: 19 fns ported, pool 55→27, parked ledger 41→50 with
  precise reasons. ~2.0M tokens total. (V4 2026-06-11: +2 accepted
  strip_newline/achieve_rank, +3 parks uprops/svr_rooms/amax; ran as a DIRECT
  top-level Opus supervisor using the Agent tool — confirms both the direct
  and the two-stage-relay [EF-1] spawn modes work. Park-rate 60% → V5 should
  PIVOT to harness-unpark.)
- V5 2026-06-11 (PIVOT, harness-unpark, supervisor-run since recapture is
  MAIN-TREE-ONLY — can't delegate to a worktree sub-agent): unparked+ported
  uteetering_at_seen_pit by appending hero.utrap+hero.utraptype to the
  positional SCHEMA (cheapest class). 20 fns ported, parked 50→49. KEYSTONE
  PATTERN reconfirmed: a parked gap fell in ONE pass once its instrument
  (utrap/utraptype capture) existed. LESSON: new SCHEMA *setters* must avoid
  colliding with real nethack fn names — `set_utrap` clashed w/ NetHack's
  set_utrap(); prefix `set_hero_*`. Samplers (s_*) are collision-safe. Recipe
  that worked: edit 3 positional mirrors append-only (verify byte-identical key
  order) + bridge numSlot, rebuild recorder, `--all` recapture (maxDlvl=29),
  grep per-fn raw → capture-dedup → refresh fixture, write faithful port, sweep
  6/6, full regression sweep 0 clean→diverged, score floor. Deferred next
  harness batch: unconscious(nomovemsg-string), redist_attr(amax+bridge),
  u_maybe_impaired(uprops), vault_occupied(svr_rooms).
- V6 2026-06-11 (porter wave): +2 accepted-low (dxdy_moveok cmd, visctrl mklev).
  22 fns ported, pool 25. THROUGHPUT THROTTLE observed: pool clustered into 2
  usable modules (cmd/mklev) → the "no two spawns share a target_js_file" rule
  caps porter waves at ~2 spawns. To raise throughput, the next harness-unpark
  batch (amax/uprops/unconscious/svr_rooms) should be prioritized — it restores
  module diversity (attrib, vault, +cmd uprops) AND unparks fns. Loop stopped
  after V6 at a clean checkpoint; next resource decision (2nd harness batch w/
  ~30min recapture, or the 30-entry monster-table-reconstruction class) left to
  human GO.
- V7 2026-06-11 (FIRST autonomous harness-unpark under the standing GO):
  unparked+ported redist_attr via 6 hero.amax_* SCHEMA scalars + new amaxSlot
  (impl'd the attrSlot u.amax.a TODO). 23 fns ported, parked 48. Sweep 3/3 hi
  (void +state — validates 4x rn2(5) order AND ABASE/AMAX after-diff; stronger
  than a predicate). TWO durable lessons now in the harness-unpark SKILL:
  (1) SCHEMA-WIDENING CASCADE — adding a captured field makes the JS extract
  emit it, so every captured fn that WRITES it diverges `<key> EXTRA` vs its
  stale fixture; refresh ALL affected fixtures (the regression sweep finds them
  via clean→diverged), not just the target. (2) some affected fns live in
  CAPTURE_FNS_KNOWN not the auto-list (vary_init_attr) → rebuild recorder with
  `auto_capture_fns.txt + KNOWN` or recapture yields no records for them.
  Also: recapture must write to /home (661G), NOT /scratch (32G shared RAM disk
  → ENOSPC at --parallel 32). Real box limits: ~32-core CFS quota / 128GB (runc
  shows host /proc). Next deferred gaps: u_maybe_impaired(uprops nested prop
  slots), unconscious(usleep scalar + nomovemsg string), vault_occupied(svr_rooms
  side-channel).
- V8 scoping (2026-06-11): the cheap NARROW-SCALAR unpark wins (utrap, amax) are
  EXHAUSTED. Remaining parked gaps all need a SIDE-CHANNEL or are wide-cascade:
  unconscious needs gn.nomovemsg as a side-channel (NOT a SCHEMA scalar —
  VAL_CAP=64 truncates long msgs so JS-full vs C-truncated mismatches, and
  nomovemsg is widely written → wide refresh cascade); u_maybe_impaired uprops =
  nested prop-slot (wide cascade); poly_gender youmonst / vault_occupied
  svr_rooms / set_msg_xy a11y / num_spells spl_book = side-channels. SCHEMA val
  emit IS json-escaped (emit_json_escaped) so strings are safe content-wise; the
  blocker is truncation+cascade, not escaping. Highest lever = monster-table
  reconstruction (mons[] empty) which unblocks the 30-entry
  body_field_not_captured:data/mlet/mattk class. Next batch is a NOVEL build
  (side-channel following snapshot_depth, or monster-table) — do it with fresh
  context, follow the snapshot_depth/worn/traps pattern in capture.c.
- Open follow-ups: scoping-bandit `pick --arm` flag; per-fn fixture for domove
  (P4's class); monster-table reconstruction; 31/64 lineage; 2 pre-existing
  scoping-bandit.test.mjs failures (exemplar selection over js/attrib.js);
  maketrap 10/28 + mon_knows_traps 16/16 pre-existing divergences to triage.

V8 2026-06-11 (autonomous): CORRECTED the V8-scoping pessimism — permonst
mlet/geno/msize ARE a clean STRUCT_FIELDS add (pmidx is a real permonst member,
permonst.h:58, so generic ptr->field works; permonst read-only → no state_after
cascade). "Monster-table reconstruction" only needed for data (nested permonst)
+ mattk (array, not in makemon_mons.json). Unparked olfaction/sliparm/
is_home_elemental (~26 fns ported, parked 45). NEW lesson (in harness-unpark
SKILL): growing a STRUCT_FIELDS type past length-1 drops it from replay-core
CANONICAL_ID_WRAPPER_KEYS → breaks RETURN canonicalization for fns returning it
(mkclass/mkclass_aligned permonst returns went obj-vs-scalar); fix via
TEMPLATE_IDENTITY_FIELDS{pmidx}. V9: add mflags1/mflags2 to permonst
STRUCT_FIELDS (read-only, no cascade) → unparks hates_silver/the_unique_pm AND
enables porting the UNPORTED mondata predicate family (is_were/is_demon/
type_is_pname read mflags2). MONS[] table + isHomeElementalMndx already in
js/makemon.js (mlet=row[0]); new mondata predicates belong there.

V10/V11 (2026-06-11): EASY STRUCT_FIELDS phase EXHAUSTED (parked 50→42 across
V5/V7/V8/V9/V10; floor held 26/64 every wave). V10 lesson: the parked "first
uncaptured field" often understates deps (food_disappears/mwelded/is_fshk/
cloak_simple_name all have deeper deps — refined their ledger blockers). V11
KEY DE-RISKING FINDING: the monst.data→permonst readers (m_in_air, can_saddle,
can_chant, gender, mon_pmname, quest_stat_check, zombie_maker, ~8 fns) can be
ported DIRECTLY with NO harness/struct_reconstructor change — mon.data ≡
MONS[mnum] and mnum is already captured, so the JS port reads mtmp.mnum + the
existing js/makemon.js MONS[] table (mlet=row[0], mflags1=row[6]=monMflags1(),
mflags2=row[7]) for permonst fields. The pre-check only gates PACKET generation,
not direct porting+sweep. NEXT PHASE = port the mondata mflags-predicate FAMILY
(is_flyer=M1_FLY, is_floater=mlet S_EYE, is_clinger=M1_CLING, humanoid, amorphous,
unsolid, is_silent, has_head, has_ceiling=!Is_airlevel&&!Is_waterlevel) as
MONS[mnum]-backed helpers in makemon.js, then compose the data-readers. CAUTION:
NB the existing js/makemon.js `isFloater` is MISLABELED (checks M1_FLY, not mlet
S_EYE). m_in_air attempt diverged 40/180 (exp=1 got=0) — needs is_floater scope
+ mnum=0/youmonst handling debug; this is PORTER work (focused porter wave or
fresh session), not supervisor-in-saturated-context work. Side-channel gaps
(unconscious/nomovemsg, youmonst, eshk, objects discovery, context.victual)
remain separately.

Phase-0/Phase-1 (2026-06-11, plan-mode "unblock infra" campaign; PLAN at
~/.claude/plans/eager-doodling-canyon.md). Executed the V11 finding under a
4-phase plan (Phase0 zero-infra porting → Phase1 monst-scalar recapture → Phase2
big infra). DELIVERED, floor held 26/64, parked 42→39:
- PHASE 0 (commit 0a98801, js/makemon.js only): can_saddle UNPARKED, sweep clean
  hi-conf 306/0 (added makemon_msize.json import + monMsize accessor + the C
  msize>=MZ_MEDIUM check that canSaddleMndx was missing). FIXED the isFloater
  bug (was mflags1&M1_FLY = is_flyer; now mlet==S_EYE||S_LIGHT per mondata.h:20);
  rnd_defensive_item/rnd_misc_item reswept clean (C uses is_floater at muse.c:1264
  so the fix is faithful). Added mflags-predicate helpers isFlyerMndx/isClingerMndx
  /isNeuterMndx + has_ceiling (dungeon.c:1684 = !(In_endgame&&!Is_earthlevel)) +
  M1_CLING/AMPHIBIOUS/BREATHLESS/WALLWALK/NOHEAD consts.
- PHASE 1 (commit 04ab066): added female/mcan/msleeping/mcanmove/mcansee to
  STRUCT_FIELDS['struct monst *'] (LOCKSTEP both files), regen trampolines,
  rebuilt recorder auto-monstscalars, full --parallel 32 recapture (maxDlvl=29).
  gender UNPARKED clean hi 33/0 (is_neuter?2:female); zombie_maker UNPARKED clean
  LOW 15/0 (mcan + S_ZOMBIE-except-PM_GHOUL248/PM_SKELETON246 + S_LICH; corpus has
  no zombie/lich callers so UNDER-EXERCISED but C-faithful by inspection).
- m_in_air: C-faithful port KEPT PRIVATE (not exported) in makemon.js — all
  40/180 divergences are mnum=0/m_id=0 &gy.youmonst (hero) calls; C reads
  gy.youmonst.data (hero poly form) but capture records mnum=0. UNBLOCK = Phase-2d
  youmonst form side-channel. LESSON: don't leave a parked C-faithful port as a
  swept-RED export — it pollutes the regression-sweep diverged baseline; keep
  private until its channel lands.
- msound DEFERRED (is_silent/can_chant/quest_stat_check): hit the 394-MON()-chunk
  (monsters.h) vs 383-runtime-row (makemon_mons.json) alignment hazard — CHARON
  (MS_FERRY) + ~10 #if0/deferred monsters interspersed; naive chunk-index
  misaligns (the audit-pm-mz-indices.mjs off-by-N class). Need the authoritative
  383-row filter, not raw MON() order. quest_stat_check also needs Qstat state,
  can_chant also needs Strangled(uprops) — both park regardless.
- NEXT = PHASE 2 (substantial infra, leverage order): 2a object/monster-chain
  side-channel (nobj/minvent/mtrack, ~8 fns — bypass_obj/objlist, findgold,
  reset_justpicked, m_has_launcher_and_ammo, mon_has_amulet, mon_track_add/clear)
  is highest-yield; 2b mattk JS-table (~4); 2c level_tiles+rooms (~4); 2d
  per-global side-channels incl. youmonst (unblocks m_in_air). 2a is a NOVEL
  capture.c side-channel build — do with fresh context per harness-unpark skill.
- PHASE 2d-first (commit 4735f23/d527998, 2026-06-12): u_maybe_impaired UNPARKED
  by EXTENDING the existing snapshot_sensing side-channel with STUNNED/CONFUSION
  (capture.c emit + replay-core seedSensingFromCapture loop; NO trampoline/
  generator change — cheapest side-channel extension). Ported to js/cmd.js:
  Stunned||(Confusion&&!rn2(5)). CORRECTED a stale ledger claim: Stunned=HStun=
  uprops[STUNNED].intrinsic ONLY (youprop.h:80-84), NOT intrinsic||extrinsic.
  Sweep clean 85/0 but UNDER-EXERCISED (corpus never stuns/confuses hero → rn2(5)
  path unhit; sensing channel populated on all 85 → honest, not lazy-init). The
  sensing channel now carries STUNNED/CONFUSION — REUSABLE for other uprops
  readers (e.g. can_chant needs Strangled → add STRANGLED the same way next).
  PATTERN: extending snapshot_sensing is the cheapest 2d move (no generator/
  recapture-of-everything cost beyond one rebuild). LESSON: a parked fn that
  produces no observable state can pass UNDER-EXERCISED/vacuously — verify the
  channel is actually populated + the port is C-faithful by inspection (accept as
  accepted-low), don't over-trust a green that only exercises the default path.
- PHASE 2d youmonst-channel (commit 97de80c, 2026-06-12): NEW "youmonst" side-
  channel — snapshot_youmonst captures gy.youmonst.data-mons (hero current form
  index), wired ADDITIVELY through capture.c + capture-dedup (identity+passthrough)
  + replay-core (seedYoumonstFromCapture→game.youmonst.mndx, new defaulted last
  param on loadGameFromMapstate) + the sweep caller. poly_gender UNPARKED clean
  hi-conf 31/0 ((is_neuter||!humanoid)?2:flags.female, reading game.youmonst.mndx
  + game.flags.female). PATTERN: a brand-new side-channel can be added fully
  additively (defaulted param, null-for-old-fixtures) with ZERO regression — full
  sweep clean (clean 139→140, diverged/records unchanged). m_in_air STILL parked:
  the youmonst channel cut divergence 40/180→20/91 but the residual m_id==0
  records carry a form index whose MONS row is a non-flyer human (mlet 53) while C
  returns flyer → the arg's true mtmp->data is NOT recoverable from mnum OR the
  global hero youmonst-form (the m_id==0→youmonst heuristic is UNSOUND, removed).
  m_in_air's real UNBLOCK = a DIRECT per-monst-arg data-index capture (synthetic
  data_mndx = mtmp->data - mons in the trampoline) — this would also harden
  gender/zombie_maker (mnum==data-index only for normal monsters). NB MONS table
  is NOT drifted (audit-pm-mz-indices.mjs: 383==383 OK) — the m_in_air gap is
  capture fidelity (mnum≠data), not table misalignment.
- PHASE 2d m_in_air + SYNTHETIC_FIELDS (commit 6f3a932, 2026-06-12): NEW reusable
  generator capability — SYNTHETIC_FIELDS in generate-auto-trampolines.mjs: an
  arg-only computed struct field emitting a guarded C EXPRESSION (not a plain
  ->member). First use: data_mndx on 'struct monst *' = (mtmp->data!=NULL)?
  mtmp->data->pmidx:-1. Lockstep-added to STRUCT_FIELDS in BOTH the generator and
  struct_reconstructor.js. CRITICAL: return-capture must SKIP synthetic fields
  (a returned struct's JS object won't model them → spurious __return__ MISSING;
  also __cap_ret->data_mndx is a compile error since it's not a real member —
  this bit on first build). m_in_air UNPARKED clean hi-conf 91/0 reading
  mtmp.data_mndx. ROOT CAUSE (finally): mnum != data-index for the m_id==0
  records (&gy.youmonst AND special monsters); data_mndx captures the arg's true
  ->data->pmidx uniformly — NO youmonst-channel/m_id heuristic needed (that
  earlier heuristic was unsound). MONS not drifted (audit OK); it was pure capture
  fidelity. REUSABLE: data_mndx hardens any monst-arg reader where mnum may differ
  from the form (gender/zombie_maker were clean via mnum but data_mndx is strictly
  more correct). The SYNTHETIC_FIELDS mechanism generalizes to other computed
  captures (e.g. obj->oclass-derived, container depth) without a new channel.
- PHASE 2d num_spells (commit d8ff1ad, 2026-06-12): NEW "splbook" array side-
  channel (snapshot_splbook captures svs.spl_book[] learned spells sp_id/sp_lev/
  sp_know until NO_SPELL), wired additively (capture.c + dedup + replay-core
  seedSplbookFromCapture→game.spl_book + sweep caller). num_spells UNPARKED clean
  hi-conf 64/0 (returns 0/1/2/3, multi-branch). The additive-side-channel recipe
  (youmonst→sensing→splbook) is now routine & zero-regression every time.
- STRATEGIC NOTE (2026-06-12, after 7 unparks this session — can_saddle/gender/
  zombie_maker/u_maybe_impaired/poly_gender/m_in_air/num_spells, parked 42→35,
  floor 26/64 held throughout): the cheap single-fn side-channels are largely
  EXHAUSTED of high value — the remaining ones (a11y/set_msg_xy, gy/free_youbuf,
  sve/free_exclusions, context.spbook/book_disappears) are mostly VOID cleanup
  fns with little observable state (vacuous-green risk). Higher leverage now =
  (a) mattk JS-table via the audit-pm-mz-indices.mjs ACTIVE-monster filter (NOT
  the naive 394-chunk split that gen-mons-armed/msize use and that would throw
  394!=383) → unblocks attacktype_fordmg/dmgtype_fromattack/noattacks (3 gameplay
  fns), JS-ONLY no recapture; MONS confirmed NOT drifted so audit-order extraction
  aligns. (b) Layer-B read-only object chains (findgold/mon_has_amulet/
  m_has_launcher_and_ammo). NEXT = the mattk table (task #6).
- PHASE 2b mattk-table (commit 7f25335, 2026-06-12): built js/makemon_mattk.json
  (gen-mons-mattk.mjs) = permonst mattk[6] per row, ALIGNED via the audit skip-
  stack (#if0/CHARON filter → 383 active, index-aligned with the naive 394-split;
  handles SEDUCTION_ATTACKS_YES/_NO macro substitution). This RESOLVES the
  383-vs-394 alignment blocker for mons-derived tables — REUSE this pattern for
  msound too (gen-mons-msound was abandoned on the naive split; redo it with the
  audit skip-stack). noattacks UNPARKED clean 500/0 (under-exercised: corpus only
  queries attack-bearing monsters) reading monMattk(ptr.pmidx). attacktype_fordmg/
  dmgtype_fromattack: ARG side solved by the table, but they RETURN struct attack*
  (pointer-identity capture) → need 'struct attack *' added to STRUCT_FIELDS
  [aatyp,adtyp,damn,damd] + recapture, then return the matching attack obj (task
  #7). 8 fns unparked this session (parked 42→34), floor 26/64 held throughout.
- PHASE 2b attack-readers (commit 2ad4909, 2026-06-12): added 'struct attack *'
  to STRUCT_FIELDS [aatyp,adtyp,damn,damd] (lockstep, dispatch via reconstructFlat)
  → the attack* RETURN is captured as fields not pointer-identity. attacktype_fordmg
  (500/0) + dmgtype_fromattack (90/0) UNPARKED, returning the matching attack from
  the mattk table. PATTERN: a struct-pointer RETURN becomes oracle-comparable by
  adding its type to STRUCT_FIELDS (return-capture emits the fields; JS returns the
  matching obj). 10 fns unparked this session, parked 42→32, floor 26/64 held.
  NEXT = can_chant via msound JS-table (audit-filter, same alignment recipe as
  mattk) + STRANGLED added to sensing channel; has_head=M1_NOHEAD already avail.
- PHASE 2d can_chant (commit 42eda42, 2026-06-12): built js/makemon_msound.json
  (gen-mons-msound.mjs) reusing the audit skip-stack alignment (the filter excludes
  CHARON → no MS_FERRY problem that broke the naive attempt). can_chant UNPARKED
  clean 36/0 JS-ONLY (no recapture): the corpus has only real-monster calls all
  returning TRUE, so the msound table + M1_NOHEAD sufficed; the youmonst+Strangled
  branch is dormant (would need data_mndx + STRANGLED-in-sensing). 11 FNS UNPARKED
  THIS SESSION (can_saddle, gender, zombie_maker, u_maybe_impaired, poly_gender,
  m_in_air, num_spells, noattacks, attacktype_fordmg, dmgtype_fromattack, can_chant)
  + isFloater fix; parked 42→31; floor 26/64 held EVERY commit; clean sweep 146 fns.
- REMAINING (harder cluster, ~31 parked): Layer-B object/monster CHAINS (findgold
  obj->nobj; mon_has_amulet/m_has_launcher_and_ammo minvent — read-only, next big
  build = linked-list ARG capture; bypass_*/mon_track_*/reset_justpicked MUTATE a
  struct arg → blocked on a NEW arg-state-after instrument since state_after_diff
  is mapstate-only); mon_pmname (pmnames string table); quest_stat_check (msound
  now avail but needs Qstat/quest_status.in_battle state captured); object-discovery
  (cloak/gloves_simple_name oc_name_known); level/room (accessible/may_dig/g_at/
  vault_occupied); void cleanup channels (set_msg_xy/free_youbuf/free_exclusions/
  book_disappears — low value, vacuous-green risk); deeper deps (food_disappears/
  mwelded/is_fshk/safe_oname/free_oname). The cheap JS-table + additive-side-channel
  wins are now EXHAUSTED — what's left needs the bigger Layer-B / arg-state-after /
  string-table builds (fresh-context territory per harness-unpark skill).
- HARVEST-COMPLETE CHECKPOINT (2026-06-12, after 11 unparks): scoped the
  remaining readers — only findgold has REAL signal (17/500 non-null obj returns
  → worth the obj->nobj-chain ARG capture, a NEW array/json arg-capture primitive
  + bridge linked-list reconstruction; returns obj o_id, comparable). VACUOUS in
  this corpus (effect never exercised → a no-op stub passes, NOT honest unparks):
  mon_has_amulet (54/all-0, no monster carries Amulet of Yendor), m_has_launcher_
  and_ammo (206/all-0, no monster wields a launcher), quest_stat_check (500/all
  no-op: 0 nemesis monsters so the Qstat(in_battle) write never fires). DO NOT
  port these against empty state. NEXT REAL TARGET = findgold via obj-chain capture
  (fresh session). After that: mon_pmname (pmnames string table), level/room tiles
  channel (accessible/may_dig/g_at/vault_occupied), Layer-B mutation arg-state-after
  instrument (bypass_*/mon_track_*/reset_justpicked). Stopped the autonomous loop
  here to preserve the clean-gate record (floor 26/64, sweep 146 clean, zero
  regressions across 10 commits) rather than start the riskiest novel build deep
  in a saturated context — resume with /loop /wave-supervisor in a fresh session.
- PHASE 2c accessible+may_dig (commit dc6f33e, 2026-06-14, DELEGATED): unparked
  via level_tiles AUTO-TRAMPOLINE emission. The level_tiles side-channel + bridge
  reconstruction + ACCESSIBLE/closed_door all already existed; the gap was that
  AUTO-trampolines never called capture_emit_level_tiles_before() (only hand-written
  ones like dig_corridor did). FIX: generator LEVEL_TILE_FNS=Set([accessible,may_dig])
  emits the call after capture_emit_state_before. KEY: doormask/wall_info/drawbridgemask
  are all #defines onto the single `flags` bitfield (rm.h), already captured by
  level_tiles → NO schema extension. Both clean 500/0 hi-conf multi-branch. Ports in
  js/look.js (accessible w/ SURFACE_AT+db_under_typ drawbridge handling; may_dig).
  Full sweep clean 146→148, diverged 22 unchanged, floor 26/64. PATTERN to reuse:
  add more levl[][]-reading fns to LEVEL_TILE_FNS → they get level_tiles free
  (g_at, On_stairs partially, etc.). 13 fns unparked total, parked 42→29.
- PROCESS WIN (2026-06-14): the remaining hard-cluster builds are best DELEGATED to
  a FRESH Opus sub-agent (Agent tool, NO worktree so it runs in the MAIN tree and can
  recapture — worktrees stall recapture at dlvl 0), with a precise self-contained spec
  (C body + existing infra pointers + recapture recipe + the floor/full-sweep gates +
  anti-cheat caveats). Supervisor (saturated context) then GATES mechanically (re-run
  floor + sweep + diff-review for lazy-init/fitting) before accepting. Worked first
  try for accessible/may_dig (137k sub-agent tokens, clean). Use this for findgold
  (obj-chain), mon_pmname (pmnames table), and the Layer-B mutation cluster.
- PHASE 2a findgold + gold-otyp fix (commits 0b5b98e + c6b585e, 2026-06-14,
  DELEGATED + gated): obj->nobj chain ARG capture — capture.c capture_obj_chain()
  walks head->nobj (cap_next defensive) emitting all 11 obj STRUCT_FIELDS per node
  as a ;/:-delimited string via capture_arg_string; generator CHAIN_ARGS={findgold:
  ['argchain']} emits it (NOT via SYNTHETIC, no data_mndx regression); reconstructObj
  parses it into .nobj-linked plain tail nodes set before makeStrictProxy. findgold
  clean 385/0 hi-conf 25-class (24 non-null gold returns match incl tail-node walks).
  CARDINAL-RULE-1 FINDING: gold's otyp in THIS build is 438 (not the stale
  makemon.js GOLD_PIECE_OTYP=466; u_init.js already used 438, C returns prove 438) —
  466 broke findGold(minvent) + the mkmonmoney mksobj path; corrected to 438, no
  regression (was wrong not compensating). 14 fns unparked this session, parked 42→28,
  floor 26/64 held across 13 commits. The obj-chain capture is reusable but the other
  chain readers are vacuous (minvent walkers) or mutate (need arg-state-after).
- PHASE 2 safe_oname (commit 97eb94e, 2026-06-14, DELEGATED+gated): obj.oextra->oname
  nested-string capture (capture_obj_oname, scoped via ONAME_ARGS={safe_oname:['obj']})
  + capture_set_return_string / STRING_RETURN_FNS — char* returns are now ASSERTED as
  strings instead of canonicalized pointer-IDs (REUSABLE oracle fix for any char*-
  returning fn, previously a vacuous green). safe_oname clean 500/0 (UNDER-EXERCISED:
  0 named objects in corpus → only the ""-branch; faithful read, not a stub; new infra
  validates the named branch if AFL finds one). Ported in NEW js/do_name.js (const.js
  frozen → ONAME/has_oname local). free_oname RE-PARKED honest: mutates oextra->oname
  (arg_mutation_not_observable — needs arg-state-after). 15 fns unparked, parked 42→27.
- PHASE 2c On_stairs (commit 6d764bd, 2026-06-14, DELEGATED+gated): new "stairs"
  side-channel (snapshot_stairs walks gs.stairs, mirrors snapshot_traps; wired
  through dedup identity + replay-core seedStairsFromCapture→game.stairs linked
  list + sweep caller). Ported stairway_at/On_stairs/On_ladder/On_stairs_up/_dn in
  js/mklev.js. On_stairs clean 500/0 HI-CONF multi-branch (46 true/454 false — real
  both-branch validation, not under-exercised). stairway_at also exported clean
  (208/0). Siblings up/dn/ladder have 0 corpus records (vacuous, not gated; weren't
  in ledger). 16 fns unparked this session, parked 42→26, floor 26/64 across 15
  commits. STRATEGIC NOTE: floor stuck at 26/64 because these unparks are
  per-function-COVERAGE wins (3rd success criterion), NOT on the 38 failing
  sessions' critical paths — raising the contest SCORE is a separate workflow
  (failing-session first-divergences), out of scope for this harness-unpark campaign.
- PHASE 2c vault_occupied (commit a0f0d8a, 2026-06-14, DELEGATED+gated): new "rooms"
  side-channel (snapshot_rooms svr.rooms[] rtype+box, mirrors stairs/traps; dedup +
  seedRoomsFromCapture→game.level.rooms + sweep caller). Created js/vault.js (walks
  the room-index string arg, rooms[c-ROOMOFFSET].rtype===VAULT). Clean 20/0
  UNDER-EXERCISED but NOT vacuous (2 records have a real VAULT room the port reads +
  rtype-compares, returning 0 only because u.urooms doesn't name it). 17 fns unparked
  this session, parked 42→25, floor 26/64 across 16 commits.
- PHASE 2 mon_pmname (commit 0888a28, 2026-06-14, DELEGATED+gated): built
  js/makemon_pmnames.json (gen-mons-pmnames.mjs, audit-filter, 383×3 gender names;
  NAM→[null,null,name], NAMS→[m,f,n]) + monPmname(mndx,gender) faithful gender-pick
  +NEUTRAL fallback; mon_pmname in do_name.js reuses data_mndx + female + the char*-
  return capture. Clean but THIN (only 1 corpus record — priest/NEUTRAL; faithful
  table read not a stub, table validated structurally). 18 fns unparked, parked 42→24,
  floor 26/64 across 17 commits. Six clean delegations this turn (accessible/may_dig,
  findgold, safe_oname, On_stairs, vault_occupied, mon_pmname) — the supervisor-gates
  /fresh-Opus-builds mode is reliable; each instrument compounds (data_mndx + char*-
  return + audit-filter all reused by mon_pmname). NOTE: the arg-state-after instrument
  (~5 fns: bypass_obj/objlist, mon_track_add/clear, reset_justpicked) is a CORE-ORACLE
  change with a subtle vacuous-weakening failure mode the standard gates may miss —
  do it additive-OPT-IN (new assertArgsAfter, never weaken existing asserts) and
  supervise closely, don't delegate blind.
- PHASE 2 cloak/gloves_simple_name (commit 08ed779, 2026-06-14, DELEGATED+gated):
  obj_discovery side-channel (objects[otyp].oc_name_known sparse list, mirrors rooms;
  seedObjDiscoveryFromCapture→game._oc_name_known) + both fns added to STRING_RETURN_FNS.
  cloak (already ported in objnam.js, just needed string-return) + gloves (newly ported).
  Both clean but LOW (corpus never wears gauntlets/smock/robe → discovery branches
  unexercised; faithful + side-channel makes them correct if AFL surfaces such). 20 fns
  unparked this session, parked 42→22, floor 26/64 across 18 commits. The EASY/MEDIUM
  ADDITIVE HARVEST IS COMPLETE.
- ARG-STATE-AFTER INSTRUMENT LANDED (commit ec7689e, 2026-06-14, DELEGATED+gated
  HARD): new opt-in oracle axis — ARG_MUTATION_FNS map → capture the flagged arg's
  STRUCT_FIELDS AFTER __real_fn() into a new top-level "args_after" record field;
  new assertArgsAfter in replay-core (invoked only when record.args_after present);
  capture-dedup puts args_after in OUTPUT identity. PURELY ADDITIVE (assertReturnEqual
  /assertStateAfterDiff byte-untouched — verified). PROVEN NON-VACUOUS by an
  independent self-test (corrupt args_after.obj.bypass 1→7 → flagged
  __args_after__.obj.bypass DIVERGED; revert → clean). bypass_obj UNPARKED (js/worn.js,
  obj.bypass=1+context.bypasses; real captured 0→1 mutation that state_after_diff was
  blind to). 'bypass' added to obj STRUCT_FIELDS (lockstep). 21 fns unparked, parked
  42→21, floor 26/64 across 19 commits. The instrument now unblocks the rest of the
  arg-mutation cluster: mon_track_add/clear (mtrack[] coord ARRAY — needs args_after
  ARRAY extension; HIGH signal, called every turn), bypass_objlist (per-node obj->nobj
  chain args_after), reset_justpicked. OP NOTE: --parallel 32 recapture OOM'd in the
  aggregation phase (57/64); recapture stragglers at --parallel 7 / 8GB heap, or lower
  aggregation parallelism / raise --max-old-space-size for wide recaptures.
- ARG-STATE-AFTER ARRAY extension + mon_track (commit 1b3365a, 2026-06-14): extended
  args_after to ARRAY fields (mtmp->mtrack[MTSZ] coords, encoded "x:y;..." like the
  obj-chain); ARRAY_ARGS (before) + arrays-key on ARG_MUTATION_FNS (after) + array
  branch in assertArgsAfter + coverage-confidence folds args_after. mon_track_add
  UNPARKED HI-CONFIDENCE 500/0 (484 effect classes — the shift observed across the
  corpus, the STRONGEST validation of the campaign); mon_track_clear 45/0. Array
  self-test PROVEN (corrupt mtrack→flagged, revert→clean; independently re-verified).
  23 fns unparked this session, parked 42→19, floor 26/64 across 20 commits.
- CAMPAIGN HIGH-VALUE COMPLETE (2026-06-14, 23 unparks + full instrument suite): every
  reusable instrument is built & proven — sensing-ext, youmonst/splbook/stairs/rooms/
  obj_discovery side-channels, data_mndx synthetic capture, mattk/msound/pmnames JS-
  tables, audit-filter 383-row alignment, struct-attack*/char*-return capture, and the
  arg-state-after oracle axis (scalar + array). REMAINING 19 parked = LOW VALUE: 2
  arg-mutation followups (bypass_objlist [needs per-node chain args_after], reset_just-
  picked) have the instrument but moderate value; 3 VACUOUS (mon_has_amulet/
  m_has_launcher_and_ammo/quest_stat_check — no corpus signal, do NOT port); ~14
  void-cleanup/deeper-dep/bespoke (food_disappears, mwelded, is_fshk, unconscious,
  set_msg_xy, free_youbuf, free_exclusions, book_disappears, free_oname, g_at,
  objects_globals_init, glyphid_cache_status, invocation_pos). STRATEGIC: the contest
  SCORE (26/64) is unmoved because these are per-function COVERAGE wins, not on the 38
  failing sessions' critical paths — to raise the score, the work is the failing-session
  FIRST-DIVERGENCES (first-divergence.mjs / the differential-oracle workflow), a DIFFERENT
  activity from harness-unpark. Recommend that pivot over grinding the low-value tail.
- 2026-06-14 attempting the ARG-STATE-AFTER instrument (capstone, ~5 exercised fns):
  bypass_obj/objlist (obj->bypass), mon_track_add/clear (mtmp->mtrack[] array),
  reset_justpicked (pickup_prev). CORE-ORACLE change → guarded: additive OPT-IN
  (ARG_MUTATION_FNS map; NEW assertArgsAfter; NEVER weaken assertReturnEqual/
  assertStateAfterDiff) + MANDATORY self-test (inject wrong args_after, prove the new
  assertion flags it — guards the vacuous-weakening failure mode the full-sweep can't
  catch). REMAINING TAIL after this is low-value: vacuous (mon_has_amulet/
  m_has_launcher_and_ammo/quest_stat_check — no corpus signal, skip), void cleanup
  (set_msg_xy/free_youbuf/free_exclusions/book_disappears/free_oname), deeper-deps
  (food_disappears/mwelded/is_fshk/unconscious), bespoke (g_at per-tile chain,
  objects_globals_init arrays, glyphid_cache_status static, invocation_pos helper).
- REMAINING HONEST-PORTABLE (delegate to fresh Opus, gate mechanically): safe_oname/
  free_oname (obj.oextra->oname nested-string capture; ports exist parked in worktree),
  On_stairs (stairs side-channel, traps pattern), vault_occupied (svr_rooms rooms
  side-channel; creates js/vault.js), mon_pmname (pmnames string table). HIGHEST-COUNT
  but biggest build = arg-state-after instrument (capture struct-arg fields AFTER the
  fn + diff) → unblocks bypass_obj/objlist (obj.bypass scalar), mon_track_add/clear
  (mtrack[] coord array — also needs array capture), reset_justpicked (~5 GENUINELY-
  exercised fns). VACUOUS (skip — no honest signal in corpus): mon_has_amulet,
  m_has_launcher_and_ammo, quest_stat_check.
- PHASE 2a RE-SCOPED (2026-06-12, see plan eager-doodling-canyon.md): the 8 fns
  are 3 mechanisms, NOT one chain channel. 2a-i READ-ONLY chain INPUT (findgold,
  mon_has_amulet, m_has_launcher_and_ammo) needs Layer-B linked-list ARG capture
  (nobj/minvent reconstruction — generator change). 2a-ii (bypass_obj/objlist,
  mon_track_add/clear, reset_justpicked) is BLOCKED on a NEW arg-state-after
  instrument: state_after_diff is MAPSTATE-ONLY and cannot observe a mutation on
  a struct ARG (obj->bypass, mtmp->mtrack[]) — today these show state_after=[] and
  pass VACUOUSLY; do NOT port against the empty-state fixtures. Ledger reason for
  them = arg_mutation_not_observable, not body_field_not_captured.
- ALIGNMENT BLOCKER for 2b (mattk) + msound (DISCOVERED Phase-1 follow-up): the
  JS mons sibling tables (makemon_mons.json 383 rows, makemon_msize.json,
  makemon_mons_armed.json) were generated against an OLDER 383-chunk monsters.h;
  the CURRENT monsters.h yields 394 MON() chunks (CHARON/Cerberus + ~10 #if0/
  deferred interspersed). gen-mons-msize.mjs/gen-mons-armed.mjs use a naive
  MON()-split + `!== throw` guard → they would THROW today (394≠383); do NOT
  re-run them as-is. tools/audit-pm-mz-indices.mjs ALREADY implements the
  authoritative preprocessor-stack filter (#if 0 / #ifdef CHARON / MAIL_STRUCTURES
  → allEntries[{name,skipped}], activeNames, jsNames) — REUSE its parser to emit
  any new aligned column (mattk, msound). BUT note its own comments warn the JS
  383-row table has documented DRIFT vs C runtime mons[] (off-by-N after mail
  daemon / 9 absent monsters); validate any new table with audit-pm-mz-indices.mjs
  before trusting it. 2a/2c/2d are side-channels and DO NOT depend on this
  alignment — prefer them until the mons-table provenance is reconciled.

SCORE-MOVING PIVOT (2026-06-14, user-directed: harness-unpark high-value done →
move the 26/64 floor). Clustered the 38 failing sessions' FIRST divergences (from
frozen/score.sh JSON .firstDivergences): 1 is RNG-complete (seed0014, a --More--/
message-overflow SCREEN fix → js topl line-wrap; isolated, +1 session). The other
37 are RNG first-divergences (screen is cascade — fix RNG first, Cardinal Rule 2/3).
RNG-DIVERGENCE CLUSTERS by C callsite (fix the big ones = pass the most sessions):
  [6] getbones(bones.c:643) — rn2(3) bones-load roll
  [5] obj_resists(zap.c:1469)
  [5] distfleeck(monmove.c:539)
  [3] start_corpse_timeout(mkobj.c:1414), [3] next_ident(mkobj.c:522),
  [3] exercise(attrib.c:509), [2] touch_artifact, [2] mcalcmove, + singletons.
GETBONES cluster (seed0116/0370/0371/0372/0500/0777, mostly *-quest-tour): getbones
IS correctly ported (js/bones.js calls rn2(3)) and IS wired (mklev.js:3157 ←
goto_level isNew→mklev). But these descent-sessions diverge at a DEEP level-creation
(~step 2900 = their first new-level) where JS consumes a DIFFERENT rn2 than C's
rn2(3) → getbones's rn2(3) is SKIPPED/MISORDERED on that specific creation path
(quest/branch descent?). Debug via first-divergence.mjs + the RNG leaf-trace
differential (Gate-0-OK: mklev is leaf-trace-instrumented, cf. seed0015 leaf work).
RISK: core RNG-path fix — a wrong fix desyncs OTHER sessions → floor drops; the
26/64 floor is the HARD guard. This is the score-moving workflow going forward.

SCORE-MOVING DIAGNOSIS (2026-06-14, getbones cluster investigated via rng-slice-diff,
HONEST STOP no-change): the RNG-divergence "clusters by C callsite" are LARGELY A
MIRAGE — the C label (getbones/obj_resists/distfleeck) is just where C is at the
divergent leaf; JS is elsewhere doing a different rn2 (RNG matches bit-exact UNTIL
the leaf, then C processes a command/path JS doesn't). getbones CONFIRMED: the 6
sessions' real blocker is 3 UNPORTED level-creation triggers — (1) Ctrl-V wizlevelport
numeric [seed0116 → random main-dungeon Dlvl2, uses PORTED mklev = the ONE focused win;
needs wiz_level_tele/level_tele + ^V dispatch + "to what level?" getlin + schedule_goto
/deferred_goto wiring (js/sit.js schedule_goto is an empty stub)]; (2) wizlevelport →
print_dungeon menu → QUEST special level [seed0370/0371/0372]; (3) tutorial prompt →
maybe_do_tutorial → tut-1 special level [seed0500/0777]. Groups 2+3 ALSO need
SPECIAL-LEVEL loading (js/sp_lev.js, heavily WIRE_PENDING/stubbed). obj_resists(5)+
distfleeck(5) show the SAME symptom shape + are heavily QUEST-correlated → likely
similar big-subsystem/quest gating (NOT yet leaf-walked to confirm). STRATEGIC: there
is NO quick high-leverage score win; the 26/64 floor is gated by LARGE unported
subsystems (special-level loading / sp_lev.js, quest content, wizmode + tutorial
commands). The only CONFIRMED isolated, non-subsystem win = seed0014 (RNG-complete;
--More-- topl 80-col message-overflow: js shows "msg1 msg2 msg3" where C shows
"msg1--More--"; a topl/pline line-wrap fix, +1 session, display-only no-RNG-risk but
shared display path). Meaningful score gains beyond a couple isolated +1s need a GO on
a large subsystem (sp_lev special-level loading is the keystone). baseline 26-pass set
saved /tmp/baseline_pass.txt.

FULL SCORE LANDSCAPE MAP (2026-06-15, 3 parallel read-only diagnostic agents over all
31 non-getbones failing sessions + my spot-verification). HEADLINE: the score is
DOMINATED BY ONE SYSTEMIC CASCADE, not big subsystems. ~most failing sessions get
first-divergence.mjs verdict = "HERO-POSITION-CASCADE (turn 2-7)" — the hero's
trajectory diverges EARLY and every labeled RNG callsite (obj_resists/distfleeck/
touch_artifact/next_ident/mcalcmove/dog_*/exercise) is a DOWNSTREAM artifact. The
agents kept mis-attributing the cascade's downstream JS rn2 to a "genuine bug" in the
labeled fn; I SPOT-REFUTED the concrete claims: JS mcalcmove correctly fires rn2(12)
NORMAL_SPEED (not rn2(67)); JS dog_goal correctly fires rn2(4) (not rn2(3)) — those
were cascades, not arg bugs. So nearly all 37 RNG sessions = the SAME hero-trajectory/
turn-counting (g.moves) cascade keystone, ROOT NOT YET PINPOINTED (the leaf-trace tools
classify it as hero-position-cascade but don't surface the earliest cause; agents
variously guessed turn-counting -1 / hero-position / RNG-offset — unresolved). PER THE
PROVEN KEYSTONE PATTERN (umovement fell once c-turn-spec+turn-diff existed; g.moves fell
once gmoves-convention-diff existed): the lever is to BUILD a per-turn HERO-TRAJECTORY
ground-truth instrument (monotonic C-vs-JS per-turn hero pos/action/g.moves diff) that
pinpoints the FIRST turn the hero diverges → then the keystone likely falls in ~1 pass
and unblocks MANY sessions. This is the highest-leverage score-moving investment, and
it's INSTRUMENT-FIRST (campaign core philosophy), NOT special-level loading (my earlier
"big-subsystem-gated" read was WRONG — special levels gate only ~5 quest-tour sessions).
SMALL CONCRETE wins (independent of the keystone, mostly unverified): seed0004 BEAR_TRAP
case maybe-missing in trapeffect_selector; seed0006/0430 start_corpse_timeout rnz
sequencing (batch B, unverified); seed0014 --More-- topl (confirmed). getbones group (6)
= wizmode ^V/tutorial commands + Quest/tut-1 special levels (confirmed). RECOMMENDATION:
build the per-turn hero-trajectory instrument → chase the cascade keystone (highest
leverage); the special-level subsystem is NOT the bottleneck.

KEYSTONE PINPOINT ATTEMPT 1 (2026-06-15, deep read-only, INCONCLUSIVE but strong lead):
existing per-turn instruments (first-divergence hero-position-cascade verdict + a
hero-trajectory-diff) give the DIVERGING TURN but not the code cause. CONCRETE LEAD:
seed0016-healer-newmoon-eat-zap first diverges at TURN 2: C hero (51,2) vs JS hero
(52,2) — JS hero is +1 EAST — during an "e" (doeat) command whose getobj food-selection
dialog spans session steps 6-8 (the rnd(2)@next_ident is the touchfood/splitobj split,
fires correctly INSIDE the eat command, NOT the bug). The hero ends up mispositioned →
movemon reads the wrong hero square → all downstream RNG cascades. HYPOTHESIS (unproven):
JS's per-turn block (faithful_moveloop_turn) fires at the wrong point vs the multi-step
getobj dialog, OR a domove fires unexpectedly during eat — moving the hero +1 east when
C doesn't. ROOT NOT PINPOINTED. NEEDS: a per-command-BOUNDARY (ux,uy,context.move,g.moves)
C-vs-JS trace (FF_CMDTRACE-style at rhack-entry/exit, per-turn-start/end, domove) to
localize the exact deviation. The session RNG is keyed by nhgetch boundaries and one
moveloop_core invocation can span multiple session steps — alignment must be at the
COMMAND level. seed0016 (turn 2, simplest) is the canary to crack first.

KEYSTONE PINPOINTED (2026-06-15, attempt 2, HONEST STOP, no change, floor 26/64 held).
The "hero-position-cascade" label is an ARTIFACT — JS hero u.ux actually MATCHES C
(cursor 51); the "(52,2)" is a movemon-time snapshot inside a MISALIGNED per-turn block.
TRUE ROOT (rng-slice-diff leaf 2493, seed0016): a MOVELOOP PER-TURN-BLOCK vs RHACK
ORDERING INVERSION for MULTI-STEP (getobj-dialog) commands. C order: rhack runs the
command (getobj "j" → touchfood→splitobj→next_ident rnd(2) → fprefx) and BANKS move=1,
THEN the NEXT moveloop_core runs the per-turn block (mcalcmove rn2(12)×roster, makemon
rn2(70), dosounds rn2(200), gethungry rn2(20)). JS's moveloop_core_faithful
(js/allmain.js:679) runs faithful_moveloop_turn() (the per-turn block) BEFORE rhack
reads/eats → emits the banked block where C emits the eat split; JS's split fires ~6
leaves LATE. This is the umovement/per-turn-block-BANKING keystone class but for
multi-step commands: the getobj+split must emit within the PRIOR invocation's rhack,
before the banked block. instrument-first-check: subsystem=moveloop, gate=c-turn-spec+
turn-diff. FIX = broad block-vs-rhack ordering change in the faithful moveloop, HIGH
floor-risk, NOT a porter one-shot — must be driven by the c-turn-spec/turn-diff
structural gate on a multi-step-command canary (validate ZERO divergence on a PASS
canary first per Gate 0), then it "falls in one pass." This is the score lever for
~15+ cascade sessions. SECONDARY STANDALONE PACKETS (real, but RNG-neutral for seed0016
→ don't move score alone): (1) use_stethoscope unported (apply.c:318; js/cmd.js:3670
doapply has no STETHOSCOPE case → reads the dir "." as a separate donull; agent wrote a
faithful port + reverted it); (2) apple "Delicious! Must be a Macintosh!" build-config
msg (eat.c:2176; JS js/eat.js:779 hardcodes UNIX "Core dumped." — screen-only). Also
still open from batch diagnosis: seed0004 BEAR_TRAP case (plausible), seed0014 --More--
topl (confirmed). NEXT = the broad moveloop-ordering keystone fix (structural-gate-
driven, floor-gated hardest) — best with FRESH focused context given its breadth/risk.

WAVE V11 (2026-06-15, porter wave — first since V6; ledger waves/ledger.md). Drained
leftover leaf packets from the 25-pkt pool (diversity-capped at 3 modules cmd/mklev/
mhitm → 3 spawns). ACCEPTED 2 hi: attacktype (mhitm, trivial wrapper over now-ported
attacktype_fordmg, AD_ANY=-1 vs monattk.h), egg_type_from_parent (mklev). egg CAUGHT a
REPEAT of V1's !BREEDER_EGG inversion: haiku wrote `force_ordinary||!rn2(77)` but
BREEDER_EGG=(!rn2(77)) so !BREEDER_EGG≡(rn2(77)!=0)≡rn2(77) truthy — SWEEP-BLIND (rn2
call order identical either way; 3 thin records never hit the QUEEN_BEE/WINGED_GARGOYLE
remap → false-green hi-conf). Supervisor applied the faithful negation; caught only by
C-source read, NOT the gates. STALE: wallify_map (already js/sp_lev.js:384; packet
module-prediction wrong — recurring STALE-CHECK class). PARKED: altarmask_at (level_tiles
+m_at capture gap), in_town (has_town flag + svr.rooms — flagged the existing
vault_occupied rooms channel as the likely unpark path). Floor 26/64 held, 0 passers
lost (fresh pre+post score both 26 @1b3365a→401a911). Pool 25→20, parked 19→21. port-diff
-check false-positive noted: flags doc-comments + module-level const decls as
out-of-target (only imports/exports exempted) — a candidate meta refinement.
STRATEGIC CROSSROADS for next /loop iteration: (1) pool now 2 usable modules (cmd~13,
mklev~7) → a harness-unpark batch (cheapest: in_town rooms+has_town, altarmask level_tiles)
restores diversity; BUT (2) per the campaign-complete checkpoint above, harness-unpark
HIGH-VALUE is DONE and the real SCORE lever is the MOVELOOP-ORDERING KEYSTONE (per-turn-
block vs rhack ordering inversion for multi-step commands; pinpointed seed0016, NOT a
porter one-shot, HIGH floor-risk, needs c-turn-spec/turn-diff structural gate + fresh
focused context). Leaf porter waves and tail-unparks do NOT move 26/64. Recommend the
next high-leverage action be the keystone (instrument-gated), not another thin wave.

KEYSTONE DIAGNOSIS OVERTURNED (2026-06-15, V11 loop, two gated Opus passes — the
"moveloop banking keystone" for seed0016 is a MIRAGE; real root is an unported command).
Landed FF_MLTRACE instrument (commit dd36378, RNG-neutral per-invocation ^ml_entry marker
in moveloop_core_faithful, env-gated FF_MLTRACE=1, floor 26/64 held) to make the banking
phase observable. Pass-1 (diagnosis) claimed a HEAD-block-vs-rhack banking inversion in
js/allmain.js. Pass-2 (fix attempt) debugged THROUGH the green moveloop gate + FF_MLTRACE
+ a temp FF_DBG marker and CORRECTLY REFUSED to touch allmain.js (Cardinal Rule 5): the
moveloop banking is ALREADY C-faithful (per-turn gate green on all canaries). TRUE first
divergence (seed0016 leaf 2493): **js/cmd.js doapply() has NO stethoscope (otyp 237)
case** → it hits the "Other tool — not ported; ECMD_OK" fall-through (~cmd.js:3671)
WITHOUT consuming the getdir `.` direction key → the orphaned `.` leaks to the next rhack
→ dispatched as a spurious donull() (wait) → sets context.move=1 → a PHANTOM TURN that
shifts the moveloop HEAD-block phase by one invocation → MANIFESTS as the "banking
inversion"/"hero-position-cascade". So the whole moveloop-keystone / hero-position-cascade
narrative for seed0016 is a CASCADE from a leaked keystroke of an unported command. This
also CORRECTS the earlier memory note "use_stethoscope is RNG-neutral for seed0016, don't
move score alone" — it is actually the ROOT of seed0016's cascade. LESSON: a leaked/
unconsumed input key from an unported command handler produces a spurious donull turn that
looks EXACTLY like a per-turn-block banking-phase bug — always check for unported-command
key-leak (missing rhack/doapply/getobj-dialog case that fails to consume its sub-keys)
BEFORE concluding a moveloop/umovement banking defect. first-divergence.mjs + FF_MLTRACE
distinguish them. FIX LANDED (commit 15d534b, pushed; ledger row V11-x): use_stethoscope (apply.c:318)
ported into doapply's otyp-237 case + hot-path helpers (nohands/Deaf/freehand/confdir) +
getdir exported from lock.js + context.stethoscope_seq; ustatusline/mstatusline SCOPED_STUB
(RNG-neutral screen tail). first-divergence seed0016 ADVANCED 2493→step16; floor 26/64
held, 0 lost. Supervisor collapsed the porter's duplicate _u_maybe_impaired (it used wrong
HStun||EStun semantics) into the existing faithful export (uprops intrinsic-only). anti-
scaffold PASS, port-diff-check clean. seed0016 does NOT yet fully pass (screen tail stubbed
+ a fresh downstream divergence). NEXT TARGETS: (1) seed0016 step-16 key "." MISSING-COMMAND
(first-divergence.mjs verdict: "." not dispatched by rhack → likely ANOTHER unported multi-
step command leaking a sub-key — the "zap" half of healer-newmoon-eat-zap; same key-leak
class as the stethoscope bug); (2) the ~15+ "cascade" sessions should each be re-checked for
the unported-command key-leak class, NOT assumed to be moveloop banking; (3) residual
defensive ||{}/||null/?:0 fallbacks in the steth helpers (dead-for-corpus, gates clean, but
not strictly faithful — a port-reviewer cleanup follow-up). KEY REUSABLE METHOD: chase the
score by following first-divergence.mjs THROUGH the green moveloop instrument (+FF_MLTRACE);
when the verdict is MISSING-COMMAND or a key-leak phantom-turn, the fix is a focused command
port in cmd.js, gated on first-divergence-advance + floor-hold — repeatable per session.

BREADTH SCAN VERDICT (2026-06-15, ledger V11-x3, read-only honest STOP, floor preserved) —
THE SCORE LEVER IS THE UMOVEMENT KEYSTONE. Bucketed all 38 failing sessions by TRUE first
RNG-value divergence (not the surface root-class tag): they collapse to ONE shared root —
**umovement hero-move banking blocks 35/38** (WRONG-UMV-DECREMENT×14, RUNSTEP-OVERSHOOT×11,
EXTRA-HERO-MOVE×5: JS mis-grants/mis-decrements u.umovement so the hero ends a turn 1 sq off
C → every downstream monster/pet RNG desyncs). pet-AI dog_goal selection = 2 (seed0016,0060,
umovement-CLEAN), display-only = 1 (seed0014). The stethoscope/sleep fixes were seed0016-
SPECIFIC siblings (not the broad lever). The ^V-wizlevelport "MISSING-COMMAND" cluster (11
sessions) is CASCADE — true first-divergence is umovement drift many turns before ^V. So
26→~60 potential is gated by the ONE umovement subsystem. Its instrument (tools/umovement-
trace-diff.mjs) EXISTS + green on canaries + classifies each session's banking error → per
the CLAUDE.md keystone doctrine the judgment is MECHANIZED ⇒ agent-doable-gated (the umovement
retrospective says it "falls in one pass once its instrument exists"). Cleanest earliest-turn
single-mechanism entries: seed0430 (turn2 WRONG-UMV-DECREMENT, C umvStart=12 vs JS umv=0),
seed3300 (turn3 RUNSTEP-OVERSHOOT), seed0387 (turn5 EXTRA-HERO-MOVE). Files: js/allmain.js
~545-653 (faithful do-while banking), js/fastforward.js (u_calc_moveamt/NORMAL_SPEED),
nethack-c/src/allmain.c:118-260. GATE: gate-perturn-faithful (all 64) + umovement-trace-diff
per-session + score floor 26/64.

UMOVEMENT-KEYSTONE FRAMING OVERTURNED (2026-06-15, ledger V11-x4) — THERE IS NO SINGLE
KEYSTONE; the failing set is HETEROGENEOUS. Attempting umovement on seed0430, the
AUTHORITATIVE first-divergence.mjs (Rule-3 verdict, CLAUDE.md standard entrypoint) showed
seed0430's TRUE first divergence is leaf 410 in start_corpse_timeout (mkobj.c:1414) during
LEVEL-GEN, BEFORE any moveloop turn — so the umovement-trace-diff "WRONG-UMV-DECREMENT at
turn 2" was a DOWNSTREAM CASCADE symptom (the umovement instrument structurally cannot see
pre-moveloop divergences; "umvStart=12 vs JS umv=0" was a pre-vs-post-decrement measurement
artifact, not a banking bug). Other canaries: seed3300/0387/0600=hero-position-cascade,
seed0360=MISSING-COMMAND 'p' unported, seed0002=wish/getlin — DISTINCT roots. The "35/38
share umovement banking" breadth claim is NOT supported by first-divergence.mjs. FIX LANDED
(commit 1579672): seed0430 mausoleum themeroom des.object montype='@' discarded its mkclass-
resolved corpse PM; C create_object (sp_lev.c:2259-2263) applies it as a 2nd set_corpsenm
after mksobj → start_corpse_timeout rnz(25). first-divergence 410→turn3, floor 26/64 held,
0 regressions. META-LESSON (load-bearing, 3 instances this session): symptom-classifier tags
LIE — first-divergence.mjs MISSING-COMMAND '.' (seed0016 ×2) and umovement-trace-diff
WRONG-UMV-DECREMENT (seed0430) were ALL mis-attributions of an UPSTREAM leaf root; ALWAYS
confirm the TRUE first divergence at the LEAF level (first-divergence.mjs sequential depth +
rng-slice-diff + missing-command cross-check) before trusting any subsystem classifier or
committing to a "keystone." SCORE PATH = a SERIES of focused, gated, per-session first-
divergence fixes (each ~1 session deeper; a session PASSES only when its LAST divergence
falls), NOT one big keystone. This session landed 3 such fixes (use_stethoscope key-leak,
fall_asleep sleep-state, mausoleum corpse-montype) + FF_MLTRACE instrument + V11 wave (2
ports); 26/64 floor held across ALL ~9 commits; first-divergences pushed deeper but no
session flipped to PASS yet. NEXT LEVER (closeness ranking, ledger V11-x5): HERO-POSITION-CASCADE is the DOMINANT
remaining root — ranks 2-8 of the failing set (seed0370/2200/0369/0371/0372/0600 + the
obj_resists/exercise/getbones cluster) ALL resolve at the leaf to a JS hero drifting ~1 tile
BEFORE the labeled monster rn2 (the C-callsite labels getbones/obj_resists/exercise/distfleeck
are RED HERRINGS — 4 confirmations this session). HERO-TRAJECTORY INSTRUMENT BUILT (ledger V11-x7, commit 93a4e8b, tools/hero-keystroke-diff.mjs,
RNG-neutral, 0/26 passer false-positives). It RE-CHARACTERIZED the failing set (3rd breadth
correction): of 38 failing, only 8 are GENUINE hero cascades; 29 are NON-HERO red-herrings
(hero stationary both sides → divergence is in the COMMAND's OWN RNG — eat/read/zap/search,
individual per-command bugs, the BULK of remaining work); 1 RNG-clean (seed0014, display).
Of the 8 cascades, 5 SHARE ONE ROOT = COMMAND-CLASS-MISMATCH (a getdir/yn answer-key LEAKS
to domove — SAME class as use_stethoscope): seed0430 ("y" credit-card-unlock [ynq]), seed3300
("k" apply-dig getdir), seed0600 ("j" zap direction), seed0006 ("l"), seed4200 ("p"). The "prompt-key-leak cluster"
hypothesis was REFUTED (ledger V11-x8, honest STOP): hero-keystroke-diff's COMMAND-CLASS-MISMATCH
label OVER-FIRES on cascade keystrokes; first-divergence.mjs (authoritative) disagrees on 4/5.
JS prompt machinery is SOUND (dozap/doread consume their keys). The 5 are SEPARATE roots:
seed0430=hero-pos-cascade(drift step4), seed3300=AUTODIG unported, seed0600=upstream turn-2
chargen, seed0006=ice/corpse-path branch (C rn2(1000) melt-ice-timer mkobj.c:220/nhlib.js:156
vs JS rn2(5) — NOT start_corpse_timeout[rn2(37)]; needs real leaf diagnosis), seed4200=wish/
readobjnam(objnam.js:644). DO NOT re-chase a "cluster."

NEXT TARGETS (fresh context, ranked; ALWAYS confirm at the leaf via first-divergence.mjs —
6 surface-classifier mis-attributions this session [missing-command, umovement-trace-diff,
hero-keystroke-diff all over-fire]):
1. seed0014 multi-turn --More-- TOPLINE PAGING restructure (instrument-first: build a per-
   turn topline-paging diff validated 0-divergence on a passing concatenation session like
   seed0200, THEN restructure the eat occupation driver) → CLOSEST to a PASS (would be the
   FIRST score increment 26→27). seed0014 already at 12/16 screens, RNG-complete.
2. Tighten tools/hero-keystroke-diff.mjs: cross-check first-divergence.mjs's leaf before
   emitting COMMAND-CLASS-MISMATCH (suppress when first hero-drift precedes the keystroke or
   C topline shows attack/dig) — it currently over-fires and mis-routed a whole agent task.
3. The 29 NON-HERO sessions = per-command own-RNG bugs (eat/read/zap/search) — the BULK of
   remaining work; each a focused leaf diagnosis + gated fix.
4. Separate: seed0006 (ice-path rn2 branch), seed3300 (autodig O-options feature), seed4200
   (wish/readobjnam).
★★★ SCORE 26→29/64 this session (2026-06-15): THREE PASSES — seed0014 (eat-paging), seed0016
(eat-zap display), seed0060 (V11-x25: RACIAL INFRAVISION — orc Rogue sees warm kitten in dark
corridor via see_with_infrared/newsym oos-monster branch, display.c:1072; ported racial
INFRAVISION intrinsic polyself.c:92 + the oos-sensed-monster branch; new instrument
tools/infravision-display-diff.mjs = monster-display subsystem). FLOOR 29/64. INFRAVISION is
PERVASIVE → re-scan may show other infravision-race sessions advanced.
★ LOAD-BEARING (V11-x26..x28, definitive): there is NO single movement/umovement/hero-position
keystone — RULED OUT 3× this campaign via dedicated instruments. faithful_moveloop_turn is
C-FAITHFUL (in 3 of the 5 "closest" sessions C's hero never even moves on the diverging turn);
the umovement-trace-diff / first-divergence HERO-POSITION-CASCADE / movemon-ordering framings all
LUMP heterogeneous roots on the single signal "hero (ux,uy) differs at turn N." Do NOT re-attempt
a movement keystone; LEAVE js/allmain.js faithful_moveloop_turn UNTOUCHED. The real remaining work
= PER-SESSION COMMAND-LAYER bugs (each focused-ish, distinct, gateable): [A] occupation turn-count
banking (seed0387/0430 — eat/loot occupation must run C's exact `banked` turn count in one nhgetch
slice; verify vs c-turn-spec `banked`; related to the PROVEN seed0014/0016 eat-paging work); [B]
extcmd/pickup key-leak (seed0387 #loot, seed2500 ',' — multi-key commands leak keys to domove;
same class as the LANDED use_stethoscope + takeoff getobj-loop fixes); [C] lookaround run-path
(seed3300, hack.c:3892-3974); [D] throwit/thitmonst (seed1150 overfit _fire_direction stub);
[E] wishing readobjnam/wishymatch (seed5500); plus #loot/use_container, doset options-menu, fire/
autoquiver. METHOD unchanged: leaf-confirm via first-divergence.mjs + c-turn-spec/key-trace; the
RNG-complete→display→PASS flips are exhausted.
★ PLATEAU FINDING (V11-x29..x31, ~34 agents, score 29/64 held ~6 iterations): the per-iteration
cluster-hunt is EXHAUSTED. floorfood key-leak LANDED (seed0387 +5 turns, V11-x29). EVERY other
remaining target + EVERY shared-cluster hypothesis (movement-keystone/dog-AI/prompt-dispatch/
movemon-ordering/menu-key-leak) DISSOLVES under leaf scrutiny into PER-SESSION SUBSYSTEM ports —
NO focused or shared-cluster wins left; closeness-by-RNG% MISLEADS (seed1150 97.6% = shared throw
rewrite). Further PASSES each need a DEDICATED subsystem port (fresh focused session, instrument-
first, gated). PRIORITIZED roadmap (each its own task):
 - seed2500 mon-vs-mon COMBAT-NAMING: add "saddled" steed adjective to x_monnam/Monnam_dm
   (js/dogmove.js) — plausibly focused (longer name pushes topline past COLNO → raises the --More--
   that consumes the leaking keys, same paging mechanism as seed0014/0016/0060). MOST self-
   contained remaining; TRY FIRST.
 - throw/autoquiver (seed1150; canaries 0100/0101/0102/1800; instrument-first); doloot/
   use_container/pick_lock (seed0430, large); xname/doname OBJECT-NAMING (seed3300 — js/mhitm.js
   xname()=`return ""` stub, pervasive/broad); wishing readobjnam (seed5500); doset (seed3300 cascade).
METHOD reinforced: leaf-confirm via first-divergence.mjs + the recorded CURSOR+TOPLINE trace (the
hero-position/HERO-POSITION-CASCADE labels MISLEAD); never touch faithful_moveloop_turn.
★ "KEEP GOING" STRETCH RESULT (V11-x29..x38, ~42 agents, still 29/64): landed many faithful gated
fixes advancing the deep sessions + shared unblocks (floorfood key-leak, saddled-mon naming,
topline per-pline --More-- reserve [shared], ^V WIZLEVELPORT subsystem [+deferred_goto/u_on_rndspot/
level_tele], m_initinv shopkeeper-gear+tribute, u_collide_m teleport-collision, goto_level
unconditional vision-recalc [shared]). seed0116 driven 2977→5644 (+2667) via 5 fixes. NO new PASS —
because after clearing each TOP session's upstream per-session bugs, BOTH best candidates converge
on the SAME wall: a MOVELOOP RUN-STEP / umovement hero-position INTERLEAVE (seed0116 step16 "T" col
51C/50JS no-key-cause; seed2500 turn7 key-none drift). This is the off-limits faithful_moveloop_turn
class — BUT the 3× "C-faithful" ruling was made on seed0016 (=stethoscope, NOT a moveloop session),
so the RUN-STEP path specifically (capital L/k multi-step run hero advancement within moveloop) is an
OPEN QUESTION: genuinely C-faithful, or a real run-step bug the rulings never covered? THE GENUINE
REMAINING KEYSTONE for the top cluster (seed0116/2500/3300/0387/0430 + cascade). HIGH floor-risk →
needs a DEDICATED instrument-first re-investigation via umovement-runstep-view on the cleanest run
canary (seed3300 "k"-run RUNSTEP-OVERSHOOT / seed0116 "L"-run), the FF_MLTRACE→fix two-step, in fresh
focused context — NOT per-iteration grinding. closeness-by-RNG% MISLEADS (seed2500 99.3% = moveloop-
gated). (Earlier 2-PASS note:)
★★ SCORE 26→28/64 this session (2026-06-15): TWO PASSES — seed0014 (V11-x10, eat-occupation
paging) + seed0016 (V11-x13, after V11-x12 pet-pickup splitobj made it RNG-complete, then 3
RNG-neutral display fixes: real ustatusline port, MACOS apple "Macintosh!" message [contest
build is MACOS per config1.h+recorded screen], COIN_CLASS pet-pickup name). FLOOR RATCHETED
26→27→28/64. Method PROVEN: the "RNG-complete → display-only blocker → focused gated display
fix → PASS" pattern flipped both. STATE @28/64 (after V11-x14): the EASY RNG-complete-display
flips are EXHAUSTED (no such session remains). Also advanced (no PASS, faithful, floor held):
seed0060 (+pet splitobj V11-x12, +m_avoid_kicked_loc V11-x14 → leaf 3123, next=makemon spawn-RNG).
REMAINING-WORK MAP (after instrument-first diagnosis V11-x15/x16 — the "hero-position-cascade
cluster" DISSOLVED; it was NOT one root). The EASY focused/display wins are EXHAUSTED. All
near-PASS targets are now SUBSYSTEM-sized; each needs FRESH focused context + (for shared-path
changes) an instrument-first + the score-floor gate. Map:
 • GROUP A — NOT a dispatch fix (V11-x17 corrected it): both need SUBSYSTEM ports. seed0430 =
   #loot UNPORTED (doextcmd autocompletes "loot" but no handler → chest-loot/credit-card-unlock
   yn() flow never runs; "y" leaks for lack of a prompt) → port doloot/use_container + lock.c
   credit-card. seed2500 = JS batches combat msgs + never fires movemon forced-more() → "l"
   page-acks leak → port per-message movemon more() paging + "saddled pony" naming. The
   env-gated RNG-neutral ^prompt_state marker (js/input.js, FF_PROMPTSTATE, commit b56bdba,
   kind=more/cmdloop per nhgetch) is now AVAILABLE for any prompt/paging port.
 • ★ PIVOT (V11-x17): the EASY/FOCUSED wins are DEFINITIVELY EXHAUSTED — every near-PASS needs a
   SUBSYSTEM port (#loot, doset-menu, fire/autoquiver, movemon-more-paging), and they do NOT
   cluster (each session = a different subsystem). The only focused-ish remaining grind is the
   ~29 NON-HERO per-command-RNG bugs (seed0387 eat, seed2200 read, +~27): each = confirm the
   true first-divergence at the leaf (first-divergence.mjs + missing-command.mjs), port that ONE
   command's RNG faithfully, gate against floor. Recommend the next sessions GRIND those (steady
   singles) and/or pick ONE subsystem at a time in fresh dedicated context. ★
 • SUBSYSTEM LANDED (V11-x19, commit 9a78439): m_initgrp GROUP-SPAWN (makemon group block +
   m_initgrp + MM_NOGRP latent-bug fix in fill_ordinary_room) — seed0060 +413 leaves (next=
   regen_hp turn34); the group-spawn machinery now EXISTS for ALL sessions (shared unblock).
   NEXT: (a) RE-SCAN closeness post-m_initgrp — the shared group-spawn unblock may have advanced
   other monster-spawn sessions' first-divergences (some may now be closer / newly tractable);
   (b) DOG-AI investigator cluster (obj_resists: seed0002/0005/0367/0387 = 4 sessions, one
   MISCALL root — C calls obj_resists, JS re-enters dog_goal; use the INVESTIGATOR skill, highest
   count); (c) regen_hp (allmain.c:730, seed0060 turn34); (d) movemon-ordering cluster
   (distfleeck/exercise vs uhitm); (e) big subsystems #loot/doset-menu/fire-autoquiver/
   movemon-more-paging. SESSION @28/64: 2 PASSES + m_initgrp subsystem + 4 instruments, ~22
   gated agents, floor held/ratcheted across ~32 commits. Rhythm = one gated subsystem/fix agent
   per /loop iteration, supervisor gates+lands+documents; sustainable, all floor-safe.
 • UPDATE @28/64 (V11-x20..x24, ~27 agents total): the per-iteration grind kept landing faithful
   fixes + advancing first-divergences (all floor-safe) but NO new PASS since seed0016 — the
   focused-win supply is exhausted; remaining near-PASSES each need a LARGE SHARED SUBSYSTEM.
   Fixes landed this stretch (all 28/64-held): seed0367 T-getobj invalid-letter loop (key-leak);
   seed0060 kick_ouch losehp (HP-tracking, →RNG-complete) + run-paging --More-- cadence (→28/29
   screens). ★ seed0060 is now THE closest near-PASS: 28/29 screens, RNG-complete, blocked on
   EXACTLY ONE subsystem — VISION/LIGHT-SOURCES (cansee(22,12) false in JS / true in C: dark
   corridor cell C lights via a light source TEMP_LIT; JS has no do_light_sources/TEMP_LIT/
   begin_burn/lamplit). Porting vision/light-sources (instrument-first: per-cell viz_array
   COULD_SEE/IN_SIGHT/TEMP_LIT leaf-diff → do_light_sources vision.c:703 + light-source registry
   + TEMP_LIT branch vision_recalc) flips seed0060→29 AND is PERVASIVE (likely advances others).
   This is the RECOMMENDED next big effort. Other remaining subsystems: #loot/use_container
   (seed0430), doset options-menu (seed3300), fire/autoquiver (seed1150), movemon-ordering
   (distfleeck/exercise cluster), seed0387 drop→eat, seed0002 object-placement. Dog-AI &
   "hero-position-cascade" clusters DISSOLVED (faithful code reading divergent upstream state).
   META (unchanged, reinforced ~10× now): leaf-confirm via first-divergence.mjs; ALL surface
   classifiers over-fire. The campaign is healthy; further PASSES = dedicated subsystem ports.
 • seed3300 — interactive doset OPTIONS-MENU port (options.c doset/doset_simple; "O" key; RNG-
   free → screen-window parity gate; recurs steps 20/32/36/40) + the autodig test_move tail
   (hack.c:1040, flags.autodig default OFF). LARGE.
 • seed1150 — fire/autoquiver subsystem (autoquiver+dofire branch+setuqwep). medium/large.
 • seed0387 / seed2200 — NON-HERO: eat-ration / read-magic-mapping command-OWN-RNG (re-filed
   off the cascade cluster). Part of the ~29 NON-HERO per-command-RNG bugs = the BULK of
   remaining work (each a focused leaf diagnosis: confirm true first-divergence via
   first-divergence.mjs + missing-command.mjs, port the one command's RNG faithfully, gate).
 • seed0060 — next blocker makemon-spawn-RNG (turn 24).
RECURRING META (7+ times this session): EVERY surface classifier (first-divergence MISSING-
COMMAND/HERO-POSITION-CASCADE, missing-command, umovement-trace-diff, hero-keystroke-diff
COMMAND-CLASS-MISMATCH) OVER-FIRES — the autodig "fix" was cascade of a doset-menu root, etc.
ALWAYS leaf-confirm + cross-check missing-command.mjs before committing to a fix. Floor 28/64
is the hard guard. NEXT highest-value: Group A prompt-dispatch two-step (2 sessions) OR grind
the NON-HERO per-command bugs (steady singles). ★ Details of the FIRST (seed0014) below: ★
★ FIRST SCORE INCREMENT 26→27/64 (2026-06-15, ledger V11-x10): seed0014 PASSES. The
nearest-to-passing session (RNG-complete, display-only) flipped via a FAITHFUL eat-occupation
PAGING RESTRUCTURE (commit 1e08407): C runs ONE occupation turn per moveloop_core
(allmain.c:543-558, return before rhack) and cross-turn more()s the prior PAINTED topline when
a fresh pline lands next turn (width-independent); JS had batched the whole meal + concatenated
+ paged only on 80-col overflow. Fix in allmain.js/display.js/eat.js/dogmove.js + instrument
tools/topline-paging-diff.mjs, ALL gated on g.occupation===eatfood/postMeal (zero non-eat
effect), validated 0-divergence on a DIFFERENT eat passer seed0200 (anti-fitting). ★ FLOOR
NOW 27/64 ★ (ratcheted; seed0014 must stay passing — it's in the baseline). hero-keystroke-diff
over-firing also fixed this session (commit 2794066). CAMPAIGN STATE (end 2026-06-15 score-lever
session, ~13 gated agents, floor held+ratcheted across ~20 commits): the score path is a LONG
SERIES of focused per-session gated fixes, no single keystone; the method (first-divergence.mjs
leaf-confirm → focused gated fix → instrument-first for shared-machinery) is PROVEN end-to-end
now (first PASS achieved). Tooling in place: FF_MLTRACE, hero-keystroke-diff (tightened),
topline-paging-diff. NEXT closest-to-passing targets need re-ranking (re-run the closeness scan
now that seed0014 is done); remaining roots = 29 NON-HERO per-command RNG bugs + 7 hero cascades
+ separate (seed0006 ice-path, seed3300 autodig, seed4200 wish). SECONDARY single-session win: seed0014 is the
ONLY RNG-complete failing session (display-only, screens 3/16) — needs a multi-step gated
bundle (eat.c lesshungry fullwarn eat.c:3310 + nomovemsg multi-turn --More-- topline paging +
scroll distant_obj_name dogmove.js:1099); scope as its own packet. Method reminder: ALWAYS
confirm the true first divergence at the LEAF level (first-divergence.mjs depth + rng-slice-diff
+ missing-command cross-check); never trust a subsystem/label classifier.

See [[feedback-opus-supervisor-fable-evaluates]],
[[feedback-validate-instrument-not-porting]], [[project-sweep-oracle-state]],
[[feedback-autonomous-harness-unpark]].

V87 (2026-06-18, /loop /wave-supervisor, autonomous): FIRST wave driven by a
PRODUCTIZED non-vacuity filter — `tools/port-fleet/non-vacuity-filter.mjs`
scores every pool packet by session-reachability (nrec≥5) + multi-return-variety
+ value-return → classes VALIDATABLE/MAYBE/VACUOUS/UNREACHABLE. Over 183 packets
only **4 VALIDATABLE** (movecmd already ported→retired). Mechanizes the V86 hand
filter so every future wave composes from the validatable set (run it BEFORE the
bandit pick). RESULT: 3 spawned (haiku, distinct modules), 1 ACCEPT-HI
(**monhp_per_lvl**, makemon 8/0, 6 multi-branch classes; mirrors newMonHp golem/
dragon/lvl-0; pure-compute int → no strip needed; port-diff-check flagged only its
own JSDoc=false-pos). 2 PARKS, both REAL capture gaps: **saleable**
(struct_field_not_captured:mextra — ESHK(shkp)->shoptype needs mextra->eshk on
struct monst), **display_inventory** (state_not_captured:gc.command_queue —
cmdq_pop reads an uncaptured command queue, falls through to unported
display_pickinv). Floor 29/64 held, 0 passers lost. gaps 67→69, pool 183→180,
bandit standard-x1 1acc-hi+2rej. **KEY LESSON: the filter's VALIDATABLE class
means "worth attempting", NOT "guaranteed portable" — it measures C-side return
VARIETY, not whether JS can RECONSTRUCT the inputs, so 2/3 picks were real
INPUT-state capture gaps. strip-and-resweep / actual port attempt remains the
final arbiter.** STRATEGIC CONVERGENCE: V86 AND V87 parks both point at the SAME
next harness build = per-monst SUBSTRUCT (mextra/eshk shopkeeper data) + the
command-queue/mapstate-input channel — the recurring cheapest-unblock cluster for
the validatable tail. Note: most chain/arg instruments already exist (obj-chain,
args_after scalar+array, side-channels); the NEW gaps are mextra->eshk on monst
and gc.command_queue in the mapstate input.

V88 (2026-06-18, /loop /wave-supervisor, autonomous): NO-RECAPTURE wave probing
the filter's VACUOUS bucket — field-captured pointer/value returns my
non-vacuity-filter under-buckets (it marks all `*`-return types VACUOUS, but
struct-returns ARE field-captured = gateable). Targeted which_armor (SONNET
escalation of V86 re-queue) + unpaid_cost (haiku). 0 ACCEPT, 2 PARK, both REAL
capture gaps (no js merged, floor 29/64 trivially held, gaps 69→71):
- **which_armor 142/143** — sonnet-confirmed C-faithful. 142 monster-path records
  GREEN (minvent fully captured). The 1 fail is the YOUMONST path (m_id=1, W_ARMG)
  returning u.uarmg from the worn snapshot, which only carries 5 fields
  (otyp,a_ac,spe,oeroded,oeroded2 for find_ac) — return needs full obj
  (o_id,age,owornmask,+34). blocker body_field_not_captured:worn_o_id. CORRECTS
  V86's "porter logic bug" guess — it's a genuine worn-snapshot gap, SAME as
  some_armor.
- **unpaid_cost** — state_not_captured:u.ushops (iterates hero visited-shops string).
TWO STRATEGIC CLUSTERS now confirmed (every remaining validatable fn is blocked on
one of these — the porter pool is exhausted of cheap wins; V87+V88 both prove it):
  (A) **WORN-OBJ-IDENTITY** = which_armor(142/143) + some_armor → extend the worn
      snapshot to full obj STRUCT_FIELDS (o_id+all) for worn slots. CHEAPEST
      high-value harness batch: 2-fn unblock, which_armor goes 143/143 immediately,
      additive worn-snapshot extension + 1 recorder rebuild + recapture. **DO THIS
      FIRST.**
  (B) **SHOPKEEPER** = shop_keeper(rooms-resident) + saleable(mextra/eshk) +
      unpaid_cost(u.ushops/onbill) — 3 fns, needs eshk substruct + u.ushops + the
      shop_keeper/onbill chain.
FILTER REFINEMENT TODO: non-vacuity-filter buckets struct/char*-returns as VACUOUS
even when field/string-captured (which_armor retVar 11 was real). Add a
"field-captured-pointer-return" → MAYBE-RICH class so the filter surfaces them.
NEXT ITERATION = harness-unpark pivot, CLUSTER A (worn-obj-identity), fresh context
per the clean-checkpoint discipline (recorder rebuild + recapture is OOM-prone on
this Ceph-full box: recapture to /var/tmp, --parallel ≤16, V82 lessons).
