# Campaign timeline

[timeline.csv](timeline.csv) combines dated strategy changes, every judged release and every retained own-team public leaderboard history reading. `latest_prior_judge_*` columns attach the last external reading with its date, without pretending it was measured on the event tree. Date-only events have within-day uncertainty. Phase I public history is capped to the last 200 readings (begins Oct 9); the release ledger restores September 30–October 9. Earlier scores here are local historical readings, not recovered external judge history.

## Strategy changes with external score context

| Date | Change | Latest earlier held-out reading | Source |
|---|---|---|---|
| 2026-04-19 | Starter skeleton; initial campaign generation is NetHack 3.7/64 sessions | No retained judge reading | [repo/docs/MIGRATION-NETHACK-5.0.md](/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md) |
| 2026-05-05 | Organiser publishes new 5.0 generation; this team adopts it only on August 10 | No retained judge reading | [repo/docs/MIGRATION-NETHACK-5.0.md](/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md) |
| 2026-05-13 | State-diff oracle built; named post-init state failures replace coarse RNG symptoms | No retained judge reading | [repo/docs/TOOLING_PHILOSOPHY.md](/home/researcher/teleport-contest/docs/TOOLING_PHILOSOPHY.md) |
| 2026-05-19 | Round-4 infrastructure/context A/B confounded; post-fix N=5 reverses token-cost sign | No retained judge reading | [repo/docs/ROUND_4_VALIDATION_VERDICT_V2.md](/home/researcher/teleport-contest/docs/ROUND_4_VALIDATION_VERDICT_V2.md) |
| 2026-05-20 | Post-infrastructure porter round: zero merged; local score unchanged | No retained judge reading | [repo/docs/PORTER_ROUND_POST_INFRA_REPORT.md](/home/researcher/teleport-contest/docs/PORTER_ROUND_POST_INFRA_REPORT.md) |
| 2026-06-20 | Cheap-model instrument bake-off: mechanical 6/6 vs research-spec 0/6 | No retained judge reading | [repo/docs/instrument-fitness/M6-bakeoff-decision.md](/home/researcher/teleport-contest/docs/instrument-fitness/M6-bakeoff-decision.md) |
| 2026-06-24 | Ad-hoc Opus seed 0116 flip; later charter institutionalizes this work | No retained judge reading | [repo/docs/TOOLING_PHILOSOPHY.md](/home/researcher/teleport-contest/docs/TOOLING_PHILOSOPHY.md) |
| 2026-07-06 | Retry triage/escalating cheap ladder replaces permanent bench after one attempt | No retained judge reading | [repo/docs/FLEET-RETRY-TRIAGE.md](/home/researcher/teleport-contest/docs/FLEET-RETRY-TRIAGE.md) |
| 2026-07-12 | Breadth prioritized despite unchanged score; ~61 landings | No retained judge reading | [repo/docs/SESSION-STATUS-2026-07-12.md](/home/researcher/teleport-contest/docs/SESSION-STATUS-2026-07-12.md) |
| 2026-07-13 | Async command replay canaries prove dispatcher route; supply-starved 10x plan | No retained judge reading | [repo/docs/SESSION-STATUS-2026-07-12.md](/home/researcher/teleport-contest/docs/SESSION-STATUS-2026-07-12.md) |
| 2026-07-24 | User-approved two-tier routing charter | No retained judge reading | [repo/CLAUDE.md:1614](/home/researcher/teleport-contest/CLAUDE.md:1614) |
| 2026-07-25 | Opus-first local-lane directive; later September capture waves use Sonnet | No retained judge reading | [repo/docs/CLAUDE_LANE.md](/home/researcher/teleport-contest/docs/CLAUDE_LANE.md) |
| 2026-08-05 | Fabricated capture supply rises but replay agreement only 58.5%; cheap fleet stays suspended | No retained judge reading | [repo/docs/MEASURE-campaign-60min-2026-08-05.md](/home/researcher/teleport-contest/docs/MEASURE-campaign-60min-2026-08-05.md) |
| 2026-08-07 | World-generation coverage marginal decays; argument reseeding nearly saturated | No retained judge reading | [repo/docs/MEASURE-coverage-lane-saturation-2026-08-07.md](/home/researcher/teleport-contest/docs/MEASURE-coverage-lane-saturation-2026-08-07.md) |
| 2026-08-10 | Adopt NetHack 5.0, new corpus and runSegment; adapter loop repair +2,011 local points | No retained judge reading | [repo/docs/MIGRATION-NETHACK-5.0.md](/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md) |
| 2026-08-24 | Train/sealed strict split; sealed measure-only | No retained judge reading | [repo/CLAUDE.md:1287](/home/researcher/teleport-contest/CLAUDE.md:1287) |
| 2026-08-27 | Headline value ranking empirically anticorrelated with achieved gain | No retained judge reading | [repo/docs/analysis/causal-ranking-2026-08-27.md](/home/researcher/teleport-contest/docs/analysis/causal-ranking-2026-08-27.md) |
| 2026-09-01 | User changes steering goal to 90% C branch coverage; public baseline 29.29% | No retained judge reading | [repo/CLAUDE.md:74](/home/researcher/teleport-contest/CLAUDE.md:74) |
| 2026-09-02 | Target/new-program authoring beats reuse; bandit declined, checkable coverage measured | No retained judge reading | [repo/CLAUDE.md:511](/home/researcher/teleport-contest/CLAUDE.md:511) |
| 2026-09-03 | Twenty reach-directed arms; complete union 67.627%; directed tape fuzzing falsified | No retained judge reading | [repo/CLAUDE.md:279](/home/researcher/teleport-contest/CLAUDE.md:279) |
| 2026-09-05 | Capture replay integration automated: 13 waves, 49 ports, public unchanged | No retained judge reading | [repo/CLAUDE.md:1666](/home/researcher/teleport-contest/CLAUDE.md:1666) |
| 2026-09-07 | Generated-corpus gate exposes 11,625-screen return-mapping regression invisible to public | No retained judge reading | [repo/docs/analysis/TRAIN-REGRESSION-2026-09-07.md](/home/researcher/teleport-contest/docs/analysis/TRAIN-REGRESSION-2026-09-07.md) |
| 2026-09-09 | Mac-identity rerecording +51 screens/+3 passes; FDQ gate/routing defects corrected | No retained judge reading | [repo/CLAUDE.md:2146](/home/researcher/teleport-contest/CLAUDE.md:2146) |
| 2026-09-11 | Full public parity achieved; origin merge retains public floor | No retained judge reading | [repo/docs/analysis/PORT-CAMPAIGN-2026-09-11-ORIGIN-MERGE.md](/home/researcher/teleport-contest/docs/analysis/PORT-CAMPAIGN-2026-09-11-ORIGIN-MERGE.md) |
| 2026-09-23 | Forkserver/fastscore make controlled blind/Go-Explore/suffix experiments cheap | No retained judge reading | [repo/CLAUDE.md:218](/home/researcher/teleport-contest/CLAUDE.md:218) |
| 2026-09-24 | Union v3 76.88%; blind fuzz saturated; sampled structural ceiling revised below 90% | No retained judge reading | [repo/CLAUDE.md:218](/home/researcher/teleport-contest/CLAUDE.md:218) |
| 2026-09-26 | Native capture certificate/cluster pilot: 32-way rollout withheld on measured cost | No retained judge reading | [repo/docs/CAPTURE-CLUSTER-ACCEPTANCE-2026-09-26.md](/home/researcher/teleport-contest/docs/CAPTURE-CLUSTER-ACCEPTANCE-2026-09-26.md) |
| 2026-09-29 | Container/toolchain loss blocks C lane; restore userland toolchain next day | No retained judge reading | [repo/CLAUDE.md:585](/home/researcher/teleport-contest/CLAUDE.md:585) |
| 2026-09-30 | Public saturated but judge held-out 57.6%; contest-shaped proxy strategy chosen | No retained judge reading | [repo/docs/PLAN-HELDOUT-2026-09-30.md](/home/researcher/teleport-contest/docs/PLAN-HELDOUT-2026-09-30.md) |
| 2026-10-01 | Organiser scenario train/unseal releases move judge; local split retired after transfer reading | 6490/11265; passes 16 @ 2026-09-30T12:48:12.884Z | [repo/CLAUDE.md:1327](/home/researcher/teleport-contest/CLAUDE.md:1327) |
| 2026-10-03 | OEV first gain +619 followed by +3/+1 saturation | 9550/11265; passes 27 @ 2026-10-02T06:48:53.228Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-10-06 | Root disk failure loses /tmp corpora/work; persistent /home outputs adopted | 10173/11265; passes 38 @ 2026-10-04T14:16:49.412Z | [memory/tmp-is-not-durable-use-home.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/tmp-is-not-durable-use-home.md) |
| 2026-10-11 | Direct session packets win generator bake-off; automated session lane starts | 10340/11265; passes 38 @ 2026-10-09T18:37:58.727Z | [mine/HANDOFF-2026-10-11.md](/home/researcher/mine/HANDOFF-2026-10-11.md) |
| 2026-10-13 | Codex porter tier adopts common packet experiment; startup fix release +79 | 10340/11265; passes 38 @ 2026-10-12T18:39:43.506Z | [memory/codex-porter-matches-sonnet.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-porter-matches-sonnet.md) |
| 2026-10-15 | Cross-model bake-off finds GLM-5.3 near Sonnet on same packet sample | 10419/11265; passes 39 @ 2026-10-14T18:38:18.504Z | [memory/codex-porter-matches-sonnet.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-porter-matches-sonnet.md) |
| 2026-10-20 | Reference-passed black-box failure filters introduced | 10424/11265; passes 39 @ 2026-10-18T12:36:19.378Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-10-26 | Held-out expands 44→56; published-recipe release comparable gain +128 | 10426/11265; passes 39 @ 2026-10-25T12:37:15.197Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-10-27 | User demotes coverage to lens; missing messages/edges become dispatch headline | 10426/11265; passes 39 @ 2026-10-25T12:37:15.197Z | [repo/CLAUDE.md:43](/home/researcher/teleport-contest/CLAUDE.md:43) |
| 2026-10-27 | Replay speed campaign achieves about2x with 8,423-session equivalence | 10426/11265; passes 39 @ 2026-10-25T12:37:15.197Z | [mine/perf/last.md](/home/researcher/mine/perf/last.md) |
| 2026-10-28 | Dark C-side authoring replaces exploration as coverage lever | 12076/13126; passes 48 @ 2026-10-27T12:46:29.862Z | [memory/dark-coverage-authoring.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/dark-coverage-authoring.md) |
| 2026-10-30 | RNG-oracle release +535; repeated later RNG gains local-only | 12087/13126; passes 48 @ 2026-10-29T12:33:27.963Z | [memory/rng-oracle-hunt-moved-heldout.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/rng-oracle-hunt-moved-heldout.md) |
| 2026-11-01 | C-file relocation and pair-review calibration; local readability probe calibrated | 12637/13126; passes 49 @ 2026-10-31T12:29:49.983Z | [mine/readprobe/README](/home/researcher/mine/readprobe/README) |
| 2026-11-02 | Gemini quota tier added; GLM separate lane restarted | 12637/13126; passes 49 @ 2026-11-01T18:25:18.602Z | [memory/antigravity-gemini-tier.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/antigravity-gemini-tier.md) |
| 2026-11-03 | Dark-coverage chain stopped as marginal dwindles and fixable queue waits | 12638/13126; passes 49 @ 2026-11-02T18:29:43.828Z | [memory/dark-coverage-authoring.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/dark-coverage-authoring.md) |
| 2026-11-08 | Theme-grouped packets; real Mac allocator results falsify source-only prediction | 12897/13126; passes 50 @ 2026-11-07T18:24:05.112Z | [memory/theme-grouped-packets.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/theme-grouped-packets.md) |
| 2026-11-09 | UTF-8 input encoding judge regression -585, external revert recovery +618 | 12897/13126; passes 50 @ 2026-11-08T18:28:42.841Z | [memory/heldout-drop-64b964f-bisect.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/heldout-drop-64b964f-bisect.md) |
| 2026-11-10 | Differential fuzzer pilot; live verification added before queueing | 12930/13126; passes 51 @ 2026-11-09T12:31:55.129Z | [memory/differential-fuzzer.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/differential-fuzzer.md) |
| 2026-11-11 | Targeted state-observer pilot: zero hidden target defects across 40 targets | 12918/13126; passes 50 @ 2026-11-10T18:27:29.496Z | [mine/stateobs/PILOT-REPORT.md](/home/researcher/mine/stateobs/PILOT-REPORT.md) |
| 2026-11-12 | Guarded Codex re-enabled after billing stop; source signoff pauses loops | 12930/13126; passes 51 @ 2026-11-11T18:32:52.261Z | [memory/codex-off-paid-credits.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/codex-off-paid-credits.md) |
| 2026-11-13 | Function validation package dispatch log begins | 12934/13126; passes 52 @ 2026-11-12T18:46:46.080Z | [mine/ledger/DISPATCH.log](/home/researcher/mine/ledger/DISPATCH.log) |
| 2026-11-14 | Regular judge-window releases requested; Hydrogen package trials unreliable | 12934/13126; passes 52 @ 2026-11-12T18:46:46.080Z | [memory/antigravity-gemini-tier.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/antigravity-gemini-tier.md) |
| 2026-11-18 | Validation-package-heavy releases gain +1/+144; +2/+42 follow Nov 19 | 12934/13126; passes 52 @ 2026-11-17T18:45:29.498Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-11-19 | First release reaching final 13,123/55 held-out plateau | 13079/13126; passes 53 @ 2026-11-18T18:45:39Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-11-20 | UBSan/MSan census: no observed JS defect in checked numeric/UB sites | 13123/13126; passes 55 @ 2026-11-19T19:05:49Z | [mine/ubsan/REPORT.md](/home/researcher/mine/ubsan/REPORT.md) |
| 2026-11-20 | Retained cfz completed-round series begins after held-out plateau | 13123/13126; passes 55 @ 2026-11-19T19:05:49Z | [mine/cfz/loop.log](/home/researcher/mine/cfz/loop.log) |
| 2026-11-21 | Curated suite finds public/sample blind spots; -4 judge drop recovered | 13123/13126; passes 55 @ 2026-11-20T19:02:41Z | [mine/suite/README.md](/home/researcher/mine/suite/README.md) |
| 2026-11-22 | First release gated by FULL 2,690/2,690; 529-case Mac sensitivity batch | 13123/13126; passes 55 @ 2026-11-21T18:47:17Z | [repo/tools/reviewer/heldout-ledger.json](/home/researcher/teleport-contest/tools/reviewer/heldout-ledger.json) |
| 2026-11-29T02:00:00Z | Phase I finishes; final public 11,405/44, held-out 13,123/55 of 56 | 13123/13126; passes 55 @ 2026-11-29T00:52:24.168Z | [memory/phase1-complete-phase2-finalist.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/phase1-complete-phase2-finalist.md) |
| 2026-11-29T17:16:06Z | Phase I loops stopped; user GO on Phase II | 13123/; passes 55 @ 2026-11-29T13:13:08.027Z | [mine/sp/NOTES-supervisor.txt:3](/home/researcher/mine/sp/NOTES-supervisor.txt:3) |
| 2026-11-29T20:00:00Z | Fable quota exhaustion kills concurrent Claude workers; Codex/Gemini failover | 13123/; passes 55 @ 2026-11-29T13:13:08.027Z | [memory/claude-rate-limit-farm-to-codex-gemini.md](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/claude-rate-limit-farm-to-codex-gemini.md) |
| 2026-11-30 | Byte-size optimization, undo benchmarks, C-backed RTX/UTX and native export campaigns | 13123/; passes 55 @ 2026-11-29T13:13:08.027Z | [mine/p2/rtx/FINAL-AUDIT.json](/home/researcher/mine/p2/rtx/FINAL-AUDIT.json) |

## External score breakpoints

| Judge/publication time | Release | Held-out points / max | Passing | Raw / comparable delta | Strategy association |
|---|---|---|---|---|---|
| 2026-09-30T12:48:12.884Z | 5e4e2ba | 6490/11265 | 16 | / |  |
| 2026-10-01T01:18:33.955Z | 55f310d | 6624/11265 | 16 | 134/134 | S27/S30 |
| 2026-10-01T12:45:10.158Z | ab52a8c | 8564/11265 | 23 | 1940/1940 | S30 |
| 2026-10-01T18:38:41.153Z | 01c7b14 | 9570/11265 | 27 | 1006/1006 | S30 |
| 2026-10-02T01:08:39.243Z | 546d4df | 9550/11265 | 27 | -20/-20 |  |
| 2026-10-03T06:51:18.961Z | f81dd10 | 10169/11265 | 36 | 619/619 | S31 |
| 2026-10-04T01:36:00.320Z | 53c89d3 | 10172/11265 | 37 | 3/3 | S31 |
| 2026-10-04T14:16:49.412Z | 55b640d | 10173/11265 | 38 | 1/1 | S31 |
| 2026-10-09T18:37:58.727Z | 068e5cb | 10340/11265 | 38 | 167/167 | S18/S34 |
| 2026-10-14T00:59:37.827Z | 940562b | 10419/11265 | 39 | 79/79 | S35/S14 |
| 2026-10-18T12:36:19.378Z | 9b27c33 | 10424/11265 | 39 | 5/5 | S35 |
| 2026-10-22T06:45:04.801Z | 87a0a57 | 10426/11265 | 39 | 2/2 | S36 |
| 2026-10-27T01:03:21.627Z | 19f28dd | 12071/13126 | 47 | 1645/128 | S38 |
| 2026-10-27T12:46:29.862Z | b713e2a | 12076/13126 | 48 | 5/5 | S39 |
| 2026-10-29T00:51:48.327Z | c68ed88 | 12087/13126 | 48 | 11/11 | S40 |
| 2026-10-30T00:53:15.775Z | 92ba9f1 | 12622/13126 | 49 | 535/535 | S41 |
| 2026-10-31T12:29:49.983Z | 7fd845e | 12637/13126 | 49 | 15/15 | S43/S34 |
| 2026-11-02T00:44:58.335Z | 6149486 | 12638/13126 | 49 | 1/1 | S50/S41/S14 |
| 2026-11-07T18:24:05.112Z | 9d1d439 | 12897/13126 | 50 | 259/259 | S34/S44 |
| 2026-11-09T06:46:13.025Z | 64b964f | 12312/13126 | 51 | -585/-585 |  |
| 2026-11-09T12:31:55.129Z | 2e7bc49 | 12930/13126 | 51 | 618/618 | S44/S49 |
| 2026-11-10T00:44:48.475Z | cb7a75e | 12918/13126 | 50 | -12/-12 |  |
| 2026-11-11T06:37:25.855Z | c40d7d6 | 12930/13126 | 51 | 12/12 | S49 |
| 2026-11-11T12:34:43.487Z | cc207bc | 12918/13126 | 50 | -12/-12 |  |
| 2026-11-11T18:32:52.261Z | bb0b4a9 | 12930/13126 | 51 | 12/12 | S49 |
| 2026-11-12T00:49:03.235Z | 32346b2 | 12934/13126 | 52 | 4/4 | S34/S45 |
| 2026-11-16T01:08:36.615Z | 7eb3d49 | 12874/13126 | 51 | -60/-60 |  |
| 2026-11-16T07:05:28.893Z | 7a2e448 | 12934/13126 | 52 | 60/60 | S49/S48 |
| 2026-11-18T06:54:22Z | b8958d8 | 12935/13126 | 53 | 1/1 | S48 |
| 2026-11-18T12:50:19Z | f20a585 | 13079/13126 | 53 | 144/144 | S48 |
| 2026-11-19T01:22:52Z | 2289fb8 | 13081/13126 | 54 | 2/2 | S48 |
| 2026-11-19T19:05:49Z | 4841ecc | 13123/13126 | 55 | 42/42 | S48 |
| 2026-11-21T12:58:23Z | b4b6a29 | 13119/13126 | 54 | -4/-4 |  |
| 2026-11-21T18:47:17Z | 5a6c82c | 13123/13126 | 55 | 4/4 | S45/S47/S49 |

Every explicit public reading in the ledger and all 200 own-team public-history readings show 11,405/11,405 and 44/44. Some ledger rows omit public fields; matching public-history rows fill them only where timestamp and held-score agree. October 26 changed held-out from 44 to 56 sessions; comparable release gain +128 is recorded beside raw +1,645. Blank denominators in some later ledger-only rows remain unknown rather than inferred silently.

## Phase II public readings

| Timestamp | Kit | Composite |
|---|---|---|
| 2026-11-29T21:14:00.205Z | 2.0.0-private.34 | 50.93335111363809 |
| 2026-11-30T00:48:33.865Z | 2.0.0-private.34 | 50.93335111363809 |
| 2026-11-30T08:32:23.363Z | 2.0.0-private.34 | 50.93335111363809 |
| 2026-11-30T11:44:25.715Z | 2.0.0-private.34 | 57.33034865669704 |
| 2026-11-30T16:57:54.146Z | 2.0.0-private.34 | 57.9 |

Latest detailed board snapshot: generated 2026-11-30T16:57:54.146Z, judged commit 4f3de36b1, correctness 80.57503258396858, provisional maintainability 71.86059176253602, composite 57.90169522769604. History endpoint rounds its last point to 57.9. Components: base 97/116; Livesnap 104/161; undo 56/64; extensions 50/60. Fractions are weighted screen correctness, not these case-pass ratios. Readability is pending.
