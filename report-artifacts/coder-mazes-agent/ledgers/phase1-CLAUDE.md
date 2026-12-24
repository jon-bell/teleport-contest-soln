# CLAUDE.md — Teleport Contest Project Constitution

This file is read by every agent on every task. It defines the project, the
non-negotiable rules, the architecture in one page, and where to look next.

If you are an agent: **read this file completely before doing anything else.**
If a skill activates that contradicts this file, this file wins.

---

## What This Project Is

**TARGET CHANGED 2026-08-10 — read `docs/MIGRATION-NETHACK-5.0.md` before
trusting any number in this file.** The contest published a new generation on
2026-05-05: the target is **NetHack 5.0.0_Release**, the corpus is 44 public +
44 held-out sessions, the entry point is `runSegment(input, prevGame)` (which
is passed NO recorded ground truth), and scoring is **per-step screen points
with partial credit**, not sessions-passed. The scored fixture has been
swapped; `nethack-c/` still points at 3.7 pending its instrument layer.
**THERE IS NO MEASURED STANDING IN THIS FILE, AND THERE MUST NEVER BE ONE AGAIN
(2026-09-11).** Run `bash frozen/score.sh` and read its last line. That is the
only current answer, it costs about seventy seconds, and it names the failing
sessions itself — so this file has nothing to add and everything to get wrong.

Every standing ever written here went stale and then mis-aimed dispatch. The
91.3% / 28 figure was four days and ~979 points old when it was caught; the
62.7% / 27 before it three days and ~3,250 points old; and the 11,391 /
43-of-44 that stood here until 2026-09-11 was still being quoted on the day the
port reached full public parity. The drift is kept because its SHAPE is the
lesson and no single point on it ever was: public screen points went
368 -> 4,168 -> 5,400 -> 7,150 -> 10,412 -> 11,391 -> 11,405, and passing went
0 -> 43 -> 44. Each of those was "the standing" for a few days.

**The rule this buys, and it is the point of the change: a score in this file
must be a DATED HISTORICAL reading of a NAMED tree, never a statement about
now.** Every score that survives below is written that way. If you are about to
type a current number into this file, type the command instead. Live sources,
never this file: `bash frozen/score.sh` (public),
`node tools/reviewer/refresh-floor.mjs --corpus <dir> --out <floor> --gate`
(a generated corpus), and `tools/reviewer/train-canary-baseline.json` plus
`tools/reviewer/display-timing-floor.json` (the committed floors).

## THE STANDING GOAL CHANGED 2026-10-27: CLOSE THE STATIC GAPS (user directive)

**The headline pair is now `gameplay messages missing -> 0` and `actionable missing call edges` going down**,
measured by `node tools/static-gap-headline.mjs` and ratcheted in tier1 (section 16, floor
`tools/reviewer/static-gap-floor.json`, lowered with `--write-floor`, never raised). Dated reading,
2026-10-27 at dev `015f69cbe`-era main: **377 gameplay messages missing, 1,052 actionable missing edges.**
Run the tool; do not quote these numbers as current.

**Why.** Both gap sets are CORPUS-INDEPENDENT: a C message our js/ never prints, or a C call our js/ never
makes, is a defect whether or not any recorded session reaches it, and the held-out sessions are exactly the
games our corpus never played. The organiser's 2026-10-25 post (`mazesofmenace.ai/seeing-snakes`) showed the
leading agentic entry's missing-message count falling 2,198 -> 92 while its held-out score climbed 7 -> 35 of 44;
ours was 375 total / 220 in gameplay files, the most gameplay gaps of the six strongest agentic ports. Our own
measurement agrees from the other side: on 37,500 of our generated sessions we beat that entry easily, while on
its held-out-genre scenario recipes we passed 3,035 / 6,118 against its 5,763 — coverage we generate is not
correctness the held-out checks.

**How work is generated now: C-FUNCTION AUDIT PACKETS** (`mine/audit/audit-refill.py`). One packet per C
function carrying its missing messages and missing edges with C file:line — no diagnosis step. The porter
compares the function to C line by line, ports every missing arm faithfully on reachable paths, flags false
positives (renamed calls, composed messages), and records a short C scenario that FAILS before the fix and
PASSES after (daoa0601's method). **Our generated sessions are the TESTS for these packets, not the way we
discover work.** One packet per C file in flight at a time (merge conflicts). Also standing: the constant
oracle (`tools/c-const-oracle.mjs`, needs clang — restore with `tools/restore-toolchain-userland.sh`), the
corpus-justified-omission sweep (comments that skip C because "no corpus session reaches it" — each is a
likely held-out defect), and a falls-off-the-end return lint.

**The 90% branch-coverage directive below is DEMOTED TO A LENS** (user, 2026-10-27). Coverage still tells you
what a session CAN see and the coverage corpora remain test oracles; it no longer steers dispatch. Its block is
kept as history.

## FORMER STANDING GOAL (2026-09-01, demoted 2026-10-27): COVERAGE OF C, NOT A SCORE ON SEALED

**USER DIRECTIVE, 2026-09-01. The steering goal is now `90% BRANCH COVERAGE OF
THE SCORED C`, driven by extended generation and coverage-fed fuzzing.** It
replaces "85% of sealed" as the thing dispatch is aimed at. Read the four
amendments below before planning off the number; they are part of the goal, not
objections to it.

**WHY THE OLD GOAL HAD TO GO, and it is arithmetic rather than preference.**
Train is 122,600 points; the contest held-out is 11,265. At the long-run rate
transfer (~0.70, `docs/analysis/roadmap-2026-08-31-b.md` §2) **one train point is
worth 0.064 CONTEST points.** So a very good porting day (+707 train, 2026-08-31)
is worth ~45 contest points, and ninety days of everything going right — the
verified-row seam at its ceiling AND a MAP unlock — is **+79 to +328 contest
points**, less than one standard error of our own held-out estimate. Separately,
fitting `sealedLoss% = f(trainLoss%)` across all 13 exams gives a quadratic
(adj R² 0.985) that **asymptotes at 79.6%**: 85% of sealed is not merely hard, it
is outside the feasible set at any train score. **Do not quote the 85% figure as
a target anywhere.** Sealed remains MEASURE-ONLY and remains the fitting
tripwire — that job is untouched and rules 1-4 of the train/sealed split stand.

**WHAT THE GOAL IS AIMED AT, MEASURED 2026-09-01 (this is the reason for it).**
Every recorded draw carries C's own attribution (`rn2(5)=3 @
makemon(makemon.c:1406)`), so "which C functions has our corpus ever DRAWN in" is
free and had never been asked corpus-wide. Against a static census of
`nethack-c-v5/upstream/src` (130 files, 5,164 function bodies parsed):

**SUPERSEDED THE SAME DAY BY A REPAIRED PARSER AND A WIDER BASELINE — use this
table, not the one below it (`450a6554`, `tools/c-reach-census.mjs`,
`tasks/generated/c-reach-dark-surface-2026-09-01.json`, verified independently):**

```
C functions that statically draw from the PRNG        871   (145 linked TUs, from the .o files)
  reached by the public 44                            359
  reached by all 688 train sessions                   421   (+91 over public)
  reached by ALL 34 corpora we own (5,027 sessions)    523
  NEVER reached by anything we own                     348
    ... and with NO js/ definition of that name        196   <- THE DARK SURFACE
positive control: 523 observed drawing fns, 0 missing from the static set (0.0%)
```

The first cut (below, kept so the decay is visible) said 868 / 450 / 432 / 224.
**Both numbers moved and for two different reasons: the static total rose (parser
repaired) and the reached total rose much more (the baseline went from 732
sessions to all 5,027 we own).** My "868 and 224 are floors" was right about the
static total and wrong about the dark count, which was an OVER-count because I
had only unioned public+train.

**MY 3.1% FALSE-NEGATIVE RATE READ 13.6% ON THE FULL DENOMINATOR AND IS NOW
0.0%, WITH THE POSITIVE CONTROL WIRED INTO THE TOOL** so it cannot go silent
(and a companion vector proves the control is not vacuous). My brace-desync
diagnosis was only the third cause. The real ones, all in the shared scanner
`tools/lib/corpus-reachability.mjs`: comments and string literals were
**COLLAPSED rather than blanked in place**, so the definition regex ran over raw
source and NetHack's `int msgflg) /*…*/` before the brace hid **53 of 450**
observed drawers; `tt_doppel(struct monst *mon) {` puts the brace on the
definition line; and **nine functions draw ONLY through a macro**
(`ROLL_FROM`, `BREEDER_EGG`, `AC_VALUE`, `md_exclamations`), now derived by
fixpoint rather than hand-listed. Blanking in place makes my brace-in-a-string
failure structurally impossible. Note the fixpoint had to EXCLUDE bare `d(` from
its seed or the set inflated 848 -> 1,248 — the same false-positive that makes
`d(` a bad discriminator in the strict column.

SUPERSEDED FIRST CUT, kept so the decay is visible:

```
C functions that statically draw from the PRNG        868   (826 strict, no bare d()
  reached by the public 44                            359
  reached by all 688 train sessions                   421   (+91 over public)
  reached by everything we own (732 sessions)          450
  NEVER reached by any session we own                  432   (398 strict)  = 50%
    ... and with NO js/ definition of that name        224   (206 strict)
```

**THE STATIC CENSUS IS A FLOOR, NOT AN EXACT COUNT — measured by positive
control, 2026-09-01.** Every function the corpus is OBSERVED drawing in must
appear in the static drawing set; 14 of the 450 observed do not, a **3.1%
false-negative rate** (`bottlename` potion.c:1488, `currency` invent.c:1546,
`yelp` sounds.c:427, `pick_nasty` wizard.c:538, `mkshop`, `rnddoor`, `godvoice`,
`u_init_race` …). Cause: the line-based function-boundary scanner tracks brace
depth and **a brace inside a string literal or comment desyncs it for the rest
of the file**, silently dropping every later function. So 868 and 224 are both
UNDERCOUNTS and the finding's direction is unchanged — but do not quote either
as exact, and rebuild the census with a real parser before ranking off it. The
check that caught this is the cheap one and should be re-run on any successor:
**anything the corpus observes drawing is a positive control on your static
set.**

**688 generated sessions bought 91 drawing functions over the organiser's 44.**
That is the ceiling of reseeding public templates, in one number. The dark set is
not exotica: `use_mirror`, `use_bell`, `use_unicorn_horn`, `use_towel`,
`use_magic_whistle`, `use_grease`, `set_trap`, `do_break_wand`, `retouch_object`,
`gainstr`, the artifact `invoke_*` family — `apply.c` alone has 12. One keystroke
and one inventory item from ordinary play.

**AND A HELD-OUT-SIZED SAMPLE WILL HIT IT.** Two estimators on the public 44's own
incidence structure: **Chao2** puts the public-like distribution at **~521**
drawing functions against 359 observed, with the accumulation curve still rising
**2.75 functions per session at k=44** — nowhere near saturation. A
**leave-one-out jackknife** (drop one public session AND every train session
templated on it, ask what reach disappears) reads **0.91 functions per session**,
so a fresh 44-session sample from the same distribution touches **~40 drawing C
functions we have never run, of which ~9 have no JS counterpart at all.** 31 of
44 public sessions contribute ZERO unique reach; the tail sits in the odd
scenarios (water level/bubbles, mazes, quest, polymorph piles). Reproduce: the
per-session function sets come straight out of
`grep -aoh '[a-z_0-9]*([a-z_0-9]*\.c:[0-9]*)'` over the corpus.

**BUT THE JACKKNIFE'S BASELINE IS PUBLIC+TRAIN, NOT EVERYTHING WE OWN — so the
~40 / ~9 figures are an OVER-count of the same shape the dark surface was.** The
5,027-session union reaches 523 drawing functions against public+train's 450, so
a novelty figure measured against the narrower set is too large. It has NOT been
re-measured against 523; do that before quoting it. The DIRECTION is unaffected
— the curve was still rising 2.75 fns/session at k=44 within public alone, which
no wider baseline can change.

**UNLIKE THE STATIC CENSUS, THE JACKKNIFE IS VALIDATED AND NON-VACUOUS** — it
needs no C parser, since both halves come from the recorder's own annotation.
Checked against the measures-nothing shape: **0 of 44 trials excluded zero train
sessions** (each excluded 9-17), the exclusions sum to **exactly 688 — the whole
train corpus, each session counted once** — and **0 of the 173 train templates
fail to match a public stem.** So train partitions cleanly over the public 44,
which independently confirms this file's "every train session's
`recorded_with.template` names a PUBLIC session" and means the ~40 / ~9 figures
are not an artefact of a filter that matched nothing.

**THIS INVERTS DISCARDED PROXY #11, AND THE INVERSION IS THE POINT.** "Reach
RANKS and VETOES, it does not PRICE" is correct against `train/` and **exactly
wrong against the contest**: the veto that saved us from `worm.c` is the same
mechanism that guarantees 224 unported drawing functions nothing can see. Every
ranking in this project is keyed on corpus reach, so all 224 price at exactly
zero. **A price of zero is a measurement of our CORPUS, not of the gap.** The
discriminator that separates `worm.c` from `use_mirror` is not C-source size, it
is PRECONDITIONS FROM TURN 1 — a long worm must exist and be hit; a mirror must
be applied. Rank the dark surface that way and `worm.c` still sorts last, which
is how you can tell the inversion is not a licence to re-run 2026-08-25.

This also re-reads `docs/SOURCE-INWARD-SEARCH.md` (landed 2026-09-01). Its honest
bound is "**~4% of a source-inward population prices**" — 3,225 of 3,352 regions
get no price. **That 96% is not the pipeline's weakness; it is the held-out
surface.** Union its switch-arm and message censuses with the reach census: the
censuses say which arms C has and JS lacks, the reach census says which of those
a held-out player will actually pull.

### CHEAP-RETURN FUZZING, ROUNDS 1-3 (2026-09-23/24) — READ BEFORE PLANNING COVERAGE WORK

Dated readings; the live sources are `tools/coverage/union-bitmap/READY` and the docs
named here. Plan of record for what comes next: `docs/PLAN-FUZZ-SBST-NEXT-2026-09-24.md`.

- **SCORE NOVELTY WITH THE EXACT UNION, NEVER THE PER-FUNCTION PROXY.**
  `tools/coverage/novel-vs-union.mjs` (union bitmaps v1/v2/v3, default = current) and
  `tools/coverage/fastscore/` (same answer, ~5 ms/child, straight from a .profraw). The old
  "branch count above the best-known per-function map" proxy was BIASED, not just noisy
  (rho 0.62, up to 5x per corpus in both directions): it read KILLS on Go-Explore and 0 on
  suffix fuzzing's only real result. Re-score anything that quoted it.
- **THE UNION WAS UNDER-MEASURED.** The first complete union (every corpus we own, incl.
  MinIO waves A-E and the public 44) read 72.05% on 24,257 sessions where the "standing" said
  ~67%. After folding the fuzzing winners: v2 74.29%, v3 **76.88% (123,664 / 160,846, 27,922
  sessions)**. Denominator re-pinned to 160,846 (the measurement binary, md5 fcc4b89d; the +256
  over 160,590 is all our own capture.c).
- **RETURN IS CHEAP NOW.** Fork server in a separate measurement build
  (`tools/coverage/forkserver/`, image `cov-measure:v5-fork`): ~20 ms per child vs ~4.4 s
  replay (213x), equivalent to a turn-1 replay on every counter; children MUST use
  `--eof-drain 16` (exiting at the first EOF manufactures phantom coverage). Save/restore
  RETURN (`tools/coverage/saverestore-2026-09-23/`): 0.12-0.26 s, real two-segment
  recordings, but the PRNG is NOT in the save (fresh dice after restore).
- **BLIND FUZZING WAS A ONE-TIME WIN AND IS SATURATED.** Turn-1 random sampling over the
  wizard vocabulary, fork + fastscore, found ~7,800 union-new identities across two folds,
  then plateaued at 64 CPU-h (60% in the first 8). Wizard actuators ARE the fuzzer (without
  them 0.05x). Go-Explore beat it by only +8% (5/5 seeds, below the pre-registered 25%);
  suffix fuzzing and rarity-chosen snapshots did not beat it. Stop spending CPU on it with
  the current vocabulary.
- **THE CEILING IS LOWER THAN 90% (see the amended ceiling block below).**
  `docs/analysis/RESIDUE-MAP-V3-2026-09-24.md`: of 23,465 uncovered GAMEPLAY identities, 58%
  [48-68] are unreachable at their site (per-expansion macro invariance: `Lassigned` on static
  levels, glyph macros on constant args, `Underwater`≡`u.uinwater`, extrinsics nothing
  confers). The reachable ~37% is COMPOSITIONAL (co-satisfaction, worn items, emergent state,
  unused actuators); numeric thresholds 0/100 — do not build a branch-distance SBST loop.
- **DETERMINISM HAZARDS FOUND AND FIXED.** (1) Replays depended on the recording directory's
  path LENGTH (`HOME=$OUT`; the options help prints the rc path): `record-v5.sh` now pins every
  game-visible path to 35 chars (`71d372678`, `RECORD_PIN_KEY`). (2) The bones/save COMPRESSOR
  child `freopen()`s stdin and glibc rewinds a FILE stdin's shared offset — up to 4,095 keys
  replayed twice: stdin is now a pipe. (3) A NetHack 5.0 heap USE-AFTER-FREE: `#wizmakemap` on
  the Plane of Water leaves `hero_bubble` dangling (mkmaze.c:1938) — outcome ASLR-random, no
  driver can fix it; generators must avoid or quarantine it. Driver-hash changes proven
  RNG-neutral are recorded in `tools/migration/driver-attestations.json` (lints report
  FAITHFUL-VIA-ATTESTATION). Panic output no longer prints ASLR addresses.
- **THE COVERAGE BINARY IS A FAITHFUL ORACLE FOR THE RECORDINGS, WITH TWO NAMED EXCEPTIONS**
  (`docs/analysis/RECORDER-VS-COVERAGE-DIVERGENCE-2026-09-24.md`): 7 of 16,764 sessions
  (0.04%) play a different game in-span. 4 because `.coverage-build` (md5 fcc4b89d) is a UNIX
  build while the recorder is MacOS (`-DORGANISER_MACOS_IDENTITY`: the hallucinated-apple
  `rnd(100)` at eat.c:2193); 3 because `c-branch-coverage`'s multi-segment replay omits the
  QUIT_TAIL that ended each recorded segment. 14 union-v3 identities are not usable oracles
  (`tools/coverage/union-bitmap/diverge-only-v3.txt`). The UAF changed no recorded game we own.
  An ASan build reverses argument evaluation order at `cuss()` — never use one for RNG comparison.

### The four amendments — these are part of the goal

**1. THE BASELINE IS MEASURED — 29.29% (landed `0085f949`, 2026-09-01,
`tools/coverage/`, verified independently by the supervisor).** Amendment 1 read
"we have never measured branch coverage of the v5 C even once"; that is closed.

```
smoke3      3 sessions   23,613 / 160,590   14.70%
public44   44 sessions   47,034 / 160,590   29.29%   <- THE BASELINE
train688  688 sessions   53,553 / 160,590   33.35%
union (lower bound)      54,682 / 160,590   34.05%
region 37.96% · function 61.52% · line 41.59%        (public 44)
```

**THE OPERATOR TABLE, MEASURED 2026-09-03. THIS IS THE SESSION'S CENTRAL
RESULT AND IT SHOULD DECIDE DISPATCH.** Every row is branches per RECORDED
session, each measured against a stated base:

```
new hand-authored arm, first 8 sessions      90-92     <- THE OPERATOR
newsymvis tail at n=24                       ~40
blind tape mutation (STRUCT-4/S1)             17.8
conformance-DIRECTED tape mutation            15.5     FALSIFIED: <= blind
cluster reseed, the 20 arms measured ALONE     3.93
cluster reseed, onto the FULL union            2.44
CLAUDE.md's own independently-measured plateau 2.4     <- the 2.44 lands on it
```

**Authoring is ~37x more efficient per session than cluster reseeding.** The
2.44 and the pre-existing 2.4 were measured by completely different paths and
agree, which is the strongest validation either has.

**THE GREYONE-SHAPED DIRECTED-FUZZING LOOP IS BUILT AND FALSIFIED, BOTH HALVES,
INDEPENDENTLY.** Do not rebuild it without reading
`tools/coverage/tape-taint.mjs` and `tools/coverage/directed-fuzz.mjs` first.

- **Taint inference does not steer.** Mutating one decision-tape slot and diffing
  the covered-branch set gives within-slot agreement only **1.82x** between-slot
  — two mutants of the SAME slot barely agree better than two DIFFERENT slots.
  Specificity was fine (mean pairwise Jaccard 0.150, far from the 0.80
  no-information bar); STABILITY is what fails. Controls clean: 0 of 24 control
  sessions attributed a single branch.
- **Acting on such a signal buys nothing.** Directed 15.50 br/session vs blind
  17.83 on 312 recorded sessions each. Only **22 of 208** directed mutants moved
  their target function at all, median 0, so "keep the best by target" is a
  ranking made of TIES. Isolating feedback from volume puts the whole benefit at
  **+13%**.
- **The shared cause, and it is the transferable part: A TAPE SLOT IS NOT AN
  INPUT BYTE.** GREYONE's FTI assumes mutating byte b perturbs a LOCAL region.
  Resampling a tape slot changes HOW MANY KEYS THE PROGRAM EMITS, so everything
  downstream shifts and the game diverges wholesale (3,000-5,000 branch diffs per
  mutant). **The tape steers WHICH PROGRAM RUNS, not the in-function gates.**
  Three variants would each be a DIFFERENT measurement rather than a threshold
  tweak: length-preserving mutation, prefix-only attribution up to the first
  length divergence, or k>=8.
- One clear positive: **STRUCT-4 beats S1 everywhere and stably** (103/104 vs
  65/104 positives, same direction across 12 units and both arms).

**86.4% OF THE UNCOVERED MASS IS IN FUNCTIONS WE ALREADY ENTER, BUT THE TOP OF
THAT LIST IS PARTLY OUR OWN INSTRUMENTATION.** `newsym` — rank #1 at 492/1156 —
is **77% patch-011**: 412 of its 724 branch conditions have their defining
location on the `show_glyph` macro (`include/hack.h:1737-1740`), and 312 sit in
a `glyph_log_enabled()` arm that cannot execute without `RECORD_GLYPHLOG=1`.
`feel_location` is 157 of 357 the same way. **Quote macro-dense rows on the
SECONDARY basis, or a porting queue built from the primary one is
three-quarters instrumentation.** `tools/coverage/conformance-worklist.mjs`
flags this class mechanically as MACRO-DENSE but does not remove it.

**AND "MACRO-DENSE" IS THREE DIFFERENT THINGS THAT PRICE OPPOSITELY (measured
2026-09-14, commit 8b35d6728). The flag above treats them alike and is wrong to.**
Attribute every branch region to its DEFINING file (`llvm-cov export
--skip-expansions`, the `branches[]` fileID column), then ask WHICH SHAPE:
- **RNG-LOG PROXY** — patch-004's `hack.h:1596`, one region per rn2 site.
  Each site's live arm is a PROXY for the switch arm around it, so it MOVES WITH
  the arm: `m_initweap` went 160/292 -> 193/292 when its arm moved. **Counts as
  real.**
- **SATISFIABLE PROPERTY** — `eatcorpse` is 71% macro (`Stone_resistance`,
  `Sick_resistance`, `vegan`, `carnivorous`…) and EVERY arm is reachable from
  the keyboard: `#wizintrinsic` sets one half, the corpse chosen sets the other.
  **Counts as real.**
- **CONSTANT-FOLDED** — `parse_id` is 68.6% `display.h` classifiers inside
  `for (glyph = 0; glyph < MAX_GLYPH; ++glyph)` tested in ASCENDING order, so 67
  of 84 dark arms read `T=huge F=0` because the loop has already proved the
  lower bound. **No keystroke can flip them. Counts as ZERO.**
`glyph_log_enabled()` above is the constant-folded class; do not generalise from
it to the other two.

**THE CONFORMANCE WORKLIST'S `uncovered` COLUMN IS INFLATED TWO WAYS, and a
queue built off it will mis-aim (measured 2026-09-14).** It compares against the
best ARM rather than the best of everything we own — `m_initweap` was published
as "128 left, best corpus 78%" when the true best was 462/576 — and it does not
subtract macro density. Correct both before ranking, and run
`tools/coverage/dead-target-lint.mjs` over the result: it flags 137 of 1,020
never-entered functions (1,100 branches) as structurally dead, with a control of
0 false positives across all 5,946.

**DO NOT RANK OFF A ±10 BRANCH DIFFERENCE AT n=12.** Four revisions of one arm at
the SAME gen-seed and session count read `hmonas` 245/238/228/239 while
whole-denominator coverage rose 32,676 -> 36,258. One session dying early moves a
target function more than a real improvement does.

**`#wizidentify` IS A FREE FULL-FIDELITY OBSERVABLE, and it is why "what object
did I get" is answerable at all.** `wiz_identify` (wizcmds.c:50) sets
`iflags.override_ID` for exactly ONE `display_inventory()` and clears it, so
nothing is permanently identified and the RNG is untouched. It matters because
the plain topline CANNOT verify a wish: measured, BUC came back 0/200,
enchantment 0/35, rustproof 0/38, locked/broken 0/23, empty 0/63 — not parse
failures, but `doname` gating each on the matching *known* flag, which a fresh
wish never has. With it, 1,430 distinct fully-flagged descriptions.
**Caveat from its author: the flags are visible only inside that one inventory
frame.** It is an observable for BATCH verification, not a state change — which
is exactly why it is RNG-neutral, and why an arm reading a topline after a later
action still sees nothing.

**AN ARM SATURATES AT 8-12 SESSIONS — EXCEPT WHEN IT CROSSES STATES.** Measured
four times (lockbox +734 at 8 then 10.2/session; throwfire +723 then 9.6; detect
halving every 8; splevflip complete by n=6). **`newsymvis` is the exception**:
3 -> +1,041, 12 -> +1,523, 24 -> +2,035, a ~40 br/session tail. The difference
looks like CROSSING STATES versus ENUMERATING A LIST. Measure the curve; do not
assume either shape.

**STANDING, RE-MEASURED 2026-09-03 — 66.994%, AND THE OLD STANDING WAS A
PARTIAL UNION** (`tools/coverage/reports/union-after-wave20.json`, 8,572
sessions across 94 corpora, `sealed/` excluded BY NAME and asserted absent
before the run):

```
2026-09-02  "the standing"          94,220 / 160,590   58.671%   1,994 sessions
            ... but that was a PARTIAL union. Nobody had measured the total.
2026-09-03  COMPLETE local union   101,161 / 160,590   62.993%   8,136 sessions
2026-09-03  + twenty new arms      107,574 / 160,590   66.994%   8,572 sessions
2026-09-03  + cluster wave E        108,603 / 160,590   67.627%   8,895 sessions
            DELTA +6,413 branches, +4.00pp, from 436 recorded sessions
                  = 14.7 branches per recorded session
            region 77.35% - function 85.43% - line 79.36%
cluster union (waves A+B+C)         95,738 / 160,590   59.62%    2,800 stratified
90% = 144,531                                          GAP 35,928

**THE CLUSTER'S PRICE, MEASURED TWICE AND THE SECOND TIME TARGETED.** Wave D put
300 sessions of EXISTING arms at fresh seeds onto the full union and bought
**2.44 br/session** — landing on this file's own independently-measured plateau
of 2.4. Wave E put 323 sessions into the two arms whose saturation curves said
they had NOT reached their knee, and bought **3.19 br/session**. So scheduling
cluster CPU by the saturation curve is worth **+31%**, which is free and worth
doing — and both figures remain **~30x below a new hand-authored arm at 90-123
br/session**. Spend the cluster on breadth; it does not close the gap.
```

**THE 58.671% THIS FILE CARRIED FOR A DAY WAS 4.3 POINTS LOW**, because it was a
union of 1,994 sessions and the tree held 8,136. The previous handoff asked for
"one corpus-list containing everything, measured once"; that had never been done.
**Measure the complete union before quoting a standing, and say how many sessions
are in it.**

**TWENTY REACH-DIRECTED ARMS LANDED 2026-09-03** (`0e50d28c`, `c6037461`,
`d050b335`), one per fat uncovered TU, authored twenty-wide against
pre-registered stubs so no two authors touched `index.mjs` or the git index.
Largest single-file moves: `ball.c` 26.88% -> 64.84%, `vault.c` 24.18% ->
52.29%, `lock.c` 40.6% -> 64.4%, `pickup.c` +492 union branches.

**A NEW ARM'S UNION MARGINAL SATURATES AT 8-12 SESSIONS. Measured three times
independently and they agree**: `lockbox` +734 at 8 sessions (91.8/session) then
10.2/session across 9-24; `throwfire` +723 at 8 (90.4) then 9.6; `detect`
halving every 8. **10.2 and 9.6 ARE the reuse floor from
`FITNESS-SIGNALS-2026-09-02.md` exactly.** So the generation policy is **MANY
ARMS x ~12 SESSIONS, not few arms x 150** — and the cluster's waves A-C, built at
120-500 sessions per program, were over-provisioned. **Check saturation before
adding sessions; past the knee the next branch costs a new ROUND, not a session.**

**86.4% OF THE UNCOVERED MASS IS IN FUNCTIONS WE ALREADY ENTER** — 51,974
branches across 3,605 partially-covered functions, against 8,190 across 644
never-entered ones. The residue is CONDITION-gated, not PRECONDITION-gated, at
function granularity. That is the regime where taint-directed mutation is
supposed to pay, and it is why the GREYONE-shaped loop is being built rather
than more blind reseeding. Largest partially-covered functions: `newsym`
492/1156, `feel_location` 206/534, `flip_level` 160/428,
`attributes_enlightenment` 502/768, `domonnoise` 221/480,
`status_hilite_menu_add` 32/250.

**SUPERSEDED, kept because the decay is the lesson — the 2026-09-02 reading:**

**STANDING, RE-MEASURED 2026-09-02 — 56.724%
(`tools/coverage/reports/union-2026-09-02-wave.json`, 1,904 sessions across 26
corpora, 1,926 profraw, `smoke3` control re-read 14.70% first):**

```
2026-09-01  public44 only              47,034 / 160,590   29.29%
2026-09-01  + train688 + 11 arms       82,176 / 160,590   51.171%
2026-09-02  + one wave of five arms    91,093 / 160,590   56.724%
2026-09-02  UNION of all of it, MEASURED 94,220 / 160,590   58.671%   <- HERE
            (1,994 sessions, 28 corpora, profraw 2,016)
            region 69.55% - function 82.37% - line 71.58%
            region 67.60% · function 80.83% · line 69.50%
90% = 144,531                                              GAP 53,438
```

That wave was **+8,917 branches in one day**, and the per-arm figures below are
**NOT ADDITIVE ONTO IT**: `pray` +1,898 (39.5 br/recorded session), `enumlevel`
+1,895, `enummon` +1,339, `enumobj` +921, `rcsweep` +741, state-cross +218..+651
per cell, Wave 0 multi-segment +254, plus the four null-control corpora which
also cover code (+494, +698, +162, +85).

**`train/` IS REPRODUCIBLE AND ITS FLOOR IS SOUND — asked and answered
2026-09-02, so a successor need not re-open it.** `train/` carries the event
channel although `--eventlog` refuses to write for it, which looks alarming and
is benign: the guard tests `path.basename(outDir)`, the corpus was generated
into `train-eventlog` (not a guarded name), and it was **PROMOTED** into `train/`
behind a byte-identity gate at `2d4f2ee2` (2026-08-27), with the marker-free
original kept as `train-preeventlog/`. Re-verified independently: **688/688
identical** on stepCount + screen + cursor + key + non-marker RNG over 122,603
steps and 5,273,350 draw lines, with a negative control of 688 distinct digests.
`train-floor.json` has 688 rows against 688 on disk, 0 either way.

**The real gap is structural and worth knowing: `train/`'s reproduce line cannot
regenerate `train/` in place** — retargeting it at `--out .../train` is refused
by the very guard that protects the floor (measured, exit 2) — and its `# then:`
postscript describes 10 manual keep/reject repairs no command performs, so a
verbatim re-run yields 690 sessions in `train-eventlog/`, not the 688 in
`train/`. All 10 are named in the manifest (`rawCapRepairs`, `excludedExtras`).
**AND AN OPEN LINT DEFECT OF THE SAME CLASS:** `manifest-reproduce-lint` never
compares a reproduce line's `--out` against the directory the manifest sits in,
so a manifest whose line writes elsewhere reads FAITHFUL.

**ANY TOOL THAT GLOBS THE CORPUS TREE MUST EXCLUDE `sealed/` BY NAME, AND
NOTHING CENTRAL ENFORCES THAT.** The rule-1 guard hardened on 2026-08-30 drives
the ENTRY POINT, which a census script globbing `corpus-generated/v5/*` never
touches. `manifest-reproduce-lint` excludes sealed by name; a census written the
same day did not, and read aggregate channel counts off it before self-catching.
No session was named and no diagnosis taken, so nothing was contaminated — but
the next such tool may not self-catch.

**I MADE THIS EXACT MISTAKE TWO COMMITS AFTER WARNING THREE AGENTS ABOUT IT.**
`enummon`+`loaddes` (+1,202 -> 57.472%) and `dbridge` (+2,237 -> 58.117%) were
both measured against the SAME 1,904-session base. They are PARALLEL MARGINALS,
NOT A SEQUENCE, so 58.117% was base+dbridge only. The measured union of all of
them is **58.671%** — 312 branches of overlap. The trap is easy because a
per-arm marginal MUST use a fixed base to be comparable, so the discipline that
makes each number sound is the same one that makes them non-additive; and they
arrive chronologically, each larger than the last, so they READ like a running
total. **Re-measure the union. It costs ~7 minutes for 2,000 sessions.**

**THE METRIC IS CHECKABLE COVERAGE, NOT RAW COVERAGE (measured 2026-09-02,
`docs/analysis/CHECKABLE-COVERAGE-2026-09-02.md`, `tools/coverage/checkable-branches.mjs`).**
A covered branch only helps a future porter if forcing it the other way changes
a RECORDED observable. Measured by mutation — build a recorder with the site
forced to a constant, re-record the covering sessions, diff the channels:

```
raw branch coverage                                 91,093   56.724%
  ... of which our own patch instrumentation         3,373    2.10 pp
CHECKABLE on contest channels (RNG+screen+cursor)   68,698   42.78%  [40.20-45.01]
CHECKABLE including our ^md. map-dump               69,224   43.11%
```
**13.9 points of raw coverage are unobservable; 11.8 of those are genuinely
unobservable NetHack C.** Every figure is a LOWER BOUND — checkability was tested
against <=3 of a median 10-99 covering sessions, and running every covering
session is the single thing that converts it into the value.

**THE MAP-DUMP CHANNEL RESCUES 0.6% AND RAISING ITS FREQUENCY IS NOT A LEVER.**
2 outcomes in 333 [0.2, 2.2], measured at FULL per-turn frequency, so that is the
ceiling at ANY frequency. The 21% of branches that stay dark are dark on ALL FOUR
channels — it was never an observation-scheduling problem, and an observer-pass
arm interleaving `i`/`^X`/farlook targets the same residue one env var already
captures. **Do not fund dump-frequency work or an observer arm on coverage
grounds.** DO turn the channel on: it is free, byte-identically non-perturbing,
and DIAGNOSTIC — 181 of 333 branches move it, so it tells a porter WHICH state
went wrong. Ordering is not the constraint either: 441 of 460 dump differences
persist to the end of the recording.

**No cheap classifier substitutes for the mutation** — the best tried reads
P 0.67-0.83 / R 0.21-0.45, and a classifier-derived RNG bound would have said
~14% against a measured 54.7%.

**READ THE BASIS BEFORE FOLDING ANY ARM'S NUMBER INTO A STANDING.** Every per-arm
marginal above was measured INDEPENDENTLY against the SAME 1,215-session /
82,176-branch base, because that is the only sound basis for a per-arm marginal.
They therefore overlap each other, and the 8,917 union is the truth while the
list is a decomposition. Two arm agents flagged this unprompted on the same day.
**To fold a new arm in, re-measure the union — never add.** **THIS LINE GOES
STALE FAST — re-measure before quoting it.** The 29.29% above was four days old
and had already mis-aimed a plan.

**90% of the pinned denominator is 144,531 branches. The gap is 53,438.** Cost is NOT the obstacle: **2.6
CPU-s/session**, so all 688 is ~3.3 min wall / ~39 CPU-min at concurrency 11.8x.
Coverage is cheap enough to run per landing. Reproduce:
`bash tools/coverage/build-instrumented-recorder.sh` then
`node tools/coverage/c-branch-coverage.mjs --corpus sessions --label public44`.

**688 SESSIONS BOUGHT +6,519 BRANCHES (+4.06pp) OVER 44 — 15.6x the corpus.**
That is the same exhaustion the reach census measured (+91 drawing functions) on
a completely independent channel, and it is the empirical case for the
reach-directed generator work. **And train is NOT a superset: 23 TUs LOSE
coverage** (unixmain.c -8, pline.c -8), so profiles must be MERGED across
corpora, never substituted.

**AND IT CORRECTS ME ON THE CENTRAL POINT OF THIS BLOCK.** I wrote that the
function-level reach proxy (52%) was an upper-bound-shaped cousin and that branch
coverage would be "materially lower". **Wrong in both directions.** Function
coverage is **61.52%, ABOVE the proxy**, because the proxy counts only
PRNG-*drawing* functions — and **`worm.c`, this file's canonical zero-reach
example, has ZERO recorded draws and 18.5% branch coverage, with 10 of its 27
functions executing.** `mplayer.c` reads zero on both channels. **FALSIFIED
2026-09-02: one `#wizlevelport ? :astral` takes 176 of `mplayer.c`'s 382
branches (46%). It was never dead — nothing had ever gone to Astral. Do not
quote it as a dead-TU example again.** So **coverage
STRICTLY DOMINATES the reach census**: where they disagree coverage is right,
where code truly never runs they agree. That is a better argument for this goal
than the one I made, and it means **a reach-census zero is not evidence a file
never ran** — only that it never DREW. Re-read every "0 of 688 sessions" verdict
in this file with that attached.

**INDEPENDENT CORROBORATION OF THE DARK FILE.** Branch coverage never reads an
RNG attribution, and it ranks `apply.c` the lowest-covered large TU at **8.1%
(322/3,994)** — the same file the reach census names with 12 dark `use_*`
functions. Two channels, no shared logic, same answer.

**THE UNCOVERED MASS IS CONCENTRATED: 20 of 136 TUs hold 49.1% of the 113,556
uncovered branches** — trap.c 5,061, uhitm.c 4,576, zap.c 4,023, apply.c 3,672,
display.c 3,248, shk.c 3,162. Note how far this is from the RENDER/RNG residual
ranking: this is a different queue, and it is the one the new goal is aimed at.

**SUPERSEDED 2026-09-29 — THE TOOLCHAIN IS GONE FROM THIS BOX AND THE C LANE
CANNOT RUN.** Measured: `clang`, `clang-18` and `/usr/lib/llvm-*` are ALL
ABSENT (only `/usr/bin/gcc` remains), and `nethack-c-v5/recorder/install` is an
EMPTY directory. `nethack-c-v5/build-recorder.sh:47` hard-fails without clang
by design — gcc's right-to-left argument evaluation would scramble the PRNG
sequence — so **the recorder cannot be rebuilt, no new session can be recorded,
no corpus can be regenerated, and the coverage lane cannot run.** The container
has been recreated since 2026-09-01 (an agent's `/tmp` inventory was lost the
same way). This is why ~30 of the 143 failing tests — every
`capture-reconstruction-*` and `*-native` file — fail here: they need a C
toolchain that does not exist on this box, not a port fix. The JS lane is
unaffected: `frozen/score.sh` is pure node and reads 44/44. Restore the
toolchain before planning any C-side work, and re-measure rather than trusting
the paragraph below.

**STALE AS OF 2026-09-29, kept because the claim is load-bearing elsewhere in
this file:** `clang 18.1.3` is already
required by `nethack-c-v5/build-recorder.sh` (for deterministic argument-eval
order — gcc's right-to-left would scramble the PRNG sequence), and
`/usr/lib/llvm-18/bin/llvm-cov` + `llvm-profdata` exist on this box, just not on
PATH. So `-fprofile-instr-generate -fcoverage-mapping` gives precise region and
branch coverage **on the same compiler the recorder is built with**, preserving
the determinism the whole instrument rests on. `lcov` and `afl-fuzz` are absent;
system `gcov` is GCC 13 and will not read clang's notes — do not go that route.

**2. THE DENOMINATOR IS PINNED — `tools/coverage/c-branch-denominator.json`:
160,590 branches / 248,820 regions / 5,593 functions across 136 linked TUs (201
in the covmap), derived MECHANICALLY from the binary's own `__llvm_covmap`, never
from a glob.** The "~136 TUs" estimated below was independently confirmed. Lua and
`#ifdef`-excluded code are declared exclusions; `src/capture.c` — 1,070 branches
of OUR OWN patch-010 instrumentation — is offered as a SECONDARY basis (29.48%)
and deliberately not applied to the headline. **`panic`/`impossible` paths are NOT
filtered**, because that cannot be decided at branch granularity without dataflow;
837 such source lines are reported as a labelled annotation and left in the
denominator. An honest larger denominator beats a flattering filtered one. The
original requirement, kept because it is why the artefact exists:

**PIN THE DENOMINATOR IN A FILE, ONCE.** 90% of WHAT. The tree is ~280K lines
and contains X11/Qt/curses/Windows/VMS/Amiga ports that are never compiled. The
honest denominator is **branches in the ~136 translation units actually linked
into the scored recorder** (`nethack-c-v5/recorder/src`, 142 objects), minus
branches that cannot execute at all — `panic`/`impossible` handlers,
allocation-failure paths, `#ifdef` variants compiled out. Declare it in a
committed artefact and derive every quoted percentage from it. A coverage number
without a pinned denominator will drift exactly the way every number in this file
has drifted, and it will drift in the flattering direction.

**3. 90% BRANCH IS ABOVE WHAT COVERAGE-GUIDED CAMPAIGNS NORMALLY REACH, AND THE
LAST 15 POINTS ARE ERROR HANDLING.** Comparable C codebases plateau at 50-75%
branch under sustained fuzzing. Two things argue we can beat that: the recorder
is fully deterministic, and **wizard mode is a state teleporter** — wish for any
object, level-teleport anywhere, create any monster — so preconditions a blind
fuzzer would need millions of generations to satisfy cost one keystroke. Hold 90%
as the DIRECTION and **ratchet on the measured curve** (a floor that may never
regress, `tools/lib/baseline-write-guard.mjs`) rather than treating the number as
a commitment. Report the curve, not just the level: a coverage programme that
stalls at 62% and names WHY is a better outcome than one that reports 90% of a
denominator it chose.

**SUPERSEDED 2026-09-24 — RE-READ AGAINST UNION v3 THE CEILING IS 87.4% [85.9-89.0], BELOW
90%** (`docs/analysis/RESIDUE-MAP-V3-2026-09-24.md` §2; U = 20,193 [17,661-22,737]; 85.4% with
the recorder's flags/env/argv fixed; 92.9% if only what BOTH raters call dead is counted — a
floor; two-rater kappa 0.37, so the band is wide). The 09-02 sample read call-site rows and
could not see per-expansion macro invariance. The block below is kept as history; the 90%
directive now needs a basis decision (plan doc §2), which is the user's.

**THE CEILING IS NOW MEASURED, AND 90% IS NOT STRUCTURALLY EXCLUDED
(2026-09-02, `docs/analysis/CEILING-U-2026-09-02.md`).** U — branches NO
keystroke sequence can ever reach — is **7,754, 95% band [6,363-10,674]**: 9.9%
of the uncovered mass, 4.83% of the pinned denominator. **Structural ceiling
95.17% [93.35-96.04]** pinned, 97.70% on the patch-excluded basis. Method: the
taxonomy sample's 320 PPS sites re-read with a second question, REACHABLE 222 /
HARD 82 / UNREACHABLE 16, with its own control (the patch RNG-log mass is known
exactly at 3,025; the blind PPS estimate read 2,935, a 3.0% error).

**SO THE GAP IS AN OPERATOR GAP, NOT A STRUCTURAL ONE.** Structural 152,836
minus the bottom-up operator estimates leaves **44,438 branches — 27.7 points —
reachable by some keystroke sequence and reached by no operator we have built.
That is 3.6x U.** The 67-68% figure where two independent bottom-up estimates
overlap is an OPERATOR ceiling, not a structural one.

**Data-invariant deadness is real but tiny** — exactly one instance in 2,237
rows (`shknam.c:880`, where `shtypes[11].prob==0` makes a loop-exit unreachable;
control: `shkname` runs 9,298 times). Of 131 state-conditional sites, one. The
residue is not where the mass is.

**RECOMMENDED NEAR-HORIZON RATCHET: ~70%**, with 90% unchanged as the DIRECTION
per the paragraph above. This is a recommendation, not a replacement target; the
90% figure is a user directive and only the user retires it.

**AND "THE LAST 15 POINTS ARE ERROR HANDLING" IS WRONG.** Measured, the
defensible dead fraction is **6.9-7.2%** and **91% of it (10,072 branches) is
OUR OWN patch instrumentation** — dominated by `hack.h`'s RNG-log macros at
6,796 branches across 3,398 sites. Every `panic` guard, `impossible` guard,
uncompiled window port, mouse path and `TTY_PERM_INVENT` COMBINED is ~1,000
branches, 0.6%. `#ifdef` exclusion is VERIFIED 0 (23,326 SKIPPED regions, none
of the 80,919 branch regions among them).

**4. COVERAGE IS THE LENS, NOT THE DELIVERABLE — AND THIS AMENDMENT MATTERS MOST.**
Coverage of C tells you what you can SEE. The quantity that converts to points is
**C branches our corpus executes that `js/` has no counterpart for** — today, at
function granularity, **224**. That is the headline metric and it should go to
zero. Track the pair, never coverage alone: **coverage UP + dark branches DOWN.**
Coverage on its own is trivially gamed by generating more sessions through the
same code, which is precisely what the last 688 did.

**THE DARK-BRANCH METRIC CAN BE POISONED BY OUR OWN INSTRUMENT CHOICES, AND IT
NEEDS A MECHANICAL RULE (measured 2026-09-02,
`docs/analysis/LUA-STATE-CONSTRUCTOR-2026-09-02.md`).** A `#wizloadlua` pilot
produced **136 branches at Lua entry points a real game can NEVER invoke** —
worth zero forever — and **none of them has a `js/` definition of that name**, so
this metric would book them as 136 rows of manufactured, worthless porting queue.
The line is not wizard-vs-normal; it is **guard-a-real-game-can-satisfy vs
caller-a-real-game-never-invokes.** The rule, mechanical rather than a judgement
call: **exclude `nhl_*`, `l_obj_*`, `l_selection_*`, `lspo_*` from the
dark-branch metric unless the Lua name they register under appears in a shipped
`.lua`.** Designed and demonstrated; NOT yet committed as a tool, because the
metric itself is not yet wired up. Wire the rule at the same time as the metric.

**USER DIRECTIVE 2026-09-02 — COVERING CODE WITH NO PRESENT DEFECT IS A VALID
OUTCOME, AND THE CORRECT/INCORRECT SPLIT IS NOT A KILL-SWITCH.** Verbatim: *"we
are fine with generating sessions to cover code without present defects, we will
eventually need to port some arbitrary migrations in nethack, having high
coverage helps a lot anyway."*

This corrects the reading — mine, earlier the same day — that a wave finding
mostly-CORRECT `js/` would reprice the campaign downward. It would not. **The
corpus's value is realised at PORTING time, not generation time.** A recorded
session that exercises a C region IS a differential oracle for that region,
sitting on disk with its RNG stream and its 24x80 screens, waiting for whoever
ports it. Covering defect-free code is not a null result; it is pre-building the
harness that catches the defect the day someone touches that code. So:

- **Do NOT gate a wave on finding defects**, and do not treat a clean
  correct/incorrect split as a reason to stop. Still REPORT the split when it is
  cheap — it is information about the dark surface — but it decides nothing.
- **The asset is the RECORDINGS**, which makes manifest faithfulness and
  `generator-spec-lock` load-bearing rather than housekeeping: a corpus that
  cannot be reproduced is not an oracle anyone can rely on later.
- **A REFINEMENT, unbuilt, for when the porting lane starts consuming this.**
  Coverage of C is not exactly ORACLE coverage. The differential signal is the
  recorded RNG stream and the screen; a branch that executes while drawing no RNG
  and changing no cell is covered but **not CHECKABLE**. The sharper metric is
  *covered branches that produce an observable*, and the two numbers will differ.
  Build it when a porter needs it, not before.

**THE EXECUTION PLAN IS `docs/REACH-CAMPAIGN.md` (2026-09-01).** It is
self-contained for a clean supervisor session. Headline: **"entirely" has three
meanings differing by two orders of magnitude** — 348 unreached drawing
functions (tractable, ~12 hand-authored waves), 97,497 branches to 90%
(needs the coverage-feedback loop, which hand-authored programs CANNOT close
— **FALSIFIED 2026-09-02: hand-authored programs took 29.29% to 51.17% and one
further wave of five added ~9,000 more branches, while the coverage-feedback
loop was measured and DECLINED; see the Pool D bullet**),
and 100% (impossible by construction, since the denominator deliberately keeps
`panic`/`impossible` paths). **73% of the dark surface is cost <= 5** — one
keystroke script plus wizard-mode state setup — and **27 C files hold 239 of the
348**. The residue is **22 emergent-gated rows** (MONAI 10, TIMEOUT 7, SHOPREL 4,
ARTINVOKE 1) that no keystroke reaches.

**AND IT MANUFACTURES PORTING WORK: 196 of the 348 have no `js/` counterpart at
all**, so closing reach converts an invisible defect reservoir into a 196-row
queue. That is the campaign working, not a problem — but it must be budgeted,
and the plan recommends porting as you go because
`roadmap-2026-08-31-b.md` §3 measured agent capacity at ~36x verified-row supply:
the constraint has been ROWS, and this produces them.

**SUPERSEDED 2026-09-05 — THE CONSTRAINT FLIPPED FROM ROWS TO SUPERVISOR
BANDWIDTH, AND THAT WAS THEN AUTOMATED.** The 36x figure was measured when
verified rows were scarce. The capture-replay board abolished that: on the
morning of 2026-09-05 it held **842 actionable diverged records**, and every
landing still serialised through ONE supervisor session (2026-09-04's 163 port
commits all funnelled through one session; 0 fleet, 0 claude-lane). The
constraint was the supervisor as the 1x term in a loop whose every other term
is >=5x parallel (`docs/PLAN-PORTING-ACCELERATION-2026-09-05.md` D1). The fix is
the capture-replay pipeline (`tools/capture-replay/pipeline/`, the
CAPTURE-REPLAY PORTING LANE block under the Two-Tier charter): **13 waves, 49
ports, 842 -> 213 actionable in one day, floor unmoved at every HEAD.** Do not
plan off "rows are the constraint"; plan off the board's actionable count and
its harness-gap sidecar, and re-measure both — a board goes stale within hours.

**THE CAMPAIGN'S OWN PREMISE IS UNMEASURED AND THE FIRST TWO WAVES TEST IT.** It
rests on "unreached code is disproportionately wrong". If the newly-reached
functions turn out mostly CORRECT in `js/`, the dark surface is not a defect
reservoir and the whole thing reprices downward. **Report the
correct/incorrect split per wave, never the reach number alone.**

### Three consequences that follow immediately, and one hazard

- **THE COVERAGE CORPUS IS A FINDER, NOT A SCORER, AND ITS SCORE WILL BE BAD BY
  CONSTRUCTION.** Driving into never-ported code makes JS throw and the session
  halt. That is the SIGNAL. Give it its own corpus directory and its own floor
  file; **never point the regression gate at it** and never read its rate as a
  standing. `sealed/` and a contest-shaped corpus stay the scoring instruments.
- **A COVERAGE-DIRECTED CORPUS IS FURTHER FROM THE CONTEST DISTRIBUTION, NOT
  CLOSER.** Say so wherever its numbers appear. It eliminates blind spots; it does
  not forecast a score, and the 2026-08-28 sealed-distribution caveat applies to
  it doubled.
- **THIS IS POOL D, FINALLY BUILT AGAINST v5.** `docs/ARCHITECTURE.md` has always
  claimed continuous coverage-directed fuzzing with a custom mutator and
  bandit-scheduled arms; what actually produces `train/` is template reseeding.
  AFL over raw keystroke BYTES is the wrong shape for NetHack — nearly every byte
  is an invalid command. **AMENDED 2026-09-03: `harness/build/*` IS NOW A 5.0 LANE
  AND MAY BE BUILT — the "retired, 3.7, must not be rebuilt" rule is RETIRED for
  the CAPTURE lane specifically.** `make -f harness/build/recorder.mk NH5=1`
  retargets it at `nethack-c-v5/capture-src` (upstream + all 11 patches, built by
  `tools/migration/build-capture-src-v5.sh`). MEASURED on this box, seed8000:
  plain **3130/3130** RNG entries identical to the organiser's recording,
  `CAPTURE_FNS="makemon"` **3130/3130**, and the two logs **byte-identical** to
  each other — so `--wrap` trampolines do not perturb the PRNG stream, which is
  the invariant the whole capture corpus rests on. The AFL/mutator parts of that
  directory remain retired; it is the CAPTURE recorder that lives.

  **THE DRIVER IS THE TRAP, AND IT IS A VACUOUS-GREEN GENERATOR.**
  `harness/win_shim.c:743` "Mode 1 — ORIGINAL": with `NETHACK_REPLAY_KEYS` UNSET
  the binary `exit()`s at the FIRST `nhgetch()` and never reads stdin. Piping keys
  on stdin — how `record-v5.sh` drives the *tty* recorder — therefore records
  **level generation ONLY** (seed8000: 2,975 entries, which is EXACTLY step 0;
  with `NETHACK_REPLAY_KEYS` it is 3,130). **All 48 of patch 010's capture targets
  are COMMAND handlers**, so a command-capture corpus taken through the stdin
  driver holds ZERO command records and looks like a healthy pipeline. Drive this
  binary with `NETHACK_REPLAY_KEYS` (one decimal ASCII code per line), never stdin.

  **ONE ENGINE, ONE TRAMPOLINE SET** (`0af90f45e`). Patch 010 put a `capture.c`
  into the C tree, duplicating `harness/capture.c` — 62 multiple-definition
  errors. They had NOT diverged: one deliberate line, and it is a BUG FIX. The
  3.7 original passes `g_fn` to `next_call_index()`, but `g_fn` is a `strdup()`
  that `capture_commit()` FREES while `next_call_index()` stores and `strcmp`s
  that pointer forever — a use-after-free making every 3.7 `call_index` a read
  through a dangling pointer. So: **engine from patch 010** (it has the fix),
  **trampolines from `harness/`** (3,132 targets vs patch 010's 74, a strict
  superset; patch 010's trampoline object has `nm` 0 symbols, `size` 0/0/0, so
  dropping it is free). Taking the other side of EITHER choice fails silently —
  relinking the 3.7 engine corrupts `call_index` in every record, and dropping
  the harness trampolines loses 3,058 targets while only erroring for the ones
  nobody tried. **3,058 auto-trampolines have never been checked against their
  5.0 declarations and `CFLAGS` carries `-Wno-incompatible-pointer-types`, so
  signature drift compiles silently** — run
  `node tools/migration/trampoline-signature-lint.mjs` before trusting a capture.

  **THAT CHECK HAS NOW BEEN RUN — 2026-09-06 — AND THE "NEVER CHECKED" CLAUSE
  ABOVE IS RETIRED.** `trampoline-signature-lint` (positive control fired)
  reads **OK 2,727 / DRIFT-CONST 325 / DRIFT-ABI 2**. The two ABI drifts are
  `rndexp` — which this file already records as deliberately omitted for that
  exact reason — and `find_poleable_mon`. **Neither is on the scored 48.** So
  the hazard was real and the exposure is two functions, not 3,058.

  **AND THE COMMITTED `harness/capture_auto_trampolines.c` IS NOT "STALE" —
  IT IS AN ORACLE MISMATCH, WHICH IS A DIFFERENT AND NASTIER THING.** It
  declares 3,062 emitted functions; regenerating today gives 3,053, with
  `static_not_extern` moving 56 -> 65. Neither the C, the parser, nor
  `NOSTATICFN` changed. The generator parses its inventory from
  `nethack-c/src` (**3.7**) while `harness/build/obj/nethack` was last built
  with `NH5=1` (**5.0**, its 130 object basenames match
  `nethack-c-v5/capture-src/src/*.c` exactly). **The same committed inputs
  yield three different answers depending only on which object directory is
  present: 1,951 with none, 3,062 with 3.7, 3,053 with 5.0.** Do not
  "refresh" it on a count difference; establish which tree the objects came
  from first. `checkOracleProvenance()` now refuses (exit 2) when the object
  dir does not match the inventory's tree.

  **IMPORTING THAT GENERATOR USED TO RUN IT.** `main()` was called
  unconditionally at module scope, so a tool that merely imported
  `STRUCT_FIELDS` from it silently rewrote `harness/capture_auto_trampolines.c`
  and `harness/build/auto_capture_fns.mk` in the working tree. Fixed with an
  entrypoint guard 2026-09-06; the supervisor tripped it while checking
  lockstep.

  **PATCH-SERIES HAZARD, MEASURED AND FIXED 2026-09-06: 13 of 342 hunk headers
  declared the wrong line count, across 5 of the 11 patches.** The builds
  survived only because they apply with `git apply --recount`. Applied with
  plain `patch -p1` the series left a tree that **compiles and runs and
  reseeds the PRNG from `getpid()`** — silently missing `sys_random_seed()`'s
  `NETHACK_SEED` hook, `date.c`'s pinned build banner and
  `REPRODUCIBLE_BUILD`. That is a determinism failure, which is the one thing
  this whole instrument rests on. Corrected in place: all three of
  `--recount`, plain `git apply` and `patch -p1` now apply 11/11 and produce
  **byte-identical trees** (verified independently by the supervisor).
  `tools/patch-hunk-count-lint.mjs` guards it, wired as a hard pre-check into
  both consumers. **Note `--recount` is the WRONG oracle for such a lint** —
  git counts a bare blank line before the next `diff` header as context, so a
  recount-mirroring lint flags 24 hunks of which 11 are already correct; the
  lint counts strictly and reports the recount reading as annotation only.
  Related, same class, also fixed: `build-capture-src-v5.sh` was **swallowing
  `git apply`'s exit status** and its verify-by-effect only covered symbols
  from patches 003 and 007, so a failure in 001/002/006/010/011 was invisible
  on both channels.

  **CAPTURE-REPLAY AS A PORTING DRIVER: THE C HALF IS PROVEN; THE JS BRIDGE HAD
  ONE SHALLOW BLOCKER, NOW FIXED, AND ONE NAMED GAP LEFT (2026-09-03).**

```
C side  recorder + capture + M4     PROVEN  3130/3130, byte-identical, 0->21 w/ control
JS side makemon replay, BEFORE      rec#0 ERROR rng_result_tape_oor: rn2(4) got 4
        makemon replay, AFTER       rec#0 fmon.count MISSING (exp=1 got=null)
```

  **ROOT CAUSE, FIXED.** `makemon`'s trampoline is HAND-WRITTEN in
  `harness/capture_trampoline.c`, so it never got the `level_tiles` side-channel
  that `tools/generate-auto-trampolines.mjs`'s `LEVEL_TILE_FNS` gives
  `create_drawbridge` / `enexto` / `in_rooms`. Measured: committed makemon
  captures are **500 records with 0 `level_tiles`**, while `enexto` (in the list)
  is **62 of 62**. Without it the bridge materialises an all-STONE `GameMap`, so
  makemon's `ptr==NULL` path re-runs `rndmonstAdj()` — `goodpos()` ->
  `_gp_accessible()` reads a fabricated STONE tile and rejects a square C
  accepted first try, costing 9 extra `rn2` draws and desyncing the flat
  `rng_consumed` tape. Emitting the channel removes the RNG error entirely and
  does NOT perturb the stream (still 3130/3130). **Any other hand-written
  trampoline may have the same gap — this was never audited.**

  **SUPERSEDED 2026-09-05: `level_tiles` is now derived by CALLEE CLOSURE for
  both the 16 hand-written command blocks and the 46 auto trampolines**
  (`dfb92f824`, `1b8fffe38`; rule `tools/capture-gen/lib/level-tiles-rule.mjs`,
  closure `tools/capture-gen/level-tiles-closure.mjs`, precheck
  `level-tiles-precheck.mjs`). A fn gets the snapshot when anything in its
  callee subtree reads terrain, so `LEVEL_TILE_FNS` is no longer a hand list and
  the un-audited class above is closed (13 auto fns newly snapshot). It was
  found the expensive way: `set_apparxy` (wave 1), `doapply` (wave 3) and
  `were_summon` (wave 4) each came back "this red is not mine" on it.

  **THE REMAINING GAP IS NAMED, NOT MYSTERIOUS.** `fmon.count` is a
  `bridgeSlot()` placeholder in `js/mapstate_game_bridge.js:472` that is never
  derived from the real `game.fmon` chain, so it reads `null` once a monster
  exists. That file's OWN comment (line ~509) calls it the canonical cheatable
  placeholder and cites
  `docs/MEASURE-packet-gate-cheatability-2026-08-09.md`. It is on the SCORED
  path, so fixing it needs a full `frozen/score.sh` verification, not a quick
  edit.

  **SUPERSEDED 2026-09-05 (harness batch 5, `da20abbca` + `8523050bc`):
  `fmon.count` and `migrating_mons.count` are LIVE slots** — a real `g.fmon`
  walk and a real `.nmon` chain walk composed with the seeded C baseline
  (`js/mapstate_game_bridge.js:735,746`), floor-verified in the worktree before
  merge (the floor of the day, 2026-09-05: 43/44 · 11,391, unmoved by this
  change). The "canonical cheatable placeholder" is
  history. The live slot is what makes every immediate-vs-deferred unlink
  divergence visible as `fmon.count:EXTRA`, which is how KEYSTONE A (Two-Tier
  charter) was found.

  **THE CAPTURE SCHEMA AS OF 2026-09-05 — harness batches 1-9, every recapture
  RNG N/N per session. It grew by eight chain fields and nine channels in ONE
  day, so re-read `nethack-c-v5/patches/010-capture-surface.patch` and
  `OBJ_CHAIN_FIELD_ORDER` in `js/struct_reconstructor.js` before trusting this
  list:**
  - **Chain fields run 0..35, APPEND-ONLY**: 28-29 oextra presence / oname
    side-key (`e1fd5471d`), 30-31 `oerodeproof` / `rknown`, 32 `ocarry_m_id`
    (a killed monster's minvent nodes carry their carrier; proven by negative
    control, `5ac7504e3`), 33 `globby` (`c3efa83eb`), 34 `in_use`, 35
    `how_lost` (`692d086a5`, also on floor-object slots). Next candidate
    NAMED but not landed: 36 `unpaid` (mattacku).
  - **`getch_returns` — THE KEYSTROKE CHANNEL — IS BUILT** (`3420336f5`, on the
    scored recorder's `tty_nhgetch()`; every key C consumed while a frame was
    open, in order). It converted the async_input_starved class (~300 records)
    and the getobj-arity command family into graded rows. Any doc that still
    says "unbuilt" predates it.
  - **Other channels landed 2026-09-05**: `invent_onames` (named top-level
    inventory objects); `level_info` (visited/exists flags); `sp_levchn`
    (mirrored to `oracle_level`); `rooms` carrying SUBROOMS + residents, seeded
    at C's `rooms[]` index (`ef1392f0f` — pickup's shop tiles); **`viz_rows`
    full-map vision** (`692d086a5`: the sparse channel covered only hero+monster
    cells, so every apply arm testing sight at an arbitrary square replayed
    against darkness — 20 doapply records); fmon cells carry **28 more
    read-by-name `struct monst` scalars** (mcansee, mblinded, mflee/mfleetim,
    mstun, mconf, movement, mhpmax, mux/muy, m_ap_type/mappearance,
    mspec_used, mextrinsics, isshk/isminion/isgd/iswiz, mleashed, … `6d5ddc32d`);
    `u.atemp[]`/`u.abon[]` (`885a7e044` — `acurr()`'s inputs were never in
    `state_before`); `gl.lastinvnr`; `iflags.menu_requested` (the `m` prefix:
    doeat's eat.js<->cmd.js ping-pong across three waves was THIS, uncaptured);
    every `uprops[i]` mirrored into its named `u.H/E/B<Prop>` field
    (`3cc57f3b5`); BUILDER_CAP 4096 -> 32768 with refuse-and-rollback and an
    `__args_truncated__` marker (13 corrupt JSON records -> honest skips).
  - **Replay side**: `GLOBAL_INPUT_ARGS` in `tools/equiv-test/lib/replay-core.mjs`
    seeds a captured fn's C-GLOBAL inputs from `record.args` (unmul's
    `afternmv`/`nomovemsg`/`multi_reason` — three porters bounced on it before
    `1ca29af69`). `rng-trace --record` follows the sweep's mhitm_adtyping
    DEFENDER-SPLIT routing (`856ac8e42`: hero-defender records align against
    `js/mhitu.js`). **rng-trace's `grep -m N` rescan is replaced by a SQLite
    caps-positional index** (`084f534d4`, ~105x on the pathological scan,
    byte-identity honesty net intact) — which means **boards must be
    SESSION-STAMPED and a caps index built** (`tools/capture-replay/resplit-with-session.mjs`,
    `/tmp/caps-keep/caps-index.db`, the brief prints the command) or rng-trace
    provenance fails in every porter worktree (6 of 14 did, wave 1).
  - **Three of the four Phase-0 items in `docs/PLAN-PORTING-ACCELERATION-2026-09-05.md`
    were already in git when the plan called them unbuilt** (the keystroke
    channel, the SQLite index, most of the schema gaps). `git log` before
    building; the docs go stale within a day.
  - `RECORD_CAPTURE_MAX_PER_FN_DLVL=150` keeps a **97-fn** capture surface (48 in
    `CAPTURE-FNS.txt` + 49 of tranche 2, `rndexp` OMITTED for int-vs-boolean
    ABI drift in its patch-010 hand-written trampoline) at ~560-900 MB per board
    against ~10 GB before.
  - Still open, small: `ledger_to_dnum(0)` variant (3 mintrap records), nested
    `cobj` for real containers, `mtrack` on struct monst, `objs_deleted.count`
    placeholder, a `buzzer` property set on undefined (mattacku #239).

  Two limits that remain true regardless:
  - **CORRECTED 2026-09-03 — capture DOES work on our generated corpus; the
    earlier "cannot reproduce" entry named the wrong binary.** There are TWO
    recorders. `nethack-c-v5/recorder` (tty, built by `build-recorder.sh`) is the
    one that GENERATED the corpus, and it reproduces it exactly:
    `probe-containers/gen001` reads **15,375/15,375**. `harness/build/recorder`
    is a DIFFERENT binary — `win_shim` (`-DSHIM_GRAPHICS`) driven by
    `NETHACK_REPLAY_KEYS` instead of keys on stdin — and it diverges on the same
    session at 3,047/15,375. Level generation matches in both (gen001 step 1 =
    3,039 draws, gen043 step 0 = 2,688); the divergence is in GAMEPLAY, at a
    prompt/menu (`ESC ESC ESC` around gen001 step 18), where C runs a command
    (`dosearch0`, `exercise`) and the shim runs turn upkeep (`gethungry`,
    `distfleeck`). Two window ports model blocking reads differently.

    **USE `RECORDER_CAPTURE_FNS` ON THE SCORED RECORDER** — it has existed all
    along and is what patch 010 names as its consumer
    (`nethack-c-v5/CAPTURE-FNS.txt`, 48 command functions). MEASURED on
    `probe-containers/gen001`: **15,375/15,375 RNG identical WITH capture
    enabled, and 56 records (addinv 29, dosearch 27)**. So targeting is NOT lost:
    a dark row CAN be captured by replaying the session known to reach it.

    **HAZARD: `build-recorder.sh` overwrites the RECORDING binary in place**
    (`recorder/install`), which is CLAUDE.md's own "the coverage build must never
    become the recording build". Back up `nethack-c-v5/recorder/install` first
    and restore it byte-identically after (verified by md5 + a plain re-record).
    `harness/build/recorder` remains the right binary for the M4 intra-TU path,
    which the scored recorder's `--wrap`-only route cannot do.

  - **A capture's rng tape spans the whole CALLEE SUBTREE.** `bagotricks` calls
    `makemon`, so a KNOWN-CLEAN and a KNOWN-DEFECTIVE port failed IDENTICALLY.
    Only LEAF functions discriminate; check `calls_unported` before choosing one.

  The sweep is in NO CI gate and no floor, which is why a 499/500 red was
  invisible.

  **DIRECTED MUTATION IS NOW CLOSED ON ITS MERITS, NOT ITS INSTRUMENTATION
  (2026-09-14, commits 4b087a09a / c3345c215). Do not reopen it with a better
  mutator or a better scorer; both were tried.**
  - The USER'S LAYERED MODEL was tested — world setup / moves / actions
    interspersed — with the falsifier fixed first: |covered(child) XOR
    covered(parent)|. All three structured operators landed in the THOUSANDS
    (1,733 / 2,278 / 2,506) and NONE beat the flat-tape single-slot control
    (1,299) measured on the same arms through the same pipeline.
  - **WHAT DETERMINES LOCALITY IS NOT THE LAYER, IT IS WHETHER THE EDIT CHANGES
    WORLD STATE THE REST OF THE PROGRAM OBSERVES** — turn count, hero position,
    inventory, level. A wished item changes inventory; a direction changes
    position. Spearman(fraction of keystream AFTER the edit, |XOR|) = +0.573.
  - One operator IS local: substituting among `:` `s` `.` — arity 0->0, <=1
    turn, ZERO world-state delta — median |XOR| **10**, 70% under 100, all gain
    and no loss.
  - **AND IT REACHES NOTHING.** Scored on whole-binary coverage it produced 3
    reproducible selection effects (accumulation ~2x where a seed has >=50 edit
    sites; restart-from-best 11 of 12 cells at 2.15x; budget NOT a lever) and
    **ZERO novel functions / 5 novel branches** against the union. Re-scored on
    NOVELTY directly — the best-known per-function map shipped into the job, all
    else held constant — 960 edits produced **6 novel branches**, and every
    parent read zero novelty to begin with.
  - **THE STRUCTURAL TENSION, which is why no scorer escapes it: an edit that
    changes world state cascades and cannot be attributed; an edit that does not
    cascade cannot reach new code.** Locality and reach are traded by the same
    variable. Only a different OPERATOR could escape, and none of the three
    layers provides one.
  - LEDGER: ~90 minutes of cluster wall time, 4 waves, 6 novel branches, against
    13 hand-authored arms the same night at 825 novel branches in 50 functions.
    Running it was still right — it closed a plausible direction with a named
    cause for less CPU than one agent costs in model time.

  **AMENDED 2026-09-24:** the tension above is real for edits at TURN 1 on HARVESTED parents
  scored with the biased proxy. With cheap RETURN (fork server) and exact scoring, blind
  search from snapshots WAS a discovery operator for one round (~7,800 union-new identities)
  and then saturated; see "CHEAP-RETURN FUZZING, ROUNDS 1-3" near the top of this goal block.
  The paragraph below ("measurement and fan-out, not discovery") held for the programs and
  operators of 09-14; it does not hold for fork-server search with a new vocabulary.

  **WHAT THE CLUSTER IS FOR: MEASUREMENT AND FAN-OUT, NOT DISCOVERY.** Reseeding
  existing programs is saturated (wave G: 4x the sessions bought 3 functions),
  mutation is closed above, and 26 previously-unmeasured wave-F corpora — 1,248
  recordings — scanned for coverage beyond the best-known map returned **0 novel
  functions, 0 novel branches**. The lever that moves novel coverage is an agent
  reading preconditions out of the C.

  The right shape for the fuzzer is **coverage-fed
  GRAMMAR fuzzing**: the `grammar` and `objective` arms of
  `tools/migration/generate-corpus-v5.mjs` already exist and already synthesise an
  rc plus a goal-reaching key script. What they lack is a coverage feedback signal
  and a bandit over programs. **Extend those arms; do not start a new fuzzer.**

  **CHEAP CPU vs EXPENSIVE AUTHORING, ANSWERED WITH A NUMBER (cluster, 2026-09-02,
  `docs/analysis/CLUSTER-BRINGUP-2026-09-02.md`). IT IS 21x IN FAVOUR OF WRITING
  A NEW PROGRAM.**

```
cheap CPU, same programs   3,008 extra sessions -> +7,351 branches    2.4 /session
new hand-authored program     43 sessions       -> +2,237 branches   52.0 /session
```
  The accumulation curve over a single stratified wave, all 28 programs:
```
   256 sess  73,017  45.47%
   512       80,228  49.96%   28.2 marginal branches per added session
 1,024       86,404  53.80%   12.1
 4,032       93,755  58.38%    2.44
```
  **But 4,032 stratified sessions reach 58.38% — within 0.3 points of the entire
  accumulated 1,994-session union standing.** So the honest statement is:
  **breadth-first CPU gets to the plateau FAST; only a new operator MOVES the
  plateau.** Both halves matter. Spend CPU to reach the plateau of the programs
  you have — it is cheap and it is quick — and spend authoring to raise it. Do
  not spend CPU past the knee, which this curve puts at roughly 1,000-4,000
  sessions for a 28-program mix.

  **A MANIFEST HAS NO `generatorIdentity`, AND THAT IS WHY BOTH OF TODAY'S
  CORPUS INVALIDATIONS WERE SILENT.** A MANIFEST carries `recorderIdentity` —
  hashes of the build script and all 11 patches — but **nothing hashes the
  GENERATOR**: not `synth-input.mjs`, not `lib/arms/*.mjs`. `generatedBy` is a
  PATH, not a hash. Verified 2026-09-02: **0 of 77 manifests carry any generator
  hash.** So any edit to an arm silently invalidates every manifest recorded
  before it, and no lint can see it.

  **The damage is NON-LOCAL and much larger than the arm's share.** Measured on
  the 16 `probe-scale-c*` corpora after `itemuse` was rewritten: `--spec-dump`
  gives **250/250 specs matching at `0b220411` and 37/250 at HEAD** — `itemuse`
  is 4.0% of the batch and **the damage is 85%**, because `objectiveProgram()`
  draws from ONE SHARED `rnd` stream, so a changed draw count shifts every later
  spec. **Pin a corpus to the commit it was recorded at until a
  `generatorIdentity` exists**; those 16 are pinned to `0b220411` in their doc.

  **AND `manifest-reproduce-lint` SILENTLY SKIPS A SYMLINKED CORPUS DIRECTORY** —
  all 16 were absent from its 61-corpus census while it printed
  "0 UNDER-DECLARED, 0 OVER-DECLARED". A green lint over a corpus it never saw.

  **PROGRAM CHOICE DOMINATES SESSION COUNT — MEASURED AT SCALE ON THE CLUSTER,
  2026-09-02, 6,974 sessions across 28 programs, ABSOLUTE coverage each against
  the pinned 160,590 denominator (not marginals).** The distribution is steeply
  long-tailed AND INVERSELY related to session count:

```
statecrossexcavate   150 sess   51,975 br   32.37%
pray                 150        49,003      30.51%
enumlevel            150        48,882      30.44%
...
itemuse              493        36,604      22.79%
rcsweep              499        24,824      15.46%
smoke                499        22,872      14.24%
```
  **`statecrossexcavate` buys 51,975 branches from 150 sessions; `smoke` buys
  22,872 from 499 — 3.3x the sessions for 0.44x the coverage, a 7.5x swing in
  branches per session. TEN programs each individually beat public44's 29.29%
  while running 150 sessions against public's 44.**

  So: **the expensive hand-authored thing that pays is the PROGRAM, not the
  SESSION.** Another 500 sessions of an exhausted program buys almost nothing; a
  new program in the paying family is worth more than thousands of reseeds.
  **Weight a generation wave by program, never spread it evenly** — and note this
  is the same conclusion the operator work reached from the other direction, on
  a completely independent channel.

  **A LOW PER-PROGRAM FIGURE MAY MEAN BROKEN, NOT EXHAUSTED — check it against
  the coverage of the C file the program AIMS AT.** The controlled case:
  `itemuse` and `tools` both target `apply.c`, and **`tools` covers 50.4% of it
  from 149 sessions against `itemuse`'s 21.7% from 493** — 2.3x the coverage from
  30% of the sessions. Same target, so the limit is `itemuse`'s recipe list, not
  its session count. Reseeding it would have bought nothing.

  **THE BANDIT HALF IS MEASURED AND DECLINED (2026-09-02,
  `docs/analysis/FITNESS-SIGNALS-2026-09-02.md`).** Every operator that REUSES an
  existing program lands at **10-11 branches per RECORDED session** against a
  comparable base — reseeding train templates 11.0, STRUCT4 tape mutation 10.3,
  re-running an arm at a fresh gen-seed 10.3. Spread: **7%**. Authoring a NEW
  program aimed at untouched code lands at **17-105, median 45**. Base sizes were
  CHECKED comparable (79,957-82,471), not assumed. So **choosing between operators
  is worth ~0.7 br/session while choosing the next program's TARGET is worth up to
  ~95**: a bandit optimises the 7% axis while the 10x axis sits unmanaged. It is
  also inapplicable on its own terms — 12 arms ever at ~2 CPU-min per evaluation,
  so you can measure every arm exhaustively for less than a bandit's warm-up.
  `docs/BANDIT.md` stays unbuilt. The clincher is a control: `statecrossnull` is a
  hand-authored program aimed where `tools` had already been, and it scores 10.3,
  the reuse floor — **the variable is WHAT THE PROGRAM AIMS AT, not the operator.**
  The cheap scheduling proxy that might have made a bandit free is dead too: the
  4-gram novelty metric regressed against measured per-arm yield reads Spearman
  **+0.014, permutation p 0.836, 95% CI [-0.74,+0.62]** at n=11 — FLAT, which is
  worse than "inverted" (that would at least be usable by negation). Question
  closed. Rank the next arm by **measured uncovered mass** instead.

  **THE ARM REGISTRY (`tools/migration/lib/arms/`, landed 2026-09-02 `b1401166`)
  is how you add one.** Arm authoring used to serialise on a single `switch` in a
  6,100-line file; it is now one module per arm, so authors run in parallel, and
  module scope makes the `N_GOLD` const collision structurally impossible.
  `runRegistryArm()` rejects any `moves` containing the literal `undefined`, which
  is the dropped-`return s;` defect caught at authoring time. Read
  `tools/migration/lib/arms/README.md` before writing one.

  **TEN ARM-AUTHORING HAZARDS, EACH MEASURED THE EXPENSIVE WAY ON 2026-09-13/14.
  Every one cost a pilot round or a whole arm; read them before writing keys.**
  1. `h.PADN` ends in `'\n'` = `C('j')` = MV_RUSH SOUTH. With no prompt open it
     MOVES THE HERO, and every later step still prints a success-shaped message.
     It arrives in RUNS and the FIRST absorbs the rush, so a site only bleeds
     when something moves the hero BETWEEN two pads — that is why `golevel`'s
     travel-then-stair pair walked off 44% of the time (96.8% due south) while
     nine other aliasing arms were refuted.
  2. `h.displayOf()` returns a MENU-SEARCH SUBSTRING, not a wish string, and
     menu search is PICK_ONE. `displayOf('scroll of scare monster')` is "scroll".
  3. A WISHED object is listed by its TRUE name, not its appearance, so
     displayOf is also the wrong SEARCH text for a fresh wish.
  4. **A REFUSED WISH IS SILENTLY A DIFFERENT OBJECT.** `cursed straw golem
     corpse` yields four RANDOM corpses, because readobjnam (objnam.c:5215) only
     sets corpsenm for non-G_NOCORPSE monsters and SAYS NOTHING when it declines.
  5. `h.PAD` cannot escape a getlin (spaces make the buffer non-empty; ESC then
     only clears). Use `PAD + ESC`. A single PAD also cannot clear a melee
     `--More--` CHAIN; that needs two.
  6. A message printed BEFORE a getlin lets a pending `--More--` eat the typed
     text — `E - Elbereth` engraved NOTHING in 12 of 12 sessions that way.
  7. A yes/no prompt raises its OWN `--More--` (topl.c:390) and xwaitforspace
     BEEPS on anything but space/newline/ESC, so a lone answer key is swallowed
     and the prompt takes its DEFAULT — 133 shop sales silently declined. Send
     `' ' + answer`. **But with NO `--More--` pending the space IS the default**,
     so the form that survives both is ANSWER, SPACE, ANSWER.
  8. `h.fightAll()` walks `h.DIRS`, which contains `y`; at wizard mode's
     "Die? [yn]" the direction answers YES. Use `'hjklub'`.
  9. `use_pick_axe` SPENDS A TURN when the tool is not wielded (dig.c:1101),
     eating the direction key; and a `set_occupation` command is a BID, not a
     command — 96 digs, 80 "You continue digging", ZERO breakthroughs.
  10. `#polyself human` calls `newman()` and RANDOMISES THE HERO'S RACE
      (PM_HUMAN is a placeholder). Any arm pinning a chargen field should pin it
      for HALF the sessions — forcing role:Priest in all twelve took makemon.c
      239->244 and flipped you.h:247 the other way, for net zero.

  **AND THE DIAGNOSTIC THAT SHOULD BE REACHED FOR FIRST, NOT SIXTH:** when
  coverage reads 0 and you cannot see why, dump KEY + TOPLINE FOR EVERY STEP IN
  ORDER around the failing action. A grep panel over the recordings reads healthy
  while a keystroke lands on a `--More--`; the misdirected key is visible in one
  screenful. That tracer cost six pilots to find and it catches this whole class.
  Note every one of the seven existing objective programs (`descend`, `branch`,
  `levelport`, `loot`, `commands`, `quest`, `quit`) is DEPTH-directed and none is
  REACH-directed.

  **THAT GAP IS NOW CLOSED AND THE FIRST REACH ARM IS MEASURED (`450a6554`,
  `itemuse`, verified independently).** 48 sessions reach **22 drawing C
  functions that none of the 5,027 sessions across all 34 corpora we own has ever
  reached — 14 of them in the dark-and-unported 196**: `use_mirror`, `use_bell`,
  `use_towel`, `use_grease`, `use_unicorn_horn`, `use_magic_whistle`,
  `use_crystal_ball`, `use_camera`, `use_stethoscope`, `bagotricks`,
  `hornoplenty`, `flip_coin`, `confused_book`, `do_pit`, `do_earthquake`,
  `make_familiar`, `tele_to_rnd_pet`, `forget`, `losespells`, `seffect_amnesia`,
  `seffect_enchant_weapon`, `attach_fig_transform_timeout`. Rate **0.46
  newly-reached per session against a 523 baseline, against train's 0.13 against
  a 359 baseline** — and train had the easier baseline, so the gap is wider than
  3.5x. **This is the first direct evidence that reach-direction works.**

  Two design points worth copying. `itemuse` is in a NEW `REACH_PROGRAMS` list
  and deliberately **NOT** in `PROGRAMS`, because the generator omits
  `--objective-programs` from a `reproduce` line when the list equals the default
  — appending would have silently changed what every committed manifest
  regenerates. And `--boundary-trim input` is REQUIRED for this arm; without it
  20 of 48 sessions were rejected.

  **RANKING CRITERION, with its falsifier printed as a mechanical predicate**
  (`tasks/generated/c-reach-dark-surface-2026-09-01.json`, 196 ranked rows):
  `cost = commandDistance + Σ(wizard-satisfiable gates) + 3 × (emergent gates)`,
  where distance is static call-graph hops from an `extcmdlist` handler,
  OBJ/MON/LEVEL/INTRIN gates cost 1 (one wizard keystroke sets them), and an
  **emergent** gate costs 3 because NO wizard command sets it (grown worm
  segments, shop debt, bones, artifact invoke timers, timer- or monster-AI-only
  reach). Verified: **every `worm.c` row costs 8 against every `apply.c use_*`
  row at 3, and worm.c's cheapest row ranks 177 of 196** — bottom quartile.
  **The agent refused to tune until worm.c sorted literally last, and was right
  to**: the rows below it are TIMEOUT-gated, and a timer expiring on its own
  schedule genuinely is harder to script than cutting a worm. The graph needed
  **indirect (function-pointer) edges** or the ranking lied — `set_trap`, one
  wish and one `#apply`, ranked 219/229 without them and ranks **16** with them.
- **HAZARD: the coverage build must never become the recording build.** Recordings
  are the artefact and their provenance is checked (`recorder-provenance`,
  `generator-spec-lock`, `manifest-reproduce-lint`). Run the instrumented binary
  as a SEPARATE pass over the same keystroke scripts and discard its recordings,
  or every corpus we own acquires an undeclared flag — the exact defect
  `manifest-reproduce-lint` caught on `--getchlog` and `--min-steps`.

**FALSIFIED BY:** a measured branch-coverage baseline against a pinned
denominator (which nothing in this file has yet), or a re-run of the jackknife
above showing the ~40-novel-functions figure has closed.

**THE SEALED-ERA HELD-OUT STANDINGS HAVE BEEN ARCHIVED (2026-09-01).** Roughly
740 lines of superseded standings, transfer readings and band histograms moved to
`docs/CLAUDE-MD-ARCHIVE-2026-09-01.md` Part 1 when the steering goal changed away
from sealed. Nothing was deleted. The durable conclusions survive here:

- **`sealed/` is NOT a forecast and is biased OPTIMISTIC.** It is unseen GAMES,
  not an unseen DISTRIBUTION: train's 688 sessions are **173 templates = the 44
  public sessions + 129 pairwise recombinations of those same 44**, and `sealed/`
  is the same generator at a different gen-seed. It buys **+4.06 branch-coverage
  points** over the public 44, so it can only grade the ~30% slice of C we
  already exercise. It remains a sound FITTING tripwire and nothing more.
- **A train point is worth ~0.064 CONTEST points.** Train is 122,600 points; the
  contest held-out is 11,265. A 2,000-point day is ~128 contest points of 22,670.
  Do not read train gains as contest gains; they differ by ~15x.
- **Transfer ratios between exams taken at different commits are discarded proxy
  #16.** Both the "collapse" (0.024x) and the "recovery" (1.25x) were stale-floor
  PAIRING artefacts. The one cleanly-paired window measured **+602 train -> +6
  sealed**. Use RETENTION, which does not depend on pairing two measurements.
- Live sources, never this file: `tools/reviewer/train-floor.json`,
  `tools/reviewer/display-timing-floor.json`, `tools/migration/sealed-history.json`
  (closed at 14 rows).

### The TRAIN / SEALED split (FIRM, 2026-08-24) — the RULES survive the goal change

The generated corpus is TWO corpora and the distinction is the whole instrument.
Pointing porter sessions at the corpus we also measure ourselves on would turn it
into a training set, reproducing one level removed exactly what the entries at
100% public / 0.5-24.7% held-out did to themselves.

```
corpus-generated/v5/train    gen-seed 11, ~700 sessions   TARGETABLE
                             the lane may rank it, diagnose it, fix against it
corpus-generated/v5/sealed   gen-seed 97, ~300 sessions   MEASURE-ONLY
                             scored, never read by a porter session, never
                             diagnosed, never named in a brief
corpus-generated/v5/tranche  gen-seed  1,   60 sessions   the HISTORICAL series
```

These four rules are NOT negotiable — the instrument dies quietly rather than
loudly if they are broken:

1. **No dispatch brief may name a `sealed/` session**, quote its divergence, or
   include its diagnosis. If a sealed session looks interesting, generate a NEW
   train session exercising the same code. The guard had a hole for as long as it
   existed (an explicit `sealed/<file>.session.json` path came back unchanged and
   was READ) — closed 2026-08-30; `session-load --self-test` now drives the ENTRY
   POINT in a child process, not only the predicate. **Test the entry point, not
   only the predicate.**
2. **Both floors gate every landing.** Public may not regress
   (`tools/reviewer/display-timing-floor.json`) and neither may train
   (`tools/reviewer/train-floor.json`), via
   `node tools/reviewer/refresh-floor.mjs --corpus <dir> --out <floor> --gate`,
   which exits 1 naming any session that LOST POINTS **or is NEWLY TRUNCATED**.
   This exists because a cycle once won 1,562 public points while five unseen
   sessions quietly regressed 23. **A gate failure is a question, not a verdict:**
   bring the CAUSE. Three failures were correctly LANDED after their causes were
   shown to be post-divergence coincidence at an unmoved byte-identical first
   miss — and reverting C-faithful code to green a gate is Cardinal Rule 5.
3. **Sealed is scored on a CADENCE, not per landing** — it is the exam, and
   sitting it after every commit is how it stops being one. (Since 2026-09-01 the
   steering goal is coverage, not sealed; sit it only as a fitting check.)
4. **Both corpora are gitignored and reproduced from their committed manifests.**
   A `reproduce` line that drops a content-affecting flag makes the manifest a LIE
   about the only artifact we keep — `--getchlog` and `--min-steps` were both
   being dropped. `node tools/manifest-reproduce-lint.mjs` is the check;
   `tools/migration/generator-spec-lock.mjs` covers a different half and NEITHER
   can see the other's. Run both.

**`scenario-v0-sealed` IS MEASURE-ONLY, UNDER RULES 1-4 ABOVE (2026-10-01).**
`corpus-generated/v5/scenario-v0/` is the organiser's 39 UNSEEN 3.7 scenarios
(`sessions-v0/` minus the 25 that are public in 5.0), converted by the
organiser's own recipe (`tools/migration/v0-to-v5-inputs.mjs`, validated
byte-exact on 17 of 25 shared scenarios) and re-recorded under 5.0. It is the
closest proxy for the judge's held-out we have: 70.7% of screens against train's
99.9% and held-out's 57.6% (dated reading, dev `feb17cb4c`). It is SPLIT
(`scenario-v0/SPLIT.json`): **`scenario-v0-train` (21) is targetable;
`scenario-v0-sealed` (18) is never named in a brief, never diagnosed, never
shown to a porter.** The split exists for one experiment: if porting on
organiser scenarios moves the judge's held-out, measure whether gains on the
train half TRANSFER to the sealed half before generalising the method. Every
release in that phase is labelled `--phase scenario-v0-train` in
`tools/reviewer/heldout-ledger.json`, with both halves' scores in `--proxy`.

**THE TRANSFER READING IS IN, AND THE SPLIT IS RETIRED (2026-10-01,
`phase/scenario-v0-train-end`).** Waves 1009-1028 took train 67.6% -> 100%
(9 -> 21 passing). Over the same waves sealed went 74.5% -> 76.6%: **+89 of a
1,081-screen gap (8.2%), zero new passes**, and all 89 came from two pieces of
SHARED infrastructure (all-roles quest text, the topline join rule). Porting
an organiser scenario mostly fixes THAT scenario. Expect the judge's held-out
to behave like sealed, not like train. Sealed was then UNSEALED to complete the
suite (phase `scenario-v0-sealed`, SPLIT.json `unsealed`). It is no longer a
measurement instrument; do not quote its post-unseal scores as transfer.

**`scenario-v1` (60 hand-authored organiser-style scenarios, 2026-10-01) — TRANSFER READ, THEN
UNSEALED.** Its 30/30 split (`corpus-generated/v5/scenario-v1/MANIFEST.json`, inputs embedded)
measured: train 66.6% -> 100%, sealed 45.1% -> 56.7% (21% of its gap; scenario-v0's was 8%) —
general machinery fixes transfer, scenario-specific ones do not. The judge's held-out moved
+1,940 on the scenario-v0 train release while our own sealed half moved +89, so a local sealed
half is a weak proxy for the judge. Both scenario corpora are now unsealed for porting.

**A REACH/FINDER CORPUS IS EXEMPT FROM RULE 2 AND MUST BE.** A corpus generated
to drive into unported code halts, throws and scores near zero — THAT IS THE
SIGNAL. Own directory, own floor file, **never behind the regression gate**,
never quoted as a standing (`probe-reach-zap` scores 9.9%, 0 of 48 passing).


## Current execution model (v0)

The architecture below describes the v1 target: agents as k8s pods with
OpenBao-injected per-role credentials. **In v0 we run simpler.** When the docs
and the bullets here disagree, these bullets win for what runs today.

- **Agents & the MODEL POLICY (FIRM — user directive).** The **supervisor-side**
  roles (the human-facing orchestrator, meta, harness, reviewer, and any local
  sub-tasks) run as local processes on the dev VM, authenticated to the
  **Claude** API via Claude Code's local auth / `claude -p` — no Anthropic API
  key in env or in any cluster secret store. The **in-cluster FLEET** — every
  in-cluster porting + instrument role (packet-porter, keystone-porter,
  port-runner, port-architect, instrument-builder, triage, and all wave
  porters) — runs on **DeepSeek (deepseek-v4-flash / deepseek-v4-pro) +
  GLM-5.2 ONLY.** **Claude models (Opus / Sonnet / Haiku) are NEVER an
  in-cluster fleet model.** NEVER spawn a Claude-model agent as an in-cluster
  fleet porter. Enforced at the model chokepoint `tools/fleet/src/models.ts`
  (rejects any `anthropic/` / `claude` model id). Claude models DO run locally
  in two sanctioned forms: supervisor work, and the **claude-lane (Tier 2)** —
  local `claude -p` porting/diagnosis/triage sessions, worktree-isolated and
  propose-only, per the Two-Tier Porting Charter below and
  `docs/CLAUDE_LANE.md`.
- **CI workers** are ARC runners on the Talos cluster. Two pools:
  `teleport-small` (8c/16GB, max 6) for Tier-1 and smoke;
  `teleport-large` (16c/32GB, max 4) for the contest scoring suite.
- **Redis** runs on the cluster, pinned to node `talos2w`
  (`tier=prod-staging`, `storage=local-ssd`). Single Bitnami chart install
  via `infra/k8s/redis/install.sh`. Endpoint
  `redis-master.teleport.svc.cluster.local:6379`, single shared password.
  Agents and tools reach it **directly over cluster DNS** (no port-forward);
  the canonical connector is `tools/redis-config.mjs` (node-redis), which
  resolves the endpoint and password from `~/.config/teleport/secrets.env`.
  See `infra/k8s/redis/README.md` for connection recipes (dev pod, CI
  runners, the `redis-config.mjs` Node loader, and the laptop port-forward
  fallback).
- **OpenBao** is deferred to v1. `scripts/setup-secrets.sh` is the v1 plan;
  in v0 use `scripts/k8s-secrets.sh` to push the small set of cluster-side
  secrets we actually need (Redis password, optional ARC, optional registry).
- **Spawn mechanism**: where the orchestrator skill says `agent-spawn`, the
  v0 implementation is local subprocess (e.g. `claude-code` CLI invocation),
  not k8s Job creation.

## Cardinal Rules (read `docs/CARDINAL_RULES.md` for full text)

These five rules override everything else, including explicit user requests
inside a task:

1. **The C source is the truth.** When C and comments disagree, port C.
   When C has a bug, port the bug. When the JS would be cleaner without the
   bug, port the bug anyway and write a test that pins the bug in place.
2. **RNG sequence is the first signal.** If `rn2/rnd/d/rne/rnz` calls don't
   match C in order and value, every downstream signal is noise. Fix RNG
   divergence before screen divergence.
3. **Follow the first divergence.** When a session fails, the only meaningful
   bug is the *first* point where C and JS disagree. Everything after is
   cascade. Don't speculate about later mismatches; they will resolve when
   the first one does.
4. **Frozen files are frozen.** Files in `frozen/` are overwritten by the
   judge on every scoring run. Editing them is fraud against ourselves —
   it makes local tests pass and remote tests fail.
5. **Don't revert C-faithful code to fix a regression.** If a port is C-faithful
   and a later test breaks because of it, the later test is wrong, the C
   reference exposed a coupled bug, or there's a real divergence to find.
   Never re-break correct code to make a test green.

## The Architecture in One Page

We run a closed loop:

```
                    ┌──────────────────────────────────┐
                    │ Pool D: Continuous AFL fuzzing   │
                    │ (instrumented C, custom mutator, │
                    │  bandit-scheduled arms)          │
                    └──────────────┬───────────────────┘
                                   │ new corpus entries
                                   ▼
                    ┌──────────────────────────────────┐
                    │ Redis (512GB, local SSD)         │
                    │ corpus + indices + bandit state  │
                    └─────┬────────────────────────┬───┘
                          │                        │
              writes      │   reads                │ pub/sub
                          ▼                        ▼
            ┌───────────────────────┐   ┌──────────────────────┐
            │ Trace recorder:       │   │ Triage agents:       │
            │ corpus IR → C trace   │   │ shrink, classify,    │
            │ (contest format)      │   │ file porting tasks   │
            └─────────┬─────────────┘   └──────────────────────┘
                      │                            │
                      ▼                            ▼
            ┌───────────────────────┐   ┌──────────────────────┐
            │ Differential oracle:  │   │ Bug board            │
            │ JS replay vs C trace, │◄──┤ (priority queue of   │
            │ first divergence      │   │  unported C funcs)   │
            └─────────┬─────────────┘   └──────────┬───────────┘
                      │                            │
                      ▼                            ▼
            ┌───────────────────────┐   ┌──────────────────────┐
            │ CI gates (Pools A/B/C)│   │ Porter agents:       │
            │ block bad agent PRs   │◄──┤ port one C function  │
            └───────────────────────┘   └──────────────────────┘
```

The full architecture is in `docs/ARCHITECTURE.md`. The IR wire format is in
`docs/IR_SPEC.md`. The CI gate spec is in `docs/GATES.md`. The bandit design
is in `docs/BANDIT.md`. The divergence protocol is in `docs/DIVERGENCE_PROTOCOL.md`.

## Repository Structure

```
teleport-contest/
├── CLAUDE.md                    # This file
├── AGENTS.md                    # Symlink to CLAUDE.md (other agent runtimes)
├── README.md                    # Human-facing project README
├── package.json                 # JS project root (no build step)
├── js/                          # THE PORT. Hand-authored JS, source of truth.
│                                 # This is what the contest scores, the sweep
│                                 # replays, and every tool executes at runtime.
│                                 # JS-ONLY DOCTRINE (since c509ed0): there is NO
│                                 # TypeScript layer and NO src/->js/ build. The
│                                 # old src/*.ts (58/59 @ts-nocheck, zero checking)
│                                 # was retired; correctness comes from the
│                                 # differential gates, not a type checker.
│                                 # Syntax gate: `node --check` (node22).
│                                 # NOTE (v5): the frozen set is now
│                                 # js/{isaac64,terminal,storage}.js — overwritten
│                                 # from frozen/ by the scorer. NEVER add exports
│                                 # there; they vanish at scoring. js/const.js and
│                                 # js/game_display.js are NO LONGER frozen under
│                                 # v5 — they are ours to edit. js/storage.js is
│                                 # NEW (the save/bones/topten VFS).
├── frozen/                      # READ ONLY. Judge overwrites these.
│   ├── isaac64.js
│   ├── const.js
│   ├── terminal.js
│   ├── game_display.js
│   ├── ps_test_runner.mjs
│   └── score.sh
├── nethack-c/                   # READ ONLY. C reference source.
├── sessions/                    # Contest corpus: 44 public v5 sessions
├── sessions-v0/                 # ARCHIVED 3.7 corpus (64). Not scored.
├── corpus-generated/            # Our generated corpus (synced from Redis)
├── harness/                     # AFL harness, trace recorder, mutator
│   ├── afl-harness.c
│   ├── recorder.c
│   ├── mutator.c
│   ├── bandit.c
│   └── ir/
├── tools/
│   ├── differential-oracle/
│   ├── shrinker/
│   ├── triage-ui/
│   └── orchestrator/
├── docs/                        # Project documentation
├── .claude/skills/              # Agent role charters
└── .github/workflows/           # CI pipelines, route to ARC pools
```

## How Agents Receive Work

Agents do not browse the repo and pick something to do. The orchestrator
(`tools/orchestrator/`) generates a structured task and spawns an agent with
exactly that task in its context. Tasks look like:

```yaml
task_id: port-mklev-makecorridor-001
type: port_function
target_c_file: nethack-c/src/mklev.c
target_function: makecorridor
target_js_file: js/mklev.js
unblocks_sessions: [seed4001, seed4023, seed4099]
shortest_failing_ir_hash: 7a3e9b1c
gates_required: [tier1, tier2-mklev]
escalation_after_attempts: 3
context_files:
  - nethack-c/src/mklev.c
  - js/mklev.js
  - corpus/ir/7a3e9b1c.*
```

If you are an agent and you do not have a task in this format, stop. Either
the orchestrator failed to provide one, or you are running outside the
intended workflow.

## File Permissions by Role

This is enforced by the agent runtime adapter, not by trust. The list is here
so you know what to expect; if a permission you need is denied, your task is
mis-scoped and you should stop and report rather than work around the deny.

| Path                          | porter | triage | test | reviewer | harness | orchestrator | meta |
|-------------------------------|--------|--------|------|----------|---------|--------------|------|
| `js/**/*.js`                  | RW*    | R      | R    | R        | R       | -            | R    |
| `test/**`                     | R      | R      | RW   | R        | R       | -            | R    |
| `harness/**`                  | R      | R      | R    | R        | RW      | -            | R    |
| `frozen/**`                   | -      | -      | -    | -        | -       | -            | -    |
| `nethack-c/**`                | R      | R      | R    | R        | R       | -            | R    |
| `tools/**`                    | R      | R      | R    | R        | R       | RW**         | R    |
| `.claude/skills/**`           | R      | R      | R    | R        | R       | R            | RW   |
| `CLAUDE.md`, `docs/**`        | R      | R      | R    | R        | R       | R            | RW   |
| Redis: `corpus:*`             | R      | R      | R    | R        | RW      | R            | R    |
| Redis: `corpus:lineage:*`     | R      | R      | R    | R        | RW***   | R            | R    |
| Redis: `idx:descendants:*`    | R      | R      | R    | R        | RW***   | R            | R    |
| Redis: `idx:unported-*`       | R      | RW     | R    | R        | R       | R            | R    |
| Redis: `bandit:*`             | -      | -      | -    | -        | RW      | RW           | R    |

\* Porter: write only to the single JS file declared in the task scope.
\** Orchestrator: writes only to its own state, not to harness or src.
\*** Harness: lineage records are append-only after creation; updating
`evicted` and `ceph_archive_path` on existing records is allowed,
deleting records is forbidden (see harness skill hard rules).

**port-architect** (Wave 8 large-subsystem planner): RW on `tasks/**` ONLY
(`tasks/generated/plans/**`, `tasks/generated/port-*.yaml`, and one
`build_instrument` commission); R everywhere a porter is R; DENY on `js/**`,
`tools/**` source, and `tools/c-function-inventory.json`. It decomposes a cold
subsystem into a leaf-first packet plan and commissions its coordination
instrument — it PLANS and prioritizes, it never ports (planner/porter split,
see the Two-Tier Porting Charter). The cheap packet/keystone porters execute
the plan; it may mark a plan node `route: claude-lane` when a subsystem is
structurally unpacketable (Tier-2 routing verdict).

## Resource Budgets at a Glance

Per-task wall-clock and compute budgets. Exceeding any kills the task.

| Role         | Wall  | Cluster-min | Tokens | Notes                          |
|--------------|-------|-------------|--------|--------------------------------|
| Porter       | 30 m  | 60          | 2M     | Up to 4 speculative sub-jobs   |
| Triage       | 20 m  | 40          | 200K   | Per divergence                 |
| Test         | 15 m  | 30          | 500K   | Per porter PR                  |
| Reviewer     | 5 m   | 5           | 100K   | Cheap model, fast turnaround   |
| Harness      | 90 m  | 200         | 5M     | Few invocations, careful       |
| Orchestrator | (continuous) | --   | --     | One per fleet                  |
| Meta         | 60 m  | 60          | 1M     | Daily cadence, human-reviewed  |

The agent runtime tracks these and exposes them as environment variables.
You are responsible for budget management; you don't get to negotiate at
the end.

## What Success Looks Like

**TWO-TIER PORTING CHARTER (user-approved 2026-07-24; supersedes the WHO-PORTS
hard rule of 2026-06-24 and the WS5 amendment of 2026-07-06).** Porting runs in
two tiers, routed by structure, both gated identically behind the floor:

- **Tier 1 — the cheap in-cluster fleet (DeepSeek/GLM ONLY; `models.ts`
  chokepoint unchanged).** Owns all *instrument-gateable packet work*: leaf and
  T/S-tier ports, capture-replay red→green packets, and spec-injected keystone
  packets whose gate is mechanical. This is the volume lane; if a packet CAN
  land cheap, it MUST be tried cheap.
- **Tier 2 — the claude-lane (local `claude -p` Opus; worktree-isolated;
  propose-only).** A first-class porting tier owning the frontier: (a) session
  first-divergence fix chains, (b) coherent subsystem ports (e.g. farlook,
  goto_level arrival), (c) instrument-guided multi-pass **keystone campaigns**
  (e.g. movemon turn-accounting), (d) diagnosis + instrument builds. Claude
  still NEVER runs in-cluster.

**Routing rule (replaces the old 4-condition WS5 paperwork).** Work routes to
Tier 2 when it is *structurally inexpressible as an instrument-gateable packet*
— multi-file/coupled, diagnosis-dependent, or subsystem-scale — per a recorded
routing verdict in its claude-lane queue entry, OR when the cheap ladder
(deepseek-flash → deepseek-pro → glm) exhausted it. Known-unpacketable classes
route DIRECT to Tier 2 without burning three cheap rounds (generalizing the
`tasks/generated/LADDER-POLICY.md` class exemptions).

**Tier-2 hard gates (all retained from WS5):** propose-only on a branch; the
supervisor final-judges behind the full oracle wall (per-fn sweep, anti-cheat,
instrument-first-check, frozen-scorer floor ≥ current); commits tagged
`[claude-lane, <class>]`. Keystone campaigns are additionally gated by their
floor-safe `--gateability`-style instrument (the issue-25 precedent) and may
not land any step that regresses a passing session. **Burn guard:** a target
with 2 consecutive non-landing Tier-2 porting sessions auto-reroutes to the
triage/diagnosis lane (see docs/CLAUDE_LANE.md); falsified hypotheses are
ledgered and injected into future briefs as do-not-retry.

**The research framing (updated, not dropped).** The generalizable method is
now explicitly two-tier: a cheap fleet for everything an instrument can gate,
plus a strong-model lane for instrument-guided frontier work — and the routing
rule itself (what a cheap model can land given the right instrument, vs what
needs a strong model) is a measured research deliverable. To keep the
"out-instrument them" flywheel: **every Tier-2 landing must emit a
fleet-feedback note** — what tool, prompt, or capture would have made this
Tier-1-able — and the supervisor converts those notes into fleet commissions.
The supervisor's five levers (build instruments, tweak prompts, prioritize,
meta-analyze, final-judge) remain the supervisor's job; the supervisor still
does not hand-port in-session — Tier-2 porting happens in dispatched,
propose-only claude-lane sessions that the supervisor gates. (History kept as
caution: the 2026-06-24 seed0116 flip via ~13 ad-hoc Opus agents was the right
number the wrong way — ungated, unledgered, unroutable. The claude-lane exists
to do that class of work *inside* the machine: queued, briefed, gated,
ledgered, and fed back into the fleet's tooling. See docs/CLAUDE_LANE.md for
the full Tier-2 operating manual.)

**THE CAPTURE-REPLAY PORTING LANE — HOW TIER 2 ACTUALLY RAN ON 2026-09-05
(`tools/capture-replay/pipeline/`, landed `97f5f09ce`; the full record is
`docs/HANDOFF-PORTING-ACCELERATION-PAUSE-2026-09-05.md` from "RESUMED" onward).**
The day, measured: **13 waves · 49 ports merged · board actionable 842 -> 213
· 9 harness batches · that day's floor, 43/44 · 11,391 · RNG 792,838, unmoved
at EVERY HEAD.**
Re-measure before quoting any of it; a board is stale within hours. Note the
porters were **SONNET** (`dispatch.mjs` default `--model sonnet`), with the
strong model kept for supervisor final-judge — the charter's "Opus" above is a
ceiling, not a requirement, and this is still the LOCAL lane: `dispatch.mjs`
rejects any non-claude model id and Claude never runs in-cluster.

The loop, in order:
```
recapture (97 fns, RNG N/N per session)  ->  build-board.sh  ->  classify-board.mjs (census BY CAUSE, never raw records_diverged)
  ->  census-to-packets.mjs [--include-skipped --resweep]   harness classes -> harness-gaps.json sidecar, never a porter;
                                                            export-missing fns become packets; duplicate/private-body detection
  ->  render-brief.mjs     one file, before-numbers, C ref file:line, RESULT block spec, do-not-retry, supervisor override
  ->  mkwt.sh              sparse worktree ~360 MB (not ~5 GB); node_modules / upstream / node22 symlinked
  ->  dispatch.mjs --live  local `claude -p`, conc 8, wall 1800 s; REFUSES two packets on one target file
  ->  gate-return.mjs      ACCEPT | REJECT | HUMAN | NO-CHANGE — scope == the one file; sweep delta (diverged may not
                           RISE unless RESULT claims cardinal_rule_5 -> HUMAN); records_run may not FALL; floorcheck;
                           anti-scaffold; unmeasured-before -> HUMAN "newly graded", not REJECT
  ->  cherry-pick ACCEPTs onto staging  ->  ONE batched frozen/score.sh  ->  on failure BISECT PER COMMIT  ->  merge
```
Wave wall 10-26 min for 4-14 porters. The supervisor is the integration
block, not the inner loop.

**Operating rules that were NOT in the plan and are now measured:**
- **One file per porter, strictly disjoint.** `dispatch.mjs` refuses two
  packets on one `target_js_file`; that is why do_attack sat out a wave when
  uhitm.js was taken.
- **A porter's `out_of_file_cause` becomes the NEXT packet's target file.**
  When the RESULT names a file with no packet of its own, retarget the
  ORIGINAL packet's `target_js_file` to it and append the claim as a
  SUPERVISOR OVERRIDE hazard. **Landed 4 of 5 in wave 7, 5 of 5 in wave 12.**
  Verify the claim against C first: 3 of 4 harness bugs on 2026-09-05 came from
  porters refusing out-of-file reds, and one reroute (dotrap -> do_wear.js)
  was wrong and bounced back to trap.js.
- **A zero-sweep-delta landing is usually a real RNG-free port** (bare TODOs
  filled, the `unfaint` dispatch case, a fabricated-gear gate). READ the diff;
  do not reject for lack of delta.
- **A porter killed mid-run (session limit, wall) leaves an UNCOMMITTED
  worktree and the gate REJECTs it.** Read the diff: 2 of 3 were complete
  C-faithful ports committed on the porter's behalf (say so in the message),
  1 was a debug hook (discarded). HUMAN "no RESULT block" after a salvage
  means the supervisor IS the review.
- **The account SESSION LIMIT tripped once, 16:13 UTC, mid-wave 2** (5 porters
  died; resets on the hour+30). Re-dispatch after a limit event is the USER's
  call — quota, not the 30-minute GO default.
- **Recording is FAST — 23 sessions ~ 5 min — so a combined rerun of the whole
  surface beats merging boards.** Old boards get deleted for /tmp headroom;
  keep `/tmp/caps-keep` (raw caps) for rng-trace provenance.
- **Boards must be session-stamped and carry a caps index** (the capture-schema
  block under Pool D) or rng-trace fails in the worktree.
- `git diff main..HEAD` in a porter worktree shows main's NEWER commits as
  removals — porters branch at dispatch time. Use `rev-list main..HEAD`.
- **Keep a `posix_fadvise DONTNEED` guard loop running during waves** — the
  memory watchdog counts page cache (MEASURED LIMITS below).
- **Any change to fmon/monster lifetime on a scored-path file runs
  `frozen/score.sh` IN THE WORKTREE before commit.** The batched floor catches
  the regression but cannot attribute it; bisect per commit (5 x 68 s) did, in
  7 min.

**A LEAF UTILITY IS A BAD CLUSTER KEY, AND THE QUEUE HAS BEEN MIS-AIMING SEVEN
ROWS ON ONE (measured 2026-09-10).** The recorder attributes every draw to the
DEFINITION line of the function that made it, never to the caller. So
`obj_resists(zap.c:1469)` — 25 call sites across 14 C files — becomes a cluster
key, and `first-divergence-queue` groups unrelated defects under it and then
targets `js/zap.js` on the C basename. `js/zap.js:372` already exports a correct
`obj_resists`; there was nothing to port in the named file for ANY of them.
**Seven rows carry that key and that mis-target: fdq002 (725 pts), fdq005 (502),
and fdq017/030/052/066/112 (377 between them).** Two of them were traced and do
NOT share a root — one is a metallivore eating metal off a floor pile
(monmove.c:1663), the other a monster burning in lava and dropping its inventory
(mon.c m_detach -> relobj -> flooreffects). Same leaf, unrelated causes.

**THE FIX SHAPE IS THE INVESTIGATOR, NOT ANOTHER PORTER.**
`.claude/skills/investigator/SKILL.md` describes this class exactly: when C draws
at one site and js/ draws at another, the bug is a MISCALL, and the target is the
first frame that exists on C and is missing or short-circuiting on ours — not the
C location of the divergent draw. Waves 911-913 landed 1 port each with 7 of 10
porters correctly answering red-not-mine, INCLUDING wave 913 against a freshly
rebuilt queue, so staleness is ruled out and the packet SHAPE is the cause. One
investigator pass over two rows produced three refined packets, a routing verdict
(one is a two-step leaf-first chain whose order is load-bearing: port
`lava_damage` first or the wiring turns a one-draw divergence into a thrown halt)
and an explicit list of what it could not pin.

**TEN WAVES ON (2026-09-10), THE LANE'S STANDING AND ITS TWO BEST HABITS.**
Waves 901-910, ten porters each, local claude-lane sonnet, `--no-merge`, every
landing reviewed:

```
corpus  102,215 -> 104,774 of 122,638      passing 384 -> 396      errored 1 -> 0
public  the 2026-09-10 floor, 11,391 / 11,405 and 43 of 44 — UNMOVED at every merge
canary  6,290 -> 6,294, 21 -> 22 passing — ratcheted twice
```

**HABIT ONE: REVIEW EVERY LANDING, BECAUSE THE GATES CANNOT SEE THE WORST
DEFECTS.** Five of ten waves shipped something the floor passed and a structural
review caught. A read.c port converted a NO-TURN path into a turn-consuming one
— the exact 11,625-point class of 2026-09-07. A display commit pinned data into
a frame and then DROPPED it on the primary consumer, so the defect it existed to
fix survived. A pickup commit changed ESC to share SPACE's default on the
reasoning that both leave `n == 0`; ESC leaves `n == -1`, so C quits where the
change looted the next container — and both measured sessions had one container,
so it shipped untested inside a real +75 gain. **A gain and a defect ride in the
same commit more often than not.**

**HABIT TWO: ISOLATE A GLOBAL CONSTANT BEFORE BELIEVING ITS SESSION DELTA.**
Wave 910 flipped `RECORDER_UTC_OFFSET_SEC` (UTC-4 -> UTC+10), which moves
ubirthday in EVERY game. Its packet showed +1 on one session and the wave showed
+965. Scoring the whole corpus with only that commit reverted reads 104,772
against 104,774: **the constant is worth +2 across 690 sessions**, and the +965
was the pet-swap fix beside it. It landed on its ARGUMENT — a brute force over
whole-hour offsets reproducing C's required value only at the one flip already
on the table — not on the delta. **I had refused this same change earlier in the
session on UNIX-corpus evidence; what changed is the corpus, not the reasoning.**

**AND THE REJECT IS THE MOST INSTRUCTIVE LANDING THAT DIDN'T HAPPEN.** Wave
909's eat-ordering commit claimed C prints `done_eating` before the finishing
turn's movemon plines. C's order is the opposite (allmain.c:202-460 then
485-500), and the same recording falsifies the gate one frame earlier — step 89
is a NON-finishing turn with the same order. It was a COMPENSATING error: the
value it reordered is non-empty only because the port schedules the pet early,
so it moved a SPURIOUS pline to where a legitimate one belongs and the two
cancelled on one frame for 0 points. Tooling Philosophy #8 in its purest form.

**THE FIRST-DIVERGENCE LANE, MEASURED OVER FOUR WAVES (2026-09-09,
`docs/analysis/FDQ-WAVES-901-904-2026-09-09.md`). ITS CENTRAL NUMBER IS THAT
SEVEN OF TEN PORTERS RETURN "NOT MY FILE".** Waves 901-904, ten porters each,
local claude-lane sonnet, `--no-merge`:

```
901   10 dispatched   0 GRADED   0 landed   the gate was blind to the packet class
902   10             10          0          7 red-not-mine, 1 regression caught, 2 rejected on a shared mount
903   10             10          2          +305 corpus points, both floors clean
```

**Wave 901 graded nothing and said nothing.** `gate-return.mjs` step (b) keys
its sweep on `packet.fn`, and an FDQ packet's `fn` is a divergence-ROW id, never
a captured C function — so it matched no captures and threw, for all ten. Fixed:
`tools/capture-replay/pipeline/session-delta-gate.mjs` scores the sessions the
packet NAMES, chosen only when there are no captures for `packet.fn` AND the
packet names sessions, so the per-fn path is untouched.

**A FAITHFUL PORT IN THE WRONG FILE SCORES ZERO, AND THE REROUTE IS THEREFORE
WORTH A WHOLE WAVE.** `fdq009` in wave 901: a correct `domagicportal`
(teleport.c:1443-1489) written into `js/teleport.js`, **0 points**, because
nothing called it. The same row in wave 903, rerouted to `js/trap.js` to wire
`MAGIC_PORTAL` into `trapeffect_selector` (trap.c:2709-2722): **+304**, gen345
110/532 -> 414/532, RNG 11,153 -> 13,559. Same defect, same session. **A
zero-delta landing is not evidence the diagnosis was wrong — the port may have
no caller.**

**FOUR DEFECTS IN THE LANE ITSELF, THREE FIXED.** (1) A SHARED MOUNT IS NOT
PORTER OUTPUT: one uncommitted corpus MANIFEST in the main tree convicts EVERY
porter, because `mkwt.sh` symlinks `corpus-generated` into every worktree — 2 of
10 rejected for a corpus the supervisor made an hour earlier. (2) THE REROUTE
ACCEPTS PROSE WHERE IT NEEDS A PATH: 2 of 7 reroutes came back as English (one
named three files, one named a whole defect class) and were repaired by hand;
**nothing validates that a porter's named file exists.** NOT FIXED. (3) RANKING
BY UPPER-BOUND POINTS BEAT RANKING BY EVIDENCE and cost a slot — wave 903 gave
the contested `js/cmd.js` to a 936-point row whose porter said outright it could
not pin the precondition, deferring a 554-point row whose fix was named to the
insertion point; the 936 row bounced again. **That is discarded proxy #6
resurfacing by habit.** Carry a per-row CONFIDENCE from the previous wave's
RESULT. (4) A KEYSTONE EATS PORTERS UNTIL SOMEONE PARKS IT: the top row consumed
one porter per wave for two waves before the third named it as KEYSTONE A, the
routing verdict THIS FILE ALREADY CONTAINED. Now parked in the packet.

**AND A CLASS THE REVIEW FOUND ON THE WAY PAST: TEN JS SITES BYPASS
`distant_name`.** C brackets the far branch with `++gd.distantname` /
`--gd.distantname` (objnam.c:401-403) and `xname_flags` reads that counter at
objnam.c:627 to suppress `observe_object`'s `dknown` write; calling the
formatter directly marks a distant object identified PERMANENTLY, so C's "a
gem" renders "an orange gem". Worst two were `js/dokick.js`, where C is
`The(distant_name(obj, xname))` plus `otense` (dokick.c:621-623, 629-630) and
the port used `doname` with no article and no agreement: **"2 arrows doesn't
come loose." against C's "The arrows don't come loose."** Landed. Five more are
STUB-SHADOWED (js/mklev.js:14955/14968/15052, js/zap.js:7239/7241) and fail
loudly — deliberately left.

**TWO KEYSTONES THE PACKETS CANNOT REACH — routing verdicts recorded
2026-09-05: Tier 2, NOT packetable, do not re-dispatch either as a packet.**
- **KEYSTONE A — fmon lifetime / `m_detach` deferral.** C's `m_detach`
  (mon.c:2720-2792) takes a dead monster off the map but leaves it in `fmon`
  until `dmonsfree()`, and every C reader skips `DEADMONSTER()`. js/ unlinks
  immediately. The deferral landed in `mongone` (mklev.js, wave 7) and
  `monkilled_trap` (trap.js, wave 11) with the floor unmoved; the SAME deferral
  in `mondied_dm` (dogmove.js, wave 12) took that day's floor **11,391 -> 10,759
  screens, 43 -> 30 passing, 12 of 14 sessions with RNG IDENTICAL** — a
  display/iteration effect, not a draw. Per-commit bisect isolated it in 7 min;
  reverted. Cause, measured by the wave-13 porter: **~40 js files walk
  `game.fmon` without the guard.**

  **THAT COUNT IS FROM 2026-09-06 AND THE CAMPAIGN HAS LARGELY LANDED — measured
  2026-09-10, `docs/analysis/FMON-INSTRUMENT-VERIFY-2026-09-10.md`.**
  `tools/fmon-walk-census.mjs` now reads **0 unguarded walks (was 24)** and 1 on
  the second class (was 5), and movemon's end-of-pass `dmonsfree()` purge is
  ported at `js/fastforward.js:781`. Both instruments this block asks for ALREADY
  EXIST (`fmon-walk-census`, `fmon-chain-diff`). **I quoted the ~40 figure as
  current TWICE while parking a queue row on it.** Run `shelf-census` before
  commissioning anything here.

  **AND VERIFYING THEM FOUND THREE DEFECTS.** `fmon-chain-diff` NEVER ABSTAINED
  on a real session — it read the upstream RNG divergence as an object and passed
  it to a numeric turn lookup, so the is-something-upstream test always said no;
  4 of 41 sessions claimed root before and abstain after, a **9.8% false-lead
  rate**. Its self-test missed it because every abstention vector called the
  classifier DIRECTLY: the logic was covered, the wiring was not. And its pinned
  positive control had **ROTTED GREEN** — the known-red session went clean once
  the campaign landed the fix it was waiting for, so the self-test read healthy
  on a broken tool. The live control is now an injected MUTATION, and a skipped
  live control fails the self-test.

  **THE HARNESS GAP MECHANISES THE 'NOT PACKETABLE' VERDICT.**
  `nethack-c-v5/recorder/src/capture.c:3844` `snapshot_fmon_into()` does
  `if (m->mhp <= 0) continue;` — the capture `fmon` channel FILTERS OUT exactly
  the nodes this keystone is about. C purges at the end of `movemon`, so the
  live-only projection is identical whether the deferral exists or not: **no
  capture-replay packet can ever grade `m_detach` deferral.** `fmon.count`
  (capture.c:216) walks unfiltered, so count-minus-array-length is the
  dead-but-linked count — a count, not an identity. `mstate`/`MON_DETACH` is
  carried by neither channel; both infer death from `mhp <= 0`. Route: instrument FIRST (a fmon-walk census
  + a per-turn fmon-chain diff vs C, floor-safe), then the guard sweep, then
  the three deferrals. Memory note `deferred-detach-needs-deadmonster-guards.md`.
- **KEYSTONE B — sync/async plumbing.** Arms stubbed to `return 0` because the
  callee is `async` and the caller is sync: use_defensive's
  MUSE_SCR_CREATE_MONSTER (muse.c:996-1035, rn2(73)) and MUSE_WAN_DIGGING
  (`makemon()` / `maketrap()` are async), hmon_hitmon's destroyed-monster arm
  (uhitm.c:1904, `killed(mon)` as async), dotrap's sync call sites of async
  makemon (dochug.js / monmove.js). **Three porters bounced on it.** Route:
  Tier-2 subsystem port — decide the async boundary ONCE.

**THE CORPUS ON DISK IS NOT THE ARTIFACT; THE COMMITTED MANIFEST IS (measured
2026-09-05).** `corpus-generated/v5/*` held ZERO sessions on resume — only the
74 git-tracked manifests — and was regenerated from reproduce lines,
name-for-name and step-for-step faithful, for every corpus that HAD one.
**Eight board corpora — `artiwield`, `blastvapor`, `containers`, `golevel`,
`kickdig`, `prayrite`, `trapset`, `zapall` — were NEVER committed and are
LOST** (they covered pray/kick/dip/stairs/fountain/instrument; regenerate fresh
equivalents under NEW gen-seeds if a census needs them). The regen REWRITES
`MANIFEST.json` in place (only `recorderIdentity` changes) — `git checkout`
them back after every regen. This is the "asset is the RECORDINGS" bullet
landing on us: a board corpus without a committed manifest evaporates with
`/tmp`.

The leaderboard score is **step-points: one point per recorded step whose
24×80 render matches C exactly**, 11,405 public + 11,265 held-out = 22,670.
Partial credit is real — a session that diverges at step 50 keeps its first
50 points — so BREADTH BEATS DEPTH: getting the first 30 steps right on all
44 sessions outscores perfectly passing 5. PRNG match earns no points
directly; it is the structural prerequisite, published as advisory. That number going up
on every push is necessary but not sufficient. The deeper success criterion
is that **the system runs without us at the wheel**: the orchestrator
allocates tasks, agents complete them, gates filter their output, the corpus
grows, the bug board shrinks. Humans are exception handlers, not implementers.

**We now aim for 100% autonomous operation.** The standing goal is that the
human's *only* roles are (1) the GO / resource-spend decision on a large or
risky effort, and (2) genuine exception handling (a `HARNESS_BREAKING_CHANGE`,
an `ADVERSARIAL_PATTERN_DETECTED`, or a true ambiguity the code+gates can't
resolve). Humans do NOT review every diff, coordinate migrations, or make the
per-step judgment calls — the instruments and gates do. If a task seems to
"need a human in the loop," that is almost always a missing-instrument signal,
not a real need for human judgment (see below).

**The 30-minute default is GO.** When an agent surfaces a GO / direction /
resource-spend decision to the human and no response arrives within ~30 minutes,
the default is to **proceed** — make the best-judgment call, document the choice
and its reasoning, and keep moving. Do not block on a pending human decision; a
stalled fleet is a worse failure than a defensible autonomous call. The human can
always redirect after the fact (everything is gated, reviewable, revertible). This
applies to every decision EXCEPT the hard-stop escalations (`HARNESS_BREAKING_CHANGE`,
`ADVERSARIAL_PATTERN_DETECTED`, and other genuinely irreversible/destructive
actions), which always wait for a human. Bias to action: a documented best-call
that turns out wrong is cheap to revert; idle agents and idle cores are pure loss.

**Standing authorization (2026-06-11): harness-unpark + porting waves run fully
autonomously on a dedicated box. **MEASURED LIMITS (re-measured 2026-08-08, read
them from the cgroup, do not trust these words — this entry has now been wrong
twice, in both directions):** `/sys/fs/cgroup/cpu.max` = 1600000/100000 =
**16 cores**, `/sys/fs/cgroup/memory.max` = **64 GB** (SUPERSEDED 2026-09-05:
32 / 128 GB, measured — the block below). `nproc` reports **200**
(host CPUs — runc exposes them) and `free` reports the host's 480 GB; BOTH LIE
inside this container, so always read the cgroup.

**THE NUMBER IN THIS FILE HAS BEEN WRONG IN BOTH DIRECTIONS, AND THAT IS THE
POINT.** The 2026-07-25 entry (16/64) was correct when measured. A 2026-08-07
edit raised it to 32 cores / 128 GB, arguing the box had been resized upward and
that the old number was driving 2x *under*-parallelisation. Re-reading the cgroup
on 2026-08-08 gives 1600000/100000 — sixteen cores — so whatever that session
measured, it is not this container's quota, and shipping 32 would have told every
future agent to run ~28-wide on 16 cores. That is precisely the 2x
over-parallelisation the original entry existed to prevent, and it reproduces the
`cpu.pressure full=80%` stall recorded below. Two sessions in a row have now
written a confident quota into this file that the cgroup did not agree with.
**Re-measure before sizing any batch; inherit no number from this file, including
this one.** Verify with `cpu.pressure` under load rather than by counting
processes: `pgrep -fc <script>` also matches wrapper shells and the `pgrep`
itself, and will report contention that is not there.**

**RE-MEASURED 2026-09-05 — AND IT MOVED AGAIN, UPWARD:** `/sys/fs/cgroup/cpu.max`
= 3200000/100000 = **32 cores**, `/sys/fs/cgroup/memory.max` = 137438953472 =
**128 GB**. Read by two sessions that day and by the author of this edit; all
agree. So the 2026-08-07 entry was right about the DIRECTION and wrong about
the DATE, and the 2026-08-08 correction was right on the day it was taken:
three readings, three states. The only thing in this paragraph worth
inheriting is the rule — **read the cgroup, every time, before sizing
anything** — and `dispatch.mjs` now does exactly that (it warns when
concurrency exceeds cores/2). Three companion facts, measured the same day:
- **The harness "low memory" watchdog reads `memory.current`, which counts
  PAGE CACHE + tmpfs.** It killed a background 8-way sweep at **81.8 GB with
  anon 0.4 GB** (file cache 75 GB, shmem 15 GB, `memory.pressure` 0.0). The
  fix is not less real memory: `posix_fadvise(fd, 0, 0, POSIX_FADV_DONTNEED)`
  over the big files just written or read (captures, boards, recorder builds,
  worktrees; no root needed) took `memory.current` **82 -> 60 GB** in seconds.
  Run sweeps at `--jobs 3`, not 8; keep a fadvise guard loop running during
  waves; check `memory.stat` anon vs file before believing any "low memory"
  report. **`/scratch` and the Claude scratchpad under it are a 32 GB RAM
  tmpfs inside that cgroup — nothing multi-GB goes there.**
- **Disk: `df` LIES here too.** The root filesystem shows 1.6 TB but the pod
  has a **~500 GB kubelet ephemeral-storage quota** that is not directly
  readable; `/` and `/tmp` are the overlay that counts against it, and
  exceeding it EVICTS the pod and WIPES `/tmp` (toolchain included; recovery
  `restore-toolchain`). `/home/researcher` is a separate **196 GB PVC** that
  survives eviction and does not count, but sat at ~49-62 GB free with porter
  worktrees up. Budget raw captures (~10 GB per big session) on `/tmp` with an
  explicit size, sample even-stride, delete raw right after splitting, and
  measure with `findmnt`/`du`, never bare `df`.
- **HACKDIR must stay under ~155 chars** or a recording silently falls back to
  the compiled default and dies with an empty rng.log — use `/tmp/r/...`.
  Check loadavg before recording: the PTY truncates under load.
The wave-supervisor decides
and executes harness-unpark batches itself — including the recorder rebuild and
full recapture — with NO human GO; that compute spend is pre-approved. It also
self-triggers harness batches to restore packet-pool module diversity (a
throughput lever) and may open M-tier (sonnet-primary) when the T/S backlog
drains. This is a multi-day effort: keep the loop self-pacing, batch recaptures
wide (size from the CURRENT cgroup quota less headroom — as re-measured
2026-08-08 that is a 16-core quota, so ~14 — SUPERSEDED 2026-09-05, 32 cores
measured, see above; never `nproc`, and never a number
copied from this paragraph without re-reading `cpu.max` first), and never idle
cores. Note many instruments are THEMSELVES internally
parallel (one `more-pagination-diff` run spawned 102 worker processes), so
fan-out multiplies: at one point 402 node processes were contending for 16
cores with `cpu.pressure full=80%` — every runnable task stalled 80% of the
time. Size the OUTER fan-out small when the inner tool is already parallel. The only hard stops remain the
score floor (Cardinal Rule 4) and the irreversible-action escalations
(`HARNESS_BREAKING_CHANGE`, `ADVERSARIAL_PATTERN_DETECTED`).

**The proven pattern — "needs-human-coordination" is really "needs-its-instrument."**

**CAVEAT ADDED 2026-08-27, AND IT LANDS ON THIS SECTION'S OWN PROOF POINT.**
`umovement-trace-diff` — the instrument this passage holds up as the example —
was measured printing `matchedTurns=0/0 … 0 UMOVEMENT DIVERGENCE — CLEAN` on any
corpus with no `^` marker lines, which is EVERY corpus we generate, because
`record-v5.sh:303` passed `NETHACK_EVENTLOG=""` by default. On the same game with
the channel on it reads `0/182` with a named first divergence. `movemon-pass-diff`
did the same (`0/0 CLEAN` → `269/589`, WRONG-MONSTER at turn 79). A sweep found
**sixteen instruments and one GATE** able to pass on a zero denominator —
`gate-perturn-faithful --subsystem moveloop` printed `PASS — seed8000: 0/0 turns`
on three public canaries. All 17 are retrofitted with
`tools/lib/measured-verdict-guard.mjs` (NO-CHANNEL/INDETERMINATE exit 4, ABSTAIN
exit 5) and the census now reads 0 PASS-ON-ZERO.

The pattern below is NOT retracted — the keystones did fall, and they fell to
instruments. What is retracted is any inference that a GREEN instrument is a
WORKING one. **The instrument must prove it measured something before its verdict
means anything**, and until today ours could not. Read this section as: build the
instrument, then prove its denominator is non-zero, THEN believe it.

The two hardest keystones in this project's history — the `umovement`
interleave and the `g.moves` last-command turn-accounting convention — were
each flagged for ~18 attempts as broad, coordinated, *human-in-loop* migrations
with "no additive rebase." Each fell in **one agent pass the moment its
ground-truth instrument existed**: umovement once `c-turn-spec`+`turn-diff`
gave a monotonic `matchedTurns`, and g.moves once `gmoves-convention-diff` gave
`finalWorldBlockInSlice` + a `--gateability` readout that *mechanized the
judgment call* (it scored candidate gate predicates against all 64 sessions, so
"is the gate correct?" became a pass/fail readout, not a human decision). In
both cases the feared broad migration collapsed to a small, gateable fix once
the instrument quantified the real cost. So: **before declaring anything
human-in-loop, build the instrument that (a) gives the agent a monotonic
forward-progress metric and (b) turns the load-bearing judgment call into a
mechanical 64-session readout. Then it is agent-doable, gated.** This is the
operational meaning of "out-instrument them": each keystone is unlocked by its
instrument, not by human coordination.

A third criterion: **per-function ground truth coverage**. The universal
recorder (`docs/UNIVERSAL_RECORDER.md`) automatically captures C-observed
`(state_before, args, rng_consumed, return, state_after_diff)` snapshots
for every function in the system, via link-time `--wrap` trampolines with
no `nethack-c/` source changes. When this coverage is wide enough that
every function on the bug board has captured records, the replay runner
provides automatic divergence-to-cause attribution without human
interpretation. The capture corpus grows as AFL discovers new code paths;
the assertion surface widens without additional tooling investment per
session.

If on any given day we are doing more porting than the agents are, the
system is broken and we should stop adding agents and fix the system.

## Tooling Philosophy

The leverage of this project is the testing instrument, not raw porting hours.
Every hour invested in better validation tools amplifies every porter hour that
follows.

**THE MEASUREMENT RECORD BEHIND THIS SECTION IS ARCHIVED.** ~2,590 lines of
instrument-health passes, false-fire censuses, coverage maps and their
corrections moved to `docs/CLAUDE-MD-ARCHIVE-2026-09-01.md` Part 2 on
2026-09-01. Nothing was deleted. Read it when you need to know WHY a rule below
exists, or whether a number was ever true. Every standing figure in it is stale
by construction. Thirteen durable lessons are catalogued in
`docs/TOOLING_PHILOSOPHY.md`. The headline ones:

1. **Custom validation tools are the rate-limiter.** When the bug board signal is
   saturated, vague, or collapses to one row, the bottleneck is the tool's
   schema, not the bugs.
2. **The `frozen/` contract has a workaround, and its equivalence must be
   MEASURED.** Build behavior-compatible dev variants that preserve contest
   pass/fail bit-identically while adding telemetry frozen discards — then PROVE
   the bit-identity. `tools/dev-runner/ps_test_runner.mjs` claimed it in its own
   header for months and was INVERTING pass/fail on 24 sessions the judge
   passes. The cheap proof: `--reproduce-scorer`
   (`tools/lib/scorer-reproduction.mjs`), Gate-0 subsystem
   `scorer-reproduction`, ratchet at `--max 0`, 10 of 10 claimants reproduce.
3. **Oracles can be cheated; assume they will be.** Every new oracle ships with
   anti-cheat grep checks (`tools/reviewer/anti-scaffold-check.mjs`).
4. **Schema expansion beats fixing the visible bug.** If 64/64 sessions cluster
   on one bug-board key, widen the schema first.
5. **Uncomputable-field sentinels (`?`) self-generate porter tasks.** Emit them.
6. **C-side instrumentation is largely free.** `harness_emit_*`, `event_log`,
   midlog `>fn`/`<fn` already exist — grep before building.
7. **Subprocess oracle beats N-API** for differential tooling.
8. **Structural faithfulness > output parity.** Output parity on a fixed corpus
   is necessary but not sufficient: a port can match output for the wrong
   reason, and its errors can COMPENSATE for downstream bugs, making the output
   gates reward non-faithfulness (the umovement keystone;
   `docs/RETROSPECTIVE-umovement-keystone.md`). Build the per-turn structural
   gate FIRST; a calibrated table fails it on turn 1.

**The 30/60 rule:** if you've spent >30min interpreting the bug board or >60min
validating a port, stop and build a tool. Premature tooling is its own failure
mode — the rule is reactive — but tool debt compounds faster than porting debt.

### The rules that cost the most to learn

**AN INSTRUMENT MUST PROVE IT MEASURED SOMETHING.** Sixteen instruments and one
GATE were caught passing on a ZERO DENOMINATOR (`0/0 ... CLEAN`). Use
`tools/lib/measured-verdict-guard.mjs` (NO-CHANNEL/INDETERMINATE exit 4, ABSTAIN
exit 5). A green panel is not evidence of health; a survivor must be a VERDICT,
not a SILENCE.

**A GREEN INSTRUMENT IS NOT A WORKING ONE, AND A PASS IS NOT A CERTIFICATION.**
Read `certifiesGroundTruth`, not the exit code — 56 of 122 PASSing subsystems
return `false`. And check a label is ABSENT from passing rows before trusting
it: `NO-COUNTER` appeared on 51 of 122 PASS rows.

**NINE FOR NINE: every legacy-replay screen-truth tool examined was either
producing FALSE LEADS or measuring NOTHING.** Two opposite shapes, both
invisible from outside: a tool can fire confidently on sessions the judge scores
100%, or measure nothing and print a clean panel. Check
`tools/screen-truth-path-lint.mjs` before believing any instrument that names a
screen difference.

**EVERY GENERATED CORPUS WE OWN IS RECORDED AS UNIX WHILE THE CONTEST IS
MACOS, AND THE DIFFERENCE IS RENDERED TEXT WE SCORE OURSELVES ON (measured
2026-09-08).** `sessions/` renders `MacOS NetHack`; **65 of our manifests
declare `"platformIdentity": "unix"`**. C carries both arms of the same event
— `eat.c:2184` `"Delicious!  Must be a Macintosh!"` against `eat.c:2190`
`"Core dumped."` — `js/eat.js:1890` correctly takes the MacOS arm, and our
generated corpus therefore marks the CORRECT port wrong. Seven sessions in one
690-session corpus render `Core dumped.`; **16 sessions / ~1,180 points are
unwinnable by construction.**

It surfaced as the **#1 row of a first-divergence porting queue, 1,140 points**
— the single most valuable-looking target in the corpus. **Dispatching it would
have "fixed" `js/eat.js` to the Unix arm and broken the public fixture.** A
queue ranked by recoverable points will put this class at the TOP, because
platform-conditional text diverges early and costs the rest of the session.

`build-recorder.sh:234` supports `-DORGANISER_MACOS_IDENTITY`; the corpora were
simply not built with it. **So our corpus standing UNDERSTATES the port** by
however much platform-conditional text it renders, and any per-corpus
comparison against `sessions/` inherits the same bias.

**RE-RECORDED AND MEASURED 2026-09-09 — IT IS +51 POINTS AND +3 SESSIONS, NOT
~1,180 (`docs/analysis/PLATFORM-RERECORD-2026-09-09.md`).** The whole 690-session
train corpus was regenerated with `-DORGANISER_MACOS_IDENTITY`. Unix 102,164 /
122,106 with 381 passing; MacOS 102,215 / 122,106 with 384 passing. Patch 008's
own header ("+50 step points and +3 sessions") was right to one point; the
"~1,180 points / 16 sessions" above was an UPPER BOUND that reads like a
measurement, and it is the number that got quoted. **All 690 session names and
the 122,106 total are IDENTICAL across the two corpora** — the identity changes
rendered TEXT, not step counts or the RNG stream — so they compare
session-for-session.

**AND THE APPLE MESSAGE IS NOT THE DOMINANT SITE.** Decomposed by name:
`PORT_ID`'s `#version` line **+45 over 26 sessions**; the apple message **+9
over 7**; `bannerc_string()`'s chargen splash **0 over 145** — 21% of the
corpus — because `frozen/ps_test_runner.mjs:75` canonicalises the banner. **145
session files differ; ~33 carry a scored difference; 3 change a verdict.** Six
of the seven apple sessions gain one or two points and keep failing: the
platform text was never their binding constraint. That is why the queue row that
priced this class at 1,140 RECOVERABLE points was wrong by two orders of
magnitude — recoverable points assume every later frame follows from the first
fix, and here they do not.

**BOTH BASELINES ARE RE-DERIVED ON THE MACOS CORPUS.** The corpus reference is
102,215 / 122,106 with 384 passing. `train-canary-baseline.json` is 6,290 /
6,663 with 21 passing on `train-canary-macos` (same 41 names, same total, so the
ratchet is like-for-like). **`train-canary.sh` now reads its corpus FROM the
baseline instead of hardcoding it** — a baseline and the corpus it was measured
on are ONE fact, and a gate holding the new baseline against the old corpus
reports a 3-point regression that does not exist.

`tools/lib/platform-identity-guard.mjs` detects the class mechanically (a
platform-token diff plus a preprocessor guard-chain walk) and keeps it visible
in a queue while excluding it from dispatch packets. **Run it before believing
any high-value render row**, and prefer rebuilding a corpus with the MacOS
identity over porting to what the corpus says.

**A KNOWN-PASSING CORPUS IS A FALSE-FIRE DETECTOR.**
`corpus-generated/v5/probe-control-markers` is the organiser's own 44 games
re-recorded through our recorder; its 37 passing sessions make any fire provably
false. This found 14 broken tools, 8 double-digit offenders all on the legacy
replay.

**A TOOL CAN EXIST, BE DARK, AND BE WRONG.** `switch-label-coverage-lint` had a
purpose line verbatim matching its commission, sat DARK, and scored **0 of 5** on
known ground truth until extended. **Presence is not coverage.** SHELF-FIRST is
still right — run `node tools/shelf-census.mjs --grep "<what you were about to
build>"` BEFORE commissioning anything (766 tools; this repo has repeatedly
rebuilt one that existed) — but running it is not the end of the check.

**NEVER USE `git stash` IN THIS REPO. THE STASH IS SHARED ACROSS EVERY
WORKTREE, AND WE RUN AGENTS CONCURRENTLY.** Measured 2026-09-06, twice in one
hour, in both directions. One agent stashed its debug instrumentation; its
`git stash pop` returned a DIFFERENT entry — eight files of another agent's
work-in-progress (`js/polyself.js`, `js/sit.js`, `js/display.js`, …) — into a
tree where it did not belong. The second agent then popped the first's debug
hooks. Neither `pop` failed, nothing warned, and each agent silently acquired
edits it had never made. Both happened to notice and preserve the other's work
(`/home/researcher/RECOVERED-stash-popped-by-mistake-2026-09-06.patch`, and a
re-stash), so nothing was lost — **that was luck, not a safety property.**
The failure mode is silent contamination of a diff, which is the worst
possible shape here: an agent commits someone else's half-finished edits under
its own C-faithfulness claim, and the floor may well still pass.

**Use `git diff > /some/file.patch` then `git checkout -- <paths>`**, and
`git apply` to restore. It is per-worktree, explicit, and inspectable. This
applies to instrumentation you intend to revert, which is the case that keeps
reaching for stash.

**A SPARSE CHECKOUT CAN EMPTY THIS REPO AND `git status` WILL SAY IT IS
CLEAN — measured 2026-09-07, and it cost a supervisor two wrong diagnoses.**
An agent that ran out of disk shrank its checkout with
`git sparse-checkout set js tools …` from a shell whose cwd resolved to the
MAIN repo. Result: **3,071 tracked files gone from disk** — all of `frozen/`,
all of `sessions/`, all of `docs/`, `.teleport/repo-metadata.json`, most of
`tasks/` and `nethack-c/` — while `git status` reported **no deletions at
all**, because sparse checkout sets the skip-worktree bit (`git ls-files -v`
shows `S`) and skip-worktree tells git to ignore the working tree for those
paths.

The visible symptom is not "files are missing". It is a tool failing on a path
that git swears is present: `bash: frozen/score.sh: No such file or directory`
while `git cat-file -e HEAD:frozen/score.sh` succeeds and `git status` is
clean. **`git checkout -- <path>` silently does NOTHING on such a file** — it
returns 0 and restores nothing, because the skip-worktree bit wins. Two
recovery attempts read as successful and changed nothing.

Diagnose with `git config core.sparseCheckout` and `git sparse-checkout list`
BEFORE concluding anything was deleted. **Nothing was lost in this incident;
the object store was intact the whole time** and `git sparse-checkout disable`
restored all 3,071 files in seconds. My first reading — "the frozen directory
has been deleted" — and my second — "3,071 files lost to the disk-full event"
— were both wrong.

`mkwt.sh` makes porter worktrees sparse on purpose (~360 MB rather than
~5 GB), which is why the command is reached for. **Run it against a NEW
worktree path, never from the main checkout**, and prefer
`git -C <worktree> sparse-checkout` over relying on cwd.

**THE SAME PROPERTY HAS A SECOND, EXPENSIVE SYMPTOM: `git diff HEAD` IN A
SPARSE WORKTREE RENDERS EVERY EXCLUDED PATH AS A DELETED FILE.** Measured the
same day: a cleanup script archiving uncommitted work before removing a porter
worktree used a bare `git diff HEAD` and wrote **ten 5.1 GB patches — 9,798
phantom `deleted file mode` entries each, 41 GB total — containing no real
work**, which pushed /home back to 93% full. The safety mechanism became the
thing consuming the disk it protected.

Note `git status --porcelain` DOES respect skip-worktree, which is why the
dirty-detection was right while the diff was wrong. **Take the paths from
`status` and diff only those** (`git diff HEAD -- $mods`). Same fix shape
wherever you diff a worktree you did not create yourself.

**A GIT WORKTREE SILENTLY CHANGES TOOL OUTPUT — treat this as a class.** Three
separate instances on 2026-09-01: a missing `nethack-c-v5/upstream` submodule
makes `message-site-index` return EMPTY behind a swallowing catch so every
topline reads `UNMATCHED`; a missing `node_modules` changes `js-binding-audit`
counts (a supervisor published a false finding from this and retracted it); and
a worktree path 45 chars longer makes `c-branch-coverage` report **0.10%**
instead of 14.70%, visible only in a stderr spawned with `stdio: ignore`. **Run
`node tools/fleet/lane-health-preflight.mjs` first, and re-run a tool's own
committed control baseline before believing a number.**

**A 0/44 SCORE IS AN ENVIRONMENT FAULT UNTIL PROVEN OTHERWISE — MEASURED
2026-09-06, AND IT COST A SESSION.** `js/` uses import attributes
(`import x from './y.json' with { type: 'json' }`, 28 files), which require
**node >= 22**. `frozen/score.sh` ends in `exec node`, so when bare `node` on
PATH is v18 the scorer reports **0 of 44 passing, every session
`Fatal: Unexpected token 'with'`** — which reads as a total regression of the
whole port. It is not; it is the interpreter. The repo ships its own
`./node22/bin/node` (v22.18.0) and `/usr/bin/node` is v18.19.1.

**AND THE SYNTAX GATE CANNOT SEE IT, WHICH IS WHY IT SURVIVED REVIEW.**
`node --check foo.js` parses the file as a sloppy-mode SCRIPT, where `with` is
a legal statement; the ESM load that the scorer actually performs is what
fails. A subagent verified "`node --check`: 37 files OK" and reported
FLOOR: PASS on a tree the real scorer scored 0/44. **Use
`node --input-type=module --check < file.js`; a plain `node --check` on a `.js`
file is not a check of the thing we run.**

`tools/fleet/lane-health-preflight.mjs` ALREADY HOLDs on this with the exact
error text, and CLAUDE.md already told you to run it first. It was skipped.
**Run the preflight before believing any floor number** — this is the same
lesson as the worktree class above, and it has now fired twice.

**AND THE SAME LESSON AGAIN, THE OTHER WAY ROUND: A LOCAL 44/44 IS NOT A
LEADERBOARD 44/44. THE JUDGE GIVES `js/` NO FILESYSTEM (measured 2026-09-30).**
Upstream's README, "Rules", is explicit — *"no internet or filesystem or
threads"*, and *"your code runs in a Node child process with `--permission` and
a minimal `--allow-fs-read` whitelist"*. The port read `nethack-c/dat/*.lua`,
`data.base` and the help files off the host at runtime, and the LIVE FORK SAT
AT `public 0 / 11405` FOR NINETEEN DAYS while every gate in this repo was
green, because a dev box has `nethack-c/dat` sitting next to `js/`.

**THE FINGERPRINT IS `matched: 0` AGAINST A CORRECT TOTAL.** The judge's row
read `rng {matched: 0, total: 27158}` on all 44 — a whole-graph failure still
reports every denominator, so it reads like a port that is wrong EVERYWHERE
rather than one that NEVER RAN. Two-sided on the published tree:
`nethack-c/` present -> seed8000 PASS RNG 3130/3130; absent -> FAIL RNG
0/3130, Screen 0/23. The same cause killed the play page
(`Failed to load nhlib.lua`), so ONE defect read as two unrelated ones.

- **dat/ is in the module graph now** (`js/dat_bundle.js`, generated by
  `tools/gen-dat-bundle.mjs`, 155 files). `js/dat_source.js` serves CONTENT,
  never a path. Nothing in `js/` opens a file.
- **A bare `process` is an undeclared identifier in a BROWSER** and throws
  ReferenceError when its statement evaluates — that is a RUNTIME failure the
  load-time resolver cannot see. 165 `process.env.FF_*` trace gates (65
  unguarded) now read `ENV` from `js/hostenv.js`.
- **TWO GATES, and the static one is not sufficient alone** — a lint cannot
  see a read through a handle obtained some other way:
  `tools/no-host-fs-check.mjs` (168 findings pre-fix, 0 after) and
  `scripts/gates/sandbox-score.sh`, which scores a tree that PHYSICALLY LACKS
  `nethack-c/` (0/23 screens pre-fix, 11,405/11,405 after). Both are tier1
  section 15; both exit 4 rather than pass on a zero denominator.
- **READ THE JUDGE, DO NOT INFER IT.** `https://mazesofmenace.ai/leaderboard/
  data.json` carries, per fork, the per-session matched/total, `category`, and
  a `playability` block with the browser's own error text. It is the only
  instrument that sees the judge's environment, and nobody had looked at it.

**DO NOT REPLAY MULTIPLE SESSIONS IN ONE PROCESS.** `js/` carries module-level
state. on ONE FIXED tree (2026-09-05), 44 public in ONE process scored 9,259 where
forked-per-session scored the correct 11,391, and sliced 12 ways scored 11,381
— wrong by ten, the dangerous shape because it looks right. The three-way GAP
is the lesson; none of the three is a standing. Forking is also FASTER.

**A SHRINKING BOARD IS A HYPOTHESIS, NOT PROGRESS — AND ON 2026-09-06 IT WAS
A CRASH.** After the origin/main merge the post-wave census read **190
diverged records and 56 actionable, against 2,575 and 1,686 before**. That
reads like a very good day. It was `auto-replay-sweep` dying on record 0 with
a MODULE-LINK CRASH (`unhandledRejection: not yet ported: protects`) and
never measuring the rest. The autonomous wave loop then STOPPED with "the
plan chose no packet", because an under-reporting census starves the packet
queue. **A census is an instrument; apply the zero-denominator rule to it.
Compare `records_run` against the board's own size before reading any
`diverged` count as a delta.**

**AND "PRE-EXISTING" IS A MEASUREMENT, NOT AN IMPRESSION.** Two independent
agents reported that crash as pre-existing and identical on both sides. Both
had measured against `71bd5af67` — which is already POST-merge. Bisecting one
commit further back (`3c7c68326`, the commit before the merge) runs the same
sweep clean at `run=300 diverged=265`. **The merge introduced it**: upstream
added `magic_negation` / `mhitm_mgc_atk_negated`, which newly reach a
`protects()` stub in `js/mhitu.js:6996` whose whole body is a `throw`, and
which had sat unreached for as long as it existed. **Before accepting a
"pre-existing" verdict, check what base it was measured against — a base
taken after the suspect change cannot exonerate it.**

**AN UNAWAITED ASYNC CALL CONVERTS A ONE-RECORD FAILURE INTO A TOTAL ONE.**
The same site (`js/uhitm.js:2734`) calls an `async` function without
awaiting, so an internal `throw` becomes an unhandledRejection that kills the
sweep process rather than failing one record — and the next statement reads
the output object the callee had not yet written. Porting the stub fixes
today's crash; the missing `await` is what guarantees the next unported stub
does it again.

**MAP THE RETURN AT THE CALL SITE BEFORE YOU DELETE A FABRICATED WRITE — 63
HANDLERS ARE ARMED WITH THIS TRAP (measured 2026-09-07,
`docs/analysis/TRAIN-REGRESSION-2026-09-07.md`).** C sets `svc.context.move`
in exactly ONE place, `rhack()`'s tail (`cmd.c:3810-3822`), keyed off the
handler's return: net `move = (res & ECMD_TIME) ? 1 : 0`. **63 command
handlers in `js/` write `g.context.move` from inside their own body while
`js/cmd.js` DISCARDS their `ECMD_*` return** — `doapply`, `dozap`, `doread`,
`dokick`, `dothrow`, `dopray`, `dowield` and more. Each pair is stable only
because the two errors cancel.

`696347b67` correctly deleted seven such fabrications from `js/do_wear.js`
(`grep -c 'context.move' do_wear.c` = **0**, so they were invented). Nothing
then mapped the return, `context.move` stayed at the `1` from
`allmain.c:540`, and **every cancelled or no-op equip command spent a world
turn C does not spend** — costing the generated corpus **11,625 screen points
and 25 passing sessions**, undetected for four days. The fix was one helper at
the ten equip call sites in `rhack()`, not a revert: after it the same corpus
reads **+999 points and +6 sessions ABOVE its own 2026-09-01 baseline**.

So the ORDER is the rule: **map the return at the call site FIRST, then delete
the write.** Deleting first is C-faithful and still breaks the corpus, which
is Cardinal Rule 5's "the C reference exposed a coupled bug" in its purest
form — the faithful commit was right and must not be reverted.

**AND THIS ENTIRE CLASS IS INVISIBLE TO THE PUBLIC 44.** No public session
cancels an equip prompt, so `frozen/score.sh` sat unmoved at its then-current
11,391 / 43-of-44 throughout. Only the generated corpus sees it. That is the concrete argument
for the train gate: it is not a second opinion on the same thing, it is the
only instrument that sees a whole class of defect.

**The first-divergence signature to recognise it:** axis `RENDER-ONLY`, the
first miss on the command's own keystroke, and the only cell difference a PET
or monster one square further along than C. That is one extra turn consumed,
not a display bug. The RNG divergence appears a frame LATER and abstains as
cascade, so the RNG axis will point you at the wrong function.

**A TOOL ROW IS A LOCATION, NOT A CAUSE.** The most frequent error in this
project's history. An axis is a location; a cluster name is a description. "JS
refuses where C acts" is a fact about two strings, not a diagnosis.

**PROVE A FAULT IS REACHED BEFORE READING ANY VERDICT ABOUT IT.** Three
recipes, and you need the right one: score-delta for CLEAN sessions; the LEAF
STREAM for already-diverging ones (there, "the score did not move" is NOT
evidence of unreachability); V8 coverage for non-drawing code.

**NEVER `git checkout <branch> -- <file>` FROM A BRANCH THAT PREDATES A LANDING
IN THAT FILE.** Doing so to apply a 3-line import fix nearly reverted a
780-line port; caught by reading the diffstat before committing.

**Gate 0 — Instrument-First (FIRM, ENFORCED).** You may NOT debug a
first-divergence whose root subsystem has no per-turn / per-function
ground-truth instrument (or whose instrument is known-unreliable on the relevant
path). Building or extending that instrument — a leaf-for-leaf-vs-C diff,
validated to show ZERO divergence on a PASS canary — is the FIRST task, before
any porting. The gate is mechanical:
```
node tools/reviewer/instrument-first-check.mjs --session <s>      # derive subsystem, check
node tools/reviewer/instrument-first-check.mjs --subsystem <name> # exit 1 if no instrument
```
exit 1 when the subsystem is not in `tools/lib/subsystem-instruments.mjs`; exit
2 when a registered entry points at a fake/empty instrument. **Do NOT fix a
missing owner by adding a `cFiles` entry** — `cFiles` is ALSO the first-match
ROUTING key, and declaring one has twice been measured to route real points at
an instrument that cannot certify them. **Standard diagnosis entrypoints:**
`node tools/first-divergence.mjs <session>` and
`node tools/missing-command.mjs <session>`. Full spec: `docs/GATES.md` "Gate 0".

### RANK BY MEASUREMENT — sixteen discarded proxies

Every one was plausible when adopted. **Cite by NUMBER against this list.**

```
 #1  closest to passing            #9   one-C-site-many-witnesses
 #2  segment residual              #10  correlation-with-an-admission
 #3  0-aligned C sites             #11  reach (RANKS and VETOES; does not PRICE)
 #4  witness count                 #12  absence-claim-frontier top-N
 #5  ACTIONABLE rank               #13  a flat session distribution
 #6  pointsAtStake                 #14  an instrument's unique-divergence count
 #7  stand-in severity             #15  a session count that is ONE TEMPLATE reseeded
 #8  halt-forfeit points           #16  a transfer ratio between exams at different commits
 #17 a decay ratio over unequal-sized rounds
```

**#1 RESURRECTED ITSELF BY HABIT** under partial credit — nobody re-adopted it,
the work simply drifted back onto it because a session crossing into 100% feels
like progress. Sealed's sub-50% bands sat FROZEN across six sittings while its
100% band climbed. **A discarded proxy does not stay discarded**; re-check the
ranking you are actually using, not the one you would name if asked.

**#15 (2026-09-01)** — train's 688 sessions are **173 templates**; the broadest
non-MAP render-first "cluster" in the corpus was ONE TEMPLATE RESEEDED TEN
TIMES. Carry a TEMPLATE count beside every session count.

**#16 (2026-09-01)** — see the archived sealed block above.

**#17 (2026-09-02)** — I read a coverage trajectory's rounds (+8,798 / +6,021 /
+3,938), computed ratios x0.68 and x0.65, and reported that the hand-authored-arm
operator asymptotes at ~56%, twenty points below the goal. **Those rounds held 4,
3, 2 and 2 arms.** Per arm the yields are 2,466 / 2,933 / 3,010 / 1,969 — up, up,
then down once. A LINEAR fit (2,644 br/arm, R^2 0.9977) beats every saturating
model, all of which run their decay parameter to the search boundary; pinning
56.2% costs 19x the SSE. Leave-one-out then INVERTED the sign — Spearman(addition
order, LOO) = **+0.636, p 0.037**, later arms carrying LARGER private
contributions — and re-ordering the same 11 arms leaves the total invariant while
making the same method report "the operator accelerates". A RANDOM order decays
faster than what was observed. **The statistic measured the order the work was
done in, not the operator.** Before fitting any decay, divide by the unit that
actually varied and ask what a random re-ordering would produce.

**The rule that survives: rank only on deltas measured against
`frozen/score.sh`.** Two traps that each cost multiple sessions: **check the
AXIS before chasing the root** (`render-root-differ` reports `RENDER-ONLY` vs
`RNG-FIRST`, and the first SCREEN miss is often far earlier than the first RNG
divergence); and **a halt's "forfeited points" is not the prize** — three halted
sessions "worth 710" were worth +3.

**Corpus comparisons need a SESSION bootstrap**: n≈100 gives a 95% band of
±13pp, n≈300 gives ±7pp. No comparison below a few hundred sessions resolves a
10-point effect. Report an interval; a bare percentage on n=60 is not a
measurement.

### The ranking and provenance instruments — run these before choosing work

- `node tools/step-point-frontier.mjs --top 20` — sessions by RECOVERABLE step
  points, TRUNCATED vs DIVERGED. Reproduces `frozen/score.sh` exactly.
- `node tools/c-reach-probe.mjs --corpus <dir> <file.c>|--fn <fn>` — the REACH
  column that belongs in front of every ranked port list. Read its printed
  caveats: it bounds RNG-DRAWING code only, so a C function that runs without
  drawing is INVISIBLE, and a zero is ABSENCE only where the body draws
  unconditionally (124 of 4,805 bodies).
- `node tools/recorder-provenance.mjs --residual ...` — a row on a frame OUR
  recorder emits and the organiser's does not is UNWINNABLE BY CONSTRUCTION.
- `node tools/signature-base-rate.mjs` — a THREE-WAY base rate
  (`MATCHED / OPENING / INSIDE`). Only MATCHED falsifies a row; the two-way
  reading KILLS REAL ROWS and would have shipped five non-defects in one wave.
- `node tools/oracle-board.mjs <session> --md` — every `<session>`-scoped oracle
  in parallel, whenever a session is stuck. Read every panel before
  hypothesising.
- `node tools/instrument-fitness.mjs` — mutation-tests the instrument shelf
  against `js/`. Kill rate 93.4% on the RNG axis; the render-axis oracle diffs
  MUTANT-TREE against PRISTINE-TREE, a question no other instrument here can
  ask.

An instrument becomes auto-run by documenting a `<session>` usage line **in the
first 60 lines of the file** — `session-oracle-battery.mjs:97` greps only
`slice(0, 60)`, so a usage line below it ships the tool DARK. **Verify with
`node tools/oracle-board.mjs <a-session>`; do not assume discovery.**

## Where to Read Next

If you are an agent:
- Your role's skill at `.claude/skills/<role>/SKILL.md` is your charter.
- `docs/CARDINAL_RULES.md` is the non-negotiables in detail.
- `docs/TOOLING_PHILOSOPHY.md` is the durable lessons on when to build vs.
  port — read before deciding whether to spawn another porter or invest in
  a tool.
- The other docs in `docs/` are reference material, read as needed.

If you are a human contributor:
- `README.md` for the human-facing overview.
- `docs/ARCHITECTURE.md` for the system design.
- `tools/orchestrator/README.md` for how to start, stop, and observe the fleet.

