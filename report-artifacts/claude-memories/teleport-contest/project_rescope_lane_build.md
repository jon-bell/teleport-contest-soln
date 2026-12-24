---
name: rescope-lane-build
description: "RESCOPE LANE (auto-diagnostic auto-unblock) Phase 0 BUILT+CANARY-GREEN 2026-07-18 — verdict taxonomy, 383-candidate census, vacuous-green doctrine, phase-scoped canary; Phase 1 = unlock OBJECTIVE_LANDED+BLIND_ORACLE apply after 2nd green run"
metadata: 
  node_type: memory
  type: project
  originSessionId: 4e553c69-4661-4d4d-b08a-3fabd529bd4b
---

**Rescope lane** (plan: `.claude/plans/groovy-sniffing-quasar.md`; binding contract:
`tools/fleet/rescope-spec.md`): mechanizes the supervisor's manual rescoping playbook —
verdicts OBJECTIVE_LANDED/STALE_GATE/BLIND_ORACLE/MIS_SCOPED/TRUE_RESIDUE/INCONCLUSIVE
over a deterministic E0–E5 evidence battery. Built 2026-07-18 by supervisor-orchestrated
Opus subagents (user-approved execution model), integrated on main through d256dc8b.

**Files:** rescope-policy.mjs (+43-test suite, pure), rescope-select.mjs (census:
**383 stuck candidates** — benched 73 / exhausted 68 / bt-exhausted 23 / ledger-parked
219), rescope-diagnose.mjs (E0–E5 battery, PROBE_WT /tmp/rescope-probe-wt, gate cache),
rescope-canary.mjs (labeled-history validator, `--phase` scoring), rescope-lane.sh
(loop, NOT launched yet), fixtures/rescope-canary.json (38 labeled cases).
WP-D rescope-verdict.mjs building (propose-only default, --apply-classes unlock,
Phase-2 classes hard-stubbed).

**Canary run 2 GREEN (exit 0): 93.3% (28/30), OL precision 2/2=100%, MS 1/1.**
Only misses: stairway_find_type_dir + stairway_free_all → TRUE_RESIDUE (their
diagnoses live only in memory, not the gap ledger — non-destructive misroute).
Phase-2 deferred classes (all documented in spec): RED-clean semantically-stale gates
(mksobj-weapon, eckey-movekeys, lspo-corpse), session-less gate packets (Sam-strt),
attribution-indistinguishable (fastbank).

**Doctrine established (validated by first live verdicts):**
- **Vacuous-green qualification**: sweep-green + VACUOUS capture band ≠ landed — it's
  BLIND_ORACLE (pri_move 44/44-green-but-blind was the catch; m_useup +
  find_drawbridge relabeled per same doctrine, SUPERSEDING the 07-17 residue audit's
  sweep-GREEN=stale-hold read for those fns). Gate-greens exempt.
- **Tou-strt loader_ready packet is DONE** (gate verified green on main by supervisor
  — the lane's first genuine catch; retire it when Phase 1 unlocks).
- Labels drift: canary labels are point-in-time; mismatches got=OBJECTIVE_LANDED may
  mean the fn landed since labeling — verify gate/sweep before "fixing" the lane.

**PHASE 1 LIVE (2026-07-18 01:10Z, commit 67412eb5).** Canary green twice (93.3% then
**100.0%**, OL precision 100% both — the stairway ledger entries 9fcbdfb2 flipped the
last two misses). WP-D rescope-verdict.mjs integrated (propose-only default,
mainSha-stale refusal, redis-down fail-closed, 10s connect race guard; Phase-2 classes
hard-stubbed). Lane launched with `--apply-classes OBJECTIVE_LANDED,BLIND_ORACLE`.
SOAK CHECKLIST (next sessions): ~/logs/rescope-ledger.jsonl actions sane; retire
commits carry evidence; `retry-wave --dry-run` held count decreasing;
~/logs/rescope-lane.alerts empty; score floor 36/64 held. Known propose-only-churn:
INCONCLUSIVE cooldowns are the only propose-side cooldown (per WP-D note).
**Phase 2 next**: WP-E rescope-investigator role (cheap fleet model) + mint gate wiring
+ unlock MIS_SCOPED/STALE_GATE after `rescope-canary.mjs --phase 2` green. Success
metric: 383 stuck → classified; feedable pool recovers from 0; zero floor regressions.

Related: [[process-audit-2026-07-17]], [[feedback_supervise_fleet_not_implement]],
[[project_pri_move_level_tiles_blind_oracle]], [[feedback_instruments_for_everything_goal]]

**BATCH MODE + FULL BACKLOG CLASSIFIED (2026-07-18 ~03:00Z).** rescope-batch.mjs
(8 isolated probe worktrees, retire-cap, serialized apply, push-once) swept all 404
stuck candidates in 2 runs (8.2min + 3.9min, 0 diagnose failures after fixes):
run-1 e1 fixes = (a) id-keyed fleet:claude-lane:exhausted marker DRIFT passed
--fn <task_id> clobbering yaml target_function (66 cases; yaml now authoritative),
(b) sweep "no captures matched" = state not error. FINAL DISTRIBUTION:
~396 BLIND_ORACLE (parks, named capture fixes → HARNESS-UNPARK IS THE SUPPLY LEVER),
23 TRUE_RESIDUE (escalation), 13 OBJECTIVE_LANDED retired (incl. stale savelife-4200/
paranoidtrap-0500 yamls + 9 fn markers), 5 MIS_SCOPED (tty-paging trio + fastbank +
seed4200-final-keystroke→zap.js), 2 STALE_GATE (nhstate-stubs, load-special),
2 INCONCLUSIVE (session-less E4 class). Phase-2 workload = 9 packets total.
Reports: /tmp/rescope/batch-report-1784341566427.json + -1784342274363.json.
FOLLOW-UP: reconcile-exhaustion should drain id-keyed exhausted-marker drift class.

**HARNESS BATCHES 0718/0718b (the parked-class drain, honest version).** Batch-1
(0ccf43fd): level_tiles capture for enexto/enexto_gpflags — drift gate 3062/3062,
injection 98/98, determinism green, refeed marker written; triaged the rest (165
weak-oracle = fuzz-lane seed gaps, NOT schema). Batch-2 (5364d58c) FALSIFIED the
"67-fn positional-SCHEMA prize": **the write-set extractor behind capture-vacuity's
"declared write-set" CONFLATES READS WITH WRITES** — 36/67 have zero global write
(reads/return/window-output effects), 5 already captured (corpus thinness), 9 need
STRUCT_FIELDS review (dospit setmangry add_to_container meatmetal paydoname
set_corpsenm set_malign spoteffects thrwmu), 17 genuine-but-unverified (transient
set-then-reset flags, corpus-inert events); 18 NHFILE*/lua_State* opaque handles
retired terminal-out-of-scope. Net active VACUOUS 67→26. NO schema adds shipped —
an inert oracle is worse than none. LESSON (doctrine-grade): "declared write-set"
≠ writes; verify assignment-LHS + persistence + corpus-exercise BEFORE routing a
fn to harness-unpark or minting a side-channel. Lever-1 commission minted:
write-set extractor fix (assignment-LHS + net-persistence + corpus-exercise check).

**PHASE 2 LIVE + FIRST RE-MINT LANDED (2026-07-18 ~03:30Z).** WP-E investigator
(deepseek-v4-pro independently reproduced the human seed4200 diagnosis: remint→
resist→js/zap.js, high confidence, $0.0053) + WP-G apply (double unlock
--apply-classes + --phase2; mint gate live) integrated; canary --phase 2 GREEN
(88.2%, OL+MS precision 100%; 4 misses all safe routings). First supervised live
re-mint: 3694dae4 retired port-seed4200-final-keystroke-001 → minted
port-seed4200-final-keystroke-rescoped-001 [resist, js/zap.js, full-tape mk>=869
gate, TOP] — buildtool ladder will feed it; IF it lands + full tape matches,
seed4200 = potential 37th flip (FULL WALL required before integrate). Lane
restarted PHASE2=1. LADDER COMPLETE: select→diagnose→policy→(investigator)→
mint-gate→apply, all classes, all canaried.

**CHAIN-GATE CARRYOVER FLAW (2026-07-18 ~07:45Z, first ladder cycle on a re-mint).**
WP-G's mint carries the parent's validate_cmd verbatim for validate_cmd re-mints —
WRONG when the parent gate is a CHAIN gate (full-tape mk>=869): sonnet's faithful
resist port (498/500 records; 2 fails = unported killed() callee) was DISCARDED
because one link can't green the chain. FIX RULE: a re-scoped fn packet takes the
RECORDS-SWEEP LINK GATE when captures exist (sweep >=N/<=k + parent-session
no-regress), and the next chain link gets its own depends_on packet with a
STRICTLY-advancing leaf gate. Applied by hand for seed4200 (174117d7: link-1 resist
re-gated + ladder reset; link-2 port-seed4200-mlev-adjlev-001 minted from sonnet's
scope-exceeded trace: rn2 arg 128v129 = m_lev 2v1 from adjLev/makemon.js).
FOLLOW-UP: teach rescope-verdict's mint constructor this rule (commission-sized).

**LINK 1 LANDED (3771524f, 2026-07-18 ~11:20Z) — FIRST FULL-LADDER PROOF.** resist()
faithful port (zap.c:6093) through the complete machine: rescope verdict → deepseek
investigator ($0.005) → mint gate → flash/pro/glm exhausted → sonnet GREEN vs the
honest LINK gate → supervisor full wall (sweep 500/2, no-regress, pass-set-identical
36/64, anti-scaffold 0, C line-check) → integrated. seed4200 divergence is now
matching-site rn2 arg 128v129 (m_lev). LINK 2 dep-unlocked:
port-seed4200-mlev-adjlev-001 (adjLev, js/makemon.js, gate leaf STRICTLY >16370 +
mk>=868) — cheap ladder starts next feed cycle; flip candidate on its landing.

**FIRST FULLY-AUTONOMOUS PHASE-2 REMINT (57043dd6, 2026-07-18 ~12:00Z).** Zero
supervisor: lane verdict (MIS_SCOPED, e4 attribution distfleeck@monmove.c:539) →
auto-dispatched deepseek investigator (high confidence) → mint gate → retired
port-tty-paging-notlast-prinv-5500-001, minted -rescoped-001 [distfleeck,
js/monmove.js] → pushed. Fix applied after: remint applier now drains the retired
id's ladder markers (6fe26325 — stale btexhausted caused one re-select churn).
Chains in flight: seed4200 link-2 (adjLev, ladder), distfleeck remint (feed next).

**FUZZ CAMPAIGN 0718d (target-aware weak-oracle harvest, 5cdf222a).** Tools:
build-fuzz-targets.mjs (226→169 fuzzable manifest from ledger thin-dimensions) +
weak-oracle-harvest.mjs (wiring point = POST-HOC TRIAGE: admit AFL-queue records
whose arg signature is NEW to the fn's jsonl — that admission filter IS the
reward; bandit arms deliberately NOT credited, no per-arm attribution). Results:
21 fixtures grown CLEAN (mhitm_adtyping +647/16 adtyp classes via combat-adtyp
crafted seeds; mon_pmname 1→41 args, strkitten/same_race/dig_typ...), 11 ledger
flips (STRONG 85-99 bands), 11 unported_ready refeeds. HONEST FINDINGS: AFL-queue
harvest SATURATES IN ONE PASS (early-game-biased corpus — one-time thickening,
not sustained); crafted situation seeds are the sustained lever; item-use recipes
(wand/potion/scroll/wear) are BROKEN (0 yield, seed_recipe_failed) — commission
minted; 11 DIRTY fns need SCHEMA channels (next harness batch); mhitm_adtyping
jsonl 89MB (cap harder / LFS before more combat growth). 5 grown-not-flippable
await the oracle-strength cadence re-audit.
ALSO 2026-07-18 ~18:00Z: DEEPSEEK 402 Insufficient Balance — user paged to top
up; mitigations live (fleet:health:deepseekDown flag + glm rung substitution +
402 rung refund in buildtool feed, eef0a9e4).

**NINTH LANDING (14ad471e) — FIRST ZERO-SUPERVISOR DIAGNOSIS CHAIN.** The
autonomous distfleeck re-mint's ladder produced an opus-rung port that converged
on the CORRECT surface (do_wear on_msg _topl_merge_result join — matching the
07-15 human diagnosis, not the investigator's monmove guess): seed5500 mk
808→831 (+23), full wall green. Lesson: the investigator's scope guess can be
wrong yet the ladder still finds the true surface — the packet's SESSION GATE
(mk/leaf no-regress) is what keeps it honest, and the wall catches everything.
Supervisor's only touch: the final wall+integrate.

**seed4200 RNG AXIS COMPLETE (informational scorer on link-3 patch, ~21:15Z):
16881/16881 RNG matched — first full-stream RNG completion for this session.**
NOT yet a flip: screens 737/869 (132-frame display residue, now meaningful signal
per CR2). Link-3 landing proceeds via ladder+wall (patch shipped as packet
reference, gate satisfiable post first-divergence trailingJsExtra fix fd82dba7).
Next chain links = screen-first diagnosis of the display residue (paging/topline
classes). Also: seed0600 chain needs a correct re-mint from the sonnet trace
(hero sleep-timer/MORE ordering at step 199 — count-cancel remint retired 9f76ec3c).

**NEXT-10X PLAN APPROVED + DAY 1 LANDED (2026-07-18/19 midnight, ef01b4a2).**
Plan: .claude/plans/groovy-sniffing-quasar.md (yield × latency × screen frontier).
Measured root cause of 0/82 cheap landings: mints never fed build-tool-porter's
EXISTING window/patch consumers. LANDED Day 1: W1 (rescope re-mints + gen-port
packets emit EXACT-LOCATIONS + PATCH-APPLY ```diff; check() head+tail slice;
packet-contract validates windows with the REAL parser, 48h warn), W2 (gateMs
in btattempts; cooldownFor = clamp(3×gateMs, 5min, 45min) fleet-rungs-only;
provider-error 402/403/429/unknown refunds + deepseekDown/glmDown flags;
--probe), W5 (seed4200 132-frame residue = 4 classes: BOTL>MAP-GLYPH>TOPLINE>
MENU via render-divergence-collector; seed2200 flip candidate minted with
windows: port-seed2200-farlook-tip-window-001 — root = farlook Tip window
skipped at step 37, prompt-missing). DAY 2: W1 buildtool warm-start +
packet-porter windows; W3 wsi-merge --kind instr (3 unmerged instr/ branches
incl. itemuse-recipe-verify ×3); W4 registry-fill (~170 doapply rows); W5 BOTL
render packets. Rung racing ONLY after cheap yield visibly recovers.

**W1 VALIDATED LIVE + WALL CATCH (2026-07-19 ~00:30Z).** First windowed packet
(seed2200 farlook-tip): deepseek-FLASH greened the gate ON ATTEMPT 1 (vs 0/82
cheap landings the prior day) — the scoping thesis holds. The wall then REJECTED
the candidate: key-eating shortcut (unconditional nhgetch, C handle_tip
conditions TODO-commented) — preserved as .attempt-flash.patch, packet
strengthened to require gt.tips once-per-game state (ad24be68). LINK-3 LANDED
(bdd17a64, 11th landing): seed4200 RNG-COMPLETE ON MAIN (16881/16881); residue =
132 display frames. GAP FOUND: fleet-rung landed:true candidates have NO
consumer (S3-only; hand-fetched via warm-start fetchCandidate) — Day-2 item:
feed-loop auto-commits a propose branch + proposal marker on landed:true so
fleet greens hit the supervisor wall like claude rungs do.

**10X DAY 2 LANDED (2026-07-19 ~01:45Z, through 3ffb5130).** W1-Day2: buildtool
warm-start (prior-candidate + cross-rung gate feedback, FLEET_WARM_START=0 kill)
+ packet-porter windows + FLEET-GREEN CONSUMER (fleet-rung landed:true → propose
branch + fleet:btclaude:proposal {fleetRung:true} via shared propose-candidate.sh
— same supervisor wall as claude rungs). W3: wsi-merge --kind instr LIVE
(alternating loop): vacuity-argsafter MERGED (args_after channel now in the
vacuity oracle), reconciler retired-as-landed, itemuse 4x-built branch stale-
dropped → rebuild credit 1/2 (WATCH: its --canary fails RED total=0 even for the
working combat class — if build 5 fails, inspect the CANARY not the recipes).
W4: registry-fill.mjs landed; census FALSIFIED "170 rows data-work-now" —
fillable=0, harvestable=21 (trampolines built, zero dispatcher-shaped records;
leaf-shaped per-fn jsonls correctly refused), blocked=1; PLUS found the doapply
green regression control RED on main (hero.occupation drift, pickaxe fixture) —
packet port-doapply-pickaxe-regression-001 minted (unblocks the whole road).
W5: BOTL packet minted (33 frames, spurious JS 'Burdened', near_capacity target,
render ratchet 737->770 gate); terminal-render Gate-0 already registered+green.
Contract gate caught BOTH a real consumer-drift (status → propose-candidate.sh)
AND the supervisor's own malformed window line. 3 straggler NONE packets parked.

**12TH LANDING (8ff2c7e3, 2026-07-19 ~02:45Z): faithful handle_tip(TIP_GETPOS).**
The reject→strengthen→faithful-land cycle proved out end-to-end in ~2h of ladder
time: wall rejected flash's key-eat, packet carried the requirement + reference,
sonnet delivered flags.tips default-on + context.tips once-per-game bitmask +
the NHW_TEXT window at C's raise point. seed2200 mk 36→40, frontier step 41 —
next link mint via first-divergence. W2 refunds fired live (glm unknown →
glmDown flag + rung refund + provider substitution on the pickaxe ladder).

**OVERNIGHT 07-19 (03:00-06:00).** ITEMUSE INSTRUMENT MERGED (03:11, e99e288f —
recipes repaired; canary GREEN=5/BLOCKED=1 with monster-ai precisely documented).
Gate-env lesson: bare merge worktrees lack gitignored artifacts (node_modules/
harness/build/node22) — a WORKING instrument was rejected 2x by its own canary
run inside them; wsi-merge verifyInstrument now provisions symlinks (be6f955d).
seed2200 link-2: flash greened the gate TWICE cheaply but wall-rejected both
(placeholder prompt string 'something' vs composed name + missing y-branch —
the placeholder class); packet strengthened each time; fleet-green consumer
fallback fixed (<out>/<basename>, fe995cb7). Pickaxe packet retired: regression
control RED = STALE FIXTURE (schema2 hero.occupation) + oracle --dispatch key
bug — ledgered for harness recapture. Provider outage ~03:30-06:00 (both
deepseek+glm stalling): refund machinery held perfectly, zero rungs burned.
DOAPPLY HARVEST AGENT dispatched (W4 phase 2: repaired recipes → dispatcher
records → registry rows → windowed packets for ~21 handlers).

**DOAPPLY HARVEST LANDED (2026-07-19 ~06:20Z, 4fb3a22c/0305164f/bd22d7c6).**
13 registry rows + 13 windowed packets (use_cream_pie/grease/light_cocktail/
candelabrum/figurine/grapple/tinning_kit/trap/bagotricks/hornoplenty/
crystal_ball/saddle/unicorn_horn), all gates clean; registry 10→23 present.
Pickaxe green regression fixture RECAPTURED (16 recs/16 sessions — the W4
regression gate unblocked for good). 5 empty false-signal leaf files retired.
RESIDUE (named): use_whip blocked by referenced non-empty stale leaf artifacts
(retire + supersede leaf packet); use_stone/tin_opener/royal_jelly need a
TWO-WISH apply recipe (inner getobj cancels, 0 rng/96 recs each);
do_play_instrument needs improvise-answer posts. obj_otyp derived via
invent-chain reconstruction (args:null on doapply records — a recorder gap
worth a future schema note).

**13TH LANDING (375749d1, ~08:15Z): seed2200 link-2 composed-name More-info YN.**
mk 40→54 (+14). The reject→strengthen→converge rhythm is now reliable: 2 wall
rejections (key-eat, placeholder-string) each sharpened the packet; sonnet then
composed the real firstmatch (race+role + pager.c " called " strip + pmnames).
seed2200 screens 43/218 — its flip needs the tape (mk 54/217) AND screen links.
Session totals since 07-17: 13 gated landings, 0 floor regressions.
