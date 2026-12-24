# Phase II contest process: preliminary report and lessons

*Written 2026-12-14 from the ledger, the decision log, the git history of `/home/researcher/p2` and the public Phase II leaderboard. This is a preliminary report. Every number below is a dated reading of a named commit or file, not a claim about the present.*

---

## 1. Executive summary

**Where we stand (2026-12-14).**

- **Main is `5b0b4ba` at 421,940 added normalized bytes** against Phase I checkpoint `19ab566`. That figure comes from the cx-size47 merge at about 00:50Z on 12-14. All gates were green and snapeq showed zero differences.
- **Main shrank 31,291 B in about 25 hours.** It began 12-13 at 453,231 B (after cx-astraread4) and reached 421,940 B. Size rounds cut about 33,959 B in that window and behaviour fixes merged in the same window added about 2,700 B back.
- **The judge's latest reading of our fork is commit `9671819`** (leaderboard generated 2026-12-13T19:58Z):
  - Correctness is 97.4327: Base 125/125, Livesnap 152/161 (0.900), Undo 63/64 (0.9993), Extension 58/62 (0.998).
  - Composite is 75.41.
  - Readability is marked **stale**. Its latest graded value, 66.5, belongs to commit `1ffba79` from 12-12, which predates the four Astra readability rounds and almost all of 12-13's size work.
- **vtjeng, in the same snapshot, is at commit `3ac9602`.**
  - Correctness is 97.4323: Base 124/125, Livesnap 152/161, Undo 63/64, Extension 58/62.
  - Composite is 79.83.
  - Readability is also **stale**; its latest graded value is 73.875 at `dd1b575`.
- **Correctness is effectively tied, so the composite gap of about 4.4 is almost entirely readability.** This was already in the decision log on 12-08 ("composite 75.38 vs 81.47 = readability only", FOLLOWUPS 12-08 14:01Z).
- **The judge trajectory runs 57.33 → 75.41.** The first reading was 57.33 on `97da22f` (11-30). It rose to 73.25 on `ac492b2` (12-04) and 75.38 on `e3d1ced` (12-08). From 12-11 to 12-12 it sat at 74.3–74.6 while size grew, read 74.99 on `90f2c1f` (12-12, when readability was re-graded from a cached 65.25 to 66.5), and 75.41 on `9671819` (12-13).

**Derived from the scoring formula, not measured by the judge:**

- Each 1,000 B of size removed is worth about 0.025 composite points. Each 1 percentage point of readability is worth about 0.49.
- So 1 pp of readability is worth roughly 20 KB of size reduction.
- If readability stays at 66.5, `5b0b4ba` should read about **75.65**.

---

## 2. How the process works

### 2.1 The package lifecycle

1. **Brief.** The supervisor (Claude, running a short-turn loop that picks up hourly) writes a self-contained `mine/ledger/<stem>/BRIEF.md`. Each brief:
   - pins the starting main commit;
   - names the gates and their required totals;
   - states the memory and disk limits;
   - cites the earlier RESULT files to read first.
2. **Worktree.** Each package gets its own branch and worktree under `/home/researcher/p2wt/<stem>`, symlinked from `mine/ledger/pkgwt/<stem>`. Packages never touch main, never push and never stash.
3. **Dispatch.** `mine/ledger/bin/codex-go.sh <stem>` reads the Codex weekly usage first and refuses to start at or above 85%. Each dispatch is logged with the usage at that moment (`DISPATCH.log`, e.g. `cx-size47 codex-usage=31`). Model and effort come from `CODEX_MODEL`/`CODEX_EFFORT`. The default is `gpt-6.1-sol`/high, and `gpt-6.3-astra` has been available since 12-12.
4. **Result.** The worker writes `RESULT.md`: a bold headline, then a per-commit table with gate evidence and links into `evidence/`.
5. **Gate and merge.** The supervisor re-runs the gates itself on the candidate. It then fast-forward merges, or cherry-picks onto a `gate-*` branch and fast-forwards. It logs a one-line decision in `mine/p2/FOLLOWUPS.md` with the new main commit and byte count, and pushes without force.
6. **Review.** The next hour, a read-only `cx-reviewNN` package reviews exactly the commit range just merged and reports findings ranked P0–P3. Any confirmed regression becomes a fix package (`cx-glyphfixN`, `cx-drawnfixN`, `cx-symfix`, `cx-reflfix`, …) or a revert.

From 12-13 the loop ran like clockwork. Each hour at about :39 it dispatched one review of the previous merge plus one size round, with a tgcross matrix or an Astra investigation in the third slot (DISPATCH.log, 12-13 00:39Z → 12-14 00:39Z).

### 2.2 Gates (all must hold at every shipping commit)

| Gate | Requirement |
|---|---|
| run-example | `phase2/run-example.mjs` → `PASS: worked example succeeded` |
| game2 | 72/72 screens, RNG OK (2,557 calls) |
| score-base, `fast.rec`, raw view | 303,767/304,004 screens (237 known misses; cx-basegap and cx-astrabase showed all of them to be glibc regex text or local DEC-decoder artefacts) |
| ext2 | t-ops 108 checks; t-walk seed 2026, 870 screens / 9,296 RNG identical |
| gm-undo conformance | 143 passed |
| snapeq | Livesnap exports byte-identical to main at 346 Base + 106 Quendor boundaries (452 total) |
| landmark repro | Extension landmark keeps its explicit colour (added after cx-review9) |
| size | `phase2/score-diff.mjs 19ab566…` addedNormalizedBytes |

Size rounds go further than the gates require. cx-size47, for example, compared 730,708,132 bytes of raw save JSON per side with `cmp` and checked 103 reload checkpoints.

### 2.3 Models and tiers

- **Claude** is the supervisor only. On 11-29 all parallel Claude subagents hit the model limit at once, and the user directed that work be farmed out (memory note *claude-rate-limit-farm-to-codex-gemini*). Since then Claude subagents are rare.
- **Gemini and GLM** carried the early Phase II volume. From 11-29 to 12-02 DISPATCH.log records about 25 Gemini dispatches and 2 GLM dispatches. Gemini also ran the readability simulator until the 12-09 user call to "stop Gemini, churn Codex".
- **Codex** carries essentially everything since 12-04.

| Codex model | Packages (by the `codex-0.log` header) |
|---|---:|
| gpt-6.1-sol | 302 |
| gpt-6.3-astra | 33 (all 18 `cx-astra*` jobs, cx-size35–48, cx-utf8port) |
| not recorded (early packages) | 9 |

Codex dispatches per day rose from 8–24 (11-30 to 12-09) to 53–66 (12-10 to 12-13).

Weekly usage reset at about 12-12 05Z and climbed from 1% to 32% by 12-14 00:44Z, about 0.7 pp per hour. At that pace the 85% cap is about three days of headroom away.

---

## 3. Quantitative data

### 3.1 Packages by kind and outcome

There are 344 `cx-*` directories in `mine/ledger`; 313 have a RESULT.md. Outcomes below come from the RESULT headlines cross-checked against FOLLOWUPS. "Clean" means the package found no defect and shipped nothing.

| Kind | Dirs | With RESULT | Outcome |
|---|---:|---:|---|
| Size rounds (`cx-size*`, incl. `cx-size4m`) | 48 | 46 | 42 merged or inferred merged; 2 not merged (size12 skipped for risk, size17 only 16 B); size48 in flight; `cx-size` has no RESULT |
| Reviews (`cx-review*`) | 40 | 38 | 8 found new regressions; 2 flagged incomplete fixes; 10 found only pre-existing or P3 issues; 18 clean. review17 died of ENOSPC; review40 in flight |
| tgcross matrices | 14 | 10 | 3 shipped fixes (tgcross3, 5, 6; part of 6 held); 6 clean (1, 2, 10–13; the last four each ran 3,795–4,377/0-fail core chains); 14 interim clean. No RESULT for 4 (killed by Codex's cyber-flag filter), 7 and 9 (4-hour timeouts) or 8 (lost in the OOM restart) |
| Astra investigations (non-size) | 18 | 18 | 11 shipped code (astra1, 2, astraext, astraext2 partly, astraheld, astraread1–4, astrasnap5–7, astraundo, astraundo2); 4 no defect (astra3, astra4, astrabase, astrasnap8). astrasnap7 held 2 commits, user-approved for merging on 12-14 and being ported by cx-utf8port |
| Other test generation (tgsnap 21, tgext 13, tgundo 9, tgopts 3, tgorder, tgbase 2) | 49 | ~47 | Many small merged fixes; tgundo mostly clean; tgsnap8 and tgsnap12 held (see §4) |
| Other fix, perf and diagnosis families (snap, ofix, glyph*, undoperf, timebudget, read, wudraft, …) | ~175 | — | Not tallied individually in this preliminary pass |

**Where the data is incomplete:**

- Merge status for size2 and size3 is not explicit in FOLLOWUPS or in git subjects. Most size merges are fast-forwards or cherry-picks, so their branch names do not appear in commit subjects.
- The model is unrecorded for 9 early packages.
- The "other" families were not classified one by one.

### 3.2 Bytes saved per size round

Each saving is the RESULT headline figure for that round. Starting points differ because main kept growing between rounds.

| Period | Rounds | Model | Bytes saved (headline) | Mean per round | Notes |
|---|---|---|---:|---:|---|
| 12-02 – 12-10 | size2–12 | sol or unrecorded | 9,863 | ~897 | 497 / 1,368 / 3,663 (size4 merged as 4m) / 941 / 882 / 1,020 / 364 / 455 / 310 / 146 / 217 (size12 not merged) |
| 12-11 – 12-12 | size13–21 | sol | 1,965 | ~218 | 245 / 156 / 131 / 161 / **16 (size17, not merged, "size rounds exhausted")** / 936 / 141 / 110 / 69 scored (size21 saved 638 source bytes, but import-line churn reduced the scored saving) |
| 12-13 | size22–34 | sol | 6,968 | ~536 | 476 / 448 / 153 / 268 / **2,041 (size26, uhitm dispatch move)** / 1,005 / 546 / 725 / 495 / 337 / 278 / 56 / 140 |
| 12-13 – 12-14 | size35–47 | **astra** | **26,991** | **~2,076** | 4,522 / 3,198 / 2,013 / 4,592 / 2,194 / 1,229 / 1,251 / 1,058 / 1,599 / 1,596 / 1,082 / 1,345 / 1,312 |

- **The strategy changed when the model changed, so the model effect is confounded.** cx-size35 was briefed as an Astra *size strategy* job. It found **whole-line churn**: restoring Phase I local names and placement in five Base files saved 4,522 B in one round. cx-size36 then applied the idea everywhere (21 one-file commits, -3,198 B).
- **Sol rounds before size35 were small and shrinking.** They fell to 56 and 140 B (size33/34) under an alphabetical a–m / n–z split of files.

### 3.3 Review findings

| Review | Range / target | Finding | Follow-up |
|---|---|---|---|
| review1 | ab8a316..4bc26b3 | **New:** `bcd9940` leaks future reflection state on undo to an import boundary | cx-reflfix merged 623202e |
| review2 | …ab8a316 | **New:** `478b984` (a revert) loses named custom-glyph arrays; `ba163e9` seek regression (already fixed) | glyphov series |
| review3 | 52ad816..main | Imported glyph overrides are retained but never rendered (incomplete fix) | cx-glyphov3 |
| review5 | 6d788ef~1..main | **New:** `d5a3fa3` high risk (ASCII override hides the hero, colours wrong) | reverted via cx-glyphfix2 |
| review8 | glyph branch | Branch still incomplete (trap/corpse/statue colours; own-save drawnGlyphs) | glyphov6, drawnfix |
| review9 | bf5acc3.. | **New:** imported glyph colour overrides a landmark's explicit colour (17f98f7) | cx-glyphfix3; landmark repro added as a gate |
| review10 | bf5acc3..58246e8 | **New:** `aa564e8` loses physical descriptors after menu close (Enhanced own-save), plus moduleMemory mod_id | cx-drawnfix3 |
| review11 | 58246e8..fc1dc91 | **New:** two Enhanced regressions (undo loses backdrop; import loses backdrop paint) | cx-glyphfix5 |
| review18 | 87f5b23..bc9b47e | **New P2:** symfix breaks primary-slot-last saves after import | cx-symfix |
| review23 | 387ffe1..4bf4c5c | **New P2:** zero-frame permute after Esc leaves a consumed break | fixed by previously held astraext2 3da8885 |
| reviews 4, 6, 12–16, 19, 21, 28 | various | Pre-existing defects or P3 strict-equivalence nits only | cx-memmon, cx-invfix, cx-snapring, glyphfix6/7 |
| reviews 7, 20, 22, 24–27, 29–39 | various | Clean (P0–P3 all 0) | — |

**All eight confirmed new regressions were in behaviour-changing work** (glyph overrides, Enhanced backdrops, symbol slots, Extension permute, reflection/undo).

**None was found in a size round.**

- The 11 consecutive reviews from review29 to review39 covered 13 Astra size rounds (about 27 KB of reductions) plus Astra fixes, and all came back clean.
- Of the 12-13/14 reviews, only review23 found anything, and its range included cx-astrasnap5 and cx-astraext2 fixes.

---

## 4. Lessons learned

### What worked

1. **One-line, dated decision entries with pre-committed revert rules.** Every risky push carried its rollback condition in advance. For example: "If next judge Livesnap <= 152 … revert 281b335" (FOLLOWUPS 12-09 21:05Z). When the judge read Livesnap 148 and Undo 62, the revert was mechanical and fast (12-10 03:31Z). *Stem: cx-snapab.*
2. **The review-after-merge loop found real regressions quickly.** Eight new regressions were found, each with a minimal repro, and each fix landed within a few hours (cx-review1 → cx-reflfix; cx-review9 → cx-glyphfix3; cx-review11 → cx-glyphfix5; cx-review18 → cx-symfix).
3. **Byte-identity gates make large refactors safe.** snapeq (452 exports), the raw save-JSON comparison and the full gate set let about 34 KB of size reductions land in about a day without a single review finding. *Stems: cx-size35–47, cx-review29–39.*
4. **Asking for a smaller version beats rejecting outright.** cx-glyphov (+5,101 B) was held, and cx-glyphov2 delivered the needed behaviour in 447 B. *Stems: cx-glyphov, cx-glyphov2.*
5. **A fresh strategy ended a plateau that looked like exhaustion.** cx-size17 returned 16 B and the log said "size rounds exhausted, stop size jobs" (12-11). Then cx-size26 (moving the uhitm dispatch, -2,041 B) and cx-size35's whole-line-churn idea (-4,522 B) restarted progress. *"Exhausted" described the strategy, not the code.*
6. **Diagnosis jobs that "fix nothing" still settled questions.**
   - cx-basegap and cx-astrabase proved the 237 remaining fast.rec misses are artefacts.
   - cx-astra1 modelled Livesnap 0.900 as about 20 lost checkpoints in about 9 sessions, with no hard cap.
   - cx-undowhy and cx-readwhy showed the Undo drop was performance partial credit and that judge readability had been cached since `f2000a3`.
7. **Performance work closed the Undo gap.** UNDO.md showed 10 of 25 Undo points are performance. cx-undoperf4/5 (+406 B total) cut capture p95 by 26.6% and redo p95 by 39%, and the judge read Undo 63 (0.999) on `3e322be`. *Stems: cx-perf, cx-undoperf4, cx-undoperf5.*

### What failed or cost time

1. **Inferring the judge's method from aggregates was wrong once, for eight days.** The 11-30 "RESOLVED: kit RLE" reading came from whole-corpus percentages. cl-basediag corrected it to RAW on 12-08 (fix 9b911e7), and every lossy-view finding made in between had to be re-read. *Stems: r2, cl-basediag, cx-ofix-base*.*
2. **Attributing a judge drop to the wrong cause cost four reverts.** On Undo 63 → 61, the four cx-undohyp Livesnap commits were reverted by rule (ab8a316 and three others). The cause turned out to be performance partial credit, and vtjeng dropped at the same time (12-11 14:30Z). The reverted commits were left out as neutral, but byte and engineering effort was spent. *Stems: cx-undohyp, cx-undowhy.*
3. **Optimising readability against a proxy over-fitted.**
   - cx-read3–6 raised the local simulator from 64.8 to 83.3 at a cost of +21.5 KB.
   - The held-out study showed no generalisation: 982ed0d 58.2 vs 97232f5 57.3.
   - Three rewrite rounds did worse on held-out: cx-unread2 55.5, cx-read7 55.7, cx-read8 54.8.
   - The Astra rounds' local gains had confidence intervals that include 0 (cx-astraread, cx-astraread4).
   - The log twice ends with "STOP readability rounds" (12-11 13:30Z, 12-12). *Stems: cx-read3–8, cx-unread2, cx-astraread1–4.*
4. **Ideas that had already lost came back.** The "branch-zero knownBranch" idea lost on the judge (0586004 revert). It was then re-proposed by three later packages, each skipped by rule: cx-tgsnap5 5dae1e5, cx-snapwhy2 55a4284, cx-snapwhy3 3b001dd. Briefs did not carry a do-not-retry list.
5. **A RESULT's own claim was wrong once.** cx-tgsnap12 claimed 0 export changes, but snapeq found 11/346 differing (seed533220 digging). It was held under the export-breadth rule, and the gate rather than the self-report caught it.

### Incidents

- **Disk pressure, three times.**
  - 12-01: a 14 GB evidence directory filled /home. This produced the "scratch over 500 MB goes to /tmp/r" rule in CONTEXT.md.
  - 12-12: /home reached 100%. cx-review17 and cx-tgopts2 died with ENOSPC. `df /home` had reported the overlay root, the wrong mount.
  - Recovery took 56 merged gate worktrees, then 39 `.cache` directories with user approval, giving 56 GB free. On 12-14, 52 more `.cache` directories were removed (+17 GB).
  - Worktree caches are the recurring consumer.
- **OOM restart (12-12 23:45Z, 128 GiB).**
  - All Codex jobs were lost, cx-tgcross8 mid-run.
  - Briefs now carry a cap of 20 GiB or less per job. The measured peak of score-base `--jobs 10` is 8.6 GiB of cgroup memory.
  - The watchdog was restarted and the loop resumed within about an hour (FOLLOWUPS 12-13 00:3x–00:4x).
- **Conflicts with held work.**
  - cx-tgcross6's five backdrop commits conflicted with the merged cx-glyphfix5, which took a parallel design. cx-tgcross7 then hit its 4-hour timeout trying to separate them, and the conclusion was that they were not needed.
  - Held cx-astraext2 commits conflicted with cx-size22's invent.js import change. They were later re-ported by cx-astraheld.
  - cx-symfix conflicted with cx-astraread's renames.
  - The held astrasnap7 UTF-8 commits conflict with main today (cx-utf8port).
  - cx-base-host sat 75 commits behind and was left unmerged (WATCHDOG-NOTES 12-09).
  - Held work decays quickly while size rounds rewrite the same files.
- **Stale judge readability.**
  - Readability stayed at a cached 65.25 from `f2000a3` until 12-12, when it re-graded to 66.5 on `1ffba79`.
  - It is marked stale again in the 12-13T19:58Z snapshot, for both teams.
  - Several days of readability decisions were made with no live judge signal (cx-readwhy).
- **Codex tooling limits.**
  - cx-tgcross4 was killed by Codex's cyber-flag filter after one commit; a rephrased brief (cx-tgcross5) succeeded.
  - cx-tgcross7 and cx-tgcross9 hit the 4-hour wall with no RESULT.

---

## 5. Suggestions for future analyses

1. **Bytes saved per Codex usage point and per wall-hour, by model.**
   - *Data:* DISPATCH.log usage at dispatch for each stem, the next reading after its RESULT mtime, the `codex-0.log` header (model, effort), and the RESULT headline bytes.
   - *Question:* is Astra's ~4x per-round yield a model effect or the whole-line-churn strategy? Re-run a Sol round with the size35 brief to separate the two.
2. **Review yield versus aggressiveness.**
   - *Data:* for each review, the reviewed range, the bytes changed and files touched in it (`git diff --stat`), its kind mix (size vs fix), and its finding counts.
   - *Hypothesis to test:* yield is driven by behaviour-changing commits, not byte volume. If that holds, reviews of pure size ranges could move to every second or third hour.
3. **The correctness-versus-size trade-off of held commits.**
   - *Data:* every HELD or SKIPPED entry in FOLLOWUPS with its byte cost: stepperf +1,242, undoperf6, tgsnap8 +892, glyphfix7 +534, astrasnap7 +701/+1,138, tgsnap4 92b53e4, qsnap f12516b.
   - Price each at 0.025 composite per KB against its plausible case gain (1 Livesnap case ≈ 25/161 × 0.97 ≈ 0.15 composite). At current scale, any commit under about 6 KB that recovers one judge case is worth merging.
4. **Gate redundancy.**
   - *Data:* per-gate pass/fail history across all gated packages (RESULT gate tables, `gate-*` branch logs) and per-gate wall time.
   - *Question:* which gates have ever failed alone? snapeq and the landmark repro clearly earned their place. game2 and run-example may never have failed when score-base passed.
   - Also measure what the 730 MB raw-JSON comparison adds over snapeq.
5. **A ledger of judge A/B attributions.**
   - *Data:* `mine/p2/judge/` archives plus the push log.
   - For each component change, record the commits in the window, the revert decision, and whether the later reading confirmed it (as with the undohyp misattribution). Also check how often vtjeng moved the same way in the same window as a common-cause control.
6. **A readability proxy that predicts the judge.**
   - *Data:* the judge's graded readings (63.5, 65.25 cached, 66.5) against simulator scores of the same commits on the held-out bank.
   - With only three points, calibration is the limit. Record the simulator on every commit the judge grades from now on.
7. **The decay rate of held work.**
   - *Data:* hold date, conflict date and re-port cost (cx-astraheld, cx-utf8port, cx-tgcross7).
   - This measures how much a hold costs while size rounds churn the same files.
8. **Resource incidents against concurrency.**
   - *Data:* the watchdog log, cgroup memory peaks per package type, and `.cache` size per worktree.
   - Use it to set per-kind memory and disk budgets and an automatic `.cache` reaper for finished worktrees.

---

## 6. Caveats

- **This report is preliminary.** Outcome classes come from RESULT headlines and the decision log, not from re-verifying each package. The "other" package families (about 175 directories) were not classified individually.
- **Judge readability is stale.** The latest graded value (66.5, `1ffba79`) predates the Astra readability rounds and about 30 KB of size changes, some of which deliberately restored Phase I local names. The next re-grade could move either way. The composite projection for `5b0b4ba` (about 75.65) assumes it does not move.
- **The leaderboard snapshot (12-13T19:58Z) reflects `9671819`, not main `5b0b4ba`.** Only aggregate fields for jon-bell and vtjeng were used.
- **Byte counts are worker-reported figures, cross-checked against the supervisor's merge entries where available.** Starting points differ between rounds because main grew in between. Merge status for size2 and size3 is inferred.
- **The per-KB and per-readability-point conversions are derived from the published formula and the judge's raw size points.** They are not judge measurements.
- **The model comparison is confounded** by the strategy change at cx-size35 (§3.2).
