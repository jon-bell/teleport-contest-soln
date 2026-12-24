# Efficacy evidence package — RESULT

Built 69 strategy entries, 40 curated negative/reversed findings, 17 discarded-proxy records, 119 scored-release attribution rows and 385 timeline rows. This is an evidence dataset and annotated findings package, with explicit uncertainty and reproducible extraction scripts.

## Deliverables

| File | Contents |
|---|---|
| [TIMELINE.md](TIMELINE.md) / [timeline.csv](timeline.csv) | Dated strategy changes, complete retained release readings and own-team leaderboard histories |
| [STRATEGIES.md](STRATEGIES.md) | 69 strategies: active dates, resources, intended/observed benefit, failures and source paths |
| [ATTRIBUTION.md](ATTRIBUTION.md) | Every positive movement, corrections, regressions, exact commit intervals and unresolved causes |
| [TIERS.md](TIERS.md) | Controlled model experiments, dispatch/run/landing distinctions and missing outcome denominators |
| [NEGATIVE.md](NEGATIVE.md) | 40 measured negatives/reversals plus all 17 current discarded proxies |
| [SOURCE_COVERAGE.md](SOURCE_COVERAGE.md) | Source census, acquisition scope and known gaps |
| [EXTRACT_COMMANDS.md](EXTRACT_COMMANDS.md) | Exact extraction/reproduction commands and dataset-family mapping |
| [data/dataset_catalog.csv](data/dataset_catalog.csv) | Machine-readable table catalog; raw JSON/CSV/JSONL and annotated metric claims |
| [data/snapshots.json](data/snapshots.json) | Source→frozen-copy hash mapping; memory/package/public-data snapshots in sources/ |

## Source coverage

Read/indexed 2,186 distinct source paths (2,195 grouped records), including all 485 Markdown docs plus 150 companion JSON/text/patch files and 557 memory notes. Counted 19,135 Phase I HEAD commits and 203 Phase II HEAD commits; all 124 release ledger entries; all 2,272 dispatch lines; all 14,794 session-driver log lines; 194 package document directories; 218 finished cfz round receipts. Catalogued 2,504 other mine directories and documented 99 roles from notes/briefs and family context. Full text was indexed; analytical reading was targeted. No source tree, scorer or cluster was executed.

Public endpoints were fetched serially without credentials at about 22:03 UTC on November 30. Detailed Phase II board snapshot is generated 16:57 UTC and evaluates 4f3de36b1; its 57.901695 composite is provisional because readability is pending. The Phase I board retains only 200 own-team history readings; the ledger extends earlier to September 30. See SOURCE_COVERAGE.md for chronology discrepancies and source-specific cutoffs.

## Ten most important findings

**1. The campaign changed generations late, and the adapter itself hid a major gain.** The April starter targeted 3.7/64 sessions. The 5.0 generation was published May 5 but adopted August 10. A 15-line runSegment loop repair recovered 2,011 local public points. Interpret the early 64-session history separately from 5.0 parity. Evidence: [S09](STRATEGIES.md#s09); [migration evidence](/home/researcher/teleport-contest/docs/MIGRATION-NETHACK-5.0.md).

**2. Organiser-shaped scenarios gave the largest clearly named release-level returns.** Scenario-v0 train/unseal releases moved held-out +1,940 and +1,006; first OEV variants added +619, then only +3/+1. This supports distribution-targeted authoring and documents rapid saturation; individual causal commits were not isolated. Evidence: [ATTRIBUTION.md](ATTRIBUTION.md), rows 6–12; [S30–S31](STRATEGIES.md#s30).

**3. One apparent 1,645-point gain was mostly a changed test set.** October 26 added 12 held-out sessions. The old release re-scored11,943 vs new 12,071 on 56: code-associated +128/+3 passes. Static gap reduction then 377→48 messages and 1,052→393 edges bought only +5 then 0 in the next releases. Evidence: [ATTRIBUTION.md](ATTRIBUTION.md), rows 27–29; [S38–S39](STRATEGIES.md#s38).

**4. New targets beat more repetitions, but coverage was not a judge forecast.** At measured September bases, a new hand-authored arm’s first sessions added 90–92 branches/recording vs 2.44 for full-union reseeding. The 20-arm wave added 6,413 union branches. Yet a public-perfect/train 99.9% tree scored only 57.6% judge held-out on September 30. Evidence: [S17](STRATEGIES.md#s17), [S18](STRATEGIES.md#s18), [PLAN-HELDOUT](/home/researcher/teleport-contest/docs/PLAN-HELDOUT-2026-09-30.md).

**5. The RNG-oracle hunt had a large initial judge return and then stalled.** Reference-filtered RNG cause packets accompanied +535 held-out on October 30. Two subsequent releases still scored 0 gain despite many more local mismatches fixed; the rc-error class as main contributor remains a hypothesis. Evidence: [S41](STRATEGIES.md#s41); [attribution row32](ATTRIBUTION.md).

**6. Recorder fidelity and external reversals mattered more than green local gates.** An own-kit-supported UTF-8 input change cost 585 held-out points while public remained perfect. The judge revert experiment recovered 618, of which 585 restored the regression and 33 remains mixed-interval gain. Native Mac trials also falsified the allocator-LIFO theory. Evidence: [S44](STRATEGIES.md#s44), [N29–N30](NEGATIVE.md); [held-out bisect](/home/researcher/.claude/projects/-home-researcher-teleport-contest/memory/heldout-drop-64b964f-bisect.md).

**7. The useful model comparison was matched packets; the biggest operational waste was stale work.** On the same 30 packets Sonnet 24 positive/+89,659 pool screens, Codex Sol 25/+80,563 and GLM-5.3 22/+84,091. Separately 55% of 2,293 porter returns were no-change, mostly already passing. Raw 982 Codex wrapper attempts are not 982 launches: 243 launch logs survive. Evidence: [TIERS.md](TIERS.md); [S33](STRATEGIES.md#s33), [S63](STRATEGIES.md#s63).

**8. Some infrastructure produced clear measurable benefits even when judge points stayed flat.** Replay optimization verified roughly 2x speedup with 8,423/8,423 outputs identical. The curated FULL suite killed 117/150 independent mutants vs public 41/150. Package-heavy releases gained 189 held-out points on Nov 18–19, but the later cfz window produced 295 reference-passed minimized repro events without further judge gain. Evidence: [S68](STRATEGIES.md#s68), [S47–S48](STRATEGIES.md#s47), [S46](STRATEGIES.md#s46).

**9. Several plausible late hunts had explicitly low or zero observed target yield.** Typed state probes: 583 valid/606, zero hidden-state target defects across 40 targets, one rendering defect. UBSan/MSan checked thousands/hundreds of sessions with no observable JS defect found in triaged sites. C-idiom review:one confirmed difference in 228 triage records. Keep these negative results with their reach/sample limits. Evidence: [S65–S67](STRATEGIES.md#s65); [N38–N40](NEGATIVE.md); [idiom totals](data/idiom_triage_totals.csv).

**10. Phase II needs independent state evidence beyond worked examples and self-roundtrips.** RTX passed all 828 public boundaries but found 9,415 C-backed resume-failure boundaries and 75 symptom clusters in the wider pinned-tree campaign. Independent native export projection exposed attribute-index swaps and padding faults that symmetric codecs can hide. Latest published Livesnap fraction is 0.589833; later fixes have no attributed judge score yet. Evidence: [S56–S58](STRATEGIES.md#s56), [Phase II components](data/phase2-components.csv); [native C differences](/home/researcher/mine/p2/csnap/DIFFS.md).

## Verification and remaining gaps

All scored-release deltas are recalculated from frozen entries, and 107 ledger readings match public history within 2 seconds with equal held-out points/passes. The October 26 denominator correction, unchanged-dev score alternation and recovery-vs-new-gain distinction are explicit. Source links, table schemas, public snapshots, resource deduplication, package-marker counts and output hashes are checked by scripts/audit.py; results are in data/verification.json. No native contest tests were rerun.

Missing: complete exclusive per-model launch/outcome history, full campaign CPU/token/billing totals, early external judge history, original missing bake tables and per-commit explanations for most positive releases. Mixed-strategy releases and changing corpora limit causal attribution. Many numeric-name corpus/scratch directories lack interpretable notes and remain unclassified. UTX is still collecting; CSNAP is a partial native projection, not a complete C save oracle. A verified symptom repro is not necessarily an independent bug, and fixed local defects need not occur in current judge sessions.

## Output boundary

All outputs, including this RESULT.md, are under `/home/researcher/mine/report/efficacy/`. The separately requested `/home/researcher/mine/ledger/cx-efficacy/RESULT.md` was not written because it conflicts with the explicit read-only boundary everywhere outside the report directory; no exception was confirmed. Nothing was committed or sent to another service.
