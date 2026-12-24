# cx-recheck RESULT

Completed independent primary-source recheck of `REPORT.corrected.md`. Outputs:

- [RECHECK.md](RECHECK.md): every substantive paragraph/list item/table row, original line location, verdict, correct value and primary source; detailed disagreements and corrections.
- [REPORT.final.md](REPORT.final.md): corrected prose, explicit qualifications for unrecoverable historical subtotals, and latest Phase II standing. All 69 strategies and the original structure retained; 67 original lines changed, one current judge row added.
- [report-final.diff](report-final.diff), [validation.json](validation.json), [primary-recomputed.json](primary-recomputed.json), and [primary-source-manifest.json](primary-source-manifest.json): review and reproduction evidence. A corrected local `score-curve.svg` accompanies the report.

## Verdict counts

These are **623 paragraph/list-item/table-row audit units**, including repeated facts; they are not the first pass's 247 grouped units. Mixed units receive their most substantive verdict.

| Verdict | Count |
|---|---:|
| VERIFIED | 479 |
| WRONG | 18 |
| OVERSTATED | 33 |
| UNSUPPORTED | 7 |
| UPDATED | 9 |
| OPINION (factual premises also checked) | 77 |
| **Total** | **623** |

There are **79 individual change/qualification records** across 67 original lines; multiple findings can belong to one audit unit. Historical token/file-census/parser subtotals and two generated-session totals that could not be independently recovered are explicitly labelled in the final report, rather than certified or declared numerically false.

## Material corrections

Phase II correctness includes Livesnap semantic comparisons and Undo performance, rather than four screen-only components. Fixed local versus external public-parity history, the session-lane log recount, no-change percentages incorrectly described as agent hours, repeated pre/post-close scope errors, and group-packet statistics incorrectly attributed to later live verification. Qualified unsupported causal mechanisms, population generalizations, absolute coverage ceilings, and universal speed/risk claims. Corrected copied citations and the figure's corpus-break position/date/source label.

The live Phase II response was fetched again at completion and was unchanged: **generatedAt `2026-12-01T02:12:00.041Z`**, commit **`f35ca0ab44cc413052432e8438e5c6f1189f3c04`**, **3rd of 5 scored finalists**, composite **59.161130**, correctness **83.172738**, maintainability **71.130434 provisional**, Undo **20.834614/25 (58/64)**. Readability remains pending. The previous November 30 numbers remain valid historical readings.

## Disagreement with the first fact-check: who was right?

The first checker was right about the major start-date, corpus-expansion, adapter-baseline, gross/net gain, regression-bisect, temporary-revert timing, package-commit, mutant-resolution, idiom-sum and weighted Livesnap-gap repairs. These were checked against the direct ledger, git, experiment and package records.

The independent recheck is right to reject two factual regressions introduced by correction wording: **“12 local bones defects”** counts twelve failing sessions without proving distinct defects; **“15.768 GB exact”** should be **15,766,708,816 bytes** (15.767 GB to three decimals). The Mac correction also exceeded its evidence: **104 raw DIFFs, 54 path-first and 50 other-first** are supported; neither the draft's 104 *actual platform* differences nor the correction's exactly 50 *real platform* differences is established by a comparator that stops at its first mismatch.

No otherwise VERIFIED-before numeric claim was found made false solely by a first-pass edit. Several claims marked VERIFIED were already wrong or too strong, and some “OPINION” rows contained factual assertions that needed correction. Several earlier fixes also missed repeated occurrences, including the 15 `des-level` pulls within 20 mixed rounds and the live-verification attribution. The newer standing is an update, not a retrospective error by the first checker.

## Verification and scope

All 35 Table 2.2 rows, 27 positive Appendix B rows and 24 printed development-interval commit counts checked against direct ledger/git records. Recomputed 119 judged entries (27 rises, 85 ties, 6 falls, one baseline), timestamped dispatch attempts, telemetry receipts, CFZ/idiom totals and preservation byte/check denominators. Verified 114 saved primary-source hashes, all 623 audit records, documented edits, 69 strategy IDs and SVG XML. No contest scorer, C binary, fuzzer, model or cluster job was rerun.

All writes remained under `/home/researcher/mine/report/recheck/`; `/home/researcher/oracles` was never read, listed or traversed. **Path conflict:** the requested `/home/researcher/mine/ledger/cx-recheck/RESULT.md` is outside the explicit write-only boundary. An exception was requested asynchronously and no answer arrived; this RESULT is therefore saved here, with no write to the prohibited destination.
