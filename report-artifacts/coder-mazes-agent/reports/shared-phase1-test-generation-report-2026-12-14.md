# Phase I test generation: what worked, what didn't

*Written 2026-12-14 from the project constitution (`teleport-contest/CLAUDE.md`), the analysis docs under `teleport-contest/docs/`, the held-out release ledger (`tools/reviewer/heldout-ledger.json`), the efficacy evidence package in `mine/report/efficacy/`, the October and November handoffs, and the project memory notes. Nothing was re-run for this report. Every number below is a dated reading of a named corpus, tree or release. None of them describes the present. The companion report, `phase2-process-report-2026-12-14.md`, covers the Phase II package process. This report covers Phase I only, and mainly its tests.*

---

## 1. Executive summary

Phase I ran from about May to 2026-11-29. It scored a JS port of NetHack 5.0.0 by per-step screen matching against C recordings: 44 public sessions plus a held-out set we could not see. The held-out set had 44 sessions (11,265 points) until 2026-10-26, then 56 (13,126 points). We finished at **13,123 of 13,126, with 55 of 56 held-out sessions passing**, and became a Phase II finalist. The public set had read 11,405/11,405 (44/44) since late September.

Almost everything we did to the port was driven by sessions we generated, recorded and scored ourselves. Over the phase we built at least a dozen distinct ways of making tests. The main lessons:

1. **Local coverage did not predict the held-out score. Distribution match did.** On 2026-09-30 the tree scored 100% public and 99.9% on 688 generated train sessions, yet only **57.6% of held-out** (6,490/11,265, 16/44 passing). The biggest held-out gains came from organiser-shaped tests: the organiser's own unseen 3.7 scenarios converted to 5.0 (+1,940, then +1,006), and variants built with the organiser's own editing recipe (+619). Coverage-directed corpora that reached far more C code moved held-out +167 once and then +0.
2. **Every generation method saturated fast against the judge.** The pattern repeated about six times: a large first release-level gain, then +3, +1, +0. Organiser-edit variants went +619 → +3 → +1. Coverage-pool porting went +167 → +0 → +0. The RNG-oracle hunt went +535 → +0 → +0. Dark-coverage authoring went +11 → +0. A method's first held-out reading says little about its second.
3. **Generating tests is cheap; trusting them is expensive.** Our recordings lied in many ways:
   - The recorder was built as Unix while the contest is macOS.
   - The datetime pin followed the wall clock's DST flag.
   - Our Linux box has no `/usr/bin/compress`, so bones saves raised an extra `--More--`.
   - The rc path leaked into option-error text.
   - Linux glibc's regex, qsort and malloc differ from macOS.
   - Our Mac kit decoded frames as latin-1.

   36 of 38 "parked" sessions that several models had failed on turned out to be recorder artifacts, not port bugs. One change that our own Mac kit "validated" cost **585 held-out points** while public stayed perfect.
4. **The instruments that measured tests were as fallible as the tests.** Sixteen instruments and one gate passed on a zero denominator (`0/0 … CLEAN`). Per-function novelty was a biased proxy (rho 0.62 against the exact union). Seventeen ranking proxies were discarded in turn. The project's most durable output is a set of validity rules, summarised in §5:
   - prove the denominator is non-zero;
   - run a known-passing corpus as a false-fire detector;
   - re-measure rather than add marginals;
   - bootstrap over sessions;
   - pin the recorder platform;
   - keep a sealed half that no porter ever sees.
5. **What did transfer had one thing in common: the test certified a real divergence in a situation the judge actually plays.** Organiser scenarios and recipe variants guarantee the situation. Reference-port filtering certifies that a divergence is our bug, though not that the judge plays it. Startup and rc-option scenarios hit the first steps of held-out games. Each of these moved the judge. Tests that only added coverage, reseeded public templates, or fixed bugs in situations the judge never plays did not.

---

## 2. Timeline of test-generation approaches

The judge's held-out reading only exists from 2026-09-30, when the ledger starts. Before that the live fork read **public 0/11,405 for nineteen days**: `js/` read `nethack-c/dat` from the host filesystem, and the judge's sandbox does not have it. Every local gate stayed green throughout. So for methods used before October, "moved held-out?" can only be answered indirectly.

| # | Approach | Active | What it was | Dated measured yield | Held-out movement |
|---|---|---|---|---|---|
| 1 | Public corpus | throughout | Organiser's 44 recorded 5.0 sessions | 29.29% branch coverage of the scored C (09-01); 11,405/11,405 from late Sept | baseline only; 100% public coexisted with 57.6% held-out |
| 2 | Train/sealed generated corpora | 08-24 → 10-01 | Template reseeding: 688 train sessions = 173 templates (the 44 public plus 129 pairwise recombinations), gen-seed 11; sealed ~300 at gen-seed 97 | +4.06 coverage pp over public; +91 PRNG-drawing functions (421 vs 359) | the "set A" release (public-template reseeds, +1,500 local screens) read held-out **+0**; clean train→sealed window read +602 → +6 |
| 3 | Coverage-directed hand-authored arms | 09-01 → 09-14 | One wizard-mode program per uncovered C file (`itemuse`, `lockbox`, `dbridge`, `pray`, 20-arm wave …) | **90–92 branches per session** for the first 8 sessions; saturates at 8–12; union 29.29% → 67.6% by 09-03 | pre-ledger; its coverage-pool porting later read **+167** (10-09), then +0, +0 |
| 4 | Cluster reseeding | 09-02 → 09-03 | Existing arms at fresh seeds on the 128-CPU cluster | **2.44 br/session** (wave D); 3.19 when scheduled by saturation curve (wave E) | none attributable |
| 5 | Directed/tape mutation | 09-03 → 09-14 | GREYONE-style taint plus decision-tape mutation, then "layered" structured operators | directed 15.5 vs blind 17.8 br/session (n=312 each); 960 local edits → 6 novel branches | none; closed |
| 6 | Fork-server fuzzing | 09-23 → 09-24 | 20 ms/child fork server, exact-union fastscore, blind wizard vocabulary, Go-Explore | ~7,800 union-new branch identities over two folds, then plateau at 64 CPU-h; Go-Explore +8% (bar was +25%) | none attributable; union reached 76.88% |
| 7 | Capture-replay per-function records | 08 → 09-10 | `--wrap` trampolines record (state, args, RNG, return) per C function; JS replays each record | 09-05: actionable diverged records 842 → 213 in one day, 49 ports; but 08-05 replay agreement on known-correct JS was only 58.5% | pre-ledger; public floor unmoved |
| 8 | Organiser scenario corpora | 10-01 → 10-03 | scenario-v0 = the organiser's 39 unseen 3.7 scenarios converted to 5.0; OEV = held-out-dungeon tours rebuilt with the organiser's own edit recipe | v0 train 67.6% → 100% | **+1,940, +1,006, +619**, then +3, +1 |
| 8b | Self-authored scenario rounds | 10-01 → 10-18 | scenario-v1 (60), SV2 (157), SV5 startup (119), SV7 changed features (235), SV8–SV20 | SV2 119 → 156/157; SV7 176 → 230/235 | v1 **−20**, then 0; SV2 +0; **startup SV5 +79**; SV7 +0; SV11–20 +5 |
| 9 | RNG-oracle hunts against other ports | 10-20 → 11-02 | Score generated sessions on our tree and three leading ports run as black boxes; fix divergences the leaders don't share | HV: 186/189 reference-passed failures fixed; components 85.0% → 93.4%; recipe genre 3,035 → 4,395/6,118; RNG-hunt sweep over 10,951 failures found an 840-session rc-error class | HV **+2**; components +0; recipe genre **+128** (corrected); RNG hunt **+535**, then +0, +0, +0 |
| 10 | Static-gap audit packets | 10-27 → 11-12 | One packet per C function, listing the messages and call edges that C has and our JS lacks | gameplay messages missing 377 → 225 → 48; edges 1,052 → 969 → 393 | **+5**, then 0 |
| 10b | Dark-coverage authoring | 10-28 → 11-03 | Authors aim 3 scenarios per C file at never-executed branch sides | dk1: 21 validated outcomes/session vs 0.03 for exploration; dk23–27 ~0.1pp each | **+11**, then 0 |
| 11 | Differential fuzzing (difffuzz, cfz) | 11-10 → 11-29 | Cause signatures, ddmin minimisation, reference-port reconfirmation | pilot 145 signatures / 116 reference-passed; cfz 374 minimised, 295 reference-passed | none measurable; plateau at 13,123 from 11-19 |
| 12 | Mac oracle recordings | 09-08; 11-08 → 11-29 | macOS-identity rebuild of the recorder; real Intel and M2 Macs running the organiser's recorder | re-record +51 pts / +3 sessions on 690 train; 529-scenario Mac batch, 104 Mac-vs-Linux differences | own-kit encoding change **−585**; its revert +618; organiser-decoder fix +0 |
| 13 | Function validation packages + FAST/FULL suite | 11-13 → 11-29 | Line-by-line C audits with named branch witnesses and JS mutation closure; curated regression suite | FULL suite kills 117/150 fresh mutants vs public's 41/150 | release-level **+189** (11-18/19), cause not isolated |

The sections below tell this story in order.

### 2.1 The public corpus and its ceiling

For most of the phase the public 44 were the whole test oracle. They were good enough to bring the port to full public parity, but they covered only **29.29% of the scored C's branches** (measured 2026-09-01 against a pinned denominator of 160,590 branches). A Chao2 estimate put the public-like population at ~521 drawing functions against 359 observed, still rising at k=44. That justified generating tests. It did not tell us which tests to generate.

### 2.2 Train/sealed: template reseeding

The first generated corpus reseeded public templates. Its design was sound in one respect: a **sealed** half (gen-seed 97) that no porter brief could name, quote or diagnose, enforced by a loader guard. The guard had a hole until 2026-08-30, when an explicit sealed path came back unchanged. Train/sealed hygiene worked as a *fitting tripwire*. As a held-out forecast it did not work: the two halves came from the same generator applied to the same 44 games. Eventually the arithmetic was written down. Train was 122,600 points and the contest held-out 11,265. At ~0.70 transfer, one train point was worth about **0.064 contest points**. A fit of sealed loss against train loss across 13 exams asymptoted at 79.6%. The 2026-09-30 judge reading (57.6%) confirmed it bluntly.

### 2.3 Coverage-directed hand-authored arms (the "operator table")

On 2026-09-01 the user made 90% branch coverage the steering goal. The best-measured result of that period is the operator table (measured 2026-09-03, branches per recorded session against a stated base):

| Operator | Branches / session |
|---|---|
| New hand-authored arm, first 8 sessions | 90–92 |
| `newsymvis` tail at n=24 (an arm that crosses states) | ~40 |
| Blind tape mutation | 17.8 |
| Conformance-directed tape mutation | 15.5 |
| Cluster reseed, arms alone | 3.93 |
| Cluster reseed onto full union | 2.44 |

Authoring a new program aimed at a specific uncovered C file was **~37× more productive per session** than reseeding. The cluster's 2.44 matched an independently measured 2.4 plateau, which is the best validation either number got. Program choice dominated session count. On 6,974 cluster sessions, `statecrossexcavate` bought 51,975 branches from 150 sessions, while `smoke` bought 22,872 from 499. The union went from 29.29% (public) to 67.6% in three days, and fork-server fuzzing later took it to 76.88%.

The first reach-directed arm (`itemuse`) reached 22 PRNG-drawing C functions no earlier session had, 14 of them with no JS counterpart. It produced *porting work*; whether it produced *points* is a separate question, taken up in §4.

### 2.4 Reseeding and mutation at scale

Two attempts to substitute CPU for authoring were measured and closed.

- **Cluster reseeding.** 3,008 extra sessions of existing programs bought 7,351 branches, 2.4 per session. A single new program bought 2,237 branches from 43 sessions, 52 per session. Breadth-first CPU reaches each program's plateau quickly; only a new program raises it.
- **Directed mutation.** Taint inference did not steer: within-slot agreement was only 1.82× between-slot. Acting on that signal bought less than blind mutation. The transferable reason is that **a tape slot is not an input byte**: resampling one changes how many keys the program emits, so the game diverges wholesale (3,000–5,000 branch differences per mutant). The follow-up layered operators confirmed a structural tension. An edit that changes world state cascades and cannot be attributed. An edit that does not cascade cannot reach new code.

### 2.5 Fork-server fuzzing

Cheap return changed the picture briefly (2026-09-23/24). A fork server ran children at ~20 ms against ~4.4 s for a replay. Combined with exact-union scoring, blind sampling over the wizard-mode vocabulary found ~7,800 union-new identities and then plateaued at 64 CPU-hours, 60% of it in the first 8. Go-Explore beat it by only 8% against a pre-registered 25% bar. This round also reset the coverage ceiling. A residue map of union v3 found 58% of the uncovered gameplay branches unreachable at their site (macro invariance) and estimated the ceiling at **87.4% [85.9–89.0]**, below the 90% goal.

### 2.6 Capture-replay per-function records

Capture-replay was the most elaborate test instrument of the phase. Link-time trampolines recorded each C function's inputs, RNG draws and outputs, and the JS function was replayed against them. It made porting throughput spectacular (842 → 213 actionable records and 49 ports on 2026-09-05). It also needed nine schema batches in a day because the captures were incomplete; for example, the `fmon` snapshot filtered out exactly the dead monsters a keystone was about. Its 2026-08-05 health check is the cautionary number: 92% of functions captured, but only **58.5% replay agreement on JS known to be correct**.

### 2.7 Organiser-shaped scenarios: the one big lever

On 2026-10-01 we converted the organiser's 39 *unseen* 3.7 scenarios (`sessions-v0/` minus the 25 that are public in 5.0) using the organiser's own conversion recipe. That recipe had been validated byte-exact on 17 of 25 shared scenarios. We then re-recorded the result under 5.0 and split it 21/18 into train and sealed halves. Porting the train half to 100% moved the judge **+1,940** (6,624 → 8,564, 16 → 23 passing). The same work moved our own sealed half only +89 of a 1,081-screen gap. The organiser's unseen scenarios were evidently close to the held-out set itself, and our sealed half was a weak proxy for it. Unsealing and finishing the sealed half added **+1,006**. Rebuilding the organiser's held-out-dungeon tours with the organiser's own edit recipe (OEV) added **+619**. Further OEV rounds read +3 and +1, and fresh variant batches passed first try at 59.6% → 73.5% → 87.4%. The recipe had been learned.

Our self-authored organiser-*style* scenarios were a control we did not intend. scenario-v1 (60 hand-authored, all passing) read **−20**, then 0. SV2 (157) and SV7 (235) read +0. The exception was SV5: 119 short **startup** scenarios covering chargen, pick-for-me, invalid and misspelled rc options, and long names. It found 36 failures, 33 of them within 30 steps and 9 at step 0, and the release built on it moved held-out **+79** after three flat releases. Startup was where the frozen held-out sessions diverged, which is why no downstream fix had moved them.

### 2.8 RNG-oracle hunts against other ports

From 2026-10-20 we ran leading competitors' public ports in a sandbox as **black-box differential filters**. We never read or copied their code. A session where our RNG diverges but a reference port matches C completely is a certified bug of ours. The first uses certified fixability without moving the judge:

- HV reseeds of public games: 186/189 fixed, judge **+2**.
- Component parity: we-fail/they-pass 32 → 6, judge **+0**.
- Option sweeps: gap 168 → ~57, judge **+0**.

Running a leader's published recipe genre (6,118 scenarios; ours 3,035 → 4,395 passing) coincided with a raw +1,645. That reading was **mostly an artifact**: the held-out set grew from 44 to 56 sessions on that day. Re-scored on the 56, the code-associated gain was **+128 and +3 passing**.

The focused RNG hunt (10-29/30, `mine/rkg`) generated valid-option and date/seed variants and ranked divergent C sites by how many distinct base scenarios they appeared in. Its initial sweep of 10,951 failed sessions found an 840-session rc-file-error class. The next release read **+535** (12,087 → 12,622; held-out rngPct 95.39 → 97.39). That was the largest gain since early October. The next three releases read +0 with rngPct *bit-identical*, so the gain came from a few specific fixes, most plausibly the rc-error class. That attribution was never bisected.

### 2.9 Static-gap audit packets and dark-coverage authoring

On 2026-10-27 the steering goal moved again, to corpus-independent static gaps: messages C prints that `js/` never prints, and calls C makes that `js/` never makes. One packet per C function, with no diagnosis step. The argument was strong: a missing message is a defect whether or not any recorded session reaches it, and the organiser's post showed a leader's missing-message count falling alongside its held-out climb. The counts fell fast (messages 377 → 48, edges 1,052 → 393), partly through false-positive exclusions. The judge read **+5, then 0**.

Dark-coverage authoring had an AI author write scenarios aimed at never-executed branch sides, one C file per theme. It produced validated coverage efficiently (21 outcomes per session against 0.03 for exploration variants). The judge read **+11, then 0**, and the chain was stopped on 11-03 at ~0.1pp per round.

### 2.10 Differential fuzzing, validation packages and the plateau

In November the test machinery became rigorous:

- **Differential fuzzer.** Cause signatures, ddmin and reference reconfirmation. Pilot: 145 signatures, 116 reference-passed. Note that 530 of its 1,308 pilot divergences were config-path artifacts.
- **Function validation packages.** A line-by-line C audit, named branch witnesses and JS mutation closure for each function.
- **Curated FAST/FULL regression suite.** Selected by block coverage and recorded mutant kills. FULL killed 117/150 fresh mutants against public's 41/150.

The package-heavy releases of 11-18/19 moved held-out **+189** (12,934 → 13,123). After that the judge sat at 13,123 to the end, including through cfz's 295 reference-passed minimised repros.

### 2.11 Mac oracle recordings

The platform axis cuts across the whole timeline:

- **September.** Every generated corpus was recorded with a Unix identity; the contest is macOS. A first-divergence queue ranked a Unix-only message (`Core dumped.` against `Must be a Macintosh!`) as its #1 row, worth "1,140 points". Re-recording all 690 train sessions as macOS measured **+51 points and +3 sessions**, not the ~1,180-point upper bound that had been quoted.
- **November.** Two real Macs ran our tasks. They falsified the allocator-LIFO hypothesis: 234 oil-theft cases matched Linux, and 360 repeated use-after-free recordings were stable apart from two exit races.
- **The one that hurt.** Our own Mac kit validated a UTF-8 move-encoding change, and the judge read **−585**. An external revert recovered it.
- **The last finding.** On 11-28 we ran the organiser's actual recorder script and found that it decodes frames as UTF-8, where our kit used latin-1. The fix was correct, and the judge did not move.

---

## 3. What worked

**Tests drawn from the judge's own distribution.** Organiser scenarios (+1,940, +1,006), organiser-recipe variants (+619) and startup/rc scenarios (+79) together account for about 3,640 of the ~5,100 code-associated points held-out gained between 09-30 and 11-29 (6,490 → 13,123, less the 1,517 that came from the 44 → 56 set expansion). The share would be higher if the +128 and +535 releases (leader recipe genre; rc-file errors found by the RNG hunt) were counted as distribution-matched too. Both releases mixed several strategies, so that attribution is association, not proof.

**Authoring beat volume on every axis we measured.** New hand-authored arms scored 90–92 branches per session against 2.44 for reseeding. Dark-coverage authoring scored 21 validated outcomes per session against 0.03 for exploration. A coverage program aimed at a C file's preconditions (`tools`: 50.4% of `apply.c` from 149 sessions) beat a broad recipe list aimed at the same file (`itemuse`: 21.7% from 493). The binding variable was **what the program aims at**, not the operator or the session count. A hand-authored control aimed where `tools` had already been scored exactly the reuse floor.

**Reference ports as fixability filters.** Black-box reference agreement turned "is this our bug or a recorder artifact?" from a diagnosis into a lookup. It cut wasted porting sharply and produced the RNG-hunt gain. It certified *fixability*, not *relevance* (see §4).

**Frequent releases as a regression instrument.** About 124 releases, one per judge window from mid-November, turned the judge into a held-out regression detector we could not otherwise have. The detections:

- the −585 UTF-8 regression, confirmed by revert;
- a −60 rebind regression, bisected to a named commit and repaired next release;
- a −4 topline regression, which public and the package sample both missed and the FULL suite caught.

**Session packets cut at the first divergence.** A failing generated session truncated 25 steps past its first divergence became the work unit. A prefix of a deterministic recording is itself a genuine C recording, and 2,261 of 2,270 such prefixes passed the frozen scorer. This made every failing test a self-contained, diagnosable packet, and the "prefix-verified" coverage metric (80,973 vs 70,120 strict, 10-05) gave partial credit honestly.

**Cheap infrastructure for fast feedback.** Fork server (213×), fastscore (~5 ms/child), 2× replay speed-up with 8,423/8,423 outputs identical, and parallel gate scoring (13 → 4 minutes per batch). None of these moved the judge directly. Each made a measurement affordable that would otherwise not have been taken.

---

## 4. What didn't work

**Falsified generation methods.**

- *Directed tape mutation*: 15.5 vs blind 17.8 br/session, and only 22 of 208 mutants moved their target at all.
- *Layered structured mutation*: 6 novel branches from 960 edits, against 825 from 13 hand-authored arms the same night.
- *Bandit scheduling over operators*: reuse operators differed by 7% while target choice was worth up to 95 br/session, and the 4-gram novelty proxy correlated at rho +0.014, p 0.836.
- *Go-Explore*: +8% against a 25% bar.
- *Hidden-state observers*: 583 valid probes, zero target defects.
- *UBSan/MSan sweeps*: 2,044 sessions, zero observable JS differences.

**Biased metrics.**

- *Per-function novelty* read kills on Go-Explore and zero on suffix fuzzing's only real result. It was biased, not merely noisy (up to 5× per corpus in both directions).
- *The conformance worklist's `uncovered` column* was inflated twice over: it compared against the best arm rather than the best of everything we owned, and it ignored macros. Of `newsym`'s uncovered branches, 77% were our own `show_glyph` instrumentation.
- *Raw coverage* overstated testability. 56.7% raw coverage was 42.8% *checkable*, meaning that forcing the branch the other way changes a recorded observable.
- *Parallel per-arm marginals*, measured on a fixed base, read like a running total. The union was 312 branches lower than the sum, and the published "standing" was once a partial union 4.3 points low.
- *A decay ratio across rounds of unequal size* "showed" arms asymptoting at 56%. Per arm the yield was linear (R² 0.998).
- *"Recoverable points"* on a queue row assume every later frame follows from the first fix. Sometimes they don't, as with the 1,140-point platform row that was really worth 51.

**False-green instruments.**

- Sixteen instruments and one gate printed `0/0 … CLEAN` on any corpus without event markers, which was every corpus we generated, because the recorder passed an empty event-log path by default.
- A census that crashed on record 0 reported "190 diverged" instead of 2,575, and the autonomous loop stopped for lack of work.
- `fmon-chain-diff` never abstained on a real session (a 9.8% false-lead rate). Its pinned positive control had *rotted green* once the fix it waited for landed.
- `node --check` reported OK on a tree the ESM scorer scored 0/44.
- The longest-running false green: every gate passed while the live fork scored public 0 for nineteen days, because the judge gives `js/` no filesystem.

**Recorder artifacts that made tests lie.** 36 of 38 parked sessions were unwinnable by construction:

- the missing bones compressor raised an extra `--More--`;
- the per-recording rc path appeared in option-error text.

The DST transition on 11-01 changed new recordings' clocks, and the rkg pass rate fell from ~1,450 to ~1,150 of 1,500 with no code change. A residual of the same bug surfaced six times, under six different queue signatures (shopkeeper names, glass-gem prices), and the dispatcher kept re-dispatching it. Linux glibc regex, qsort, malloc reuse and an arm64-only abort all produced "divergences" where `js/` correctly modelled the organiser's Mac. Platform-conditional text cost 16 sessions by construction in the Unix-built corpus. Porters had diagnosed the compressor case as "not my bug" more than 30 times before anyone aggregated their returns.

**Transfer failures.** The clearest are in the ledger:

- Set A (+1,500 local screens) moved the judge +0.
- Session packets on 134 failing contest-shaped sessions (+2,190 local screens, +29 passing) moved it +0, identical to 14 decimals.
- SV2 at 156/157 and SV7 at 230/235 moved it +0.
- Reference-certified HV fixes (186) moved it +2.
- Static gaps 377 → 48 moved it +5.
- The RNG hunt's later rounds moved it +0, and so did save/restore fixes, parked-session fixes and the cfz fuzzer.

All of these were real bugs, fixed faithfully, in situations the held-out games evidently do not play. After 10-12, our proxy corpora mostly no longer intersected the failing held-out sessions. We could not see those sessions, and the judge publishes per-session data only for the public 44.

---

## 5. Cross-cutting lessons about test validity

**Ground truth is the organiser's recorder on the organiser's platform, and nothing else.** Every intermediary we built eventually disagreed with it somewhere: the Unix build, the DST pin, the compressor path, latin-1 frame decode, our Mac kit's move encoding, and the scorer's skipping of empty frames. A test agrees with C only as far as its recorder agrees with the judge's. Platform-conditional behaviour belongs in the recorder fix, never in `js/`. "Fixing" `js/eat.js` to the Unix arm would have broken the public fixture.

**Measure the denominator, and pin it.** Coverage needed a pinned denominator: 160,590 branches derived mechanically from the binary's coverage map, later re-pinned to 160,846 with our own capture code shown separately. Without it the number drifts in the flattering direction. Held-out comparisons needed the same discipline: the 44 → 56 expansion turned +128 into an apparent +1,645. A board shrinking from 2,575 to 190 was a crash. Always compare `records_run` with the board size, and re-score the old release on the new set.

**Every instrument needs a positive and a negative control.**
- Negative control: a *known-passing corpus* (the organiser's 44 re-recorded through our recorder, 37 passing) makes any fire provably false, and it found 14 broken tools.
- Positive control: anything the corpus is *observed* doing must appear in the static set. Running that check exposed a 13.6% false-negative rate in the C census, fixed to 0.0%.
- Controls rot: the live control must be an injected mutation, not a session that a later fix may turn green.

**Platform identity is a test parameter, not an environment detail.** Record it in every manifest. Build the recorder with the organiser identity. Separate "Linux recorder artifact" from "port defect" before ranking. Native-hardware trials beat libc-source reasoning (allocator LIFO).

**Bootstrap over sessions and count templates.** Around n≈100 the 95% band is ±13pp; at n≈300 it is ±7pp. A session count drawn from one reseeded template is a sample of one: train's 688 sessions were 173 templates, and its broadest "cluster" was a single template reseeded ten times. Branch counts at n=12 swung ±10 from one early death.

**Train/sealed hygiene works as a tripwire, not a forecast.** The sealed rules (never brief, never diagnose, both floors gate every landing, sealed scored on a cadence) caught fitting. The scenario-v0 split measured transfer honestly: +89 sealed against +1,940 judge. But a sealed half drawn from our own generator cannot forecast a judge drawn from a different distribution. Only the judge measures the judge.

**Reproducibility is part of validity.** The asset is the recordings plus a manifest that can regenerate them. Eight board corpora that were never committed were lost with `/tmp`. A manifest with no generator hash was silently invalidated by an arm edit, so that 37 of 250 specs matched instead of 250.

---

## 6. Suggestions for future analyses

| Analysis | Question | Data it needs |
|---|---|---|
| Bisect the +535 | Was the RNG-hunt gain the rc-file-error class, as believed? | Releases `6ec07e8` and `92ba9f1`, the commit range between them, and a few re-judged releases with commit subsets reverted (Phase I judge windows are closed, so use a judge-equivalent local replica of the organiser recorder on Mac) |
| Bisect the +189 and +259 | Which package and display fixes moved held-out on 11-07 and 11-18/19? | `release_commit_members.csv` in the efficacy package; the same replica approach |
| Distribution distance | Can a cheap statistic of a corpus (command mix, rc options, startup path, depth, segment count) predict held-out transfer before release? | Per-corpus feature vectors for public, train, scenario-v0, OEV, SV*, HV, rkg and dk; the 27 non-zero release deltas as labels; this is a small-n regression, so report intervals |
| Saturation curves per method | Is "large first gain, then zero" a property of the method or of the release cadence? | Ledger rows grouped by strategy; first-try pass rates per fresh batch (OEV2–4, SV rounds) as the leading indicator |
| Checkable vs raw coverage at the end | How much of the 76.88% union was ever checkable on contest channels? | Union-v3 bitmaps, checkable-branch mutation results, and the final tree's verified/prefix-verified sets |
| Recorder artifact census | What fraction of all failing generated sessions at the end were recorder artifacts? | `sp/platform-skip.txt`, `sp/recorder-artifact.txt`, porter RESULT diagnoses (aggregate "C shows X, organiser shows Y" lines), and the Mac-vs-Linux comparison in `mine/macbatch/compare.txt` |
| Test-suite power | Do the FAST/FULL suites still kill mutants on the Phase II tree, and what do they miss? | `mine/suite/` selection records, a fresh mutant sample on the current tree, and the known misses (`cde49dfb4`, the context.move class) |
| Phase II reuse | Which Phase I test corpora are worth carrying into Phase II's undo/Livesnap/extension tests? | Phase II base/livesnap failure lists and Phase I corpus manifests; check which corpora regenerate faithfully today |

---

## 7. Caveats

- **Attribution is release-level.** Releases bundled many strategies and hundreds of commits. Only three movements (−585/+618, −60/+60, −4/+4) have a documented intervention or bisect. Everything else in the held-out column is an association, as the efficacy package's ATTRIBUTION table states.
- **The held-out set changed size.** Readings before 2026-10-26 are out of 11,265 (44 sessions); later ones are out of 13,126 (56). Deltas across that date are only valid after re-scoring the old release on the 56.
- **Two unexplained alternations** (12,930/12,918/12,930 on a repeated dev label, 11-11) remain unresolved. They should not be read as judge nondeterminism without the release-payload evidence.
- **Coverage figures come from several bases.** These include the 160,590 vs 160,846 denominator, primary vs capture-excluded basis, and union vs per-corpus. All are dated readings, and several were later corrected in the source documents (ceiling 95.17% → 87.4%; standing 58.67% → 62.99% on a complete union).
- **Pre-October methods have no held-out reading.** The judge ledger starts on 09-30, and before that the live fork scored public 0 because of the filesystem fault. Their transfer can only be judged by later releases that ported their failures.
- **Competitor ports were used only as sandboxed black-box oracles.** This report draws on campaign summaries, not on their code.
- **This report re-ran nothing.** It relies on documents that themselves record later corrections. Where a source and a later correction disagree, I have used the correction and said so.
