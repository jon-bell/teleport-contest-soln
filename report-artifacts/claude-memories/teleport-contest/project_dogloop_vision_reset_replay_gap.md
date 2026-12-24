---
name: project_dogloop_vision_reset_replay_gap
description: "dog_move \"infinite loop\" (aabac56d/6f50fbc8) was a replay-bridge gap (missing vision_reset()), not a dogmove.js/vision.js port bug — spec+patch on branch spec/dogloop."
metadata: 
  node_type: memory
  type: project
  originSessionId: 4c3acca4-89f9-4a5a-bbf7-5764c70f5124
---

The mw-field harness delivery (aabac56d/6f50fbc8) reported "5/8 dog_move
records HANG on a real js infinite loop (the tame-pet path)". Investigation
(2026-07-10, branch `spec/dogloop`, worktree `/tmp/dogloop-wt` off
`origin/main`@6f50fbc8) found this is **NOT** a `js/dogmove.js`/`js/vision.js`
port bug — both are structurally faithful to C.

Root cause: `tools/equiv-test/lib/replay-core.mjs`'s `loadGameFromMapstate`
never calls `vision_reset()` before invoking an isolated captured function.
`js/vision.js`'s shadow-casting arrays (`left_ptrs`/`right_ptrs`/`viz_clear`)
are module-scoped singletons populated ONLY by `vision_reset()`, which real
gameplay calls at game start (`allmain.js:341`) and every level entry
(`cmd.js:2583`) — by the time any per-turn function runs, C guarantees
`right_ptrs[row][col] >= col`. An isolated replay skips both call sites, so
when a captured function's call chain reaches `view_from`/`right_side` (e.g.
`dog_move -> dog_goal -> do_clear_area`), `right_side`'s wall-jump branch
(`left = right_edge + 1`) sees zero-default arrays and never advances `left`
— infinite loop, confirmed via `node --prof` (89.6% ticks in `right_side`).

Fix: one `vision_reset()` call in `replay-core.mjs`, **guarded** on
`game.level` being a real `GameMap` (`.at` a function). An unguarded version
was tested and caused a large false-regression (functions_clean 549→293 in a
bounded sweep) by surfacing the separately-tracked
[[project_level_grid_null_tiles_empty_traps_gap]] gap (`game.level = {}`
plain object when `level_tiles` is null but `rooms`/`traps` are present) for
~256 unrelated functions via `_blocks()` → `level.at()` throwing. With the
guard: 8/8 fresh dog_move records CLEAN (was 3/8 clean + 5/8 hang), bounded
sweep byte-identical to baseline (549/158/1797), full unfiltered sweep (2188
fns, 91062 records) completes with zero hangs for the first time.

Delivered propose-only on branch `spec/dogloop` (not landed):
`tasks/generated/keystone-spec-dogloop.md` (full spec),
`tasks/generated/patches/dogloop-vision-reset-fix.patch` (single-file fix),
`tasks/generated/dogloop-fresh8.jsonl` (frozen 8-record repro fixture, since
the committed `tools/equiv-test/captures/dog_move.jsonl` corpus predates the
mw field and doesn't carry these), `tools/equiv-test/dogloop-repro.mjs` +
`dogloop-check8.mjs` (standalone repro tools).

**Why:** this is a second confirmed instance (after [[project_fastbank_stagec_premise_overturned]]
and friends) of a "port bug" that dissolved into a replay/instrument gap once
traced — the mw-field delivery's own hang report was the correct SIGNAL but
the wrong DIAGNOSIS (it explicitly flagged the hang for follow-up without
claiming which side was at fault).

**How to apply:** before assuming a captured-function replay hang or
divergence is a genuine `js/` port bug, check whether the call chain reaches
`js/vision.js` (`cansee`/`canseemon`/`do_clear_area`/`view_from`) — if so,
confirm `vision_reset()` ran first with valid `game.level`, since
`replay-core.mjs` did not call it as of 2026-07-10 (this spec proposes the
fix, unlanded). Also: any change that makes `_blocks()`/`level.at()` reach
more capture records will re-surface [[project_level_grid_null_tiles_empty_traps_gap]]
broadly — always add the `.at` typeof guard, not just a `!level` null check.

**UPDATE 2026-07-10 (verification/gate-and-land pass, branch
`spec/dogloop-final`, sha `8c9d90f2`, pushed):** independently re-verified and
landed propose-only (still `js/dogmove.js`/`js/vision.js` unchanged, patch
stays a patch file). Two findings:

1. The apparent `js/cmd.js` `should_mulch_missile` diff flagged for
   gate-scrutiny was **pure branch staleness**, not a real edit —
   `spec/dogloop`'s merge-base (`6f50fbc8`) predates `origin/main`'s
   `cb333708` (`fleet-integrate(batch 1): should_mulch_missile + inventory`),
   so diffing the stale branch against a *moving* `origin/main` surfaces
   `cmd.js` as "changed" even though the branch's own commit (`a3e9dd70`) is
   a pure 5-new-file addition (`git diff <merge-base> <branch-tip> --
   js/cmd.js` is empty). Rebasing onto current `origin/main` makes the
   phantom diff vanish with no split needed.
2. Re-ran the `dog_move` sweep against the CURRENT corpus (post-`350c4f7d`
   "mw-era full corpus" recapture, which landed on `main` after this spec's
   merge-base) with the patch applied: terminates cleanly, 137/500 CLEAN, and
   all 363 non-clean records attribute to already-named capture gaps — ZERO
   unexplained genuine port divergences. See
   [[project_level_grid_null_tiles_empty_traps_gap]] UPDATE for the
   level_tiles-null-driven behavioral-divergence finding and the new
   `mgivenname` struct-field gap. Composition tool:
   `tools/equiv-test/dogloop-classify500.mjs` (landed).
