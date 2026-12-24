---
name: project_capture_corpus_census_and_recapture_cost
description: "Only 45% of our 2,184 per-fn oracles are live+current (1,003 EMPTY, 201 stale-era); the v25 recapture cost 50K records because capture-dedup REFUSES to mix schema eras and the run covered contest sessions ONLY, not the AFL population."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-08-01T11:40:01.625Z
---

**MEASURED 2026-08-01, full census not a sample. Landed as `77ea01f1`.**

## The census — this is the "capture problem" in numbers

Of **2,184** capture files in `tools/equiv-test/captures/`:

| | files | |
|---|---|---|
| current 79-key era, with data | **980** | 45% — the only real oracles |
| **EMPTY (0 bytes)** | **1,003** | **46%** |
| stale schema era | 201 | 9% (65-key:143, 49:28, 74:14, 69:8, 73:5, 48:2, 2:1) |

So **fewer than half of our nominal per-function oracles are live and current.**
Quote this when asked why the cheap Tier-1 fleet stays suspended.

## Why the recapture LOST 50K records (225,296 → 175,199)

Ranked by how much each explains. My first hypothesis (the `--max 500` cap) was
the *smallest* factor — check the era before blaming the cap.

1. **SCHEMA ERA, and `capture-dedup` refuses to mix.** It prints
   `mixed schema eras detected (2 eras: 79-key x1, 65-key x835); keeping newest
   era ... dropping 835 old-era record(s)`. HEAD's corpus spanned **SIX** eras
   (49/65/69/73/74/79); only ~51% of files were current. Those old records were
   already unusable — they inflated the count without strengthening any oracle.
   **A union merge of old+new is therefore IMPOSSIBLE, not merely unwise.**
2. **POPULATION.** Old records carry `representatives: ["10cfd5b9….ir", …]`
   (AFL corpus IR); new ones carry `["seed0371-tourist-quest-tour"]`. The
   recapture ran **the 64 contest sessions ONLY**. `record_price_quote` 835 → 1
   because the sessions call it once. **This diversity is real and is NOT
   recovered** — it needs the AFL corpus IR replayed through the v25 recorder.
   Raw staging survives at `/tmp/recapture-ingest-L3mlGv` (12 GB, 965 raw files).
3. **The `--max 500` cap** bound on 201 of 965 fns. Re-dedup at per-fn
   `max(500, prior_count)` recovered only **+3,096** — that measurement is how
   (1) and (2) were established as dominant.

## The 16 undedupable functions are NOT a regression

`movemon, rhack, domove, goodpos, getdir, yn_function, closed_door, cmdq_pop,
count_achievements, genl_player_selection, get_adjacent_loc, handle_tip,
l_selection_check, mapxy_valid, paranoid_query, readchar_poskey`

`capture-dedup` exits with *non-determinism detected in N input bucket(s)* — the
same input bucket yields two distinct outputs, i.e. **the schema does not capture
everything the function depends on**. Verified HEAD == pre-recapture backup ==
working tree for all 16, file for file: they have **never** had a usable oracle.
Several are core (`domove`/`goodpos`/`rhack`/`getdir`). Fix is **schema widening**
(`harness/capture.c` + `js/mapstate_schema.js` + `harness/equiv_oracle.c`),
**not** another recapture.

## Corpus purge, second attempt — this one held

First purge failed because I purged while the *producer* still ran the
contaminated image. Sequence that works: **repoint the producer FIRST, prove the
new output is clean, THEN purge.** Verified by splitting on `discovery_time`
against the v25 rollout: 1,833 post-rollout entries, **0** with the
`rn2(24015)`/`rn2(2954)` signature; pre-rollout 42.9% contaminated.
Purge: 49,991 → **29,370** entries, 0.1% residue (the 40 deliberately held-back
labelled samples). New dominant AFL class is now `wipeout_text(engrave.c)`.
`corpus:meta:*` are **hashes** (`hGetAll`), timestamp field is `discovery_time`
(ms epoch) — not `created_at`.

Related: [[project_blind_greens_are_a_capture_problem]],
[[project_vacuous_green_and_capture_gate_dark]],
[[project_afl_alive_and_oracle_gates_landed]]
