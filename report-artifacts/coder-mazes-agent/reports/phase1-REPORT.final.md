# Teleport Contest Campaign Efficacy Report

**Prepared:** 2026-11-30  
**Scope:** End-to-end empirical assessment of Phase I (2026-05-02 through 2026-11-29, built on the 2026-04-19 starter skeleton) and Phase II opening (2026-11-29 through 2026-11-30, with standing updated from the judge reading generated 2026-12-01T02:12:00.041Z) of the `jon-bell` NetHack-in-JavaScript porting campaign, built from the frozen efficacy evidence package (`/home/researcher/mine/report/efficacy/`), primary campaign records, and the disk/MinIO preservation audit (`/home/researcher/mine/report/minio-audit/AUDIT.md`).  
**Method and limits:** Numbers below retain their original citations; the independent primary-source check and remaining evidence qualifications are in `/home/researcher/mine/report/recheck/RECHECK.md`. Estimates, self-reports, and API-style telemetry subtotals are explicitly labelled. No contest scorer, C binary, fuzzer, or cluster job was re-executed for this report, and the earlier audits state that `/home/researcher/oracles` was never read (`/home/researcher/mine/report/efficacy/SOURCE_COVERAGE.md:39-40`).

---

## 1. Executive Summary

### What the campaign was
The campaign ported NetHack from C to JavaScript for the Teleport Contest (`jon-bell/teleport-contest-soln`). Team work began on **2026-05-02** (`7ae19cde82`) against the organiser's **2026-04-19** starter skeleton (`9f2302c22b`) targeting NetHack 3.7 with 64 pass/fail sessions, before migrating on **2026-08-10** to the organiser's **NetHack 5.0** generation (published 2026-05-05), which scored per-step terminal screen parity with partial credit through a ground-truth-free entry point (`runSegment(input, prevGame)`) across 44 public and 44—later 56—held-out sessions (`/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:28-43`; `/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json`, row 27). Across Phase I, the development repository accumulated **19,135 commits reachable from HEAD** (**31,097** across all refs) and the release ledger accumulated **124 entries, including two after Phase I closed** (**119 judged**, 5 unjudged) (`/home/researcher/mine/report/efficacy/SOURCE_COVERAGE.md:7,13`). On **2026-11-29T02:00Z**, Phase I closed and **Phase II** opened (through 2027-01-01), adding **1,197 upstream post-5.0.0 C commits** (`5.0.1-0 Work-in-progress`) **plus 45 organiser-curated bugfix commits** (`f08b2abe`), undo/redo rollback, portable game-state export/import (**Livesnap**), a JavaScript extension API (exercised by the Quendor extension), and a multiplicative **maintainability** score combining normalized added bytes and diff readability (`/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/phase1-complete-phase2-finalist.md:11-14`; `/home/researcher/mine/report/efficacy/SOURCE_COVERAGE.md:8`).

### Final standings
- **Phase I (closed 2026-11-29T02:00Z; checkpoint commit `19ab5666b`):** Public parity reached **11,405 / 11,405** (**44 / 44** sessions passing; 100.00% screen, 100.00% RNG, 1,483/1,483 animation frames). Held-out parity reached **13,123 / 13,126** (**55 / 56** sessions passing; **99.977%** screen, **100.000%** RNG, 3,006/3,006 animation frames) (`/home/researcher/mine/report/efficacy/sources/phase1-leaderboard.json`, team `jon-bell`, `lastScored: 2026-11-29T00:52:24.168Z`; `/home/researcher/p2/phase2/FINALISTS.md:12`).  
  *Standing note:* Although the task brief cites "5th of the finalists," the frozen Phase I public leaderboard JSON (`timestamp: 2026-11-29T01:44:14.248Z`) places `jon-bell` **6th of the 12 Phase II finalists** (and 6th of 26 teams overall): four finalists tied for 1st at 13,126/13,126 (`asriniva` [agentic], `jrqc` [transpiled], `serteal` [transpiled], `Teoman21` [transpiled]), `vtjeng` [agentic] finished 5th at 13,124/13,126, and `jon-bell` [agentic] finished 6th at 13,123/13,126—making this port **3rd among the 8 `agentic`-category finalists** (`/home/researcher/mine/report/efficacy/sources/phase1-leaderboard.json`; `/home/researcher/p2/phase2/FINALISTS.md:7-20`).
- **Phase II (latest reading, `generatedAt: 2026-12-01T02:12:00.041Z`; judged commit `f35ca0ab44cc413052432e8438e5c6f1189f3c04`):** **Composite 59.161130** (3rd of 5 scored finalists, behind `vtjeng` at 66.479631 and `lockwo` at 64.159573, ahead of `NoahBPeterson` at 49.025899 and `rohitgandikota` at 44.452784; 7 of 12 finalists still pending). Correctness stands at **83.172738 / 100** across four 25-point components: Base parity **24.75** (0.989839; 97/116 cases), Extension **22.85** (0.913852; 50/60 cases), Undo/redo **20.83** (0.833385; 58/64 cases), and Livesnap **14.75** (0.589833; 104/161 cases). Base and Extension measure screen parity; Livesnap combines semantic export comparison and reference-save continuations, and Undo includes 10 performance points. Maintainability is **71.130434 (provisional)**: 46.130434 from `codeDelta` (361,801 weighted added bytes) plus a default 25.0 placeholder while **readability is pending** ([live judge](https://mazesofmenace.ai/leaderboard/phase2/data.json); saved `/home/researcher/mine/report/recheck/phase2-live.json`; `/home/researcher/p2/phase2/README.md`, Scoring). The original efficacy freeze had 203 reachable local commits at `077b8d743`; the newly judged commit has 208, while local HEAD at recheck is `37e9ec1b7` with 213 reachable commits, so subsequent local fixes still lack a published reading (git history of `/home/researcher/p2`).

### Five strategies that bought the most measured progress
*(Release-level gains are associations unless a bisect/intervention is noted; overlapping strategies cannot be summed blindly.)*

1. **Organiser-shaped scenario conversion, unsealing, and first-wave recipe variants (`S30`, `S31`):** Converting 39 older organiser scenarios (train/sealed split then unsealed) and authoring first-wave OEV (organiser-eval-variant) recipes accompanied **+1,940**, **+1,006**, and **+619** held-out points across three positive releases on Oct 1–3 (**+3,565 gross**; **+3,545 net** from 6,624 to 10,169 after row 8's intervening -20 regression in mixed `scenario-v1` r1, lifting passing sessions from 16 to 36 of 44; row 10 also bundled `scenario-v1` completion) (`/home/researcher/mine/report/efficacy/ATTRIBUTION.md:12-14`; `data/release_deltas.csv`, rows 6, 7, 10).
2. **Reference-filtered RNG-oracle hunts ranked by distinct base recipes (`S41`):** Scoring generated sessions against C-faithful reference ports to isolate RNG divergences our port uniquely failed, then fixing 94/109 ranked divergences, accompanied **+535 held-out points** on Oct 30 (12,087→12,622; held-out RNG 95.39%→97.39%; 48→49/56 passing) (`/home/researcher/mine/report/efficacy/ATTRIBUTION.md:24`; `/home/researcher/mine/report/efficacy/STRATEGIES.md:641-651`).
3. **Function validation packages: line-by-line C audit, named branch witnesses, and JS mutation closure (`S48`):** Package-heavy releases on Nov 18–19 moved held-out **+189 points** (+1, +144, +2, +42; 12,934→13,123; 52→55/56 passing), carrying the port onto its final plateau (`/home/researcher/mine/report/efficacy/ATTRIBUTION.md:33-36,66`; `data/release_deltas.csv`, rows 82, 83, 85, 88).
4. **Generation migration to NetHack 5.0 with honest `runSegment` control flow (`S09`) and public first-divergence parity (`S10`):** Fixing a 15-line loop omission in the migration adapter recovered **+2,011 local public points** immediately (500→2,511/11,405 after an initial 368→500 step on Aug 10; +2,143 total), and first-divergence chains drove public parity to **11,405/11,405 (44/44)** by Sep 11 (`/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:7-18`; `/home/researcher/mine/report/efficacy/STRATEGIES.md:193-217`).
5. **Direct session packets, queue hygiene, replay optimization, and Phase II C-backed state oracles (operational/oracle bundle: `S32`, `S63`, `S68`, `S56`, `S58`):** Direct session-diagnosing packets beat scripted generators **2×** in a controlled 30-packet bake-off (+89,659 vs +44,029 pool screens; 2,655 screens/$); theme-grouped packets had **6% no-change / 57% merged**, versus **71% / 19%** for single packets in Nov 7–10 observational data (with subsequent Nov 10 live queue verification removing stale cuts where 3/4 sampled failures already passed); behavior-identical replay optimization verified **~2.01× speedup** across **8,423/8,423** identical sessions; and in Phase II, C-backed round-trip continuation (**RTX**) and native C export projection (**CSNAP**) exposed **9,415 resume-failure boundaries (75 symptom clusters)** and **1,444-boundary symmetric codec swaps** that passing public worked examples completely hid (`/home/researcher/mine/report/efficacy/STRATEGIES.md:515-525,851-889,949-959,1019-1029`).

### Five strategies that cost the most for the least measured return
1. **Stale single-packet porter churn and repeated quota-blocked wrapper attempts (`S63`, `S51`, `S34`):** An Oct 30–31 audit of **2,293 porter returns** (361 agent-hours) found **1,268 (55%) were no-change**, consuming **148 agent-hours**, with ~55–60% targeting sessions that already passed (`/home/researcher/mine/report/efficacy/STRATEGIES.md:953-959`). In November, **982** logged Codex wrapper attempts included **695 at ≥85% usage** vs only **243 surviving launch logs** (127.9M CLI-reported tokens subtotal), and Fable quota exhaustion on Nov 29 killed an estimated 6–11 concurrent long Claude agents (`/home/researcher/mine/report/efficacy/TIERS.md:13,27,82`; `STRATEGIES.md:785-791`).
2. **Continuing generator, filter, static-gap, and fuzzing loops past first-wave saturation (`S31`, `S35`, `S36`, `S39`, `S40`, `S46`):** Repeated rounds yielded local volume with zero or tiny judge gains: OEV fell from +619 to +3/+1; gate-corpus packets gained +2,190 local screens (+29 passes) for **+0 judge**; HV fixed 186/189 reference-passed failures for **+2 judge**; closing static gaps (377→48 missing messages, 1,052→393 edges) bought **+5 then +0**; dark-coverage subsequent releases (`dk3–dk9`, `dk12–dk14`, `dk15–dk19`) bought **+0** after `dk1–dk4`'s +11 while late rounds `dk23–27` saturated locally (~0.1pp/round); and cluster differential fuzzing (`cfz`) ran **218 completed rounds** (295 reference-passed minimized repro events, not guaranteed unique bugs) after Nov 19 for **+0** incremental held-out points (`/home/researcher/mine/report/efficacy/NEGATIVE.md:33-36`; `STRATEGIES.md:715-721`).
3. **Cheap-model fleet on research-spec tasks and fabricated/unvalidated stub captures (`S03`, `S07`, `S05`):** DeepSeek Flash/Pro and GLM-5.2 went **0/6** on research-spec instruments in June; July escalation history landed **3.8%** with **54%** parked/rescoped for oracle weakness; August fabricated captures reached 92% of unported functions but achieved only **58.5% replay agreement** on known-clean JS (70 state artifacts), keeping the fleet suspended; and July leaf-breadth (~61 landings) left the 35/64 score unchanged (`/home/researcher/mine/report/efficacy/NEGATIVE.md:11-13`; `STRATEGIES.md:109-119,137-147,165-175`).
4. **Uncalibrated 90% branch-coverage steering and directed/Go-Explore/bandit coverage experiments (`S18`, `S20`, `S21`, `S25`, `S08`):** A public-100%/train-99.9% tree built during the coverage push still scored only **57.6%** on judge held-out on Sep 30, and the 90% branch goal was later estimated structurally unreachable (revised sampled ceiling **87.4% [85.9–89.0%]**). GREYONE-shaped decision-tape fuzzing lost to blind fuzzing (15.50 vs 17.83 branches/session); Go-Explore beat blind by +8%, missing its pre-registered +25% bar; 4× argument seeds bought +1.8pp; and 4-gram novelty correlated at ρ = +0.014 (p = 0.836) (`/home/researcher/mine/report/efficacy/NEGATIVE.md:14-16,20-21,24-25`; `STRATEGIES.md:319-329,347-371,417-427`).
5. **Zero-yield late-stage bug hunts and uncalibrated local platform kits (`S65`, `S66`, `S67`, `S44`):** Targeted typed state observers ran **606 probes across 40 targets** for **zero** hidden target-state defects; UBSan (**2,044 sessions, 262 sites**) and MSan (**276 sessions**) yielded **zero** confirmed observable JS defects; C-idiom triage (**228 records**) found **1** confirmed defect requiring an extreme `rc` value (`statuslines=4294967299`); and trusting an own Mac kit's UTF-8 move encoding caused a **-585 held-out regression** on Nov 9 while public stayed 100% green (`/home/researcher/mine/report/efficacy/NEGATIVE.md:38,46-48`; `STRATEGIES.md:977-1015`).

### Main lessons
1. **Distribution match beats local volume.** Organiser-shaped scenarios, reference-filtered RNG failures, and line-by-line function packages coincided with held-out gains, consistent with better distribution match but without identifying the private judge paths; raw branch coverage, public reseeds, and long synthetic probes did not forecast held-out parity.
2. **Several measured loops saturated within 1–3 release cycles.** Initial gains (+1,940, +619, +535 in single releases, and +189 across four `S48` releases on Nov 18–19) never generalized into steady linear returns; continuing a loop without a judge-transfer stopping rule turned winning tactics into compute sinks.
3. **Validate instruments with injected faults before trusting green gates.** Nine of nine legacy screen tools false-led or measured nothing, 16 instruments plus one gate passed on 0/0, and Phase II self-roundtrips hid 1,444-boundary symmetric codec swaps.
4. **Operational hygiene dominates model-tier differences.** On matched packets, Sonnet, Codex Sol, and GLM-5.3 all produced strong positive rates (22–25/30), whereas stale queues (55% no-change) and unguarded retries wasted far more capacity than model choice.

---

## 2. Campaign Timeline and Score Curve

The campaign divides into four eras that **must not be merged onto one numeric axis**:
1. **NetHack 3.7 / 64-session era (2026-05-02 – 2026-08-09; starter skeleton 2026-04-19):** Local pass/fail scores out of 64 sessions; no earlier external judge series was recovered for this report (`/home/researcher/mine/report/efficacy/TIMELINE.md:3,9-22`).
2. **NetHack 5.0 migration, public parity, and coverage push (2026-08-10 – 2026-09-29):** Local partial-credit screen parity out of 11,405 public points (368 → 2,511 → 11,405 / 44-of-44 by Sep 11) and C branch-coverage expansion (29.29% → 76.88% on Sep 24); still no retained external held-out history (`/home/researcher/mine/report/efficacy/TIMELINE.md:23-36`).
3. **Held-out judge era (2026-09-30 – 2026-11-29):** 124 ledger entries (119 scored overall: baseline + 27 rises, 85 ties, 6 falls; 117 pre-close scored rows 1–122: baseline + 27 rises, 83 ties, 6 falls), with a **corpus denominator break on 2026-10-25** (by `18:34Z` on the public leaderboard) when the organiser expanded held-out from **44 sessions (max 11,265)** to **56 sessions (max 13,126)**. Re-scoring the prior release (`fb56863`) on the 56-session basis gave **11,943 / 13,126 (44/56)**, so the comparable code-associated jump on row 27 (published Oct 26, judged Oct 27 `01:03Z`) was **+128 points (+3 passes)** rather than the raw +1,645 (`/home/researcher/mine/report/efficacy/ATTRIBUTION.md:3,45-48`). Every explicit public reading across the entire held-out era—and all 200 retained own-team public-history readings from Oct 9 onward—stayed at **11,405/11,405 (44/44)** (`/home/researcher/mine/report/efficacy/TIMELINE.md:110`).
4. **Phase II opening (2026-11-29 – 2026-11-30):** Composite scoring (`correctness × maintainability / 100`) on kit `2.0.0-private.34`, rising from **50.93** to **57.90** across five public snapshots, with readability still pending (`/home/researcher/mine/report/efficacy/TIMELINE.md:112-122`).

![Campaign Score Curve](score-curve.svg)  
*Figure 1: Phase I held-out score as percentage of active maximum across all 117 pre-close scored releases (rows 1–122, Sep 30 – Nov 29, 2026; maxima for rows 41 and 44–122 joined from `phase1-leaderboard.json` via `data/release_deltas.csv`), showing the denominator break (44→56 sessions; first visible on the public leaderboard at Oct 25 18:34Z; the actual change was between the retained 12:37Z and 18:34Z readings, logged in the ledger on Oct 26—the recheck copy corrects the original SVG's "Oct 26" label to "Oct 25" and adds public-leaderboard history to its source label) and re-scored `fb56863` baseline, plus the historical Phase II opening composite and component breakdown through Nov 30 16:57Z (latest standing is in Table 2.3). File: `/home/researcher/mine/report/recheck/score-curve.svg`.*

### Table 2.1 — Pre-held-out campaign milestones (2026-04-19 skeleton / 2026-05-02 team start – 2026-09-29, local metrics only)

| Date | Milestone / Strategy Pivot | Local Metric Reading | Source |
|---|---|---|---|
| 2026-04-19 / 2026-05-02 | Organiser NetHack 3.7 starter skeleton (`9f2302c2`, Apr 19); team repo work begins (`7ae19cde`, May 2; 64 sessions) | No retained judge reading | `/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:35-38`; `teleport-contest` git log |
| 2026-05-05 | Organiser publishes NetHack 5.0 generation (adopted by this team only on Aug 10) | Not yet adopted | `/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:28-35` |
| 2026-05-13 | State-diff oracle (`S01`) built; named post-init bug boards replace coarse RNG symptoms | 43 sessions of state divergence driven to 0 (state parity, not contest passes) | `/home/researcher/mine/report/efficacy/STRATEGIES.md:81-91` |
| 2026-05-19–20 | Round-4 context/infra A/B confounded (`S02`); post-infra porter round lands 0 commits | 2/64 unchanged; ratchet-driver reverted (`8f5fd5a`) | `/home/researcher/mine/report/efficacy/NEGATIVE.md:9-10` |
| 2026-06-20 | Cheap-model instrument bake-off (`S03`): DeepSeek Flash/Pro, GLM-5.2 | Mechanical 6/6; research-spec 0/6 | `/home/researcher/mine/report/efficacy/TIERS.md:37-39` |
| 2026-07-06–13 | Retry triage (`S03`), leaf breadth (`S05`), async command replay canaries (`S06`) | ~61 breadth landings, 35/64 unchanged; `use_pick_axe` 3/3 clean | `/home/researcher/mine/report/efficacy/TIMELINE.md:16-18`; `STRATEGIES.md:141-157` |
| 2026-07-24–25 | Two-tier routing charter (`S04`); Opus-first local Claude lane | 14 faithful floor-safe fixes in 1 day | `/home/researcher/mine/report/efficacy/TIMELINE.md:19-20`; `STRATEGIES.md:129` |
| 2026-08-05–07 | Fabricated captures (`S07`) & world-construction planners (`S08`) audited | 92% functions captured but 58.5% replay agreement; cheap fleet suspended | `/home/researcher/mine/report/efficacy/TIMELINE.md:21-22`; `NEGATIVE.md:13-15` |
| 2026-08-10 | **Migrate to NetHack 5.0** (`S09`); 15-line `runSegment` loop repair | Public 368 → 500 → 2,511 / 11,405 (+2,011 from 500→2,511 adapter loop fix) | `/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:7-18` |
| 2026-08-24–27 | Strict train/sealed split (`S15`); causal-ranking audit (discarded proxy `#6`, `CLAUDE.md:2437,2447`) | Headline `pointsAtStake` Spearman ρ = -0.25 vs realized gain (N=21) | `/home/researcher/mine/report/efficacy/NEGATIVE.md:59,74` |
| 2026-09-01–03 | Steering goal switched to **90% C branch coverage** (`S18`); 20 hand-authored arms (`S17`); GREYONE falsified (`S20`) | Public baseline 29.29% → union 67.627% (+6,413 br); directed 15.50 vs blind 17.83 br/sess | `/home/researcher/mine/report/efficacy/TIMELINE.md:26-28`; `STRATEGIES.md:311,325,353` |
| 2026-09-05–11 | Automated capture waves (`S27`), FDQ (`S28`), Mac identity fix (`S44`), **full public parity (`S10`)** | Public reaches **11,405 / 11,405 (44/44)** on Sep 11; train regression (-11,625 screens) caught Sep 7 | `/home/researcher/mine/report/efficacy/TIMELINE.md:29-32`; `STRATEGIES.md:213,227` |
| 2026-09-23–26 | Forkserver (`S23`), blind/Go-Explore experiments (`S24–S25`), cluster capture pilot (`S29`) | Union v3 **76.88%** (27,922 sess); ceiling revised to 87.4%; 32-way cluster withheld | `/home/researcher/mine/report/efficacy/TIMELINE.md:33-35`; `STRATEGIES.md:325-327,479` |
| 2026-09-29 | Container/toolchain loss blocks C lane; userland toolchain restored next day | C lane halted briefly | `/home/researcher/mine/report/efficacy/TIMELINE.md:36` |

### Table 2.2 — Phase I external held-out score breakpoints (baseline, all 33 non-zero movements, and final Phase I checkpoint)

*All rows from `/home/researcher/mine/report/efficacy/TIMELINE.md:73-108` and `/home/researcher/mine/report/efficacy/data/release_deltas.csv` (rows 1–124). Public score was 11,405/11,405 (44/44) on every row with an explicit reading. Rows 123–124 (Nov 29 07:16Z and 13:13Z) occurred after Phase I closed at 02:00Z, repeat 13,123 / 55 passing with blank `held_max`, and are omitted from Table 2.2 (included as 2 of the 85 ties in the 119-row all-ledger count; pre-close rows 1–122 have 117 scored rows = 1 baseline + 27 rises + 83 ties + 6 falls).*

| Ledger Row | Judge Time (UTC) | Release | Held-out Points / Max | Passing | Raw / Comparable Δ | Strategy Association / Note |
|---:|---|---|---|---:|---:|---|
| 1 | 2026-09-30T12:48Z | `5e4e2ba` | 6,490 / 11,265 (57.6%) | 16 / 44 | — | Baseline (`dat_bundle` fix); public 100% / train 99.9% yet held-out 57.6% |
| 4 | 2026-10-01T01:18Z | `55f310d` | 6,624 / 11,265 (58.8%) | 16 / 44 | +134 / +134 | `S27`/`S30`: Set A waves 1001–1005 (11 ports; +1,576 local screens) |
| 6 | 2026-10-01T12:45Z | `ab52a8c` | 8,564 / 11,265 (76.0%) | 23 / 44 | +1,940 / +1,940 | `S30`: Organiser `scenario-v0` train waves 1009–1028 |
| 7 | 2026-10-01T18:38Z | `01c7b14` | 9,570 / 11,265 (85.0%) | 27 / 44 | +1,006 / +1,006 | `S30`: Unsealed `scenario-v0` completion waves 1029–1039 |
| 8 | 2026-10-02T01:08Z | `546d4df` | 9,550 / 11,265 (84.8%) | 27 / 44 | -20 / -20 | Regression in mixed `scenario-v1` r1 release (cause unisolated) |
| 10 | 2026-10-03T06:51Z | `f81dd10` | 10,169 / 11,265 (90.3%) | 36 / 44 | +619 / +619 | `S31`: First OEV organiser-recipe variants (51/51) + `scenario-v1` 60/60 |
| 11 | 2026-10-04T01:36Z | `53c89d3` | 10,172 / 11,265 (90.3%) | 37 / 44 | +3 / +3 | `S31`: Second OEV waves (rapid saturation) |
| 12 | 2026-10-04T14:16Z | `55b640d` | 10,173 / 11,265 (90.3%) | 38 / 44 | +1 / +1 | `S31`: BPN/5.0-family + OEV rounds 3–11 |
| 13 | 2026-10-09T18:37Z | `068e5cb` | 10,340 / 11,265 (91.8%) | 38 / 44 | +167 / +167 | `S18` (pre-`S34` `autoloop.sh`): Coverage-pool porting (588 commits, batches g20–g51) |
| 17 | 2026-10-14T00:59Z | `940562b` | 10,419 / 11,265 (92.5%) | 39 / 44 | +79 / +79 | `S35`/`S14`: Startup/chargen/rc fixes (SV5) + audit ports + SV3/SV4 |
| 21 | 2026-10-18T12:36Z | `9b27c33` | 10,424 / 11,265 (92.5%) | 39 / 44 | +5 / +5 | `S35`: SV11–SV20 free-choice scenarios (23 batches) |
| 23 | 2026-10-22T06:45Z | `87a0a57` | 10,426 / 11,265 (92.6%) | 39 / 44 | +2 / +2 | `S36`: Reference-filtered HV failures (186/189 fixed locally) |
| **27** | **2026-10-27T01:03Z** | **`19f28dd`** | **12,071 / 13,126 (92.0%)** | **47 / 56** | **+1,645 / +128** | **`S38` + CORPUS BREAK (44→56 on Oct 25 18:34Z):** Prior `fb56863` re-scored 11,943 (44/56); comparable gain **+128 / +3 passes** |
| 28 | 2026-10-27T12:46Z | `b713e2a` | 12,076 / 13,126 (92.0%) | 48 / 56 | +5 / +5 | `S39`/`S68`: 151 C-function static-gap fixes + cause packets (+2× replay speed) |
| 30 | 2026-10-29T00:51Z | `c68ed88` | 12,087 / 13,126 (92.1%) | 48 / 56 | +11 / +11 | `S40`: Dark-coverage rounds dk1–dk4 + exploration fixes (206 commits) |
| 32 | 2026-10-30T00:53Z | `92ba9f1` | 12,622 / 13,126 (96.2%) | 49 / 56 | +535 / +535 | `S41`: Reference-filtered RNG-oracle cause packets (94/109 fixed) + audits |
| 35 | 2026-10-31T12:29Z | `7fd845e` | 12,637 / 13,126 (96.3%) | 49 / 56 | +15 / +15 | `S43`/`S34`: ~60 paging/redraw + ~25 save/restore + RNG mix (held RNG flat) |
| 38 | 2026-11-02T00:44Z | `6149486` | 12,638 / 13,126 (96.3%) | 49 / 56 | +1 / +1 | `S50`/`S41`/`S14`: 206 relocation batches + 8 RNG-site cause packets + audits |
| 46 | 2026-11-07T18:24Z | `9d1d439` | 12,897 / 13,126 (98.3%) | 50 / 56 | +259 / +259 | `S34`/`S44`: Unresolved 57-commit auto-release (blank-screen/tty/status/mon/save) |
| 51 | 2026-11-09T06:46Z | `64b964f` | 12,312 / 13,126 (93.8%) | 51 / 56 | -585 / -585 | **Regression:** Own Mac-kit UTF-8 move encoding (`3f87d6758`; 28-commit bundle also raised passing 50→51 & RNG 98.84%→99.998%); public stayed 100% |
| 52 | 2026-11-09T12:31Z | `2e7bc49` | 12,930 / 13,126 (98.5%) | 51 / 56 | +618 / +618 | `S44`/`S49`: **Confirmed revert experiment** (`release-revert.sh` ref `483df6f85`; permanent main revert `a97e6882c` committed 13:27Z after judging); +33 net gain across rows 51–52 combined |
| 54 | 2026-11-10T00:44Z | `cb7a75e` | 12,918 / 13,126 (98.4%) | 50 / 56 | -12 / -12 | **Regression:** Bisected on rows 59–61 to `312b8bc89` (held status hilites suppressing field colours) |
| 59 | 2026-11-11T06:37Z | `c40d7d6` | 12,930 / 13,126 (98.5%) | 51 / 56 | +12 / +12 | `S49`: **Judge bisect** (`release-revert.sh` ref `650aaefb5`: pinned `a886845c2` minus 7 hilite commits) recovers +12 |
| 60 | 2026-11-11T12:34Z | `cc207bc` | 12,918 / 13,126 (98.4%) | 50 / 56 | -12 / -12 | `S49`: **Judge bisect** (`release-revert.sh` ref `5cc82a43b`: pinned `a886845c2` minus 4 pet-hilite commits only) stays -12 |
| 61 | 2026-11-11T18:32Z | `bb0b4a9` | 12,930 / 13,126 (98.5%) | 51 / 56 | +12 / +12 | `S49`: **Judge bisect proof** (`release-revert.sh` ref `b3bd6e09d`: pinned `a886845c2` minus single commit `312b8bc89`) recovers +12 |
| 62 | 2026-11-12T00:49Z | `32346b2` | 12,934 / 13,126 (98.5%) | 52 / 56 | +4 / +4 | `S34`/`S45`: Return to `main` carrying `312b8bc89` fix + 340-commit interval (incremental +4 above 12,930 unresolved) |
| 73 | 2026-11-16T01:08Z | `7eb3d49` | 12,874 / 13,126 (98.1%) | 51 / 56 | -60 / -60 | **Regression:** Bisected to `07a037929` (witness seed 576402) |
| 74 | 2026-11-16T07:05Z | `7a2e448` | 12,934 / 13,126 (98.5%) | 52 / 56 | +60 / +60 | `S49`/`S48`: **Documented repair** (`ceb23ab0d` rebind fix) restores full -60 |
| 82 | 2026-11-18T06:54Z | `b8958d8` | 12,935 / 13,126 (98.5%) | 53 / 56 | +1 / +1 | `S48`: 9 validation-package commits |
| 83 | 2026-11-18T12:50Z | `f20a585` | 13,079 / 13,126 (99.6%) | 53 / 56 | +144 / +144 | `S48`: 9 validation-package commits (`nhlua`, `bones`, `wizcmds`, `weapon`, etc.) + 1 `jsmain` guard commit (`ba1f2519b1`) |
| 85 | 2026-11-19T01:22Z | `2289fb8` | 13,081 / 13,126 (99.7%) | 54 / 56 | +2 / +2 | `S48`: 5 validation-package commits (`mkobj`/`mondata`/`restore`/`sys`/`alloc`) |
| 88 | 2026-11-19T19:05Z | `4841ecc` | 13,123 / 13,126 (99.98%) | 55 / 56 | +42 / +42 | `S48`: 11 validation-package commits; **first release reaching final 13,123 plateau** |
| 94 | 2026-11-21T12:58Z | `b4b6a29` | 13,119 / 13,126 (99.95%) | 54 / 56 | -4 / -4 | **Regression:** Culprit `cde49dfb4` (missed by public and package sample) |
| 95 | 2026-11-21T18:47Z | `5a6c82c` | 13,123 / 13,126 (99.98%) | 55 / 56 | +4 / +4 | `S45`/`S47`/`S49`: **Documented recovery** (topline fixes); FULL suite gated from row 96 onward |
| 122 | 2026-11-29T00:52Z | `19ab566` | 13,123 / 13,126 (99.98%) | 55 / 56 | 0 / 0 | **Final Phase I registered checkpoint** (26 consecutive judged flat releases after row 95; row 99 unjudged) |

### Table 2.3 — Phase II public readings (`jon-bell`, kit `2.0.0-private.34`)

| Timestamp (UTC) | Judged Commit | Composite | Correctness | Maintainability (Status) | Notes | Source |
|---|---|---:|---:|---|---|---|
| 2026-11-29T21:14:00Z | — | 50.933351 | — | provisional | Initial Phase II board reading | `/home/researcher/mine/report/efficacy/data/phase2-history.csv:5` |
| 2026-11-30T00:48:34Z | — | 50.933351 | — | provisional | Flat | `/home/researcher/mine/report/efficacy/data/phase2-history.csv:8` |
| 2026-11-30T08:32:23Z | — | 50.933351 | — | provisional | Flat | `/home/researcher/mine/report/efficacy/data/phase2-history.csv:11` |
| 2026-11-30T11:44:26Z | `97da22f` | 57.330349 | 79.52 | 72.10 (provisional) | Base 24.75, Livesnap 14.57, Undo 17.36, Ext 22.85; size 47.10 + 25* | `/home/researcher/mine/report/efficacy/data/phase2-history.csv:14`; `memory/phase1-complete-phase2-finalist.md:23` |
| 2026-11-30T16:57:54Z | `4f3de36b1` | 57.901695 | 80.575033 | 71.860592 (provisional) | Base 24.75 (97/116), Livesnap 14.75 (104/161), Undo 18.24 (56/64), Ext 22.85 (50/60); readability pending | `/home/researcher/mine/report/efficacy/data/phase2-team.json:1-86`; `data/phase2-components.csv:1-5` |
| 2026-12-01T02:12:00.041Z | `f35ca0ab4` | 59.161130 | 83.172738 | 71.130434 (provisional) | 3rd of 5 scored; Base 24.75 (97/116), Livesnap 14.75 (104/161), Undo 20.83 (58/64), Ext 22.85 (50/60); 361,801 weighted bytes; readability pending | [Live judge](https://mazesofmenace.ai/leaderboard/phase2/data.json), saved `phase2-live.json` |

---

## 3. Strategy-by-Strategy Assessment

All **69 strategies (`S01`–`S69`)** documented in `/home/researcher/mine/report/efficacy/STRATEGIES.md` are assessed below across six operational groups. Verdicts follow strict evidence criteria:
- **`worked`**: Clear measured improvement on its stated target (held-out judge, verified infrastructure speedup, or verified defect/instrument discovery) that outweighed its documented failure modes.
- **`mixed`**: Real measured gains offset by rapid saturation, substantial operational waste, partial transfer, or unisolated causal attribution.
- **`did not work`**: Failed its controlled test, inverted its claimed benefit, produced near-zero yield against its target, or caused a net regression without compensating return.
- **`unmeasured`**: Insufficient outcome data or pending judge scoring prevents a defensible efficacy call.

*(Note: "Judge +N" denotes a release-level association unless an explicit bisect or revert intervention is cited; overlapping strategies must not be summed.)*

---

### 3.1 Agent Organisation and Model Tiers (7 Strategies)

#### S02 — Context injection, dossiers, architecture/infra waves and A/B testing
- **What it was:** Generating architectural dossiers and context bundles ahead of porting waves, evaluated via an A/B trial on token cost and merge yield.
- **When:** 2026-05-19–20; reused in later waves.
- **Cost:** Round 4 executed 9 of 13 planned infrastructure waves; initial A/B had 15 dispatches, post-fix cleaned sample had N=5 (3 treatment, 2 control). Dollar/CPU totals unmeasured.
- **Measured effect:** Initial +20.5% mean token saving was not reliable evidence of savings, given contamination (47% already-ported target contamination and stale worktree bases). On the cleaned N=5 Wave 4 sample, treatment averaged **38,400 tokens vs 23,000 control (-67% lift, i.e., +67% higher token cost)** as tokens rose with task difficulty. The May 20 post-infra porter round merged **0 commits** and left the local 3.7 score unchanged at **2/64**.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:95-105`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:9`; `/home/researcher/teleport-contest/docs/ROUND_4_VALIDATION_VERDICT_V2.md`; `/home/researcher/teleport-contest/docs/PORTER_ROUND_POST_INFRA_REPORT.md`.
- **Verdict:** **`unmeasured`** (for token-cost reduction: the cleaned N=5 comparison was uninformative; the following stale-base round merged no commits).

#### S03 — Cheap in-cluster DeepSeek/GLM fleet, escalating ladder and retry triage
- **What it was:** Running lower-cost models (DeepSeek Flash/Pro, GLM-5.2) in a Kubernetes cluster to handle mechanically gateable porting and instrument tasks, later adding an escalating retry ladder instead of permanently benching packets after one failure.
- **When:** 2026-06-20 through summer; constrained and suspended in August.
- **Cost:** June instrument bake-off gave 4 trials per model; accepted-task API cost reported at **$0.0079** (DeepSeek Flash), **$0.0334** (DeepSeek Pro), and **$0.064** (GLM-5.2). Charter budgets were limits (30 min / 2M tokens per porter), not actual spend; full Redis dispatch census and total spend are unmeasured.
- **Measured effect:** On the corrected June bake-off, all three cheap models went **2/2 on mechanical tasks** but **0/2 on research-spec tasks** (0/6 combined; Flash's initial 3/4 was downgraded to 2/4 after a checker fix). The July 24 retrospective reported only **3.8% landings** on escalation history, with **54%** parked or rescoped for weak oracles.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:109-119`; `/home/researcher/mine/report/efficacy/TIERS.md:9-10,37-39`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:11`; `/home/researcher/teleport-contest/docs/instrument-fitness/M6-bakeoff-decision.md`.
- **Verdict:** **`did not work`** (on research-spec or weak-oracle tasks; usable only on narrow mechanical gates).

#### S04 — Local Claude lane with structural routing and supervisor gates
- **What it was:** Routing coupled subsystems, first-divergence diagnosis, and instrument design to strong local Claude models (Opus initially, later Sonnet capture waves) behind supervisor review and floor-regression gates ("burn guard" after two non-landings).
- **When:** Earlier tags 2026-07-07; formal user-approved charter 2026-07-24; active through October.
- **Cost:** 2,741 reachable commits tagged `claude-lane` (Jul 7–Oct 25); 1,015 mixed historical rows in `claude-lane-ledger.jsonl`. Across 94 deduplicated telemetry receipts (a sampled API-style estimate, **not** subscription billing or campaign total): Opus **79 receipts, $1,692.55, 1,835.3 agent-min**; Sonnet **15 receipts, $241.15, 193.4 agent-min**. July audit noted ~60–100k tokens per fix.
- **Measured effect:** July audit documented **14 faithful floor-safe fixes in a single day** and claimed zero floor regressions over a three-week window. Formal `event=result` rows show **43 landed / 6 not-landed** for Opus (plus 83 candidate rows) and **2 landed** for Sonnet, though overlapping record types prevent computing a true campaign-wide success rate.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:123-133`; `/home/researcher/mine/report/efficacy/TIERS.md:11-12,17,54-56`; `/home/researcher/mine/report/efficacy/data/claude_lane_resource_totals.json:1-30`; `/home/researcher/teleport-contest/CLAUDE.md:1612-1614`.
- **Verdict:** **`worked`** (delivered core coupled-subsystem fixes safely, though telemetry overlap and occasional stale boards limited precise ROI accounting).

#### S32 — Packet-generation bake-off: diagnose the session directly
- **What it was:** A controlled experiment comparing six ways of generating porter work packets—including scripted diagnosis, model-written diagnosis, static/coverage generators, and handing the porter the failing session directly ("no-generator").
- **When:** 2026-10-11.
- **Cost:** 6 generator arms × 30 Sonnet packets, plus Haiku on 2 arms, evaluated on a common 500-session pool. Normalized source-reported model cost only (not invoices).
- **Measured effect:** Direct session packets won decisively: **+89,659 stacked pool screens** (**2,655 screens/$**) vs **+44,029** for the old scripted arm. Model-written diagnoses merely tied direct sessions at extra cost, while static/coverage generators were **4–10× worse per dollar**. Integrating 87 commits moved gate corpora **+1,171 screens (+6 passes)** and the bake pool **+134,599 (+13 passes)**, though the associated judge release (`7fe90d9`, row 14) scored **+0 held-out**.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:515-525`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, row 14; `/home/researcher/mine/HANDOFF-2026-10-11.md`.
- **Verdict:** **`worked`** (cleanly eliminated costly middleman diagnosis generators and established the highest-yield packet format, even though the pool itself did not immediately transfer to held-out).

#### S33 — Controlled cross-model porter bake-offs and quota diversification
- **What it was:** Benchmarking multiple model tiers (Sonnet 5.5, Codex `gpt-6-astra` / `gpt-6.1-sol`, Haiku 5.5, GLM-5.2/5.3/Turbo, DeepSeek Flash/Pro) on the exact same 30 packets and base commit (`4964d0345`) to diversify subscription capacity.
- **When:** 2026-10-13–15 onward.
- **Cost:** 30 matched packets per competitor on the 500-session pool (DeepSeek Pro returned only 19 packets at ~83 min and ~$2/packet; DeepSeek Flash source estimate ~$7–10 total). Full downstream multi-tier billing unmeasured.
- **Measured effect:** On matched packets, **Sonnet 5.5** achieved **24/30 positive (+89,659 stacked pool screens, median 2.7 min/packet)**; **Codex `gpt-6.1-sol` high** achieved **25/30 (+80,563; Codex overall median 5.4 min/packet)**; **Codex Astra high/xhigh** achieved **25/30 (+79,201 / +80,623)**; **GLM-5.3** achieved **22/30 (+84,091, ~94% of Sonnet, ~26 min/packet)**; **DeepSeek Flash** +68,420; **DeepSeek Pro** +73,086 (19 packets); **Haiku 5.5** 12/30 (~68% of Sonnet screens at ~26% cost, with Haiku→Sonnet escalation saving no net cost); **GLM-5.2** ~51k (rounded); **GLM Turbo regressed 29 sessions**.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:529-539`; `/home/researcher/mine/report/efficacy/TIERS.md:40-50`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-porter-matches-sonnet.md`.
- **Verdict:** **`worked`** (gave a clean matched-packet porter-model comparison and unlocked Codex and GLM-5.3 as viable porting capacity).

#### S51 — Multi-tier quota pacing, failover and launcher liveness checks
- **What it was:** Wrapper scripts (`codex-go.sh`, `agy-go.sh`) enforcing usage ceilings, pacing dispatches across Codex and Gemini (Hydrogen, then Neon) subscriptions, and failing over when Claude hit rate limits.
- **When:** October–November; critical failover in Phase II starting 2026-11-29.
- **Cost:** Logged package attempts: **982 Codex wrapper attempts** across 61 stems (**243 surviving launch logs**, summing **127,919,827 (historical subtotal; not independently recoverable from the now-appended launch logs) CLI-reported tokens** across 238 logs with final totals—not an invoice and not comparable to Claude cache fields); **126 Gemini Hydrogen** and **9 Gemini Neon** attempts (135 launch logs). On Nov 29, Claude "Fable" quota exhaustion killed an estimated **6–11 concurrent long agents** (source estimate 300k–750k transcript tokens each).
- **Measured effect:** Failover kept Phase II work moving after Claude exhaustion, and Gemini Hydrogen landed commits (e.g., 6 commits on `engrave`). However, **695 of 982 Codex wrapper attempts** were logged at ≥85% usage (5-minute retry cadence; `codex-go.sh` logged usage on line 12 before checking its line 17 guard, which refused launches unless a temporary `CODEX_MAX` override up to 97% was set), **2/3 initial long Gemini Hydrogen trials were content-filter blocked**, and logging attempts before the guard inflated apparent launch counts by ~4×.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:781-791`; `/home/researcher/mine/report/efficacy/TIERS.md:13-16,25-31`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:40`; `/home/researcher/mine/ledger/DISPATCH.log`.
- **Verdict:** **`mixed`** (necessary for multi-subscription continuity, but poorly guarded wrappers and concurrent-agent overcommit created heavy operational churn).

#### S63 — Theme-grouped packets and live verification to remove stale work
- **What it was:** Auditing why porters returned no-change diffs, then grouping related failure evidence by theme and re-verifying that target sessions still failed against current `main` before dispatch.
- **When:** 2026-10-30–2026-11-10 onward.
- **Cost:** Audit covered **2,293 returns / 361 agent-hours** (Oct 30–31), revealing **148 agent-hours** spent on no-change returns. Grouping/re-verification itself was lightweight scripting.
- **Measured effect:** Pre-fix, **1,268/2,293 (55%)** of returns were no-change, with **~55–60%** already passing on current `main` (other causes: 17% false static gaps, 10% recorder artifacts, 9% wrong file, ~3% crash/deep coupling). In a live refill sample, **3 of 4** nominal failures already passed. On Nov 7–10 observational data, **theme-grouped packets had 6% no-change and 57% merged, versus 71% and 19% for single packets** compared with single packets.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:949-959`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:39`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/no-change-returns-are-mostly-stale.md`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/theme-grouped-packets.md`.
- **Verdict:** **`worked`** (substantially lower no-change rate for grouped packets in the observed comparison, though observational rather than randomized).

---

### 3.2 Porting Pipelines (13 Strategies)

#### S05 — Leaf breadth, callee liveness and function-surface completion
- **What it was:** Porting leaf functions and replacing unported stubs across the codebase to expand surface completion beyond immediate public-session blockers.
- **When:** 2026-07-12 – August.
- **Cost:** ~61 landings reported on Jul 12 against a ~412-stub frontier; exact token/hour spend unmeasured.
- **Measured effect:** Only **~2 of 30** proposed leaf-portable packets proved genuinely validatable (`temple_occupied`, `mon_knows_traps` landed); audit uncovered **74 fake-live throwing functions**. The ~61 landings left the 3.7 score completely flat at **35/64**.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:137-147`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:12`; `/home/researcher/teleport-contest/docs/SESSION-STATUS-2026-07-12.md`.
- **Verdict:** **`did not work`** (as a score driver; capture presence did not guarantee non-vacuous validation or caller reachability).

#### S09 — Migrate to current organiser generation and honest `runSegment` control flow
- **What it was:** Updating the port target from NetHack 3.7 (64 pass/fail sessions, `gameFromSession`) to the organiser's NetHack 5.0 generation (44+44 partial-credit screen scoring, ground-truth-free `runSegment`), and fixing the migration adapter so `moveloop_core()` looped like C rather than exiting after one iteration.
- **When:** 2026-08-10 (organiser generation had been published 2026-05-05—a three-month adoption lag).
- **Cost:** Upstream C delta in `src/`+`include/` was +2,927/-1,670 lines with only **22 changed RNG-site lines**; the adapter control-flow fix was **15 added lines**.
- **Measured effect:** Public score jumped **368 → 500 → 2,511 / 11,405** (+2,143 total), with **+2,011 local public points** (500 → 2,511) coming directly from the 15-line loop repair. Eliminated three months of mis-targeted 3.7 measurement.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:193-203`; `/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:7-18,61-80`.
- **Verdict:** **`worked`** (foundational prerequisite for every subsequent 5.0 and held-out gain; the late adoption itself was a major strategic cost).

#### S10 — Public first-divergence chains, missing-command and render/RNG axis diagnosis
- **What it was:** Stepping through each failing public session to find its earliest divergence from C—separating screen-rendering misses from RNG-draw misses—and porting missing commands or logic along the chain until the session passed.
- **When:** Summer through 2026-09-11; reused later on generated corpora.
- **Cost:** Many local Claude-lane commits; exact spend unmeasured.
- **Measured effect:** Drove local public parity across **368 → 4,168 → 5,400 → 7,150 → 10,412 → 11,391 → 11,405 / 11,405 (44/44)** by Sep 11. The live fork nevertheless remained at public 0/11,405 for nineteen days because runtime data-file reads failed in the judge sandbox; the Sep 30 data-bundle repair restored external public parity. All 119 scored ledger entries from Sep 30 onward show 100% public parity. However, an earlier late-August tranche check of the final three then-failing public sessions (when 71 public points remained) bought +57 public points vs only **+9 unseen tranche points**, and full public parity still left held-out at **57.6%** on Sep 30.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:207-217`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:16`; `/home/researcher/teleport-contest/CLAUDE.md:25-32`.
- **Verdict:** **`worked`** (reliably closed the public floor, but exhausted its generalization well before held-out parity).

#### S11 — Coherent keystone ports and structural/coupling gates
- **What it was:** Porting shared turn-engine, monster-lifetime (`fmon`), and async-boundary subsystems coherently rather than piecemeal, paired with structural caller/reader audits before removing compensating workarounds.
- **When:** June – September; later continuations.
- **Cost:** One Sep monster-deferral regression required ~7 min per-commit bisect; overall structural porting cost unmeasured.
- **Measured effect:** `fmon` guard census drove unguarded walks from **24 → 0** (secondary class 5 → 1). Conversely, piecemeal faithful cleanups without structural gates caused major regressions: monster deferral dropped public **11,391 → 10,759 (43 → 30)**, and removing fabricated `context.move` writes before fixing return mapping caused an **-11,625 screen / -25 pass** generated-corpus regression invisible to public—later recovered to **+999 / +6** above baseline via coherent equip fixes.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:221-231`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:29`; `/home/researcher/teleport-contest/CLAUDE.md:1849,2370`; `/home/researcher/teleport-contest/docs/analysis/TRAIN-REGRESSION-2026-09-07.md`.
- **Verdict:** **`worked`** (essential safeguard against compensating-error collapses when porting coupled C state).

#### S14 — Source-inward searches, return/guard/shadow/constant static audits
- **What it was:** Scanning C and JS source directly—independent of recorded sessions—for missing returns, unguarded walks, shadowed variables, constant mismatches, and semantic diffs via model pair-review.
- **When:** August onward.
- **Cost:** Initial source-inward census spanned **3,352 regions** (only 127 priced by then-current corpus, ~4%); pair-review calibration audited 100 function pairs. Total agent spend unmeasured.
- **Measured effect:** Pair-review calibration found **123 structurally valid findings per 100 pairs (95 judged true)**, with **77.2% overall precision**, only **43.2% precision on `LOGIC_DIFFERS`**, and **94.4% precision after filtering**. Haiku semantic precision was **59.6%** (vs 90.1% cosmetic), requiring independent Sonnet judging. Audit fixes were bundled into multiple positive releases (e.g., row 17 +79, row 28 +5, row 32 +535), with no isolated held-out attribution.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:263-273`; `/home/researcher/mine/pairreview/README.md`; `/home/researcher/mine/pairreview/report-stats.json`.
- **Verdict:** **`mixed`** (valuable corpus-independent discovery once filtered by a strong judge, but raw false-positive rates were high and standalone held-out transfer was never isolated).

#### S27 — Capture→replay→cause board→one-file packets→batched integration
- **What it was:** Automating the loop from C function captures to JS replay diffs, grouping them onto a cause board, dispatching one-file Sonnet porter packets, and merging in gated batches.
- **When:** 2026-09-03–10.
- **Cost:** Sep 5 run: 13 waves, 9 harness/schema batches, 4–14 local Sonnet porters/wave at 10–26 min/wave.
- **Measured effect:** Merged **49 ports** and cut actionable diverged capture rows from **842 → 213** (with out-of-file reroutes landing 4/5 in wave 7 and 5/5 in wave 12), but the public floor (**11,391/43**, RNG 792,838) stayed **unchanged at every head**, and 9 schema batches were needed to clear capture/bridge artifacts. Set A waves 1001–1005 later accompanied **+134 held-out** on Oct 1 (row 4).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:445-455`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:11`; `/home/researcher/teleport-contest/CLAUDE.md:1666`.
- **Verdict:** **`mixed`** (proved batched integration mechanics and cleared local capture debt, but capture-board rows were noisy proxies for real bugs).

#### S28 — First-divergence queues and investigator rerouting
- **What it was:** Queuing session failures by their first-divergence function ("FDQ") and adding an investigator step to trace missing callers when the leaf function was not the real culprit.
- **When:** 2026-09-08–10 onward.
- **Cost:** Waves 901–910 dispatched 10 Sonnet porters each (100 dispatch slots).
- **Measured effect:** Moved the train corpus **102,215 → 104,774 / 122,638** (384 → 396 passing; errors 1 → 0) while public stayed flat. Crucially exposed leaf-routing failure: wave 901 graded **0/10** (wrong gate key), wave 902 landed **0/10**, **~7/10** returns were "not my file," and 7 `obj_resists` rows mis-targeted `zap.js`. Mechanical `out_of_file_cause` rerouting to the missing caller in wave 903 (before the dedicated `investigator` skill was added after waves 911–913) recovered **+304 screens** in one session where a faithful uncalled helper had scored +0.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:459-469`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:28`; `/home/researcher/teleport-contest/CLAUDE.md:1732,1796`.
- **Verdict:** **`mixed`** (naive leaf-based FDQ wasted ~70% of dispatches; investigator caller-rerouting fixed the routing flaw).

#### S34 — Session packets, cut-point refresh, batches, bisect/drop and ever-passed tracker
- **What it was:** The main October–November automated porting lane (`mine/sp/`): dispatching session-direct packets, refreshing cut-points, merging validated batches, bisecting/dropping regressions, and tracking every session that had ever passed.
- **When:** 2026-10-11 – 2026-11-29.
- **Cost:** Retained `drive.log` records **14,795 lines**: **1,185 session-batch merge events** (1,185 unique `g`-tags) plus **one relocation merge**, **635 conflict deferrals**, and **999 explicit drop messages** (lines beginning after the log prefix with `drop` or `g<digits> drop`), and **418 regression checks**. Total compute/token spend across all tiers unmeasured.
- **Measured effect:** Formed the throughput backbone for multiple positive releases after its Oct 11 launch (e.g., row 35 +15 with `S43`, row 46 +259 mixed, row 62 +4 mixed; earlier Oct 9 row 13 +167 ran on the retired `autoloop.sh`, not `mine/sp/`) and caught a **25-session regression** via the ever-passed tracker (row 36). However, gate-corpus session packets on Oct 12 gained **+2,190 local screens (+29 passes)** for **+0 held-out** (row 15), and unverified queues suffered 55% no-change churn until `S63`.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:543-553`; `/home/researcher/mine/report/efficacy/data/sp_drive_totals.json:1-12`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 15, 36.
- **Verdict:** **`mixed`** (high-throughput integration engine that enabled gains when fed high-signal targets, but amplified stale-queue waste when unverified).

#### S39 — Corpus-independent missing-message/call-edge C-function audit packets
- **What it was:** Replacing coverage as the standing dispatch goal on Oct 27 (`CLAUDE.md:43`) with one-function audit packets listing C gameplay messages never printed and C call edges never invoked in JS, paired with short C proof scenarios.
- **When:** 2026-10-27 – November.
- **Cost:** Baseline **377 missing gameplay messages** and **1,052 actionable missing edges**; first batch ~370 commits (151 fixes), second interval 433 commits. Token/billing cost unmeasured.
- **Measured effect:** Cut static gaps **377 → 225 → 48 → 37 messages** and **1,052 → 969 → 393 edges**. Associated held-out movement was only **+5** (row 28, mixed with cause packets and `S68`), then **+0** (row 29) and **+0** (row 31). Part of the shrinkage came from harvesting false-positive exclusions rather than porting missing code.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:613-623`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:35`; `/home/researcher/teleport-contest/CLAUDE.md:43-68`; `data/release_deltas.csv`, rows 28, 29, 31.
- **Verdict:** **`mixed`** (improved corpus-independent source faithfulness, but weak direct held-out yield after +5 and inflated by false-positive exclusions).

#### S42 — Drop-autopsy and park-bisect dossiers, cause reconciliation
- **What it was:** Automatically generating dossiers for dropped porter batches (listing collateral sessions broken) and parked sessions (bisecting the commit that broke a once-passing game) so Opus could reconcile competing fixes.
- **When:** 2026-10-31 – November.
- **Cost:** Oct 31 release 43 commits; Nov 1 follow-up 59 commits (57 port fixes). Exact Opus spend unmeasured.
- **Measured effect:** Recovered local generated-session failures and reconciled long-parked fixes, but both associated releases—the dedicated S42 release (`f49f59b` row 36) and the mixed Nov 1 follow-up (`a3ee6f4` row 37, mostly C-function audits, here-command/save-restore, and paging/status fixes)—scored **+0 held-out**. Crucially, a memory review revealed **36 of 38 parked sessions were recorder artifacts**, and bisects sometimes blamed a faithful commit that merely exposed an older compensating bug.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:655-665`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 36–37; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/parked-sessions-are-recorder-artifacts.md`.
- **Verdict:** **`mixed`** (useful diagnostic discipline to avoid reverting faithful commits blindly, but zero measured held-out return and heavily polluted by recorder artifacts).

#### S48 — Function validation packages: line-by-line C audit, named branch witnesses and JS mutation closure
- **What it was:** Intensive per-file/per-function validation packages (`mine/ledger/<pkg>/`) requiring line-by-line C comparison, named C-recorded witnesses for every reachable branch side, and killing JS code mutants.
- **When:** 2026-11-13 – 2026-11-29.
- **Cost:** The prior report's frozen inventory lists **194 package directories** (174 `RESULT.md` (reported historical census; exact file-count snapshot not independently recovered), 153 `BRIEF.md`, 143 `gate.out`), though only **101 briefs** used the explicit C-function-package header (the rest mixed Mac rounds, session authoring, Phase II, and admin tasks). Heavy multi-tier agent use (Codex, Gemini Hydrogen, Claude); total billing unmeasured.
- **Measured effect:** Package-heavy releases on Nov 18–19 moved held-out **+189 points** (**12,934 → 13,123**; **52 → 55/56 passing**) across four releases: **+1** (row 82), **+144** (row 83), **+2** (row 85), and **+42** (row 88). Example `engrave` achieved 154/154 passing with 747 named C sides (63 excluded, 116 prior baseline) and 1,014/1,020 mutants killed or resolved (930 killed [816 base + 114 new], 69 equivalent, 15 removed; 6 open). However, self-reported markers across all 194 dirs were **87 COMPLETE / 68 PARTIAL / 39 unspecified** (not independent certification), prototype `lock` closed only **7/20 functions** with **241/1,550 mutants still open**, and false exclusions / coverage-key collisions required reopenings.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:739-749`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:33-36,66`; `/home/researcher/mine/report/efficacy/TIERS.md:21-23`; `/home/researcher/mine/pilot-lock/pkg/RESULT.md`.
- **Verdict:** **`worked`** (accompanied the campaign's final +189 held-out climb onto the 13,123 plateau across four package-heavy releases—release-level association without commit-level isolation—though costly per file and self-reported closure needed independent auditing).

#### S50 — C-file code relocation and calibrated readability probes
- **What it was:** Reorganizing JS functions into per-C-file modules via behavior-identical relocation batches, paired with a 243-question automated readability probe ("tight mode": 6 turns, 1 attempt).
- **When:** 2026-11-01–02 (relocation continued and finished 2026-11-13, `0938c0532`, +181 pairs).
- **Cost:** 206 initial behavior-identical relocation batches (~1.5 h driver runtime); 243-question probe runs (~$0.5 Haiku, ~15 min at concurrency 6 per tree run).
- **Measured effect:** Local tight-mode probe calibrated closely against organiser benchmarks (**C 81.9 / reference 74.9 / ours 71.6 / stripped 66.7** vs organiser **79.5 / 73.0 / 70.5 / 67.3**). However, default two-attempt probes saturated at **90–93%**, and tight single-run intervals were wide (**~±5.7pp**), preventing resolution of small readability gains. The +1 held-out gain in bundled release `6149486` (row 38) cannot be attributed to behavior-identical relocation.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:767-777`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:26`; `/home/researcher/mine/readprobe/README`.
- **Verdict:** **`mixed`** (improved structural alignment with C and calibrated a local readability gauge, but probe noise could not confirm small maintainability wins and relocation itself cannot move parity).

#### S68 — Behavior-identical replay speed optimization
- **What it was:** Profiling and optimizing JS display/telemetry replay paths to cut gate and scoring runtime while proving bit-for-bit output equivalence.
- **When:** 2026-10-27 release interval.
- **Cost:** Four named commits (`59aa3fa8e`, `9278d930d`, `6c4c67f89`, `d613579a3`), verified on 500-session per-step checks, a 64-session (305,545-step) benchmark, and an 8,423-session equivalence set.
- **Measured effect:** Independent retained verification benchmark confirmed **2.01× speedup** (**921.7 s → 459.4 s**; **3.02 → 1.50 ms/step**; worker bench reported 2.11×, 3.78 → 1.80 ms/step). Full **8,423 / 8,423 sessions matched identically**, with summed replay time **1.83× faster**. (Cannot be credited for the +5 parity gain in mixed release row 28.)
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:1019-1029`; `/home/researcher/mine/perf/last.md`; `/home/researcher/mine/perf/verify-bench.log`; `/home/researcher/mine/perf/verify2-equiv.log`.
- **Verdict:** **`worked`** (verified replay speedup on the retained benchmarks, with no parity differences in the 8,423-session equivalence set).

---

### 3.3 Instruments and Oracles (15 Strategies)

#### S01 — State-diff instrumentation and named bug boards
- **What it was:** Building an oracle comparing internal post-init game state between C and JS and organizing discrepancies onto named bug boards instead of lumping everything under coarse RNG divergences.
- **When:** 2026-05-13 onward (NetHack 3.7 era).
- **Cost:** Source report: ~3 h building the instrument, ~4 h porter work.
- **Measured effect:** Drove **43 sessions of state divergence to zero** across the 64-session 3.7 generation (state parity, not 43 full contest passes). Narrow schemas occasionally collapsed distinct bugs, and early telemetry readers risked copying recorded ground truth. No external judge series was recovered for this era.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:81-91`; `/home/researcher/teleport-contest/docs/TOOLING_PHILOSOPHY.md`.
- **Verdict:** **`worked`** (high return per hour in unblocking early 3.7 state debugging, with known schema-narrowness limits).

#### S06 — Dispatcher and async command replay oracles
- **What it was:** Building parameterized command-level replay oracles to test intra-file item handlers and input-consuming `do*` commands that linker `--wrap` interception could not capture.
- **When:** 2026-07-13 onward.
- **Cost:** Targeted a reported surface of 207 interception-blocked item handlers and 144 `do*` commands; build cost unmeasured.
- **Measured effect:** Canaries proved the route: `use_pick_axe` passed **3/3 clean**, and `use_camera` flagged red (RNG 3 vs 0) and subsequently landed via DeepSeek Pro. Still required faithful input-queue and callee-state reconstruction.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:151-161`; `/home/researcher/teleport-contest/docs/SESSION-STATUS-2026-07-12.md`; `/home/researcher/teleport-contest/docs/PLAN-10X-THROUGHPUT-2026-07-13.md`.
- **Verdict:** **`worked`** (unblocked command-handler testing where linker wrapping failed, though downstream supply remained constrained).

#### S07 — Fabricated/stub captures, predicate pools and constructed preconditions
- **What it was:** Synthesizing artificial C function captures and precondition states to generate unit-test packets for code that real recorded games never executed.
- **When:** 2026-08-05–09.
- **Cost:** Produced 201 packet candidates (vs 9 session-observed); Tier T 105 vs 1; compute/authoring cost unmeasured.
- **Measured effect:** Reached **1,725/1,879 (92%)** of unported functions on Aug 5 (and **1,828/1,867 [97.9%]**, wall 39, on Aug 6's `all-lane-targets` denominator), **but replay agreement on known-clean JS was only 58.5%**, with **70 disagreements caused by fabricated state artifacts**. Exemplar-object and Lua userdata biases lost more targets than they gained (+8/-12; +3/-5), and broken save/restore pairing produced zero benefit until three bugs were fixed. The cheap fleet stayed suspended to prevent corrupting correct JS.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:165-175`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:13,78`; `/home/researcher/teleport-contest/docs/MEASURE-campaign-60min-2026-08-05.md`.
- **Verdict:** **`did not work`** (high false-alarm rate actively threatened to push porters into breaking correct code).

#### S12 — Instrument-first Gate 0, positive/negative controls, scorer reproduction
- **What it was:** Mandating that every debugging or gating tool have a verified ground-truth observable ("Gate 0"), fail on zero-denominator runs, reproduce the official scorer, and pass injected-fault controls before trusting green outputs.
- **When:** May onward; hard rule by summer.
- **Cost:** Audited a shelf of ~766 tools; incremental verification overhead unmeasured.
- **Measured effect:** Exposed massive silent instrumentation failure: **9 of 9** legacy screen tools false-led or measured nothing; **16 instruments + 1 gate passed on 0/0**; **56 of 122** passing subsystems did not certify ground truth; a buggy dev runner had **inverted 24 public verdicts**; and the May 20 ratchet-driver advanced 42 depth / 41 state baselines ahead of the scorer (~355 RNG steps lower, 41 false regressions) before revert (`8f5fd5a`). Corrected scorer reproduction later reached **10/10 claimants**.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:235-245`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:10,30`; `/home/researcher/teleport-contest/CLAUDE.md:2071,2117`.
- **Verdict:** **`worked`** (prevented recurring false confidence from vacuous green gates).

#### S13 — Mutation testing of instruments and independent render digest oracle
- **What it was:** Injecting artificial faults (mutants) into JS to measure whether instruments actually catch broken code, plus building a fast JS-vs-pristine-JS render-digest oracle independent of C screen tools.
- **When:** 2026-08-27–31 onward.
- **Cost:** Early render pilot ran 174 candidates in 437 CPU-s (2.5 CPU-s/candidate, later superseded at scale).
- **Measured effect:** Reported **93.4% RNG-axis mutant kill rate**. The independent render oracle ran at **0.88 s/session vs 3.57 s/session** for RNG on the same 14 sessions (~4× faster). Also caught instrument blind spots: an early status-line test certified 24 real faults but **0** (`|F| = 0`) inside the instrument's intended domain (rows 22–23).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:249-259`; `/home/researcher/teleport-contest/CLAUDE.md:2508-2511`; `/home/researcher/teleport-contest/docs/INSTRUMENT_FITNESS_HARNESS.md`.
- **Verdict:** **`worked`** (turned instrument trust from assumption into measurement and later underpinned the `S47` curated suite).

#### S26 — Checkable coverage, mutation-based observability and mapdump
- **What it was:** Using mutation sampling to measure what fraction of covered C branches actually perturb contest-visible outputs ("checkable coverage"), and testing whether periodic internal map dumps (`mapdump`) rescue unobservable ("dark") coverage.
- **When:** 2026-09-02 onward.
- **Cost:** Sampled up to 3 covering sessions per site (median 10–99 available); compute total unmeasured.
- **Measured effect:** Against **56.724% raw coverage** (91,093/160,590), estimated contest-checkable coverage was only **42.78%** (68,698; interval 40.20–45.01%). Adding `mapdump` raised this by only **+0.33pp** (to 43.11%, 69,224), and full per-turn dump frequency rescued just **2/333 sites [0.2–2.2%]**—falsifying dump frequency as a coverage lever while confirming `mapdump`'s diagnostic value (187/333 [56.2%] moved `mapdump` in the channel table: 181 three-channel + 4 screen+mapdump + 2 mapdump-only; prose summary quoted 181/333).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:431-441`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:22-23`; `/home/researcher/teleport-contest/CLAUDE.md:511,528-535`.
- **Verdict:** **`mixed`** (critical measurement insight showing raw coverage overstated oracle strength by ~14pp, while the `mapdump`-frequency rescue idea itself failed).

#### S29 — Portable native capture reconstruction, certificate controls and cluster rollout
- **What it was:** Certifying bounded input-only C capture reconstruction and piloting multi-worker cluster execution (1 vs 8 workers) before considering a 32-worker rollout.
- **When:** 2026-09-25–26.
- **Cost:** Mixed matrix of 20 C bodies; cluster pilot ran 68 requests / 17 functions (1 vs 8 workers, single trial/config).
- **Measured effect:** Scaling 1 → 8 workers cut Job wall time only **14%** (122 → 105 s) while multiplying Node CPU **2.7×** (45.77 → 124.16 s, omitting native children) and bundle transfers **8×** (414 MB → 3.314 GB). Including serial acceptance, total wall dropped only **~8%** (243.1 → 224.8 s). Based on this measurement, the **32-worker rollout was withheld**. No gameplay JS changed.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:473-483`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:27`; `/home/researcher/teleport-contest/docs/CAPTURE-CLUSTER-ACCEPTANCE-2026-09-26.md`.
- **Verdict:** **`mixed`** (good disciplined engineering that avoided a wasteful 32-worker deployment, but yielded no direct gameplay parity).

#### S36 — Competitor ports as black-box differential filters and component sweeps
- **What it was:** Running other public entries (without reading competitor code in this audit) as black-box oracles to separate truly fixable bugs ("they pass, we fail") from recorder noise across reseeded public games (`HV`), 319 component scenarios, and option sweeps.
- **When:** 2026-10-20 onward.
- **Cost:** >11,000 reseeded public `HV` games, `HV-opts` option sweeps, 319 component scenarios, and later Nov 29 `pd` option/date/chargen sweeps; compute/porter spend unmeasured.
- **Measured effect:** `HV` fixed **186/189** reference-passed failures (fresh gap 33 → 11) for only **+2 held-out** (row 23). Component parity rose **85.0% → 93.4%** vs reference 88.1% (we-fail/they-pass 32 → 6) for **+0 held-out** (row 26). `HV-opts` option sweeps cut the gap from **168 → ~57** for **+0 held-out** (row 25). (Contrast with `S41`, where the same black-box filter aimed specifically at RNG divergences did accompany +535.)
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:571-581`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:34`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 22–23, 25–26.
- **Verdict:** **`mixed`** (excellent filter for proving local fixability, but fixability on reseeded/option corpora did not guarantee held-out distribution overlap).

#### S37 — Timezone/date calibration, DST and recorder environment alignment
- **What it was:** Aligning game-clock timezone (from Brisbane +10h to organiser US-Eastern), Daylight Saving Time (DST) handling, and date-offset constants with the organiser's environment.
- **When:** 2026-09-09 – November.
- **Cost:** Isolated revert across 690 sessions in Sep; DST re-recording of 1,590 sessions (`rerec-dst`, 8.61 GB) in Nov.
- **Measured effect:** Reverting only the Sep offset flip proved it accounted for **+2 screens** (104,772 vs 104,774), not the wave's +965 (pet-swap caused the rest). Moving to US-Eastern in Oct lifted the leaders' timezone cluster from **4 → 12/12 locally**, yet release `973225e` (row 24) scored **+0 held-out**. Necessary for clean oracle alignment, not a large direct score lever.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:585-595`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:32`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, row 24; `/home/researcher/teleport-contest/CLAUDE.md:1776-1784`.
- **Verdict:** **`mixed`** (prevented environment drift and debunked misattributed offset credit, with +0 measured held-out impact on its own release).

#### S44 — Mac oracles and exact C/platform-bug reproduction
- **What it was:** Matching the organiser's macOS platform identity (`-DORGANISER_MACOS_IDENTITY`) and running native Mac trials to test hypotheses about libc, regex, options, `qsort`, and malloc/use-after-free (UAF) allocator behavior.
- **When:** 2026-09-08 identity fix; native Mac trials 2026-11-08 – 2026-11-29.
- **Cost:** 234 oil cases; 360 UAF repeat runs (12 templates × 30); Nov 22 batch of 529 scenarios across 7 families (entire `mine/macbatch/` dir across Nov 22–28 runs: 5.54 GB).
- **Measured effect:** Sep identity re-recording measured **+51 screens / +3 passes** across 690 sessions—far below the earlier ~1,180-point upper-bound claim. Native Mac trials **falsified the allocator-LIFO hypothesis** (234 oil cases matched Linux; 360 UAF repeats had zero RNG/screen diffs aside from 2 exit races). Nov 22 batch logged 104/529 raw `DIFF`s (plus 529 `MAC-ONLY` AppleDouble metadata rows), of which **54 had a `.nethackrc` path-string difference as their first reported mismatch** (41/43 in `E-optn`, 5/5 `A-libc`, 5/5 `B-utf8`, 2/2 `F-symset`, 1/37 `D-regex`), the other **50/529 had a non-path first reported mismatch** (`D-regex` 36/101, `C-save` 12/54, `E-optn` 2/66 regex errors). Critically, assuming the team's own Mac kit matched the organiser's UTF-8 move encoding caused a **-585 net held-out regression** on Nov 9 (row 51, a 28-commit bundle that simultaneously raised passing 50→51 and RNG 98.84%→99.998%), confirmed and reversed (+618 to 12,930; +33 net across rows 51–52 combined) via `release-revert.sh` on row 52 before permanent revert `a97e6882c` on `main`.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:683-693`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:31,37-38`; `/home/researcher/mine/report/efficacy/data/macbatch_platform_comparison.csv:1-8`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/heldout-drop-64b964f-bisect.md`.
- **Verdict:** **`mixed`** (native Mac trials saved the team from chasing bogus libc/allocator theories and quantified real regex and APFS save-file platform gaps, but trusting an uncalibrated local Mac kit caused the campaign's worst held-out regression).

#### S61 — Recorder provenance, manifest locks, deterministic builds and artifact quarantine
- **What it was:** Pinning exact recorder build hashes, patch application integrity, `HOME` path length (35 visible chars), seekable `FILE` stdin rewind on compressor `freopen()` (replaying up to 4,095 keys twice; fixed by switching stdin to a pipe), durable `/home` storage (after an Oct 6 root disk failure wiped `/tmp`), and committed `MANIFEST.json` files.
- **When:** Throughout; major repairs September – November.
- **Cost:** Repeated audits, including 688/688 train eventlog identity checks across 122,603 steps / 5,273,350 draw lines.
- **Measured effect:** Fixed **13/342 malformed hunk headers** across 5/11 patches (achieving byte-identical patch application across methods) and isolated **7/16,764** coverage-vs-recorder divergent games. Conversely, lapses before full quarantine were costly: 8 uncommitted board corpora were lost Sep 5, container/toolchain loss halted C work Sep 29, and the Oct 6 `/tmp` loss wiped active corpora.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:921-931`; `/home/researcher/mine/report/efficacy/TIMELINE.md:36,40`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:81`; `/home/researcher/teleport-contest/CLAUDE.md:252-256,472-481,591-598,859-868,1902-1908`.
- **Verdict:** **`worked`** (essential evidence-integrity infrastructure; every lapse directly produced false bugs or lost work).

#### S64 — Constants/type-ordering oracle and mechanical semantic lints
- **What it was:** Automated checks (`c-const-oracle.mjs`, undefined-constant/return/condition-term lints) comparing C preprocessor constants, enum ordinals, integer narrowing, and string contracts against JS.
- **When:** August – November.
- **Cost:** Lightweight automated scripts (requires `clang` toolchain); exact runtime unmeasured.
- **Measured effect:** Example `eat` package continuation resolved **154/159 bindings** (152 exact + 2 adapter aliases; 5 JS-only unresolved) (a qualitative note in `STRATEGIES.md` about package `int`/`short` narrowing fixes has no quantified count in the cited sources). However, naive `grep`/static lints had high false positives (stale 3.7 values, missing `#ifdef` stripping on `monsters.h` ordinals). No standalone held-out delta isolated.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:963-973`; `/home/researcher/teleport-contest/CLAUDE.md:63-68`; `/home/researcher/mine/ledger/eat/RESULT.md`.
- **Verdict:** **`mixed`** (cheap hygiene check when preprocessed properly via clang, noisy otherwise, with no isolated judge attribution).

#### S65 — Targeted state-observer insertion after typed C writes
- **What it was:** Inserting zero-time inspection commands (inventory, enlightenment, discovery, overview, options) immediately after typed C state writes to uncover hidden-state bugs invisible during normal play.
- **When:** 2026-11-11.
- **Cost:** Pilot covered **40 targets**, **606 probes** across 113 sessions, plus 24 positive-control wizard probes (`mine/stateobs/`, 975 MB).
- **Measured effect:** Although reach rose from ~21% to **96% valid probes (583/606)** and positive controls caught 4 observer-only defects (plus 4 already visible), the pilot exposed **zero hidden target-state defects across all 40 targets** (finding only 1 corner-menu rendering defect in 2 probes). Arm-point location succeeded on only 16/114 session-target pairs, and observers could mutate per-object `dknown` state via `xname`. Pilot explicitly recommended not scaling target-driven probing as built (proposing a narrower variant instead).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:977-987`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:46`; `/home/researcher/mine/stateobs/PILOT-REPORT.md`.
- **Verdict:** **`did not work`** (cleanly falsified in pilot before scaling).

#### S66 — Native UBSan/MSan census with RNG-fidelity controls
- **What it was:** Running NetHack C under UndefinedBehaviorSanitizer (UBSan) and MemorySanitizer (MSan) to catch C undefined or uninitialized behavior that JS might translate differently.
- **When:** 2026-11-20.
- **Cost:** UBSan over **2,044 sessions** (1,758 RNG-valid); MSan over **276 sessions** before supervisor stop; ~0.73 GB retained (`mine/ubsan/`).
- **Measured effect:** Found 262 distinct UBSan sites (157 RNG/hash, 103 gameplay, 2 tty), with 1,750/1,758 sessions staying RNG-identical. Triaging the top 40 plus non-idiom tail yielded **zero confirmed observable JS differences** and zero repros; MSan likewise yielded **zero observed gameplay/RNG defects** (and system `libtinfo` generated ~10.9k false reports/session until ncurses was instrumented).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:991-1001`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:47`; `/home/researcher/mine/ubsan/REPORT.md`.
- **Verdict:** **`did not work`** (zero observed defects in checked ordinary-play sites; library functions like `snprintf` truncation and `glibc` `'%'` handling lie outside UBSan).

#### S67 — C-idiom semantic census and ten-class human/model triage
- **What it was:** A structured census of 10 C-vs-JS semantic hazard classes (pointer-vs-empty-string, static buffers, fixed buffers, `printf` widths, signed `char`, integer narrowing, `atoi`/signed div, double-eval macros, `qsort` comparators, function-local statics) with manual/model triage.
- **When:** Late November (undated brief).
- **Cost:** **228 triaged records** sampled across **22,161 census rows** in 10 class files (`mine/idiom/triage/A.json`–`J.json`). Exact agent hours unmeasured.
- **Measured effect:** Found **1 confirmed difference** (class G: `statuslines=4294967299` wraps to 3 via C `atoi` while JS `parseInt` rejects it—requiring an extreme `rc` value) and **6 unconfirmed leads** in triage JSON arrays (4/6 non-ASCII bytes ≥0x80 untestable under the UTF-8 recorder, plus 3 additional high-byte `DIFFERS` rows in class I not counted in that array). Triagers judged the inspected sites in classes A–F, H, and I exhausted for ordinary ASCII play (and class J for its ~110-row mutable/written subset, leaving 151 module-level `let`s unaudited) because prior work had already replicated those idioms. No isolated judge gain.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:1005-1015`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:48`; `/home/researcher/mine/report/efficacy/data/idiom_triage_totals.csv:1-11`.
- **Verdict:** **`did not work`** (valuable as confirmation that ordinary-play C-idiom drift was mostly closed, but negligible marginal bug yield late in the campaign).

---

### 3.4 Corpora and Fuzzing / Coverage (18 Strategies)

#### S08 — Map-aware/verb-directed planners and white-box world construction
- **What it was:** Building map-aware and verb-directed input planners plus white-box constructed worlds (`des`-level setups and argument-seed sweeps) to reach uncovered C branches faster than random movement.
- **When:** 2026-08-05–07.
- **Cost:** Distributed fleet loop ran **209 rounds** (38.1% → 46.8%); local single-process replication ran **66 rounds / 21,605 s wall time** (~6.0 h; 0% → 45.9%); argument seeds expanded **4× (12 → 48)**.
- **Measured effect:** Constructed worlds lifted period-specific coverage **38.1% → 46.8%** (fleet run), but **4× argument-seed compute bought only +1.8pp**, and the **15 `des-level` pulls** inside the final 20 mixed-arm replication rounds averaged just **32.1 blocks/round** vs cold-start-inflated 678. Map-aware planning did **not** beat controls: single-seed variance was **1,189 branches** vs arm differences of ~80, forcing withdrawal of an initial under-replicated +14–30% wide-action vs planned claim.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:179-189`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:14-15`; `/home/researcher/teleport-contest/docs/MEASURE-coverage-directed-planning-2026-08-05.md`; `/home/researcher/teleport-contest/docs/MEASURE-coverage-lane-saturation-2026-08-07.md`.
- **Verdict:** **`did not work`** (planners did not survive seed replication; world construction saturated rapidly).

#### S15 — Generated train/sealed split, retention and fitting tripwire
- **What it was:** Splitting locally generated 5.0 sessions into a porter-visible `train` set (688 sessions from 173 templates: 44 public + 129 recombinations) and a measure-only `sealed` set (~300 sessions; plus a separate historical 60-session `tranche`) to detect overfitting to train.
- **When:** 2026-08-24 onward; retired as steering target 2026-09-01 (kept as fitting tripwire).
- **Cost:** ~988 generated sessions and periodic sealed exams; compute unmeasured.
- **Measured effect:** Clean paired window showed **+602 train → +6 sealed**; train added only **+4.06pp** C branch coverage over public. Worse, unequal-commit exams initially manufactured a bogus **0.024× transfer collapse** and **1.25× recovery**. A quadratic fit across 13 exams estimated a **79.6% sealed asymptote** (adj R² = 0.985), indicating the old "85% of sealed" target was likely infeasible. Because `sealed` drew from the same local generator distribution as `train`, a 99.9%-train tree still scored only **57.6% on judge held-out** on Sep 30.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:277-287`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:16-17`; `/home/researcher/teleport-contest/CLAUDE.md:82-93,1265-1287`.
- **Verdict:** **`mixed`** (useful as an internal overfitting tripwire once paired on identical commits, but failed as a held-out judge proxy because it shared the train distribution).

#### S16 — RNG reach census and cost-ranked dark-function frontier
- **What it was:** Statically enumerating all C functions that call NetHack's random-number generator (RNG) and ranking those never seen in any recorded session ("dark functions") by precondition cost.
- **When:** 2026-09-01 onward.
- **Cost:** Repaired static census across 34 corpora / 5,027 sessions; scripting cost small.
- **Measured effect:** Identified **871 RNG-drawing C functions**: 523 reached, **348 never observed drawing**, **196 lacking same-name JS definitions**. A targeted `itemuse` wave (48 sessions) reached **22 new drawing functions** (14 dark-and-unported). However, an initial parser bug caused a **13.6% false-negative rate** before repair, and zero RNG draws did not prove zero execution (`worm.c` had 0 recorded draws yet **18.5% branch coverage** and 10/27 functions executing; Astral reached 176/382 `mplayer` branches).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:291-301`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:18,79`; `/home/researcher/teleport-contest/CLAUDE.md:96,558,1215`.
- **Verdict:** **`mixed`** (helped seed targeted authoring arms once the parser was fixed, but RNG-draw absence was strictly dominated by direct branch coverage).

#### S17 — Reach-directed hand-authored wizard arms and modular arm registry
- **What it was:** Writing modular, hand-authored wizard-mode test scripts ("arms") targeting specific unreached C subsystems rather than reseeding old scripts.
- **When:** 2026-09-01–14 onward.
- **Cost:** 20 arms authored on Sep 3 yielding 436 recorded sessions; authoring/agent effort unmeasured.
- **Measured effect:** Added **+6,413 complete-union C branches (+4.00pp)**—**14.7 branches/session** overall, with a new arm's first 8 sessions yielding **~90–92 branches/session** vs **2.44** for cluster reseeding at that base. File coverage jumped sharply (e.g., `ball.c` **26.88% → 64.84%**, `vault.c` **24.18% → 52.29%**). Also debunked a false decay claim: unequal round sizes (4/3/2/2 arms) had masked a nearly linear per-arm yield (2,466 / 2,933 / 3,010 / 1,969; R² = 0.9977). Most individual arms saturated at 8–12 sessions (except `newsymvis`, ~40/session tail).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:305-315`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:19`; `/home/researcher/teleport-contest/CLAUDE.md:284-296,427-435,2465-2477`.
- **Verdict:** **`worked`** (highest-yield coverage mechanism by an order of magnitude—though coverage itself still required distribution alignment to move held-out).

#### S18 — 90% C branch-coverage steering goal and exact union accounting
- **What it was:** Adopting **90% C branch coverage** as the campaign's primary steering objective (replacing "85% of sealed"), tracked with exact branch-identity unions over the pinned C build (160,590 branches, later 160,846 with 256 `capture.c` branches).
- **When:** 2026-09-01 – 2026-10-27 (user demoted coverage to a diagnostic lens on Oct 27).
- **Cost:** Massive September–October corpus generation: **27,922 sessions** in union v3 alone; ~48.5 GB of obsolete Unix-identity probe dirs in `corpus-generated/v5/`.
- **Measured effect:** Lifted raw branch coverage from **29.29%** (47,034/160,590 public baseline) to **67.627%** (Sep 3) and **76.88%** (123,664/160,846 on Sep 24), with Oct **validated** coverage reaching **80.6%** on the filtered `vcov` denominator (~142k branch outcomes, not directly comparable to raw 160,846). Coverage-pool porting accompanied **+167 held-out** on Oct 9 (row 13, 588 commits). Yet as a steering goal it failed two tests: (1) on Sep 30, a public-100%/train-99.9% tree built during the coverage push scored only **57.6% judge held-out**; and (2) the sampled structural ceiling was revised down from **95.17% to 87.4% [85.9–89.0%]** (rater κ = 0.37), putting 90% above that sampled ceiling estimate (the same source gives 92.9% when only sites both raters call dead are excluded).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:319-329`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:16,24`; `/home/researcher/teleport-contest/CLAUDE.md:43-74,218,647`.
- **Verdict:** **`mixed`** (exact-union accounting was a genuine diagnostic asset and coverage-pool porting coincided with +167, but 90% branch coverage exceeded the revised sampled ceiling estimate and a weak held-out predictor).

#### S19 — Cross-state program generation with null controls
- **What it was:** Generating wizard test programs that systematically crossed hero intrinsic-property vectors (`u.uprops` via `#wizintrinsic`) against feature actions (the `tools` arm in the pilot), tested against identical null-control programs with the state vector stripped.
- **When:** 2026-09-02 onward.
- **Cost:** Pilot comparison against matched null controls; compute total unmeasured.
- **Measured effect:** At ~51% coverage saturation, state-cross yielded **18.6 branches/session vs 10.3 for null controls** (**+8.3 state effect, 1.81×**; **1.57×** per 1,000 steps). Yield remained saturation-dependent: the null arm without the state vector (`statecrossnull`) on the already-covered `tools` target dropped back to the 10.3 reuse floor.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:333-343`; `/home/researcher/teleport-contest/docs/analysis/PILOT-STATE-CROSS-2026-09-02.md`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/operator-yield-is-saturation-dependent.md`.
- **Verdict:** **`worked`** (cleanly demonstrated real combinatorial coverage lift over matched null controls, subject to saturation).

#### S20 — GREYONE-shaped taint/conformance-directed decision-tape fuzzing
- **What it was:** Mutating decision-tape slots attributed via taint/conformance tracking to steer execution toward specific uncovered C branches.
- **When:** 2026-09-02–03.
- **Cost:** Controlled comparison of **312 recorded sessions per arm** (directed vs blind).
- **Measured effect:** **Directed fuzzing lost to blind fuzzing: 15.50 vs 17.83 branches/session.** Only **22/208** directed mutants moved the target function, and within-slot agreement was only 1.82× between-slot because tape edits altered program length and cascaded 3,000–5,000 branch diffs downstream. (Separately, `STRUCT-4` fitness beat `S1`: 103/104 vs 65/104 positives.)
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:347-357`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:20`; `/home/researcher/teleport-contest/CLAUDE.md:302`.
- **Verdict:** **`did not work`** (cleanly falsified against blind control on 312 sessions/arm).

#### S21 — Bandit/novelty-proxy scheduling of generation operators
- **What it was:** Multi-armed bandit and 4-gram novelty-proxy scheduling to dynamically allocate fuzzing/generation budget across operators (early May AFL/Thompson code existed; the Sep v5 portfolio bandit was evaluated and declined).
- **When:** Early harness in May; v5 portfolio bandit declined 2026-09-02.
- **Cost:** Proposed 12-arm portfolio (~2 CPU-min/eval); avoided build cost by measuring first.
- **Measured effect:** Comparable-base reuse operators clustered within a **7% spread (10–11 branches/session)**, whereas new-target programs spanned **17–105 branches/session (median 45)**—meaning a bandit would optimize the negligible axis. Four-gram novelty correlated with true branch gain at **ρ = +0.014 (permutation p = 0.836, N = 11)**—pure noise.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:361-371`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:21`; `/home/researcher/teleport-contest/CLAUDE.md:1138`.
- **Verdict:** **`did not work`** (proxy had zero correlation with yield; wisely declined before building v5).

#### S22 — Cluster reseeding of existing arms and saturation-based allocation
- **What it was:** Running large-scale cluster reseeds of existing wizard arms, then reallocating seeds specifically toward non-saturated arms.
- **When:** 2026-09-02–03.
- **Cost:** Reported historical generation totals were **13,767** sessions for Waves A–C and **2,952** for Wave D (not independently recovered from primary receipts in this recheck). The primary coverage record supports 2,800 stratified A–C sessions, 300 measured Wave D sessions, and 323 Wave E sessions.
- **Measured effect:** Wave D full-union reseeding added only **+2.44 branches/session**; targeting non-saturated arms in Wave E raised this **+31% to +3.19 branches/session**—still ~30× below new-target authoring (~90–92/session at that base). Over-provisioning 120–500 sessions/program wasted CPU on saturated arms.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:375-385`; `/home/researcher/teleport-contest/CLAUDE.md:404`; `/home/researcher/teleport-contest/docs/analysis/SCALE-VS-AUTHORING-2026-09-02.md`.
- **Verdict:** **`mixed`** (saturation-aware reallocation beat flat reseeding by +31%, but reseeding itself was far less productive than authoring new targets).

#### S23 — Cheap-return forkserver, fastscore and save/restore return
- **What it was:** Implementing a C forkserver (~20 ms/child), `fastscore` (~5 ms/child), and save/restore state return (0.12–0.26 s) to replace ~4.4 s full session replays during mutation/coverage experiments.
- **When:** 2026-09-23–24.
- **Cost:** Documented build/eval ledgers total ~9.7 local CPU-h / ~5.5 h wall across forkserver (~4.1 CPU-h / ~3.2 h), R3 (~4.5 local + 0.1 cluster CPU-h / ~1.3 h), and `fastscore` (~1.1 CPU-h / ~1 h); runtime speedup **~213×** (~4.4 s → ~20 ms/child).
- **Measured effect:** Made exact-union branch scoring and controlled blind/Go-Explore/suffix experiments fast enough to falsify weak algorithms cleanly before deploying them at scale. Required fixing an EOF drain bug (16 keys) that otherwise manufactured phantom coverage, and noting that save files do not persist PRNG state.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:389-399`; `/home/researcher/teleport-contest/CLAUDE.md:232`; `/home/researcher/teleport-contest/docs/analysis/FORKSERVER-2026-09-23.md`.
- **Verdict:** **`worked`** (high-leverage experimental infrastructure, not a direct parity mechanism).

#### S24 — Blind wizard-vocabulary fuzzing
- **What it was:** Fast blind fuzzing over a broad wizard-mode command/actuator vocabulary using the forkserver.
- **When:** 2026-09-23–24.
- **Cost:** **64 CPU-hours** in the saturation experiment.
- **Measured effect:** The 64 CPU-h blind T1 saturation run harvested **5,740 reproduced branch identities** (**60% [3,433] in the first 8 CPU-hours** before plateauing), while total two-fold v1→v3 union growth across blind, Go-Explore, suffix, swarm, and `sat-roles` reached **~7,800 identities** (exact 7,796). Removing wizard actuators collapsed yield to **0.05×**. Replacing a biased per-function proxy (ρ = 0.62, up to 5× per-corpus errors) with exact-union scoring established the true saturation curve.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:403-413`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:25-26`; `/home/researcher/teleport-contest/CLAUDE.md:218-222`.
- **Verdict:** **`mixed`** (strong one-time 8-CPU-h coverage harvest when wizard actuators were enabled, followed by steep saturation and no direct held-out attribution).

#### S25 — Go-Explore, suffix fuzzing and rarity-picked snapshots
- **What it was:** Testing Go-Explore state-archiving, suffix fuzzing, and rarity-weighted snapshot selection against blind wizard fuzzing (`S24`), pre-registering a +25% superiority bar.
- **When:** 2026-09-23–24.
- **Cost:** 5-seed controlled experiments on forkserver.
- **Measured effect:** Go-Explore beat blind by **+8% across 5/5 seeds**—a real positive margin, but well below the pre-registered **+25%** deployment bar. Suffix fuzzing and rarity snapshots failed to beat blind once re-scored on exact branch unions (the earlier per-function proxy had produced false wins/zeros). Residue analysis showed **0/100 sampled** uncovered branches were simple numeric thresholds, providing no support for a branch-distance SBST loop on that sampled residue.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:417-427`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:25-26`; `/home/researcher/teleport-contest/CLAUDE.md:238`.
- **Verdict:** **`mixed`** (Go-Explore's +8.2% across 5/5 seeds was pre-registered `INDETERMINATE`—positive but short of its +25% deployment threshold—while suffix and rarity variants failed to beat blind).

#### S40 — Dark-coverage authoring aimed at never-executed branch sides
- **What it was:** Directing models (Codex, then GLM/Sonnet) to author short scenarios (`dk1`–`dk27`) targeting specific C branch sides that zero existing sessions had ever executed.
- **When:** 2026-10-28 – 2026-11-03.
- **Cost:** `dk1` 96 scenarios, `dk2` 96 scenarios, continuing through `dk27`; compared against 21,228 exploration sessions. Local `dk*` corpora totalled **24.20 GB across 30 dirs** in `AUDIT.md` §3 (23 grouped `dk*` dirs at 13.35 GB + 7 individually listed `dk*` dirs at 10.85 GB; 31 `dk*` dirs on disk).
- **Measured effect:** Initially beat broad exploration by ~300–500× per session: `dk1` added **+1,063 validated outcomes** (~11.1 per authored scenario, 21 per passing session) and `dk2` added **+926** (~9.6 authored, 14 passing), vs **+609 (~0.03/session)** for 21,228 exploration sessions, lifting validated coverage **71.1% → 72.5% → 80.6%**. On held-out, however, `dk1–dk4` accompanied only **+11** (row 30) and `dk3–dk9` scored **+0** (row 31). By `dk23–27`, marginal coverage fell to **~0.1pp/round** (`dk27` +0.0pp, 1 failure), and the chain was halted while ~1,775 fixable sessions waited in queue.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:627-637`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:36`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 30–31, 34; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/dark-coverage-authoring.md`.
- **Verdict:** **`mixed`** (far more efficient than blind exploration at reaching dark C code, but minimal held-out transfer (+11 then +0) and rapid late-round saturation).

#### S43 — Multi-segment save/restore and storage lifecycle campaigns
- **What it was:** Generating multi-segment save/restore games (including suffixed-name restores, shape-changer restore state, and overwrite prompts) to test cross-segment persistence that single-launch games never hit.
- **When:** September – November; expanded to portable state in Phase II.
- **Cost:** Oct 31 mixed release had 267 commits; successor release included ~25 save-state fixes. Compute/agent spend unmeasured.
- **Measured effect:** Fixed genuine save/restore defects locally, but the save-heavy Oct 31 release (`a2f3f7c`, row 34) scored **+0 held-out**. The next mixed release (`7fd845e`, row 35: ~60 paging/redraw + ~25 save/restore + RNG) gained **+15 held-out screens** while held-out RNG stayed flat (pointing primarily to the display/paging axis). Phase I screen parity did not certify Phase II portable Livesnap state (`S54`).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:669-679`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:25`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 34–35.
- **Verdict:** **`mixed`** (fixed real persistence bugs locally, but showed +0 held-out gain on its dedicated release and unisolated impact on row 35).

#### S45 — Differential fuzzing with cause signatures, ddmin and C reconfirmation
- **What it was:** Fuzzing JS directly against C to harvest small, reproducible screen/RNG mismatches, grouping by cause signature, minimizing failing key sequences via delta debugging (`ddmin`), and reconfirming on C before queuing porter packets.
- **When:** 2026-11-10 onward.
- **Cost:** Pilot `run4` **1.83 h fuzzing + ~38 min drain across 20 processes** (11,948 candidates); initial scale-up **4h 22m**, plus ~65 additional local hours in `scale.log` (`run5`–`run8`; `mine/difffuzz/`, 764 MB).
- **Measured effect:** Pilot `run4` found **145 new signatures** (~30 estimated root causes, **530/1,308** divergences config-path artifacts; ~79 sigs/h), and across all pilot runs (`166` total sigs) yielded **138 minimized repros** and **116 reference-passed**. Scale-up added **74 new causes / 57 reference-passed** (~17 causes/h); region-seeded fuzzing reached **28 causes in its first hour** vs ~5–8/h. Contributed packets to mixed Nov releases (e.g., row 62 +4, row 95 +4 recovery), with no isolated held-out attribution.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:697-707`; `/home/researcher/mine/difffuzz/PILOT-REPORT.md`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/differential-fuzzer.md`.
- **Verdict:** **`worked`** (for fast discovery of minimal, C-reconfirmed, reference-passed repros—with the caveat that signatures overcount root causes and held-out impact was not isolated).

#### S46 — Cluster differential fuzzer (`cfz`), screen/game arms and deduped queue
- **What it was:** Scaling differential fuzzing (`S45`) onto the cluster with dedicated screen and gameplay arms and a deduplicated failure queue.
- **When:** 2026-11-20 – 2026-11-29 (begun *after* the port had already reached its final 13,123 plateau on Nov 19).
- **Cost:** **218 completed rounds** (`r2`–`r219`; `r1`/pilots and unfinished `r220` excluded); 12.73 GB in MinIO `fuzz/` (`AUDIT.md:18`).
- **Measured effect:** Logged **869 candidate-return events** (**466 already known locally**), **375 queued**, **374 minimized**, and **295/374 reference-passed** (`vtjeng`). Later rounds frequently returned all-known causes. Across the entire retained `cfz` window (ledger rows 89–124, including post-close rows 123–124), **held-out remained completely flat at 13,123** (aside from the temporary -4/+4 regression/recovery on rows 94–95).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:711-721`; `/home/researcher/mine/report/efficacy/data/cfz_totals.json:1-19`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:66`.
- **Verdict:** **`mixed`** (found 295 reference-passed minimized repro events for long-tail hardening, but yielded **+0 incremental held-out points** during its 9-day cluster run).

#### S62 — Screen-driven autonomous play bot and exploration
- **What it was:** An autonomous terminal-screen-driven bot playing ordinary NetHack games to generate non-wizard play trajectories.
- **When:** 2026-10-30 (validation) and 2026-11-02 (`--style coverage` mode, per dated `/home/researcher/mine/bot/README.txt:63,70`).
- **Cost:** 3 validation games (400 keys each) plus 1 longer run (1,227 keys / 1,710 turns, 76 s engine time); subsequent `--style coverage` rounds ran in the `rkg` rotation (e.g., 120 games/round); total spend unmeasured.
- **Measured effect:** Validation games reached depth 4 and matched **2,427/2,427** screens against independent JS `runSegment` replays—but **C was not run**, making validation port self-consistency only. (Note: the ~0.03 validated outcomes/session figure [609 across 21,228 sessions in `S40`] came from `fx5-*` frontier exploration `cov-inc5.log` on Oct 28, two days before `mine/bot` was written, not from `S62`.) Coverage-style bot rounds entered `rkg` (e.g., round 339: 9/120 failing, 4 fixable), but had no isolated held-out gain.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:935-945`; `/home/researcher/mine/bot/README.txt:63-76`; `/home/researcher/mine/bot/result.md`.
- **Verdict:** **`unmeasured`** (validation lacked C ground truth and downstream `--style coverage` parity lift was never isolated from `rkg`).

#### S69 — Bones-focused multi-game scenario authoring
- **What it was:** Authoring paired multi-game scenarios exercising NetHack's shared-storage death/bones-file/rebirth mechanics that single-game runs cannot reach.
- **When:** 2026-10-25 (mid-campaign; `mine/bones1/` timestamps `2026-10-25 13:51–14:51Z`; `SUMMARY.txt` text itself is undated).
- **Cost:** 16 authored games in `mine/bones1/`; authoring cost small.
- **Measured effect:** Exposed a sharp local parity gap against two black-box references: **ours passed 4/16, `richie` 0/16, `noah` 16/16**, registering 12 verified-fixable failures. Downstream local landing **was** measured the next day in ledger **row 27 (`2026-10-26`, `19f28dd`)**, where `proxy.bones1` rose to **11/16** alongside a bones recorder fix in the **+128 / +3 passing** release (`11,943 → 12,071`); only isolated held-out transfer remains unmeasured.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:1033-1043`; `/home/researcher/mine/bones1/SUMMARY.txt`; `/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json` (row 27).
- **Verdict:** **`unmeasured`** (uncovered 12 locally failing bones sessions and lifted `bones1` local parity from 4/16 to 11/16 within row 27's bundled +128 release, but isolated held-out transfer is unmeasured).

---

### 3.5 Held-Out Strategy and Releases (7 Strategies)

#### S30 — Organiser scenario conversion, temporary splits and unsealing
- **What it was:** After discovering on Sep 30 that a 100%-public / 99.9%-train port scored only **57.6% (6,490/11,265)** on held-out, converting **39 older organiser scenarios** (`scenario-v0`, split 21 train / 18 sealed, then unsealed) and hand-authoring **60 contest-shaped `scenario-v1` games** (30/30 split) to match the hidden distribution's length and structure.
- **When:** 2026-09-30 – 2026-10-02.
- **Cost:** Waves 1009–1052 across ~333 commits (rows 6–9); agent billing unmeasured.
- **Measured effect:** Largest release-level judge jump of the campaign: **`scenario-v0` train accompanied +1,940** (6,624 → 8,564, 16 → 23/44 passing, row 6), and **unsealing/completing `scenario-v0` accompanied +1,006** (8,564 → 9,570, 23 → 27/44, row 7)—**+2,946 held-out points in 24 hours**. Interestingly, local `v0` sealed moved only +89/1,081 gap (74.5% → 76.6%, 0 new passes), understating true judge transfer. By contrast, own-authored **`scenario-v1`** regressed **-20** (row 8) and then scored **+0** despite 58/60 passing locally (row 9).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:487-497`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:12-13`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 6–9; `/home/researcher/teleport-contest/docs/PLAN-HELDOUT-2026-09-30.md`.
- **Verdict:** **`worked`** (organiser-originated `scenario-v0` was the single highest-return intervention of the entire campaign; self-authored `scenario-v1` did not replicate that transfer).

#### S31 — Organiser recipe variants (OEV/BPN), then saturation
- **What it was:** Generating systematic variations (`OEV`, `BPN` 5.0-new-feature families) of organiser-style recipes to catch neighboring gameplay defects.
- **When:** 2026-10-03–04.
- **Cost:** 44 commits in first OEV release (row 10), then 78 and 102 commits in subsequent variant rounds (rows 11–12).
- **Measured effect:** First wave (`OEV` 51/51 + `scenario-v1` 60/60) accompanied **+619 held-out points and +9 passing sessions** (9,550 → 10,169; 27 → 36/44, row 10). Immediately saturated: second wave (`OEV2` 99/99, `OEV3` 109/117) gained **+3** (row 11), and third wave (`BPN` + `OEV3–11`) gained **+1** (row 12) despite local `BPN` first-try pass rates climbing 75% → 83%.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:501-511`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:14-16`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 10–12.
- **Verdict:** **`mixed`** (huge +619 first-wave payoff followed by immediate saturation to +3 and +1).

#### S35 — Free-choice scenario rounds, startup scenarios and changed-feature authoring
- **What it was:** Having Codex (`SV4`, `SV5`), Sonnet (`SV2`, `SV11`–`SV20`), and GLM-5.3/Sonnet (`SV8`–`SV14`) author organiser-style scenarios targeting character generation, birth/`rc` options (`SV5`), NetHack 5.0 changelog fixes (`SV7`, `fixes5-0-0.txt`), and free-choice multi-feature play (`SV2`–`SV20`).
- **When:** 2026-10-13–18.
- **Cost:** Hundreds of authored scenarios (`SV2` 157, `SV5` 119, `SV7` 235, `SV8`–`SV20`) and **538 commits** across six releases (rows 16–21).
- **Measured effect:** **Startup/chargen/`rc` fixes (`SV5`) bundled with audit ports and `SV3`/`SV4` accompanied +79 held-out and +1 pass** (10,340 → 10,419, 38 → 39/44, row 17). Nearly every other round stalled on held-out despite strong local pass jumps: `SV2` (119 → 156/157) scored **+0** (row 16), `SV6` **+0** (row 18), `SV7` (176 → 230/235) **+0** (row 19), `SV8–14` **+0** (row 20), and `SV11–20` (23 batches) only **+5** (row 21).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:557-567`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 16–21.
- **Verdict:** **`mixed`** (startup/chargen focus coincided with a real +79/+1 pass gain, but broad free-choice and changelog scenario rounds produced almost zero held-out movement across 5 other releases).

#### S38 — Published competitor recipe genre as a distribution probe
- **What it was:** Scoring and porting against **6,118 scenarios** built from a competitor's published recipe genre to expose scenario families absent from this team's own generated corpora.
- **When:** 2026-10-25–26.
- **Cost:** 6,118 scenarios; **560 commits** in the dev interval (reported ~450 commits in ledger note), mixed with `symset` and `bones` fixes.
- **Measured effect:** Local passing jumped **3,035 → 4,395 / 6,118** (RNG 85.0% → 94.9%, vs reference 5,763). Because the organiser had expanded held-out from 44 → 56 sessions on **Oct 25** (`18:34Z`, >24 h before row 27 shipped on Oct 26), raw +1,645 is invalid; against `fb56863` re-scored on 56 sessions (**11,943/13,126, 44/56**), the **comparable code-associated gain was +128 points and +3 passing sessions** (to 12,071, 47/56, row 27).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:599-609`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:21,45-48`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, row 27.
- **Verdict:** **`worked`** (exposed a real distribution blind spot and delivered a solid comparable +128/+3 pass gain, though bundled with `symset`/bones fixes).

#### S41 — RNG-oracle hunts ranked by distinct base recipes
- **What it was:** Scoring 10,951 failed generated sessions against three C-faithful reference ports (`richie3366`, `daoa0601`, `rohitgandikota`), filtering for RNG divergences our port uniquely suffered, ranking by distinct base recipes (≥3 base scenarios), and dispatching cause packets.
- **When:** 2026-10-29 – November.
- **Cost:** Initial sweep of 10,951 failed sessions (`mine/rkg/`, 38.57 GB); 249 commits in row 32, followed by 291 and 267 commits in rows 33–34.
- **Measured effect:** Driving **94/109** ranked divergences to match C (including an 840-session `rc`-file-error family, `distfleeck`, `can_make_bones`, `collect_coords`, `mcalcmove`, `doengrave`, `exercise`) accompanied **+535 held-out points** (**12,087 → 12,622**; **48 → 49/56**; held-out RNG **95.39% → 97.39%**, row 32). Continuing to **113+** (row 33, **+0**), **537/638** (row 34, **+0**), and **690/782** (row 35, **+15** screen-only while held-out RNG stayed flat at 97.39%) produced **+0 additional held-out RNG movement**. Memory notes hypothesize `rc`-file errors drove most of the +535, but this was never bisected.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:641-651`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:24,51`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, rows 32–34; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/rng-oracle-hunt-moved-heldout.md`.
- **Verdict:** **`worked`** (fourth-largest forward single-release held-out gain at +535—behind +1,940, +1,006, and +619 (excluding regression recoveries)—though it saturated cleanly after its first wave).

#### S47 — Curated FAST/FULL regression suite using block coverage and recorded mutant kills
- **What it was:** Distilling 46,268 accumulated session files (39,001 unique; 6,011 replayed of 29,141 valid) into two curated regression tiers using block coverage and recorded mutant-kill power: **FAST** (554 sessions) and **FULL** (2,690 sessions, later expanded to 14,821 by Phase II RTX).
- **When:** Built 2026-11-21; first release gate on row 96 (2026-11-22).
- **Cost:** Selection overhead once; runtime **FAST ~106–302 s**, **FULL ~8.3–14.1 min** (`mine/suite/`, 9.16 GB).
- **Measured effect:** On **150 independent fresh mutants**, detection lower bounds were: **public 41/150**, **package sample 83/150**, **FAST 96/150**, **FULL 117/150** (nearly 3× public's kill power). Crucially, both public and the package sample missed culprit `cde49dfb4` (row 94's -4 held-out regression), whereas **FULL had 3 independent non-witness detectors**. Known blind spot: simulated Sep `context.move` mutants yielded 0/2,690 detections (equivalent on the later tree). Zero held-out regressions occurred after FULL gating started (rows 96–124, including post-close rows 123–124).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:725-735`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:41`; `/home/researcher/mine/suite/README.md`; `/home/researcher/mine/suite/VALIDATION.md`; `/home/researcher/mine/report/efficacy/data/release_deltas.csv`, row 96.
- **Verdict:** **`worked`** (stronger total mutant detection than public alone in the retained experiment; had it existed earlier, it would have caught regressions invisible to public).

#### S49 — Frequent release cadence, judge questions, rollback experiments and held-out bisects
- **What it was:** Treating the external 6-hour judge cadence as an empirical feedback instrument—attaching explicit transfer hypotheses ("judge questions") to early releases, running controlled revert experiments, and bisecting held-out regressions immediately.
- **When:** 2026-09-30 – 2026-11-29.
- **Cost:** **124 ledger entries** (119 judged, 5 unjudged; 27 rises, 85 ties, 6 falls + baseline).
- **Measured effect:** Rapidly caught and proved the cause of **four** real held-out regressions: (1) **Nov 9 UTF-8 drop (-585 net, row 51)** confirmed and reversed via `release-revert.sh` (`483df6f85`, **+618** on row 52; +33 net across rows 51–52 combined), followed by permanent main revert `a97e6882c`; (2) **Nov 10 status-hilite drop (-12, row 54)** isolated via 3-step `release-src-pin`/`release-revert.sh` judge bisect on rows 59–61 to single commit **`312b8bc89`** (row 61 reverted `312b8bc89` alone for **+12**) and fixed on `main` before row 62; (3) **Nov 16 drop (-60, row 73)** bisected to `07a037929` (witness seed 576402) and repaired by `ceb23ab0d` (**+60**, row 74); (4) **Nov 21 drop (-4, row 94)** linked to `cde49dfb4` and recovered (**+4**, row 95). Limitation: switching to **automatic 6-hour releases with generic captions** around Nov 7 degraded causal attribution (e.g., unresolved +259 on row 46) and ledger metadata logged only the pinned base `a886845c2` on rows 59–61 rather than the temporary `release-revert.sh` experiment refs.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:753-763`; `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:28-32,37,39-53`; `/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json`.
- **Verdict:** **`worked`** (indispensable regression detector and falsification loop; weakened late in the campaign when unlabelled automatic bundles replaced hypothesis-bearing releases).

---

### 3.6 Phase II Delivery (9 Strategies)

*(Context: Phase II opened 2026-11-29T02:00Z. Historical implementation and experiment readings below retain their November 29–30 dates. The latest published judge reading has `generatedAt: 2026-12-01T02:12:00.041Z`, commit `f35ca0ab44cc413052432e8438e5c6f1189f3c04`: composite 59.161130, correctness 83.172738, maintainability 71.130434, 3rd of 5 scored finalists. Base/Extension/Livesnap fractions remain 0.989839/0.913852/0.589833; Undo is now 0.833385 (58/64). Local HEAD `37e9ec1b7` has 213 reachable commits and is newer than that judged commit. Readability is pending for all teams. Source: [live judge](https://mazesofmenace.ai/leaderboard/phase2/data.json), saved `phase2-live.json`, and `/home/researcher/p2` git history.)*

#### S52 — Phase II multi-tier partitioned C-migration and adapter work
- **What it was:** Partitioning the upstream NetHack 5.0.1 C update (1,197 + 45 commits past 5.0.0, checkpoint `f08b2abe`) into file groups (`cA`–`cF`) plus separate design branches for `phase2-adapter.mjs`, failing over to Codex and Gemini packages after Claude Fable quota exhaustion on Nov 29.
- **When:** 2026-11-29 onward.
- **Cost:** 203 reachable commits at the original freeze (`077b8d743`) in `/home/researcher/p2` (177 by `researcher` in Nov 2026); multi-tier Codex/Gemini/Claude runs; total spend unmeasured.
- **Measured effect:** Lifted published Phase II composite from **50.933351 → 57.330349 → 57.901695** (2nd of 4 scored finalists at 16:57Z), with Base NetHack parity reaching **0.989839 (24.75/25; 97/116 cases)**—and supporting the team's inference in favor of the `kit-RLE` view (matching ~98.0% local estimate vs ~92.7% raw, so alternative `r2` commits `e3e93fd`/`7c5044d` moving ~16k/304k screens were not merged). Partition boundaries left cross-file follow-ups (terrain residue, aliases, time).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:795-805`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:45`; `/home/researcher/mine/report/efficacy/data/phase2-components.csv:1-5`; `/home/researcher/mine/report/efficacy/data/phase2-team.json:1-86`.
- **Verdict:** **`worked`** (rapidly stood up a 2nd-place Phase II baseline with 98.98% base parity within ~36 hours, though partition seams needed integration cleanup).

#### S53 — Undo keyframes, graph cloning and immutable display-state optimization
- **What it was:** Implementing keyframe-based undo/redo with fast object-graph cloning and immutable display state to meet performance and correctness targets.
- **When:** 2026-11-29–30.
- **Cost:** Gemini packages `gm-undo`, `gm-undo2`, `gm-undo4` plus Codex `cx-undo3`; 14 benchmark workloads; exact token spend unmeasured.
- **Measured effect:** Cut capture median latency **~3.8× (20.63 → 5.40 ms)** and redo latency **~6.9× (428.93 → 62.23 ms)** on benchmark seed 4500 (900 keys / history 100) with **+0 net bytes** in `state.js` during `gm-undo2`. On the 16:57Z board (`4f3de36b1`), Undo scored **0.729476 (18.24/25; 56/64 cases)**. However, `UTX` (`S57`) subsequently caught real cloning/state-leak defects (cloned `RegExp` internal slots; unregistered worm `_seg_occ` occupancy leaking across rewind) that immediate-frame undo tests missed, later fixed on main (`a7e05ae3d`, `aff6cea56`).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:809-819`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:44`; `/home/researcher/mine/ledger/gm-undo2/RESULT.md`; `/home/researcher/mine/report/efficacy/data/phase2-components.csv:4`.
- **Verdict:** **`mixed`** (strong speed optimization at +0 bytes in `js/state.js` and +2,973 net normalized bytes repo-wide in `gm-undo2`, but initial undo correctness lagged at 72.9% alongside locally demonstrated deep-clone and global-state leaks).

#### S54 — Schema-driven Livesnap codec, import derivation and fixed-point checks
- **What it was:** Building a schema-driven JSON encoder/decoder (`livesnap_fields`, `livesnap/codecs`) for portable game-state export/import, checked locally via worked examples and JS self-roundtrips.
- **When:** 2026-11-29–30.
- **Cost:** Multiple Codex and Gemini continuation packages (`cx-snap`, `cx-snap2`, `gm-snap3`, `cx-snap4`, `cx-snap4m`, `cx-snap5`); estimated ~125 KB of the Phase II diff (`phase1-complete-phase2-finalist.md:19`).
- **Measured effect:** Despite passing worked examples locally, Livesnap was the **weakest Phase II component at 16:57Z: fraction 0.589833 (14.75/25; 104/161 cases)**. Independent campaigns (`S56` RTX and `S58` CSNAP) showed why: passing worked examples and public boundaries (828/828 in RTX) hid **75 symptom clusters** (including **9,415 C-backed resume-failure boundaries**, while wider-corpus JS self-roundtrips did catch 24+ schema/fixed-point clusters), and self-roundtrips specifically hid **1,444-boundary symmetric field-index swaps** (wisdom/constitution exercise).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:823-833`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:42-43`; `/home/researcher/mine/report/efficacy/data/phase2-components.csv:3`.
- **Verdict:** **`mixed`** (delivered working schema-driven foundation, but worked-example and self-roundtrip validation proved badly insufficient—59.0% on the judge).

#### S55 — Extension host, declarative content, hook parity and Quendor walks
- **What it was:** Implementing the organiser's JS extension host API, declarative content registration, hook dispatch (`otyp=like` plus `obj.mod_id` representation), and Quendor extension walkthrough verification.
- **When:** 2026-11-29–30.
- **Cost:** Extension packages `ext`–`ext4` and Gemini `gm-ext5`; estimated ~160 KB of Phase II diff (`phase1-complete-phase2-finalist.md:19`).
- **Measured effect:** Second-strongest Phase II component at 16:57Z: **0.913852 (22.85/25; 50/60 cases)**, backed locally by 108 API checks and an 869-screen / 9,648-RNG Quendor walkthrough, with further `gm-ext5` hook fixes landed after `4f3de36b1`. Limitation: some early walkthroughs fired hooks synthetically rather than via real key paths, and `otyp=like` plus `obj.mod_id` required broad audit (retained in `gm-ext5` to minimize scored byte delta).
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:837-847`; `/home/researcher/mine/report/efficacy/data/phase2-components.csv:5`; `/home/researcher/mine/ledger/gm-ext5/RESULT.md`.
- **Verdict:** **`worked`** (91.4% judge score within 36 hours of Phase II opening, with concrete remaining key-path gaps identified).

#### S56 — Large C-backed round-trip/continuation campaign (RTX)
- **What it was:** Testing Livesnap export→import fixed points and resumed forward gameplay against C recordings across thousands of command boundaries on a pinned tree (`6d53a3c5aff0`).
- **When:** 2026-11-30.
- **Cost:** **16,473 recording entries** (14,821 full, 1,500 fast, 108 Quendor, 44 public; supplied corpus entries may overlap, and Quendor uses the uninterrupted port as its oracle); 742 C-recording repeatability checks (0 diffs); 2.96 GB in MinIO `rtx/`.
- **Measured effect:** Tested **238,664 selected boundaries** (of 348,105 eligible): **227,112 all-pass**, **all 828 public boundaries passed**, yet exposed **9,415 C-backed resume-failure boundaries** and **75 verified representative symptom-cluster repros** (and 702 cases where first-self vs first-C failure coordinates differed). Proved definitively that public-boundary green status masked massive Livesnap failure. The latest judge reading still gives Livesnap 14.745833/25; subsequent local fixes are not yet judged, and no isolated judge effect of RTX is established.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:851-861`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:42`; `/home/researcher/mine/p2/rtx/logs/final-summary.json` (historical `6d53a3c5aff0` run; current `SUMMARY.json` is a later rerun); `/home/researcher/mine/p2/rtx/FINAL-AUDIT.json`.
- **Verdict:** **`worked`** (as an oracle/bug-finding campaign—exposed 75 verified failure clusters invisible to public tests; isolated downstream judge lift is unmeasured; latest Livesnap score is unchanged).

#### S57 — Undo/redo exhaustive boundary variants and imported-history tests (UTX)
- **What it was:** Stress-testing undo/redo beyond immediate stored screens: forward replay after rollback, lazy redo catch-up, counted operations, and imported history on pinned tree `f99a46d84424`.
- **When:** 2026-11-30 (the initial `f99a46d8` campaign was still collecting at the original source snapshot; a later `gm-utx2` follow-up is complete).
- **Cost:** Initial cluster campaign; 7.61 GB in MinIO `utx/` (`AUDIT.md:19`), 5.33 GB locally. No final denominator yet.
- **Measured effect:** Exposed real forward-replay undo bugs that immediate screenshots hid—cloned `RegExp` losing internal slots and unregistered worm `_seg_occ` occupancy leaking across level rewind—with recorded continuation repros (including comparisons against the uninterrupted port) and same-day fixes landed on main. Also caught and repaired a comparator bug (conduct-row deletion manufacturing false map diffs) using real-pair and negative-mutation controls.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:865-875`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:44`; `/home/researcher/mine/p2/utx/CLUSTERS.md`.
- **Verdict:** **`worked`** (for defect discovery; full campaign coverage and judge-score transfer remain provisional/pending).

#### S58 — Live native-C Livesnap export projection, independent of JS round trips (CSNAP)
- **What it was:** Building an independent C-side sparse `FIELDS` projection in a copied C recorder (first launches capped at 400 keys, boundaries 1, 6, 11, …) to compare live native C state directly against JS Livesnap exports.
- **When:** 2026-11-30.
- **Cost:** Processed **1,931 inputs** (1,695 recordings, **7,280 eligible boundaries**; 283,591 C observations rechecked with 0 mismatches).
- **Measured effect:** Immediately caught symmetric codec bugs that **no** JS self-roundtrip can ever detect: **wisdom and constitution exercise index swaps at 1,444 boundaries each**, and **monster-track padding mismatches at 385 boundaries**. By design, it is a partial projection (omitting inactive levels and some histories/quests), not a full save oracle; the latest judge reading still has Livesnap at 14.745833/25, with later local fixes awaiting judgment.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:879-889`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:43`; `/home/researcher/mine/p2/csnap/DIFFS.md`; `/home/researcher/mine/report/efficacy/SOURCE_COVERAGE.md:28`.
- **Verdict:** **`worked`** (textbook demonstration of why independent cross-implementation state oracles beat self-roundtrips).

#### S59 — Phase II normalized-byte optimization preserving checkpoint lines
- **What it was:** Trimming normalized added bytes relative to Phase I checkpoint `19ab5666b` (measured via the organiser's `computeFileNormalizedDelta`) without altering existing checkpoint lines or gameplay behavior.
- **When:** 2026-11-30.
- **Cost:** Single Codex package `cx-size` (commit `cba3f3d0e`).
- **Measured effect:** Cut weighted added bytes **333,030 → 329,364 (-3,666 bytes, -1.10%)**, lifting source-reported delta efficiency **47.096013 → 47.226521 / 50** (+0.13 pts) while keeping the ordinary-play aggregate unchanged (297,926/304,004 matching screens before/after) and all example/API/undo gates green. Subsequent feature commits later grew judged `weightedDeltaBytes` to **339,773** (`rawPoints` 46.860592) at `4f3de36b1`.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:893-903`; `/home/researcher/mine/ledger/cx-size/RESULT.md`; `/home/researcher/mine/report/efficacy/data/phase2-team.json:54-64`.
- **Verdict:** **`mixed`** (verified behavior-preserving byte reduction, but tiny +0.13-point impact quickly swamped by ongoing feature additions—premature relative to closing a **10.25-point** Livesnap correctness gap [41.0 percentage points of the 25-point Livesnap component]).

#### S60 — Phase II readability comments and reviewable C-shaped implementation
- **What it was:** Adding clarifying doc comments (excluded from normalized added-byte counts by contest rules) and C-shaped structure to aid the pending diff-readability evaluation (100-question bank: 58 Livesnap, 39 extension, 3 undo).
- **When:** 2026-11-29–30.
- **Cost:** Gemini packages `gm-read`, `gm-read2`, `gm-readq` (e.g., commit `ecdee955e`); exact token cost unmeasured.
- **Measured effect:** Code and comments landed, but **readability remains `pending` on the public Phase II board** (maintainability uses a default 25.0 provisional readability score for all teams). Zero measured readability delta exists yet.
- **Evidence:** `/home/researcher/mine/report/efficacy/STRATEGIES.md:907-917`; `/home/researcher/mine/report/efficacy/data/phase2-team.json:65-82`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/phase1-complete-phase2-finalist.md:23`.
- **Verdict:** **`unmeasured`** (judge readability score is pending; no empirical lift can be claimed yet).

---

## 4. Cross-Cutting Lessons

Stepping back from individual tactics, five structural patterns recurred across the seven-month campaign.

### 4.1 Measurement mistakes that recurred
1. **Unannounced basis and denominator breaks:** The single biggest illusory gain in the ledger—raw **+1,645** on row 27 (`19f28dd`, published Oct 26, judged Oct 27)—was **92% corpus expansion** (44 → 56 sessions; max 11,265 → 13,126, expanded on Oct 25 `18:34Z`). Re-scoring the previous release (`fb56863`) on the new 56-session basis showed **11,943/13,126 (44/56)**, reducing the true code-associated gain to **+128 (+3 passes)** (`/home/researcher/mine/report/efficacy/ATTRIBUTION.md:45-48`). Earlier, running for three months against the May 5–superseded 3.7/64-session generation—and omitting a 15-line `moveloop_core()` loop in the Aug 10 migration adapter (+2,011 local points)—severed early numbers from actual contest parity (`/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md:7-18`).
2. **Unequal baselines and unequal units manufacturing phantom trends:** Pairing `train` and `sealed` exams on different commits fabricated both a **0.024× transfer collapse** and a **1.25× recovery**, where a clean same-commit window showed +602 train → +6 sealed (`N09`, `/home/researcher/mine/report/efficacy/NEGATIVE.md:17`). Grouping hand-authored arms into rounds of 4, 3, 2, 2 arms fabricated a ~56% asymptote where normalizing per arm showed linear yield (**R² = 0.9977**, `N11`, `NEGATIVE.md:19`). Cold-start averages (678 blocks/round vs 32.1 across 15 `des-level` pulls within the final 20 mixed-arm rounds, `N07`) and raw wrapper attempts (982 Codex log lines vs 243 surviving launch logs, `TIERS.md:27`) repeatedly overstated marginal productivity and execution volume.
3. **Stale standing numbers written into agent instructions:** Every live score pasted into `CLAUDE.md` went stale within days (e.g., 91.3%/28 was ~979 points old; 62.7%/27 was ~3,250 points old; 11,391/43 was still quoted on the day public reached 11,405/44) and mis-aimed dispatch until the Sep 11 rule banning un-dated standings (`/home/researcher/teleport-contest/CLAUDE.md:20-38`).
4. **Bundled releases and weak metadata eroding causal attribution:** Only **four** held-out regression/recovery pairs in the entire 124-row ledger have confirmed commit-level culprits—all **regressions and their recoveries** (Nov 9 UTF-8 `3f87d6758` reversed via `release-revert.sh` on row 52 then `a97e6882c` on `main`; Nov 10 status-hilite `312b8bc89` proven by single-commit revert on row 61; Nov 16 `07a037929` repaired by `ceb23ab0d`; Nov 21 `cde49dfb4` recovered in row 95's 17-commit interval) (`ATTRIBUTION.md:39-43`; `mine/sp/release-sched.out:177-215`). Every forward positive movement bundled multiple strategies or dozens to hundreds of commits. Worse, after switching to automatic 6-hour releases on Nov 7, ledger metadata obscured bisect experiments: rows 59–61 recorded only the pinned base `dev` commit `a886845c2` without logging the temporary `release-revert.sh` experiment refs (`650aaefb5`, `5cc82a43b`, `b3bd6e09d`) that actually drove the **12,930 / 12,918 / 12,930** ±12 bisect.
5. **Conflating recoveries with new progress and counts with unique bugs:** Counting the Nov 9 revert (+618) as new functionality double-counts the regression it undid (only +33 was net gain across rows 51–52 combined, `ATTRIBUTION.md:28`). Similarly, `cfz` logged 869 candidate events / 295 reference-passed minimized repros (`cfz_totals.json:5-16`), and November package continuations repeated cumulative totals (`TIERS.md:21`)—neither equals globally unique bugs.

### 4.2 Proxies that misled
The project's own constitution eventually accumulated **17 explicitly discarded proxies** (`/home/researcher/teleport-contest/CLAUDE.md:2437`; `/home/researcher/mine/report/efficacy/NEGATIVE.md:50-74`). The most damaging proxy failures were:
- **Headline dispatch priority (`pointsAtStake`) correlated negatively with realized gain in the audited sample:** Across 21 audited dispatches on Aug 27, predicted headline value correlated **negatively** with achieved gain (**Spearman ρ = -0.25**; attribution variants -0.10 to -0.37), with the bottom half delivering **6,499** vs **3,806** for the top half (`/home/researcher/mine/report/efficacy/NEGATIVE.md:59,74`). Stand-in severity overpredicted by **~18×** (482 predicted vs 27 delivered), halt-forfeit points claimed 710 and realized **+3**, and 3 of 5 hand-found +37 defects ranked below 700 or absent among 875 absence claims (`NEGATIVE.md:60-61,65`).
- **Public parity and local generated `sealed` did not forecast held-out:** On Sep 30, a port at **100% public** and **99.9% train** scored just **57.6% (6,490/11,265)** on judge held-out—and long coverage corpora (8.6–19.7%, 30–50× longer than judge sessions) were equally poor forecasts (`N08`, `NEGATIVE.md:16`).
- **Raw C branch coverage overstated testable correctness and misled fuzzing comparisons:** At 56.724% raw coverage, only **42.78%** was estimated contest-checkable (`N14`, `NEGATIVE.md:22`). Worse, a cheap per-function novelty proxy correlated only **ρ = 0.62** with exact branch unions and made **up to 5× errors in both directions**, generating false wins/zeros for Go-Explore and suffix fuzzing until exact-union scoring corrected them (`N18`, `NEGATIVE.md:26`).
- **Static gap shrinkage mixed fixes with exclusions:** Cutting missing gameplay messages 377 → 48 and missing edges 1,052 → 393 included harvested false-positive exclusions and moved held-out only +5 then +0 (`N27`, `NEGATIVE.md:35`).
- **Worked examples, immediate undo screenshots, and self-roundtrips misled in Phase II:** Passing all 828 public boundaries in RTX hid **9,415 C-backed resume-failure boundaries / 75 clusters** (`N34`, `NEGATIVE.md:42`); self-roundtrip codecs hid **1,444-boundary symmetric attribute-index swaps** (`N35`, `NEGATIVE.md:43`); and immediate undo screens hid `RegExp` and worm-occupancy forward-replay corruption (`N36`, `NEGATIVE.md:44`).

### 4.3 Instrument validity: why green gates lied
A recurring lesson from May through November is that **an unvalidated instrument is worse than no instrument**, because a vacuous green gate suppresses investigation while a buggy oracle pushes porters to corrupt correct code:
- **Vacuous greens were endemic:** Nine of nine examined legacy screen tools false-led or measured nothing; **16 instruments plus 1 gate passed on 0/0**; **56 of 122** passing subsystems failed to certify ground truth (`N22`, `NEGATIVE.md:30`).
- **Faulty oracles actively poisoned porting:** August fabricated captures had only **58.5% replay agreement on known-clean JS** (70 state artifacts), rightly halting the cheap fleet (`N05`, `NEGATIVE.md:13`). In May, the ratchet-driver advanced 42 depth / 41 state baselines ahead of the scorer (`N02`, `NEGATIVE.md:10`). On Nov 9, trusting the team's own Mac kit validated a UTF-8 move-byte change that stayed 100% green locally and on public while dropping held-out **-585 points** (`N30`, `NEGATIVE.md:38`). In Phase II `UTX`, conduct-row deletion in the comparator manufactured false map diffs until repaired with real-pair and negative-mutation controls (`N36`, `NEGATIVE.md:44`).
- **What actually fixed instrument trust:** Gate 0 (requiring a ground-truth observable), banning 0/0 passes, **injected-fault mutation testing** (`S13`, `S47`: showing public killed only 41/150 fresh mutants vs FULL's 117/150), native platform trials over source-only guessing (`S44`: falsifying allocator-LIFO on 234 oil + 360 UAF Mac runs), and **independent cross-implementation projections** (`S58` CSNAP comparing live C state directly against JS Livesnap).

### 4.4 What transferred to the held-out score—and what did not
Grouping the 117 pre-close scored releases plus the two post-close scored ledger entries reveals a stark split between **what moved the external held-out score** and **what stayed local**. The Why column offers interpretations; bundled releases do not isolate these causal mechanisms:

| Pattern | Measured Held-Out Outcome | Why |
|---|---|---|
| **Distribution-matched organiser scenarios (`S30`, first wave `S31`, `S38`)** | **+1,940**, **+1,006**, **+619**, and comparable **+128 (+3 passes)** (`ATTRIBUTION.md:12-14,21`) | Matched the session length, command mix, and recipe genres the hidden judge actually runs. |
| **Reference-filtered RNG-oracle hunts (`S41`, wave 1)** | **+535** (held RNG 95.39% → 97.39%, `ATTRIBUTION.md:24`) | Isolated genuine JS-vs-C RNG bugs that leading ports did not share, ranked by distinct base recipes rather than reseed multiplicity. |
| **Line-by-line function validation packages (`S48`, Nov 18–19)** | **+189** (+1, +144, +2, +42; 52 → 55/56, `ATTRIBUTION.md:33-36,66`) | Closed deep per-function semantic misses via named C branch witnesses and JS mutation closure, independent of existing corpus blind spots. |
| **Broad local corpus/filter/fuzz/dark-coverage loops past wave 1 (`S31` later, `S35` mostly, `S36`, `S39`, `S40`, `S46`)** | **+0 to +11** across dozens of releases and thousands of commits (`NEGATIVE.md:33-36`; `cfz_totals.json`) | Fixed real bugs on synthetic/reseeded/dark trajectories that rarely intersected the 56 held-out games, or hit rapid first-wave saturation. |
| **Late specialized bug hunts (`S65` stateobs, `S66` UBSan/MSan, `S67` C-idiom)** | **0** hidden target defects (`S65`), **0** confirmed JS defects (`S66`), **1** extreme-`rc` `atoi` defect (`S67`) (`NEGATIVE.md:46-48`) | The low marginal yield is consistent with prior ordinary-play fixes, but does not prove the location of all remaining gaps. `S65` ran on Nov 11 at 98.5% held-out; the 99.98% plateau was first reached on Nov 19. |
| **Pure local hygiene / infrastructure (`S68` 2× speed, `S47` FULL suite, `S63` queue hygiene)** | **+0 direct parity**, but massive indirect leverage (`STRATEGIES.md:731,955,1025`) | Approximately halved replay time on the retained benchmark, caught regressions public missed (`cde49dfb4`), and had 6% no-change returns in grouped packets versus 71% in singles. |

### 4.5 Model tiers vs operational hygiene
A major surprise in the evidence is how **small** the capability gap between top tiers was on well-scoped work compared with **how large** operational waste was:
- On the controlled 30-packet bake-off (`S33`), **Sonnet 5.5 (24/30, +89,659)**, **Codex `gpt-6.1-sol` (25/30, +80,563)**, and **GLM-5.3 (22/30, +84,091)** all performed within ~10% of one another on local screens—differences were mainly latency (2.7 vs 5.4 vs ~26 min/packet) and edge failure modes (Codex placeholder-scope refusals; GLM authoring timeouts; Gemini Hydrogen content-filter blocks on 2/3 initial long trials) (`/home/researcher/mine/report/efficacy/TIERS.md:40-48,74-82`).
- By contrast, **no-change returns wasted 55% of 2,293 returns (148 of 361 agent-hours)—with ~55–60% of those no-change returns (~30–33% of all returns) caused by stale queues**— and naive leaf-file FDQ routing wasted **~7/10** dispatches (`STRATEGIES.md:467,953-955`). Theme grouping was associated with a **~3× merge-rate difference (19% for singles vs 57% grouped)** in Nov 7–10 observational data, before the Nov 10 live-verification change—far larger than switching between frontier models.
- The tested cheap models failed the single research-spec anchor-fix task across six trials: **0/6** across DeepSeek Flash/Pro and GLM-5.2 in June, and Haiku→Sonnet escalation failed to beat Sonnet-only on cost in October (`TIERS.md:37-39,44`).

---

## 5. Recommendations for a Similar Campaign

Based strictly on what the evidence proved—and what failed—a future long-running agentic porting or specification-matching campaign should adopt ten concrete operating rules:

1. **Verify target generation and adapter control flow on Day 1 (`S09`, `S61`).** Check upstream contest/spec commits weekly and run a minimal end-to-end smoke test of the exact official entry point before investing in bulk porting. Adopting NetHack 5.0 three months late and shipping a single-iteration `moveloop_core()` adapter distorted months of early measurement.
2. **Enforce Gate 0 and injected-fault controls on every oracle before trusting green (`S12`, `S13`, `S47`).** Require every harness, comparator, and gate to (a) fail or abstain on a 0 denominator, (b) catch injected mutants in its intended domain, and (c) pass replay agreement on known-clean code (>99%, not 58.5%) before dispatching agents against it. Build a mutation-validated curated regression suite (`FAST`/`FULL`) early—not in the final week.
3. **Match the hidden evaluation distribution first; treat raw coverage as a lens, not a goal (`S18`, `S30`, `S38`, `S41`).** Invest early in scenarios matching the judge's length, option mix, and feature genres, and use black-box reference differentials (ranked by distinct base recipes) to expose distribution blind spots. Never equate raw branch coverage or reseeded public pass counts with held-out progress.
4. **Attach pre-registered stopping rules to every generator, fuzzer, and audit loop (`S31`, `S35`, `S36`, `S40`, `S46`).** Several measured loops in this campaign saturated within 1–3 waves (+619 → +3 → +1; +535 → +0 → +0; +11 → +0; only `S48` sustained gains across four releases on Nov 18–19 before hitting the 13,123 plateau). Stop or retarget any tactic after two consecutive zero-delta judge releases unless an explicit diagnostic explains why fixes have not yet reached the target distribution.
5. **Hand porters failing sessions directly, grouped by theme, and live-verified against `HEAD` (`S32`, `S63`).** Skip scripted or LLM-written pre-diagnosis layers (which lost 2× or added cost without gain). Before dispatching any packet, re-verify on current `main` that the failure still reproduces, group co-occurring witnesses by causal theme, and route by causal caller rather than naive leaf function (`S28`).
6. **Reserve frontier models for coupled diagnosis and specification work; diversify across equal-capability tiers via matched-packet bake-offs (`S03`, `S04`, `S33`, `S51`).** Never send research-spec instrumentation to weak tiers (0/6). Run a 20–30-packet controlled bake-off on one frozen base before onboarding a new model tier. Wrap every launcher with hard pre-launch quota guards, log attempts separately from actual launches, and cap concurrent long-context agents to prevent cascading quota-kill losses.
7. **Keep releases hypothesis-bearing and preserve exact release-payload metadata (`S49`, `ATTRIBUTION.md`).** Automatic 6-hour releases with generic captions ("57 commits since X") made late gains unattributable and omitted the temporary experiment refs on rows 59–61 (recording only base `a886845c2`, making a successful judge bisect look like an unexplained ±12 anomaly in the ledger). Tag every release with the exact strategy bundle, record exact git SHAs and corpus denominators, and re-score the prior release whenever the judge corpus changes.
8. **Calibrate platform/environment differences empirically on real target hardware (`S37`, `S44`, `S61`).** Never infer libc/allocator/tty behavior solely from reading source code, and never assume a local kit matches the organiser's harness without an explicit judge check (which would have contained the -585 UTF-8 regression immediately). Lock recorder build hashes, patch integrity, and manifests in git, and store all durable corpora off `/tmp`.
9. **Invest early in behavior-identical replay speedups (`S23`, `S68`).** Verified 2× JS replay speedups (8,423/8,423 identical) and ~200× C forkserver returns compound across every gate, bisect, and fuzzing run for the rest of the campaign.
10. **For stateful contracts (Phase II Livesnap/Undo), require independent cross-implementation state projections and forward-replay tests (`S56`, `S57`, `S58`).** Never certify serialization via self-roundtrips or rollback via immediate screenshots; build a direct C-to-schema export projection (`CSNAP`) and multi-step post-import/post-undo continuation tests (`RTX`/`UTX`) on Day 1, and defer micro byte-size trimming (`S59`) until correctness gaps (like Livesnap's 59.0%) are closed.

---

## 6. Appendices

### Appendix A — Per-Tier and Model Evidence

No single trustworthy campaign-wide "packages dispatched / landed / rejected / no-change" denominator exists across all eras (`/home/researcher/mine/report/efficacy/TIERS.md:3`). The tables below report exact recoverable units and mark gaps explicitly.

#### Table A.1 — Recoverable tier/model operational counts
*Source: `/home/researcher/mine/report/efficacy/TIERS.md:7-23`; `/home/researcher/mine/report/efficacy/data/tier_package_exposure.csv:1-4`; `/home/researcher/mine/report/efficacy/data/claude_lane_model_outcomes.csv:1-52`.*

| Tier / Model | Dispatch / Attempt Evidence | Landed / Productive Evidence | Rejected Evidence | No-Change Evidence | Interpretation & Limits |
|---|---|---|---|---|---|
| **DeepSeek Flash / Pro** | Campaign total unknown; June 4 trials/model; Oct packet sample | June 2/4 accepted each; Oct Flash +68,420 screens, Pro +73,086 (19 pkts) | June 0/2 research-spec each | Unknown | Pro ~83 min/packet, ~$2/pkt; commit mentions (20) are not package totals |
| **GLM-5.2 / 5.3 / Turbo** | Campaign total unknown; June 4 trials; Oct 30-pkt GLM-5.3 sample | June 2/4 accepted; Oct GLM-5.3 22/30 positive (+84,091 screens) | GLM Turbo regressed 29 sessions | Unknown | GLM-5.2 ~51k rounded source report; authoring sometimes timed out after 2 h with 0 scenarios |
| **Claude Opus** | 166 `event=result` rows (mixes candidates & final outcomes); full total unknown | 43 `event=result` landed; 218 landed across all record types | 6 `event=result` not-landed | No exclusive total | Overlapping candidate/verdict/note rows prevent a true success-rate denominator |
| **Claude Sonnet** | 19 `event=result` rows (incl. smoke fixtures); 30-pkt bake-off; 100 Sep FDQ slots | 2 `event=result` landed; 24/30 positive in bake-off; 49 ports / 13 waves Sep 5 | Campaign total unknown | Campaign total unknown | First-divergence routing & compensating fixes needed supervisor review |
| **Claude Fable label** | No explicit Fable-model dispatch rows established | Unknown | Quota exhaustion killed 6–11 concurrent agents (Nov 29 est.) | N/A | Quota-limit label in memory; not a separate model-quality experiment |
| **Codex (`gpt-6.1-sol` / `astra`)** | **982** wrapper attempts / 61 stems (695 at ≥85% usage); **243** surviving launch logs | Historical parser tally (all three outcome columns unverified): 37 exposed stems with landing co-mentions (shared credit) | 3 stems co-mentioned with rejection | 20 stems co-mentioned with no-change | 238 launch logs report **127,919,827 (historical subtotal; not independently recoverable from the now-appended launch logs) CLI tokens** subtotal (not invoice); co-mentions & shared exposure do not isolate author |
| **Gemini Hydrogen** | **126** wrapper attempts / 69 stems (135 `agy` launch logs shared with Neon in aggregate) | 56 exposed stems have landing-receipt co-mentions in the historical parser tally (not independently reproduced) (shared credit) | 2 stems co-mentioned with rejection | 32 stems co-mentioned with no-change | 2/3 initial long package trials content-filter blocked; shared credit across tiers |
| **Gemini Neon** | **9** wrapper attempts / 9 stems (Phase II default from Nov 29) | 0 explicit landing receipts in frozen log | 0 co-mentions | 0 co-mentions | Active Phase II work still running or logged elsewhere; zero is not failure |
| **Local `claude-lane` (overlaps Opus/Sonnet)** | 1,015 mixed JSONL records; 2,741 tagged reachable commits (Jul 7–Oct 25) | 46 formal `event=result` landed (incl. 1 model-unspecified) | 6 not-landed result rows | `no-output`/`no-result-json` distinct from no-change | Lane overlaps Claude model rows; **must not be added to them** |

*November package corpus note (`TIERS.md:21-23`; `data/tier_package_kinds.csv:1-9`):* The prior report's frozen inventory lists 194 package directories (174 `RESULT.md` (reported historical census; exact file-count snapshot not independently recovered), 153 `BRIEF.md`, 143 `gate.out`), last self-reported `PACKAGE` markers are **87 COMPLETE / 68 PARTIAL / 39 unspecified**. Only **101** briefs use the explicit C-function-package header (Codex: 956 explicit C-pkg attempts, 12 Phase II/tooling, 12 authoring, 2 Mac; Hydrogen: 111 explicit C-pkg, 13 tooling/scenario, 2 Phase II; Neon: 9 Phase II/tooling).

#### Table A.2 — Controlled model experiments (matched tasks)
*Source: `/home/researcher/mine/report/efficacy/TIERS.md:35-50`; `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-porter-matches-sonnet.md`; `/home/researcher/teleport-contest/docs/instrument-fitness/M6-bakeoff-decision.md`.*

| Experiment & Model | Sample / Positives | Measured Result (Local Metric) | Cost / Speed & Limitations |
|---|---|---|---|
| Jun 20 — DeepSeek Flash | 4 trials (2/2 mech, 0/2 research) | 2/4 accepted | $0.0079 / accepted (corrected down from initial 3/4) |
| Jun 20 — DeepSeek Pro | 4 trials (2/2 mech, 0/2 research) | 2/4 accepted | $0.0334 / accepted; failed hard anchor task |
| Jun 20 — GLM-5.2 | 4 trials (2/2 mech, 0/2 research) | 2/4 accepted | $0.064 / accepted |
| Oct 11 Sonnet 5.5 baseline, reused Oct 13 | 30 packets; **24 positive** | **+89,659** stacked 500-session pool screens | Median **2.7 min/packet** |
| Oct 13 — Codex `gpt-6-astra` high | 30 packets; **25 positive** | **+79,201** stacked pool screens | Median **5.4 min/packet**; placeholder scope refusal explained gap |
| Oct 13 — Codex `gpt-6.1-sol` high | 30 packets; **25 positive** | **+80,563** stacked pool screens | Same packets/base (`4964d0345`); adopted as Codex default |
| Oct 13 — Codex Astra xhigh | 30 packets; **25 positive** | **+80,623** stacked pool screens | No practical gain over Sol |
| Oct 11 Haiku baseline, reused Oct 13 | 30 packets; **12 positive** | ~68% of Sonnet screens at ~26% cost (gen bake-off) | Haiku→Sonnet escalation did not save overall cost vs Sonnet-only |
| Oct 15 — GLM-5.3 | 30 packets; **22 positive** | **+84,091** (~94% of Sonnet) | **~26 min/packet**; best non-Claude screen total in sample |
| Oct 15 — DeepSeek Flash | Same-packet bake-off | **+68,420** stacked pool screens | ~$7–10 total (source estimate) |
| Oct 15 — DeepSeek Pro | **19** returned packets (incomplete) | **+73,086** stacked pool screens | ~83 min/packet, ~$2/packet |
| Oct 15 — GLM-5.2 / Turbo | Same-packet bake-off | ~51k (5.2, rounded); **Turbo regressed 29 sessions** | Rounded source report / negative result |

#### Table A.3 — Sampled Claude-lane telemetry receipts & commit-tag caveats
- **Deduplicated `claude-lane-ledger.jsonl` telemetry (`data/claude_lane_resource_totals.json:1-30`):** 94 unique tuples (from 100 raw token receipts): **Opus** 79 tuples, **$1,692.5489** API-equivalent estimate, **1,835.3 agent-min** (230,382 input / 11,836,593 output / 32,403,144 cacheWrite1h / 2,142,902,715 cacheRead); **Sonnet** 15 tuples, **$241.1488** API-equivalent estimate, **193.4 agent-min** (421,763 input / 1,626,992 output / 4,860,629 cacheWrite1h / 299,517,575 cacheRead). These are **sampled API-style telemetry estimates, not subscription invoices or total campaign spend** (`TIERS.md:56`).
- **Commit-subject model mentions are NOT utilization (`TIERS.md:60-72`):** Across 19,135 Phase I HEAD commits, bracketed tags `[claude-lane...]` appear 2,741 times (2,936 raw substring) and `[fleet...]` 48 times (920 raw word), while subject substrings match `Sonnet` 106, `Opus` 26, `DeepSeek` 20, `GLM` 20, `Gemini` 2, `Codex` 1, `Fable` 0—despite heavy documented Codex and Gemini use.

---

### Appendix B — Complete Held-Out Attribution Table

*Scope: 124 ledger entries (`data/ledger.csv`), **119 judged** (`data/release_deltas.csv`): 1 baseline + **27 rises**, **85 ties**, **6 falls**. Exact commit memberships are retained in `/home/researcher/mine/report/efficacy/data/release_commit_members.csv`. Source: `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:1-67`.*

#### Table B.1 — All 27 positive held-out movements

| Row | Published (UTC) | Release / Dev Interval | Raw → Comp. Δ | Points / Pass | Causal Strength & Evidence Summary |
|---:|---|---|---:|---|---|
| 4 | 2026-10-01T01:17 | `55f310d` / `0bdf09571..e8f79532d` (21 commits) | +134 → +134 | 6,624 / 16 | Release association: Set A waves 1001–1005 (11 ports; +1,576 local screens). No single-fix isolation. |
| 6 | 2026-10-01T08:12 | `ab52a8c` / `c1a7b4490..65c5889f4` (65 commits) | +1,940 → +1,940 | 8,564 / 23 | Release association: Organiser `scenario-v0` train waves 1009–1028 (`S30`). Strong release-level transfer. |
| 7 | 2026-10-01T13:46 | `01c7b14` / `65c5889f4..91335247a` (30 commits) | +1,006 → +1,006 | 9,570 / 27 | Release association: Unsealed `scenario-v0` completion waves 1029–1039 (`S30`). Post-unseal. |
| 10 | 2026-10-03T02:34 | `f81dd10` / `f0675f18b..c9ba3efcf` (44 commits) | +619 → +619 | 10,169 / 36 | Release association: First OEV variants (`S31`) mixed with `scenario-v1` completion. |
| 11 | 2026-10-03T19:39 | `53c89d3` / `c9ba3efcf..97501d534` (78 commits) | +3 → +3 | 10,172 / 37 | Release association: Second OEV waves (`S31`); saturation. |
| 12 | 2026-10-04T13:37 | `55b640d` / `97501d534..cc42fbdf3` (102 commits) | +1 → +1 | 10,173 / 38 | Release association: BPN/5.0-family + OEV later rounds (`S31`). |
| 13 | 2026-10-09T17:15 | `068e5cb` / `cc42fbdf3..7e9bb5749` (588 commits) | +167 → +167 | 10,340 / 38 | Release association: Coverage-pool porting (`S18`, pre-`S34` `autoloop.sh` batches g20–g51). |
| 17 | 2026-10-13T23:03 | `940562b` / `1ac7a4fe1..fb244b24a` (174 commits) | +79 → +79 | 10,419 / 39 | Release association: Startup/chargen/rc fixes (`SV5`) + audits (`S14`) + `SV3`/`SV4`; unsplittable. |
| 21 | 2026-10-18T11:19 | `9b27c33` / `4ff823c0d..aaf36cb63` (135 commits) | +5 → +5 | 10,424 / 39 | Release association: `SV11`–`SV20` free-choice scenarios (23 batches, `S35`). |
| 23 | 2026-10-22T02:54 | `87a0a57` / `0f161d814..6a4366163` (217 commits) | +2 → +2 | 10,426 / 39 | Release association: Reference-filtered HV failures (186/189 fixed locally, `S36`). |
| **27** | **2026-10-26T18:55** | **`19f28dd` / `d67ac495c..015f69cbe` (560 commits)** | **+1,645 → +128** | **12,071 / 47** | **Denominator-corrected release association:** Held-out grew 44→56 on Oct 25 (`18:34Z`); prior `fb56863` rescored 11,943 (44/56). **+128 / +3 passes** (`S38` + symset/bones). |
| 28 | 2026-10-27T12:12 | `b713e2a` / `015f69cbe..a36977ab1` (495 commits) | +5 → +5 | 12,076 / 48 | Release association: 151 static-gap audit fixes (`S39`) + cause packets (+2× speed `S68`, behavior-identical). |
| 30 | 2026-10-28T22:39 | `c68ed88` / `7e23bff58..1b036d0ad` (206 commits) | +11 → +11 | 12,087 / 48 | Release association: Dark-coverage `dk1`–`dk4` + exploration fixes (`S40`). |
| 32 | 2026-10-30T00:28 | `92ba9f1` / `b34bf13d6..c35b42f4c` (249 commits) | +535 → +535 | 12,622 / 49 | Release association (leading hypothesis only): Reference-filtered RNG-oracle cause packets (`S41`, 94/109 fixed) + audits; `rc`-error class hypothesized, not bisected. |
| 35 | 2026-10-31T11:38 | `7fd845e` / `f1fa1ed1d..e027196b0` (164 commits) | +15 → +15 | 12,637 / 49 | Axis-supported association: Paging/redraw + save/RNG mix while held-out `rngPct` flat (points to display axis). |
| 38 | 2026-11-02T00:03 | `6149486` / `db6e0b7cf..0e437b556` (231 commits) | +1 → +1 | 12,638 / 49 | Unresolved mixed release: 206 relocation batches (`S50`, behavior-identical) + 8 RNG sites + audits. |
| 46 | 2026-11-07T18:09 | `9d1d439` / `7e4de4c1f..371d09e37` (57 commits) | +259 → +259 | 12,897 / 50 | Unresolved mixed auto-release: blank-screen dropping, tty/status, monster & save changes; no bisect. |
| **52** | **2026-11-09T10:54** | **`2e7bc49` / `3f87d6758..b5efae44d` (19 commits + `release-revert.sh` ref `483df6f85`)** | **+618 → +618** | **12,930 / 51** | **Intervention confirmed + combined residual:** `release-revert.sh` reversing `3f87d6758` UTF-8 hunks recovered 12,312→12,930 (+33 net across rows 51–52 combined); permanent main revert `a97e6882c` committed at 13:27Z after judging. |
| **59** | **2026-11-11T05:00** | **`c40d7d6` / pinned `a886845c2` + `release-revert.sh` (`650aaefb5`)** | **+12 → +12** | **12,930 / 51** | **Confirmed judge bisect:** Reverted 7 pet/status-hilite commits on `a886845c2`, recovering full -12 (ledger logged only base `a886845c2`). |
| **61** | **2026-11-11T17:05** | **`bb0b4a9` / pinned `a886845c2` + `release-revert.sh` (`b3bd6e09d`)** | **+12 → +12** | **12,930 / 51** | **Confirmed single-commit judge bisect:** Reverted **`312b8bc89` only** on `a886845c2`, recovering full -12 (ledger logged only base `a886845c2`). |
| 62 | 2026-11-11T23:23 | `32346b2` / `a886845c2..b491cc969` (340 commits) | +4 → +4 | 12,934 / 52 | Return to `main` carrying `312b8bc89` fix + 340-commit interval (incremental +4 above 12,930 unresolved; `S34`/`S45`). |
| **74** | **2026-11-16T04:58** | **`7a2e448` / `9f2e244c9..066423dbc` (6 commits)** | **+60 → +60** | **12,934 / 52** | **Documented bisect & repair:** `DISPATCH.log:106` names culprit `07a037929` (seed 576402) and rebind fix `ceb23ab0d`. |
| 82 | 2026-11-18T04:58 | `b8958d8` / `448313a54..ccd208264` (9 commits) | +1 → +1 | 12,935 / 53 | Release association: 9 validation-package commits (`S48`). |
| 83 | 2026-11-18T10:52 | `f20a585` / `ccd208264..6dd3ad55d` (10 commits) | +144 → +144 | 13,079 / 53 | Release association: 9 validation-package commits (`S48`: `nhlua`, `bones`, `wizcmds`, `weapon`, etc.) + 1 `jsmain` guard commit (`ba1f2519b1`). |
| 85 | 2026-11-18T23:08 | `2289fb8` / `c1f9dd2ec..4dfad02c5` (5 commits) | +2 → +2 | 13,081 / 54 | Release association: 5 package commits (`S48`: `mkobj`, `mondata`, `restore`, `sys`, `alloc`). |
| 88 | 2026-11-19T16:50 | `4841ecc` / `3162536af..60ea0c93a` (11 commits) | +42 → +42 | 13,123 / 55 | Release association: 11 package commits (`S48`); reached final **13,123** plateau (+189 across rows 82–88). |
| **95** | **2026-11-21T16:50** | **`5a6c82c` / `72f7e7b9a..932c49e5f` (17 commits)** | **+4 → +4** | **13,123 / 55** | **Documented culprit & recovery:** Recovers -4/-1 from `cde49dfb4` via session-lane topline batch; validated by FULL suite (`S47`). |

#### Table B.2 — All 6 held-out regressions
*Source: `/home/researcher/mine/report/efficacy/ATTRIBUTION.md:57-64`.*

| Row | Release | Δ | Cause / Attribution Limit |
|---:|---|---:|---|
| 8 | `546d4df` | -20 | Mixed `scenario-v1` r1 release; culprit not isolated. |
| 51 | `64b964f` | -585 | **Confirmed:** UTF-8 move encoding in `3f87d6758` (public stayed 100%); confirmed by row 52 revert. |
| 54 | `cb7a75e` | -12 | **Bisected:** **`312b8bc89`** (held status hilites suppressing field colours), proven by single-commit revert on row 61 (`b3bd6e09d`) and local diff-directed generation. |
| 60 | `cc207bc` | -12 | **Judge bisect step:** Pinned `a886845c2` minus 4 pet-highlight commits only (`5cc82a43b`), eliminating pet-highlight group and isolating status-hilite group (ledger logged only base `a886845c2`). |
| 73 | `7eb3d49` | -60 | **Bisected:** `07a037929` (seed 576402), repaired by `ceb23ab0d` on row 74. |
| 94 | `b4b6a29` | -4 | **Documented:** `cde49dfb4` (-4 screens / -1 pass; missed by public & package sample; caught by FULL suite). |

---

### Appendix C — Negative, Reversed, and Saturated Results

#### Table C.1 — All 40 curated negative/reversed findings (`N01`–`N40`)
*Source: `/home/researcher/mine/report/efficacy/NEGATIVE.md:7-48`; machine table `/home/researcher/mine/report/efficacy/data/negative_findings.csv`. Path prefixes: `repo/` = `/home/researcher/teleport-contest/`; `memory/` = `/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/`.*

| ID / Date | Claim That Failed or Needed Revision | Measured Result | Strategy | Primary Evidence |
|---|---|---|---|---|
| `N01` / 2026-05-19–20 | Context injection lowers token cost | Initial +20.5% saving inverted to **-67%** on cleaned N=5 (47% stale target contamination); next day 0 merges, 2/64 flat | `S02` | `repo/docs/ROUND_4_VALIDATION_VERDICT_V2.md` |
| `N02` / 2026-05-20 | Ratchet-driver is a safe score-floor updater | 42 depth / 41 state baselines advanced beyond scorer (~355 RNG steps lower, 41 false regressions); reverted `8f5fd5a` | `S02`/`S12` | `repo/docs/PORTER_ROUND_POST_INFRA_REPORT.md` |
| `N03` / 2026-06-20 | Larger cheap model solves research-spec instruments | Mechanical **6/6**, research-spec **0/6** across 3 models; Flash initial 3/4 corrected to 2/4 | `S03` | `repo/docs/instrument-fitness/M6-bakeoff-decision.md` |
| `N04` / 2026-07-12 | Breadth candidates equal dispatchable work | 30 leaf-portable packets yielded ~2 truly nonvacuous; ~61 landings left 35/64 unchanged | `S05` | `repo/docs/SESSION-STATUS-2026-07-12.md` |
| `N05` / 2026-08-05 | Many fabricated captures prove oracle readiness | 92% functions captured, but only **58.5%** replay agreement on known-clean JS (70 state artifacts) | `S07` | `repo/docs/MEASURE-campaign-60min-2026-08-05.md` |
| `N06` / 2026-08-05 | Map-aware & verb-directed inputs beat controls | Seed variance 1,189 br vs arm diffs ~80; initial +14–30% claim under-replicated | `S08` | `repo/docs/MEASURE-coverage-directed-planning-2026-08-05.md` |
| `N07` / 2026-08-07 | More world/argument seeds keep paying | 12→48 arg seeds 4× compute for +1.8pp; 15 des-level pulls within the final 20 mixed-arm rounds averaged 32.1 blocks/round vs 678 cold-start mean | `S08` | `repo/docs/MEASURE-coverage-lane-saturation-2026-08-07.md` |
| `N08` / 2026-09-30 | Public parity implies hidden distribution coverage | Public 100%, train 99.9%, judge held-out **57.6%**; long probes 8.6–19.7% (30–50× longer than judge) | `S10`/`S15`/`S30` | `repo/docs/PLAN-HELDOUT-2026-09-30.md` |
| `N09` / 2026-08-31–09-01 | Sealed/train transfer ratios identify fitting | 0.024× collapse & 1.25× recovery were stale-floor pairing artifacts; clean +602 train → +6 sealed | `S15` | `repo/CLAUDE.md:1265` |
| `N10` / 2026-09-01–02 | Zero RNG reach proves no execution or value | `worm.c`: 0 recorded draws yet **18.5%** branch cov, 10/27 functions executing; Astral hit 176/382 `mplayer` br | `S16` | `repo/CLAUDE.md:558` |
| `N11` / 2026-09-02 | Hand-authored arms asymptote at ~56% | Unequal rounds (4/3/2/2 arms) hid linear per-arm yield (2,466/2,933/3,010/1,969; R²=0.9977; LOO r=+0.636, p=.037) | `S17` | `repo/CLAUDE.md:2460` |
| `N12` / 2026-09-03 | Directed decision-tape taint steering | **15.50 vs blind 17.83** br/session (312 each); only 22/208 target movements | `S20` | `repo/CLAUDE.md:302` |
| `N13` / 2026-09-02 | Portfolio bandit & 4-gram novelty ranking | Reuse operators spread ~7% vs new targets up to +95 br/sess; novelty **ρ = +0.014, p = .836 (N=11)**; v5 declined | `S21` | `repo/CLAUDE.md:1138` |
| `N14` / 2026-09-02 | Raw coverage equals testable correctness | 56.724% raw vs **42.78%** estimated checkable; `mapdump` added only ~0.33pp | `S18`/`S26` | `repo/CLAUDE.md:511` |
| `N15` / 2026-09-02 | Dump frequency rescues dark coverage | Full per-turn dump rescued only **2/333 sites [0.2–2.2%]** | `S26` | `repo/CLAUDE.md:528-535` |
| `N16` / 2026-09-24 | 90% branch target is structurally reachable | Sampled structural ceiling revised 95.17% → **87.4% [85.9–89.0%]** (rater κ = .37); goal demoted Oct 27 | `S18` | `repo/CLAUDE.md:647` |
| `N17` / 2026-09-23–24 | Go-Explore meaningfully beats cheap blind fuzz | +8% across 5/5 seeds, below +25% pre-registered bar; suffix/rarity failed to beat blind; blind saturated at 64 CPU-h | `S24`/`S25` | `repo/CLAUDE.md:238` |
| `N18` / 2026-09-23–24 | Per-function coverage novelty proxy is unbiased | **ρ = .62** vs exact union; per-corpus errors up to **5×** both directions; wrong wins/zeros for Go-Explore/suffix | `S23`/`S25` | `repo/CLAUDE.md:222` |
| `N19` / 2026-09-26 | Aggressive capture cluster scaling is economical | 8 workers: -14% Job wall (~8% incl. acceptance), **2.7×** Node CPU, **8×** downloads; 32 workers withheld | `S29` | `repo/docs/CAPTURE-CLUSTER-ACCEPTANCE-2026-09-26.md` |
| `N20` / 2026-09-09–10 | First-divergence leaf identifies target file | 7 `obj_resists` rows mis-targeted `zap.js`; **~7/10** returns "not my file"; uncalled portal helper +0 vs caller wiring +304 | `S28` | `repo/CLAUDE.md:1732` |
| `N21` / 2026-09-05–07 | Faithful local cleanups preserve full behavior | `fmon` deferral dropped public 11,391→10,759 (43→30); `context.move` cleanup lost -11,625 gen screens/-25 passes invisible to public | `S11` | `repo/CLAUDE.md:1849` |
| `N22` / Aug–Sep | Every green instrument certifies its property | **16 instruments + 1 gate passed 0/0**; **56/122** passing subsystems non-certifying; legacy tools **9/9** false-led or silent | `S12` | `repo/CLAUDE.md:2117` |
| `N23` / 2026-09-08–09 | Platform identity worth claimed recoverable tail | ~1,180-pt / 16-sess upper bound remeasured **+51 pts / +3 passes** across 690 identical sessions | `S44` | `repo/CLAUDE.md:2146` |
| `N24` / 2026-09-10 | Offset flip explains large wave gain | Wave +965, but reverting only offset gave 104,772 vs 104,774 (**+2**, not +965); pet-swap drove the rest | `S37` | `repo/CLAUDE.md:1776-1784` |
| `N25` / 2026-10-03–18 | Repeated organiser/coverage/session variants keep moving held-out | OEV +619→+3→+1; bake-off +0; +2,190 local gate screens/+29 passes yet **judge +0**; SV2 119→156/157 **judge +0** | `S31`/`S32`/`S34`/`S35` | `repo/tools/reviewer/heldout-ledger.json` |
| `N26` / 2026-10-20–25 | Black-box fixability guarantees judge gain | 186/189 HV fixed → judge **+2**; components 85.0→93.4% vs ref 88.1% → **+0**; option gap 168→~57 → **+0** | `S36` | `repo/tools/reviewer/heldout-ledger.json` |
| `N27` / 2026-10-27–29 | Static gap reduction equals bugs fixed / score gain | Messages 377→225→48, edges 1,052→969→393 → judge **+5 then +0**; exclusions inflated shrinkage | `S39` | `repo/tools/reviewer/heldout-ledger.json` |
| `N28` / 2026-10-28–11-03 | Dark coverage & RNG hunt sustain long-run return | Dark authoring +11 then **+0** (`dk27` +0.0pp); RNG hunt +535 then **+0/+0** despite local fixes | `S40`/`S41` | `memory/dark-coverage-authoring.md` |
| `N29` / 2026-11-08–10 | Source reading predicts native allocator behavior | Real Mac: 234 oil cases matched Linux; 360 UAF repeats stable (2 exit races); LIFO theory falsified & reverted | `S44` | `memory/platform-dependent-c-bugs.md` |
| `N30` / 2026-11-09 | Own Mac kit validates organiser move encoding | UTF-8 move-byte change cost **-585 net held-out** while public stayed 100%; `release-revert.sh` (`483df6f85`) recovered 12,312→12,930 before permanent revert `a97e6882c` | `S44`/`S49` | `memory/heldout-drop-64b964f-bisect.md` |
| `N31` / 2026-10-30–11-10 | More individual porters solve throughput waste | **1,268/2,293 (55%) no-change**, 148/361 agent-h (~55–60% stale); grouped **6% no-change / 57% merged** vs singles **71% / 19%** | `S63` | `memory/no-change-returns-are-mostly-stale.md` |
| `N32` / 2026-11-13–30 | Quota wrappers log actual launches & safe concurrency | 982 Codex attempts (695 at ≥85%) vs 243 launch logs; Fable exhaustion killed 6–11 concurrent agents (est.) | `S51`/`S52` | `/home/researcher/mine/ledger/DISPATCH.log` |
| `N33` / 2026-11-21 | Large regression samples cover all failure classes | Public & package sample 0 detections for `cde49dfb4`; FULL had 3 independent detectors; Sep `context.move` mutants 0/2,690 | `S47` | `/home/researcher/mine/suite/README.md` |
| `N34` / 2026-11-30 | Passing public/worked examples proves Phase II state parity | RTX passed all 828 public boundaries while **9,415 C-backed resume-failure boundaries / 75 clusters** existed | `S54`/`S56` | `/home/researcher/mine/p2/rtx/SUMMARY.json` |
| `N35` / 2026-11-30 | Port self-roundtrip catches symmetric codec bugs | Native C export (`CSNAP`) caught wisdom/constitution index swaps at **1,444 boundaries each**, monster track padding 385 | `S58` | `/home/researcher/mine/p2/csnap/DIFFS.md` |
| `N36` / 2026-11-30 | Immediate undo screens certify replay & all red diffs are bugs | Cloned `RegExp` & worm `_seg_occ` broke forward replay despite immediate undo green; conduct-row deletion faked map diffs | `S57` | `/home/researcher/mine/p2/utx/CLUSTERS.md` |
| `N37` / 2026-11-30 | Raw attributed blank-run view matches Phase II judge | Alternative adapter moved ~16k/304k screens; judge Base 0.9898 was closer to the kit-RLE local estimate (~98.0%) than the raw estimate (~92.7%); the team inferred kit-RLE, without a judge A/B; `r2` unmerged | `S52`/`S61` | `/home/researcher/mine/p2/FOLLOWUPS.md` |
| `N38` / 2026-11-11 | Targeted hidden-state observers expose unchecked targets | 583/606 valid probes across 40 targets; **0 hidden target-state defects** (1 rendering bug); arm location 16/114 | `S65` | `/home/researcher/mine/stateobs/PILOT-REPORT.md` |
| `N39` / 2026-11-20 | Native sanitizers reveal missing ordinary numeric semantics | UBSan (2,044 sess, 262 sites) & MSan (276 sess): **0 confirmed observable JS defects** in checked sites | `S66` | `/home/researcher/mine/ubsan/REPORT.md` |
| `N40` / Late Nov | Broad C-idiom census has high marginal defect yield | 228 triage records across 10 classes: **1 confirmed** extreme-`rc` `atoi` defect, 6 unconfirmed leads | `S67` | `/home/researcher/mine/idiom/triage/G.json` |

#### Table C.2 — All 17 discarded proxies in `CLAUDE.md:2437`
*Source: `/home/researcher/mine/report/efficacy/NEGATIVE.md:52-74`; `/home/researcher/mine/report/efficacy/data/discarded_proxies.csv:1-18`. (The section heading in `CLAUDE.md` says "sixteen" while listing 17 items.)*

1. **closest to passing** — Sealed sub-50% bands stayed frozen across six exams while the 100% band climbed.
2. **segment residual** — Discarded in `CLAUDE.md:2437` (class failure in causal-ranking audit; no isolated scalar recovered).
3. **0-aligned C sites** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
4. **witness count** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
5. **ACTIONABLE rank** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
6. **pointsAtStake** — Headline vs realized gain **Spearman ρ = -0.25** across 21 dispatches (bottom half 6,499 vs top half 3,806; 12 render realizations ranged 0.09×–4.47×; `docs/analysis/causal-ranking-2026-08-27.md`).
7. **stand-in severity** — 482 predicted vs 27 delivered (~18× overstatement).
8. **halt-forfeit points** — 3 halted sessions claimed 710 points, realized **+3**.
9. **one-C-site-many-witnesses** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
10. **correlation-with-an-admission** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
11. **reach (ranks/vetoes, does not price)** — Reach-census 0 misses RNG-free execution; LIVE 13 wizard row realized 0.
12. **absence-claim-frontier top-N** — 3 of 5 hand-found +37 defects ranked below 700 or absent among 875 claims.
13. **flat session distribution** — Train's 688 sessions came from 173 templates, violating independence.
14. **instrument unique-divergence count** — Discarded in `CLAUDE.md:2437` (no isolated scalar recovered).
15. **session count from one template reseeded** — "Broad" render cluster was 1 template reseeded 10×.
16. **transfer ratio across commits** — Unequal-commit exams manufactured 0.024× / 1.25× artifacts (clean +602 → +6).
17. **decay ratio over unequal rounds** — Unequal round sizes (4/3/2/2 arms) created false decay (linear R² = 0.9977).

---

### Appendix D — Preserved Artefacts (Disk & MinIO Audit)

*Source: `/home/researcher/mine/report/minio-audit/AUDIT.md` (`gm-minio`, 2026-11-30). `/home/researcher/oracles` was never read or scanned (`AUDIT.md:9`).*

- **MinIO bucket inventory:** Pre-audit baseline held **516,823 objects / 802.691 GB** (`802,691,434,919` bytes). During the Nov 30 preservation audit, **83 objects (6.876 GB compressed / 72.081 GB uncompressed)** were uploaded under `archive/2026-11-campaign/audit-2026-11-30/`, bringing post-audit MinIO storage to **516,906 objects / 809.568 GB** (`AUDIT.md:5-7`).
- **Upload verification:** **83/83 (100%)** verified for exact S3 `ContentLength` and full-object SHA-256; **79/83** passed all applicable checks: 8 ordinary files plus **71/75 archives** whose sampled inner files all matched live disk (the 4 exceptions were live sibling packages `cx-efficacy`, `cx-repro`, `cx-snap5`, `gm-utx2` still appending logs on disk) (`AUDIT.md:6,185-206`).
- **Major MinIO prefixes (`AUDIT.md:13-51`):**
  - `score/`: **265,044 objects, 598.204 GB** (Oct 27 – Nov 29) — scored corpora (`hv*`, `dk*`, `fx1`, `rr`, `sp/S`, etc.).
  - `record/`: **76,885 objects, 139.638 GB** (Oct 28 – Nov 7) — raw recordings (incl. 591/593 `rkg` dirs).
  - `archive/`: **187 pre-audit objects, 13.116 GB** (Nov 25–26) + **83 audit uploads, 6.876 GB** (Nov 30) — archived packages (156 pre-archived + 44 newly archived), `heldout-ledger-20261130.json`, logs (`drive.log`, `DISPATCH.log`, `PROGRESS.log`, `cfz-loop.log`, `release-sched.out`), `suite` base+delta, `SV-*`, `rerec-dst`, `macbatch`, `difffuzz`, `ubsan`, `stateobs`, `park` autopsies, `corpus-generated/v5` non-Unix corpora, and rescued `/tmp/r` recordings (`orgrec3`, `pkg-*`, `p23-p25`).
  - `fuzz/`: **4,816 objects, 12.726 GB** (Nov 20–29) — all 221 `cfz` rounds.
  - `utx/` (**43,107 objects, 7.605 GB**) & `rtx/` (**562 objects, 2.960 GB**) — Phase II Nov 30 validation campaigns.
  - `fleet-out/`: **109,035 objects, 6.242 GB** (Jun 21 – Sep 2) — summer cheap-fleet outputs.
  - Coverage waves (`cov-wave-*`, `d-2026-09-03/`, `diverge-20260924/`, `union-bitmap-*`, `dfz-r3/`): **15.77 GB** (15,766,708,816 bytes; 15.767 GB to three decimals; 15.83 GB including minor `cov-*` prefixes) across September campaigns.
- **Local disk disposition (`AUDIT.md:8-9,166-171,261-381`):**
  - **`SAFE_TO_DELETE` locally: 333.49 GB** (57 verified preserved/reproducible candidates), led by 156 already-archived ledger packages (66.68 GB), 85 reproducible/obsolete Unix-identity probe dirs in `corpus-generated/v5/` (48.50 GB; all 87 stamped dirs have exact `build-recorder.sh` hashes in git history—keep git-tracked `MANIFEST.json`), `mine/rkg` (38.57 GB), `mine/rr` (26.39 GB), `mine/sp/S` (23.42 GB), `dk*` dirs (24.20 GB across 30 dirs), `rerec-dst` (8.61 GB), `/tmp/r/pkg-*` (8.48 GB), `mine/suite/sessions` (7.72 GB), `base-wt` (5.76 GB), `macbatch` (5.54 GB), and audit staging tarballs (5.10 GB).
  - **`KEEP` locally: 154.69 GB** (49 entries): active Phase II workspace `/home/researcher/mine/p2` (8.65 GB), `/home/researcher/p2` + `p2wt` (1.23 GB), primary git store `teleport-contest/.git` (3.35 GB), unverified/unpushed worktrees (`sp/<rest>` 23.64 GB, `/tmp/r/wt` 19.44 GB, `capture-wt` 6.52 GB, `ledger/pkgwt` 4.87 GB), unverified `.scratch` (13.08 GB), agent CLI states (`.gemini` 9.42 GB, `.codex` 8.76 GB, `.claude` 3.84 GB), user toolchains (`.local` 2.91 GB, incl. sole prebuilt Phase I Unix recorder `recorder-install-unix-20260924`), and 6 live sibling package dirs (17.1 MB).

---

### Appendix E — Jargon Glossary (Plain-Language Reference)

- **Arm / Wizard arm:** A scripted NetHack play sequence (often using wizard mode's debug commands) designed to reach a specific subsystem or C branch.
- **BPN / OEV / SV / HV / `dk`:** Local scenario-corpus families—**OEV** (organiser-eval variants), **BPN** (NetHack 5.0 new-feature family variants), **SV** (sonnet/free-choice/startup scenario-v rounds), **HV** (held-out-shaped reseeded public games filtered against a reference port), **`dk`** (dark-coverage scenarios aimed at never-executed C branch sides).
- **CSNAP / RTX / UTX:** Phase II validation campaigns—**RTX** (large C-backed Livesnap round-trip and forward-continuation check), **UTX** (exhaustive undo/redo forward-replay and imported-history check), **CSNAP** (independent native-C Livesnap export projection).
- **FDQ (First-Divergence Queue):** A porting queue that groups failing sessions by the first function where JS diverges from C.
- **Gate 0:** The campaign rule requiring a ground-truth observable and positive/negative controls before trusting any diagnostic tool or green gate.
- **Livesnap:** Phase II's portable JSON game-state export/import contract.
- **Mutant / Mutation testing:** Deliberately injecting a small synthetic bug into JS to measure whether a test suite or instrument actually catches it ("kills the mutant").
- **`runSegment(input, prevGame)`:** The NetHack 5.0 contest entry point, which receives only player inputs and prior game state—no recorded ground truth.
- **Weighted / normalized delta bytes:** Phase II's maintainability code-size metric (`score-diff.mjs`), measuring added code bytes since the Phase I checkpoint (`19ab5666b`) with comments stripped and deletions free.
