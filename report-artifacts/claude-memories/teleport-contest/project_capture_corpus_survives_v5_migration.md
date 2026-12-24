---
name: project_capture_corpus_survives_v5_migration
description: "85.8% of the 4.6GB capture corpus is warranted under NetHack 5.0 — but diffing against nethack-c/ (OUR patched tree) says 67.2%, a 19-point artifact; the whole migration's RNG delta is FIVE functions."
metadata: 
  node_type: memory
  type: project
  originSessionId: 5fa1624a-51bf-45b9-af83-3b481d857ecd
  modified: 2026-08-10T14:50:04.892Z
---

**2026-08-10.** The scored fixture moved to NetHack 5.0 (upstream migration,
`docs/MIGRATION-NETHACK-5.0.md`). Our 2,189 oracles / 171,502 records / 4.6 GB
were recorded against April 3.7. Measured with
`tools/equiv-test/oracle-version-validity.mjs` (Tier-1 ratchet, canary-validated):

**81.3% of oracles / 85.8% of records are warranted.** The corpus survives the
migration nearly intact. See `docs/MEASURE-oracle-version-validity-2026-08-10.md`.

## NEVER diff against `nethack-c/` to ask "did upstream change X?"

`nethack-c/` is OUR tree — it carries the instrument layer in-tree
(`cosmic_display_*`, `midlog_*`, `harness_emit_mapstate_*`, `repaint_debug_*`,
`event_mon_ref`), so our own patches read as upstream change. My first run said
67.2% and was **wrong by 19 points**:

| 3.7 side | oracles | records | BODY_CHANGED | CALLEE_DRIFT | GONE |
|---|---:|---:|---:|---:|---:|
| `nethack-c/` (ours) | 62.9% | 67.2% | 169 | 581 | 32 |
| `nethack-c-37/upstream/` (pristine `aa25005cf`) | 81.3% | 85.8% | 52 | 296 | 1 |

31 of 32 apparent *deletions* were our own instrumentation. Uncorrected this
would have justified a corpus-wide recapture the evidence does not support.
Pristine tree: `bash nethack-c-37/fetch-pristine.sh` (gitignored, ~56 MB;
`aa25005cf` is not a tag, so it needs a blobless clone + checkout).

## The migration's whole RNG delta is FIVE functions

Cardinal Rule 2 targets, `--rng-delta` (whole tree, oracle or not). Corroborates
the migration doc's independent "22 lines touch an RNG call site":

- `moveloop_core` (allmain.c) — **loses** an `rn2`; runs every turn
- `m_initinv` (makemon.c) — `rn2(3)` → `!rn2(8)`, modulus AND polarity
- `spell_would_be_useless` (mcastu.c) — gains `rn2(2)`, `rn2(5)`
- `decide_to_shapeshift` (mon.c) — gains `rn2(10)`, new `mspec_used` cooldown
- `peffect_see_invisible` (potion.c) — gains `rn2(permchance)`

Only `decide_to_shapeshift` has an oracle; **four are invisible to any
corpus-scoped analysis.** `m_initinv` is only findable if you compare RNG call
ARGUMENTS, not just names — `rn2(5)`→`rn2(7)` keeps the sequence identical while
changing every downstream value.

## `saving_grace` is GONE in 5.0

3.7 `hack.c:4157` (survive a killing blow at 1 HP, once per game) has **zero
occurrences** in 5.0. Not renamed — removed. `mdamageu` is BODY_CHANGED by
exactly that one deleted line. Our port is *accidentally correct*: `js/cmd.js`
defines `saving_grace` but **nothing calls it**, so the 5.0 damage path is
already right and the definition is dead code, not a live bug.

## Don't over-read CALLEE_DRIFT (296)

Deliberately over-inclusive (the callee scan cannot tell a call from a macro).
15 of the 38 actionable rows drift for ONE shared reason: `newsym`'s entire delta
is an added `isok()` bounds guard — no RNG, no state change on the valid path.
Read the shared callee before recapturing anything in that class.

Related: [[project_convertibility_metric_and_ceiling]] (the lane's resume list is
NOT invalidated — none of its three items touches a changed function),
[[feedback_gitignored_captures_destroyed_by_merge]] (the 2,189 capture files are
TRACKED now, so the merge-destruction mode could not fire).
