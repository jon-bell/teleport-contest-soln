---
name: project_afl_capture_drive_reach_ceiling
description: "AFL-corpus capture reach SATURATES at ~917 functions by 250 entries; the residual empty oracles are command-driven deep-game code short trajectories can never reach. Also: BUILDER_CAP overflow was silently costing whole functions their oracle."
metadata: 
  node_type: memory
  type: project
  originSessionId: 48f311d9-c97c-47d8-b3af-4b06ca801a85
  modified: 2026-08-02T23:45:19.459Z
---

**MEASURED 2026-08-02** while driving the full 31,074-entry AFL corpus through
the universal recorder. Numbers are from commands, not recall.

## The reach ceiling — AFL breadth is NOT what unlocks the 618

Coverage saturates almost immediately: **200 entries → 901 distinct fns;
250 entries → 917.** Going 250 → 31,074 entries buys **oracle STRENGTH** (many
more unique input buckets per fn) but very few new *functions* (~25-50).

So the audit's "618 LIVE wrap, never executed → more trajectories (AFL replay)"
is optimistic. The empty-oracle set by source file is:

    cmd.c 67, uhitm.c 46, invent.c 37, mkobj.c 37, sp_lev.c 34,
    do_wear.c 32, mon.c 32, shk.c 31, zap.c 30, trap.c 28, ...

That is command-driven deep-game code — shop transactions, wearing armor,
zapping, eating, combat. **89% of the AFL corpus is <128 B (chargen-era), so
those trajectories never issue the commands.** The lever for that residue is
DIRECTED trajectory generation (`tools/fuzzing-pool/item-use-seed-gen.mjs`,
`seed-steering.mjs`, `sessions-to-ir-seeds.mjs`), not more random AFL breadth.

## The bug that was silently eating whole oracles

`harness/capture.c` `builder_append()` copied the first `avail` bytes of a token
when `BUILDER_CAP` (4096) filled, emitting **unparseable JSONL** truncated
mid-key (`"obj_omigr_` then `,"rng_consumed"`). One bad line fails
`capture-dedup` for the ENTIRE function → **18 of 917 fns lost their oracle in a
single 250-entry batch.** Wave 6 STRUCT_FIELDS broke the "at most ~10 integers"
sizing assumption; `capture_arg_string`'s own escape buffer (6160 B) was already
larger than the destination. Fixed in `22707b0a`: cap → 16384, atomic appends,
`BUILDER_TAIL` reserve so closing can't fail, explicit `"__truncated":1`.
Verified 0 malformed / 0 truncated over 329,169 records.

**Generalisable check: before dedup, assert every raw capture line parses.** A
capture pipeline can report `ok=250 err=0` and still have destroyed dozens of
oracles downstream.

## Two corrections to standing beliefs

1. **Stale-era captures are NOT unusable.** `js/mapstate_schema.js` is
   APPEND-ONLY and `load_mapstate` is additive, so a 65-key `state_before` is a
   strict prefix of the 79-key schema and still replays — just with fewer seeded
   side channels (weaker oracle, more blind-green risk). Narrows
   [[project_capture_corpus_census_and_recapture_cost]], which called them
   "already unusable". Consequence: replacing a 500-record stale file with 2
   current-era records is a REAL loss — seed the accumulator from current-era
   files only and never let a merge shrink a file.
2. **The `auto` recorder is built from the UNION** of
   `harness/build/auto_capture_fns.txt` (3,062) and the ~70 hand-written
   trampolines in `capture_trampoline.c` (= 3,131 fns, 3,132 wraps). Passing
   only the auto list links with `undefined reference to __real_doup` and make
   DELETES the existing binary. Always use `scripts/build-recorder-multi-auto.sh`
   (two-pass, with a fail-closed coverage gate) — and pass `JOBS=12`, since it
   defaults to `nproc`=200, which lies.

## FINAL RESULT of the full 31,074-entry drive (2026-08-02)

Census: empty oracles **1,003 -> 892**, records **175,199 -> 439,243** (2.5x).
Classified: 122 fns gained an oracle from nothing (51 ported), 760 GREW
(+247,517 records), 128 STALE_TO_CURRENT correctly REJECTED (current-era file
smaller than the stale one it would replace).

Sweep, before -> after (rollup, not recall):

| | before | after |
|---|---:|---:|
| functions_swept | 1048 | **1102** |
| functions_clean | 768 | 742 |
| with_divergence | 280 | **360** |
| clean_high_confidence | 257 | **277** |
| clean_under_exercised | 511 | **465** |
| records run | 159,466 | **389,384** |

**More red is the POINT**: 46 functions left "clean but under-exercised" and
+20 became high-confidence. Greens that were green because they were barely
exercised are now actually tested. Frozen scorer floor re-measured: **37/64,
unchanged**.

### The pre-registered endpoint says AGAINST bulk import — again

`U = STRONG+MODERATE / newly-covered PORTED = 2/51 = **3.9%**` (rule: <10% =>
recommend against). Of 51 newly-covered ported fns only 17 scored as greens at
all; those 17 are VACUOUS 14 / WEAK 1 / MODERATE 1 / STRONG 1. This CONFIRMS
tranche-1's verdict at n=51 instead of n=11, and it is not re-cut to look
better.

**But note what the endpoint does not count** (the tranche-1 corrections said
the same): the 34 newly-covered ported fns that went RED are porter-ready work
with ground truth, and the +247K records strengthening 760 EXISTING oracles is
where most of the value actually landed. The endpoint measures newly-covered
greens only. Both readings should be reported together.

## Cost model (16-core cgroup quota)

| | |
|---|---|
| capture | ~0.39 s/entry at `--parallel 12` |
| raw emitted | ~95 MB/entry at `--max-per-fn 50`; ~25 MB at 10 |
| full corpus raw if unbatched | **~2.6 TB** — disk, not CPU, is the constraint |
| dedup | ~800 lines/s/proc; node startup dominates for small fns |

Batch + dedup + delete-raw keeps peak disk at one batch. Driver:
`scratchpad/afl-capture-drive.sh`; classifier/promoter:
`scratchpad/afl-capture-report.mjs`.

Related: [[project_capture_corpus_census_and_recapture_cost]],
[[project_blind_greens_are_a_capture_problem]],
[[project_afl_alive_and_oracle_gates_landed]]
