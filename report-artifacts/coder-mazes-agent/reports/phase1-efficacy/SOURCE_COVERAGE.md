# Source coverage and evidence limits

The source index has 2,195 records from 2,186 distinct source paths and 69,546 exact line-referenced blocks. Sources were acquired November 30, 2026; source-specific timestamps, SHA-256 hashes and snapshot mappings are in data/source_index.csv, data/snapshots.json, data/fetches.json and data/freeze.json. Some nine source paths appear in more than one source group; distinct-file counts avoid double credit.

| Source | Coverage | Limits / interpretation |
|---|---|---|
| Phase I git | 19,135 commits reachable from HEAD; 31,097 across all refs | Full subject/date/author/tag census; HEAD 72620441b51657666e2fe4dba10c7ca0b1acd83c. No checkout, status/index update, or mutation. |
| Phase II git | 203 reachable; 238 across refs at extraction | HEAD 077b8d743fff44a878c158e5add2d4cdd1727558. Later source reports/tests can name earlier trees. |
| Constitution | 2,532 lines /163,075 bytes at snapshot | Complete text indexed; dated changes/reversals manually sampled. AGENTS.md resolves to this file. |
| docs/ | 635 regular text/JSON/patch files; 485 Markdown | 331 immediate regular files; 153 immediately under analysis/. Counts excluding directory entries differ from prompt shell listing. Every Markdown and small companion read/indexed, report review targeted. |
| Memory | 557 Markdown files | All indexed and copied, including evolving index and source-specific contradictions. Targeted review; not every memory is a distinct strategy. |
| Tasks | 2,135 git-tracked paths; 1,015 lane-ledger JSONL rows | Full cheap path census; lane/resource/outcome tables and ladder policy read. Generated packet corpus not fully manually reviewed; no live Redis access. |
| Judge ledger | 124 rows; 119 scored; 5 without scores | All raw entries retained; all movement arithmetic reconstructed; 107 scores joined to matching public-history readings within 2s and equal held points/passes. |
| Phase I public leaderboard | 26 teams;own history last 200 points begins 2026-10-09 | Fetched public JSON. All team history extracted; team-owned data kept separate. No earlier full judge history reconstructed. |
| Phase II public endpoints | 12 team detailed rows; 6 history timestamps | Fetched both public URLs;own detailed components extracted and local 11:44 archive indexed. Last published detailed own commit 4f3de36b1 is older than analysis HEAD. |
| November packages | 194 directories; 174 RESULTs/153 BRIEFs/143 gate logs | Full cheap immediate document census and numeric quotes; no recursive session replay. Outcomes are overwritten/cumulative reports, not immutable independent trials. |
| Dispatch and launcher logs | 2,272 dispatch lines; 243 Codex/135 Gemini log artifacts | Full line parse; only bounded launcher headers/tails read. Raw wrapper attempts distinguishable from launch receipts. |
| Session lane | 14,794 drive.log lines | Full event counts, 1186 merge events/1185 unique batch tags, conflict/drop/regression lines. Not one event per independent defect. |
| Other mine directories | 2504 directories catalogued; 99 roles documented | Immediate notes plus 87 campaign roots with briefs/summaries sampled. Numeric corpus/scratch directories without interpretable notes remain unclassified. No recordings bulk-opened. |
| Mac / black-box sweeps | 24 Mac score snapshots; 7 platform families; 8 pd score receipts | Snapshots separated, often commit unknown. AppleDouble metadata excluded from actual-session comparison. No competitor implementation opened. |
| Coverage/fuzzing/suite | Exact completed cfz log rows; 29 dk coverage logs;original suite reports | Historical measurements extracted; no C compilation, scorer, fuzzer, mutation campaign or cluster command run. |
| Phase II campaigns | RTX/UTX/CSNAP summaries, design docs, continuation RESULTs | RTX completed at pinned earlier tree;UTX provisional;CSNAP summaries refreshed once after collection completed. Native projection is incomplete by design. |

## Snapshot and chronology cautions

- Phase I public data timestamp is 2026-11-29T01:44:14.248Z, own lastScored 00:52:24.168Z. The local ledger continues reporting equivalent scores through 13:13Z, after the 02:00 Phase II opening. Rows 123–124 have no match in the frozen public history and omit maxima; they remain local-ledger readings with unknown denominator fields. This is a chronology gap, not evidence of a new score movement.
- Phase II public detailed data generated 2026-11-30T16:57:54.146Z, fetched 22:03Z; history rounds final composite to57.9 while detailed board retains 57.90169522769604.
- CSNAP was collecting while initial snapshots were acquired. The initial SUMMARY had 1,438 recordings/5,262 compared boundaries; the final refresh has 1,931/7,280 and matches DIFFS.md. Both hashes are retained, only the final is used in current findings.
- Original suite selected 2,690 FULL sessions on November 21. By the Phase II RTX campaign the list had 14,821. They are separate dated snapshots.
- Commit subjects, launcher labels, author names, candidate rows, receipts and actual landings are different evidence units. The tier report makes the joins visible.

## What remains unknown

No reliable total campaign bill, total tokens, total CPU, live fleet Redis history or complete exclusive per-model outcome denominator was recovered. Resource receipts are sampled historical telemetry or local retained-run subtotals. Original bake/model-bakeoff tables referenced in memory are no longer present under mine/bake; the surviving handoff and memory preserve reported values. Individual positive judge releases mostly bundle many commits/strategies. Source reads cannot supply a counterfactual or per-tier judge score where none was recorded.

This is an inventory of 69 distinct strategies identified from the available record, plus source/candidate indexes for further investigation. It does not assert that every minor tactical variant or every generated corpus directory was manually reviewed. All cheap requested commit, ledger, dispatch, document and relevant report counts were exhaustive in their stated scope.

## Read/write boundary

All research scripts, extracted data, source snapshots and reports are under /home/researcher/mine/report/efficacy/. No repository was edited, committed, checked out or executed. No cluster job, authentication, credential query or competitor-code read was used. References to /home/researcher/oracles in historical notes are quoted descriptions only; that directory was never opened or searched.

The requested final /home/researcher/mine/ledger/cx-efficacy/RESULT.md lies outside the explicit “write all outputs here; read-only everywhere else” boundary. A clarification was left pending; without an exception, final RESULT.md is here in the report directory.
