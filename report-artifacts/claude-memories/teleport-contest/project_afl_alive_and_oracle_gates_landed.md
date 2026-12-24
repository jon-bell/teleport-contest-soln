---
name: project_afl_alive_and_oracle_gates_landed
description: "AFL was NEVER dead — 93,748 corpus entries in Redis, still growing; corpus-generated/ just has no producer. Plus both oracle gates landed, the runner fix recovering 51 dark oracles, and the 60-line <session> discovery limit."
metadata: 
  node_type: memory
  type: project
  originSessionId: cc62d561-163a-4840-aa9f-1299ff16d1ad
  modified: 2026-07-29T11:52:25.778Z
---

**2026-07-29. Several confident claims (mine) were falsified. Verify before reusing anything here.**

## AFL IS ALIVE — `corpus-generated/` is the wrong place to look

**93,748 `corpus:meta:*` and `corpus:ir:*` entries in Redis across ~1,500
campaigns, continuous since 2026-06-21, still growing** (it gained 12 entries
during a single conversation). Entries carry real provenance (`op:mutator.so`,
`src:A+B` splices). Raw IR blobs are durably hex-encoded and decode cleanly.

I checked `corpus-generated/` (`.gitkeep` + README, untouched since Jun 20),
concluded "AFL produced zero entries / the flywheel never turned", and said it
three times. **Wrong — I checked the documented location instead of asking where
the data lives.**

What is actually broken:
- **`corpus-generated/` has NO producer** — nothing syncs Redis→disk.
- The only AFL→capture wiring is `scripts/start-fuzz-campaign.sh:161` (local,
  dead since the box lost `afl-fuzz`). The in-cluster deployment runs the fuzzer
  WITHOUT the watcher, to an ephemeral `emptyDir`.
- `corpus:trace:*` and `corpus:coverage:*` = **0 keys** despite being specified.
  `harness/recorder.c`, cited by 2 docs, **has never existed in any commit**.

**Revival ≈ a 50-line exporter**: `corpus:ir:*` → hex-decode → files → the
existing working `afl-capture-watcher.mjs`. No AFL install, no rebuild.
Historical yield: ONE forgotten manual harvest = **208 fns / 78,498 records**;
the hand-built seed lane = **17 fns / 920 records** for 189 commits / ~10 KLOC /
2 weeks, flat for 12 days. Stop the seed lane, don't scale it.

**FREE FINDING, verified: 69.1% of the whole corpus is ONE divergence** — C
`rn2(24015)` vs JS `rn2(24075)`; runner-up 2.5% is `rn2(2954)` vs `rn2(2894)`.
Both differ by **exactly 60**. `js/engrave_data.js` has `ENGRAVE_CHUNK_SIZE=2894`
and EPITAPH_OFFSETS ending at 24015; the path is `random_engraving` →
`get_rnd_text(ENGRAVEFILE, …, MD_PAD_RUMORS)`. The `somey(mkroom.c:675)` label is
a RED HERRING — somey is `rn1(hy-ly+1, ly)`; the site is the nearest wrapped
symbol. ~31,384 `fleet:board:session:afl:*` rows unread. Caveat: the pod runs a
PINNED image, so confirm against current js/ before treating it as one fix.

**Open risk before bulk import:** off-distribution coverage may inflate blind
greens rather than parity (the repo already flags 244 false-green fixtures from
trajectories "the contest never produces"). Import ONE tranche, measure the
blind-green ratio and floor, then decide.

## Both oracle gates are now wired into the mint

- **capture-adequacy**: 0-record fail-open fixed (`NO_RECORDS`), SIDE_CHANNELS
  4→13. 201-burn diagnosis 91→98 (45.3%→48.8%), 103 of 110 clears retained.
  `mons[]` topped its ranking at 112 flags and was correctly REJECTED — verified:
  ZERO assignment-shaped writes in nethack-c/src, and the one cited write is
  inside `#if 0`.
- **stub-floor gate** at **T=0.99** (1.00 misses the `merged` control at 0.992;
  0.95 diverts 32 real oracles). Additive: of the 47 burns it flags, adequacy
  calls 41 ADEQUATE. Do NOT use the census's `stub_satisfiable` field — it is
  return-axis-only; reuse the sweep's `returnComparable()`/`returnModeForFn()`.

**THE CANARY LESSON, THIRD ITERATION.** The adequacy gate's GREEN canaries were
two 0-byte captures. I "fixed" that by swapping in `reset_pick` (500 recs) and
`maybe_reset_pick` (132 recs) and verified them **by byte count**. Both measure a
**100.0% stub floor with 0 discriminating records** — a stub greens them
completely. **Non-empty was never the property that mattered; "discriminates" is.**
Pinned by regression test now. Checking a proxy is how the inadequate fix passed.

## Runner fix: 51 dark oracles recovered, 3 live bugs exposed

`unrunnable` was a TOOLING problem: async 49, missing-export 41, struct-pointer 4.
Three fixes in `tools/equiv-test/` took **51 fns from 0 → 5,966 records (32 RED,
13 GREEN)**. `makemon` 0→500 with 499 diverged and a 0.6% stub floor — one of our
strongest oracles, fully dark. Verified live bugs it exposed: `js/potion.js` calls
`_dryup` (defined **zero** times; real export `dryup` at :217, and C's
`isyou=TRUE` commented out); `js/zap.js:2511 litroom` is a literal
`throw 'not yet ported'`; `js/vault.js:345` calls `hidden_gold`, defined nowhere.

**Regress oracle changes against the FULL runnable set, never a sample:** a
`typeof jsRet.then` probe tripped the strict-Proxy `get` trap and flipped 12 clean
fns to diverged; an 80-fn sample missed it, the 935-fn sweep caught it.

## `<session>` auto-discovery has a 60-LINE HEADER LIMIT

`tools/lib/session-oracle-battery.mjs:97` greps only `.slice(0, 60)`. A usage line
below line 60 ships DARK while the author believes it is wired. CLAUDE.md used to
call that line "the whole wiring step" with no caveat — now corrected, and it
requires verifying with `oracle-board.mjs <session>`.

Related: [[project_blind_greens_are_a_capture_problem]],
[[project_vacuous_green_and_capture_gate_dark]]
