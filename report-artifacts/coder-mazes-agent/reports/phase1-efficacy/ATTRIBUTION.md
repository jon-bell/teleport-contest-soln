# Held-out release attribution

Scope: all 124 ledger entries are preserved in data/ledger.csv; 119 contain a judge reading. data/release_deltas.csv computes deltas between consecutive judged entries, skipping five unjudged releases. There are 27 rises, 85 ties and six falls after the baseline. This is a release ledger, not a randomized allocation of strategies. A rise accompanying a bundle is association until an intervention or documented bisect supports more.

The exact commit membership for every judged development interval is in [release_commit_members.csv](data/release_commit_members.csv). Git ranges include all reachable commits in previous_dev..dev; they are not necessarily linear mainline work or all shipped code. Backward/identical dev labels can yield empty forward ranges. We do not equate a release head with the causal commit.

## All positive movements

| Ledger row / publication | Release / development interval | Raw → comparable delta | Points / passes | Evidence and causal limit |
|---|---|---|---|---|
| 4 / 2026-10-01T01:17 | 55f310d / 0bdf09571..e8f79532d | 134 → 134 | 6624 / 16 | release association: Set A waves 1001–1005, 11 ports; +1,576 local screens. No single-fix isolation. |
| 6 / 2026-10-01T08:12 | ab52a8c / c1a7b4490..65c5889f4 | 1940 → 1940 | 8564 / 23 | release association: Organiser scenario-v0 train waves 1009–1028. Strong release-level transfer, +1,940. |
| 7 / 2026-10-01T13:46 | 01c7b14 / 65c5889f4..91335247a | 1006 → 1006 | 9570 / 27 | release association: Unsealed organiser-scenario completion waves 1029–1039, +1,006. No longer a sealed transfer experiment. |
| 10 / 2026-10-03T02:34 | f81dd10 / f0675f18b..c9ba3efcf | 619 → 619 | 10169 / 36 | release association: First OEV organiser-recipe variants, +619; mixed with scenario-v1 completion. |
| 11 / 2026-10-03T19:39 | 53c89d3 / c9ba3efcf..97501d534 | 3 → 3 | 10172 / 37 | release association: Second OEV waves, +3; no isolated fix. |
| 12 / 2026-10-04T13:37 | 55b640d / 97501d534..cc42fbdf3 | 1 → 1 | 10173 / 38 | release association: BPN/5.0-family and OEV later rounds, +1; no isolated fix. |
| 13 / 2026-10-09T17:15 | 068e5cb / cc42fbdf3..7e9bb5749 | 167 → 167 | 10340 / 38 | release association: Coverage-pool porting, reported 588 commits since prior release; +167. Exact git interval retained. |
| 17 / 2026-10-13T23:03 | 940562b / 1ac7a4fe1..fb244b24a | 79 → 79 | 10419 / 39 | release association: Startup/chargen/rc fixes plus audits and SV3/SV4; +79 cannot be split. |
| 21 / 2026-10-18T11:19 | 9b27c33 / 4ff823c0d..aaf36cb63 | 5 → 5 | 10424 / 39 | release association: SV11–SV20 generated scenarios, +5 in 23 reported batches; no isolated fix. |
| 23 / 2026-10-22T02:54 | 87a0a57 / 0f161d814..6a4366163 | 2 → 2 | 10426 / 39 | release association: Reference-filtered HV failures, +2; no isolated fix. |
| 27 / 2026-10-26T18:55 | 19f28dd / d67ac495c..015f69cbe | 1645 → 128 | 12071 / 47 | corrected release association: Corpus expanded 44→56. Old fb56863 re-scored 11,943/13,126 (44/56); new 12,071 (47/56). Code-associated +128/+3, raw +1,645 is invalid as efficacy. |
| 28 / 2026-10-27T12:12 | b713e2a / 015f69cbe..a36977ab1 | 5 → 5 | 12076 / 48 | release association: 151 C-function audit fixes plus cause packets; +5, not assignable among gap reductions/other fixes. |
| 30 / 2026-10-28T22:39 | c68ed88 / 7e23bff58..1b036d0ad | 11 → 11 | 12087 / 48 | release association: Dark-coverage and exploration fixes, +11; no isolated commit. |
| 32 / 2026-10-30T00:28 | 92ba9f1 / b34bf13d6..c35b42f4c | 535 → 535 | 12622 / 49 | release association; leading hypothesis only: RNG-oracle cause packets plus condition/shadow audits, +535. Memory suggests rc-file-error family most likely; not bisected. |
| 35 / 2026-10-31T11:38 | 7fd845e / f1fa1ed1d..e027196b0 | 15 → 15 | 12637 / 49 | axis-supported release association: Paging/redraw + save/RNG mix, +15 while held-out rngPct unchanged. Screen-axis conclusion stronger than individual fix attribution. |
| 38 / 2026-11-02T00:03 | 6149486 / db6e0b7cf..0e437b556 | 1 → 1 | 12638 / 49 | unresolved within mixed release: Relocation, 8 RNG-site cause packets and audits, +1. Behavior-identical relocation cannot itself explain parity delta. |
| 46 / 2026-11-07T18:09 | 9d1d439 / 7e4de4c1f..371d09e37 | 259 → 259 | 12897 / 50 | unresolved within mixed release: 57-commit interval includes blank-screen dropping, tty/status, monster and save changes. +259; no retained isolated judge experiment identifies cause. |
| 52 / 2026-11-09T10:54 | 2e7bc49 / 3f87d6758..b5efae44d | 618 → 618 | 12930 / 51 | intervention confirmed; residual unresolved: Release-specific UTF-8 move revert restored score; memory identifies main revert a97e6882c. +618 = recovery of 585-point regression plus 33 additional points in mixed interval; do not credit all 618 to new functionality. |
| 59 / 2026-11-11T05:00 | c40d7d6 / fd3d4675e..a886845c2 | 12 → 12 | 12930 / 51 | unresolved release/payload state: Dev rolls back fd3d4675e→a886845c2 (ancestor); score +12. Git forward range empty; ledger alone cannot explain release payload difference. |
| 61 / 2026-11-11T17:05 | bb0b4a9 / a886845c2..a886845c2 | 12 → 12 | 12930 / 51 | unresolved release/payload state: Same recorded dev a886845c2 as prior row, yet +12. Requires release payload/experiment evidence absent from retained ledger. |
| 62 / 2026-11-11T23:23 | 32346b2 / a886845c2..b491cc969 | 4 → 4 | 12934 / 52 | unresolved within mixed release: 340-commit recorded dev interval, +4/+1 passing; contains status/display/fuzzer fixes. No isolated attribution. |
| 74 / 2026-11-16T04:58 | 7a2e448 / 9f2e244c9..066423dbc | 60 → 60 | 12934 / 52 | documented bisect and repair: -60 prior release associated with 07a037929; dispatch line 106 names held-out-bisect witness seed 576402 and rebind fix ceb23ab0d. Recovery +60; other package commits present. |
| 82 / 2026-11-18T04:58 | b8958d8 / 448313a54..ccd208264 | 1 → 1 | 12935 / 53 | release association: Nine validation-package commits, +1/+1 passing; windows, glyphs, dungeon, vision and other candidates. No exact cause. |
| 83 / 2026-11-18T10:52 | f20a585 / ccd 208264..6dd3ad55d | 144 → 144 | 13079 / 53 | release association: Ten validation-package commits, +144; nhlua, bones, wizcmds, weapon, cfgfiles, files, mkmaze, pager, mondata and lifecycle guard. No exact cause. |
| 85 / 2026-11-18T23:08 | 2289fb8 / c1f9dd2ec..4dfad02c5 | 2 → 2 | 13081 / 54 | release association: Five package commits, +2/+1 passing; mkobj/mondata/restore/sys/alloc. No exact cause. |
| 88 / 2026-11-19T16:50 | 4841ecc / 3162536af..60ea0c93a | 42 → 42 | 13123 / 55 | release association: Eleven package commits, +42/+1 passing; botl/hacklib/restore/detect/mkobj/dogmove/mhitm/files/topten. No exact cause. |
| 95 / 2026-11-21T16:50 | 5a6c82c / 72f7e7b9a..932c49e5f | 4 → 4 | 13123 / 55 | documented culprit and recovery: Ledger names cde49dfb4 for preceding -4/-1; later topline fixes recover +4/+1. FULL suite validates independent detectors. Repair is not uniquely isolated in 17-commit interval. |

## Confirmed interventions and documented bisects

- **November 9 encoding:** memory/heldout-drop-64b964f-bisect.md records the forward change, external revert experiment and recovery. The +618 recovery contains 585 restored points plus 33 from the rest of the interval; the latter has no isolated cause.
- **November 16 rebind:** DISPATCH.log line 106 names 07a037929 and seed 576402 from the held-out bisect, then repair ceb23ab0d. The ledger recovers the full -60.
- **November 21 topline:** ledger rows 94–95 name culprit cde49dfb4 and recovery. Suite validation reports independent FULL detectors; repair appears in a larger topline batch.

## Denominator break on October 26

Row 27 reports raw 10,426→12,071, but its own note says the judge changed from 44 to 56 sessions. Re-scoring old fb56863 on 56 gives 11,943/13,126 and 44 full passes. Comparable improvement is **+128, +3 passes**, with 1,517 of the raw rise explained by the changed comparison basis. Prior maximum was 11,265; later maximum 13,126. The two local score totals cannot be placed on one unqualified point scale.

## Rises without a unique attributable cause

All positive rows except the documented encoding/rebind/culprit recoveries lack a unique commit-level cause. Even those recoveries retain mixed-release residual uncertainty. Specifically, rows 4, 6, 7, 10, 11, 12, 13, 17, 21, 23, 27, 28, 30, 32, 35, 38, 46, 59, 61, 62, 82, 83, 85, 88 should not be assigned to an individual commit or model. Rows 46 (+259), 59 (+12), 61 (+12), 62 (+4), 82 (+1), 83 (+144), 85 (+2) and 88 (+42) have particularly weak causal detail after the shift to automatic release captions. Row 32 (+535) has a strong named strategy association but only a hypothesis about the rc-error fix.

Rows 59–61 are a data-quality trap: a886845c2 is repeatedly labelled as the dev tree, yet judge readings alternate 12,930/12,918/12,930; zero new dev commits are available to explain the latter changes. The release bundle, experimental hook or ledger dev metadata must be audited before causal allocation. This analysis does not infer judge nondeterminism.

## Regressions and long zero-delta windows

| Row | Release | Delta | Cause or limit |
|---|---|---|---|
| 8 | 546d4df | -20 | Mixed release; causal repair/culprit not established by this row. |
| 51 | 64b964f | -585 | UTF-8 move encoding in 3f87d6758; public stays perfect despite -585 held-out. Revert experiment row 52 confirmed cause. |
| 54 | cb7a75e | -12 | Mixed release; causal repair/culprit not established by this row. Alternating 12-point release/payload effect remains unresolved; same dev label can yield different readings. |
| 60 | cc207bc | -12 | Mixed release; causal repair/culprit not established by this row. Alternating 12-point release/payload effect remains unresolved; same dev label can yield different readings. |
| 73 | 7eb3d49 | -60 | 07a037929 named by subsequent held-out-bisect record; row 74 repair ceb23ab0d restores 60. |
| 94 | b4b6a29 | -4 | Ledger next row names cde49dfb4; dropped 4 screens/1 full pass. Public/sample had missed it. |

The November package-heavy improvement from 12,934 to 13,123 is **+189** across rows 82/83/85/88 (+1,+144,+2,+42), with rows in between flat. It cannot be attributed entirely to a single package or tier. From first 13,123 reading (row 88, published Nov 19) through row 124, all readings return 13,123 except temporary -4/+4. Count and full intervals are retained in data/; cfz begins after the first plateau reading and has no observed incremental held-out gain in its retained window.

## Evidence

[repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json); [memory/heldout-drop-64b964f-bisect.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/heldout-drop-64b964f-bisect.md); [mine/ledger/DISPATCH.log:106](/home/researcher/mine/ledger/DISPATCH.log:106); [mine/suite/README.md](/home/researcher/mine/suite/README.md). External snapshots: [Phase I](sources/phase1-leaderboard.json), [Phase II](sources/phase2-leaderboard.json), [Phase II history](sources/phase2-history.json).
