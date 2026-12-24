---
name: project_movemon_paging_snapshot
description: "seed0900 (the only RNG-complete failing session, 13/72 screens) is blocked by a STRUCTURAL TTY-snapshot decouple, NOT a glyph-color fix: during a movemon --More-- pause C shows the LAST-FLUSHED screen, JS re-renders current gbuf. Needs a Gate-0 instrument + structural port (+ possible frozen-terminal entanglement). High blast radius."
metadata:
  node_type: memory
  type: project
  originSessionId: 756ed600-0001-498b-af2b-0c3414210972
---

**seed0900-tourist-explore-actions is RNG-complete (2582/2582) and at 13/72
screens, cursor 72/72** after the 2026-06-04 render batch (4857ee6: inventory-menu
column, quiver suffix, objnam tables, compactify, Count: prefix). Its remaining
flip blocker is a SINGLE structural root, confirmed against the C trace (agent
a5b1805, 2026-06-04, zero-edit Gate-0 refusal — the 4th caught misdiagnosis that
day):

**Root = the physical-terminal-snapshot vs map-buffer decouple across a movemon
`--More--` window.** NetHack TTY semantics: `newsym()` updates the internal `gbuf`
as monsters move/die through the turn, but the **physical terminal is NOT
repainted until after `more()` is dismissed** — so the `--More--` frame a session
captures is the **last-FLUSHED screen** (e.g. seed0900 step 13: the turn-6 paint,
T:6, pet at (71,7) jackal-alive at (72,6)), NOT current gbuf. JS's
`_buildScreenOutput()` always re-renders from CURRENT gbuf, so it paints the
post-movemon positions (pet 71,6 / jackal dead) and the head-ahead `T:23`. All
three diverging lines at step 13 (L7/L8 monster positions + L23 turn-counter)
share this ONE root.

**Why the tempting quick fixes DON'T work:**
- It is NOT a glyph-color/charset bug. JS's monster glyph→color (`MON_MCOLOR`) +
  SO/SI DECgraphics toggles are already byte-exact (seed0900 steps 11/12 match the
  session exactly, including the yellow jackal + `\x0e`/`\x0f`). Do NOT touch
  `js/display.js:render_map_row` glyph color — it's faithful. The step-13 dog is
  "white at the wrong cell" because of POSITION (snapshot), not color.
- The existing `_inMovemonMore`/`_movemonMsgTurn` T: decouple (js/display.js:969-973,
  set js/allmain.js:656,966 — this is the seed0300 PASS#11 counter-decouple) yields
  `g.moves-1`=22, NOT C's T:6 (~17 turns behind). It can't recover the flushed turn,
  and even a fixed T: leaves L7/L8 (monster positions) broken. A counter tweak is
  insufficient.

**What it actually needs (a deliberate epic, NOT a porter swing):**
1. **Gate-0 first**: `instrument-first-check --session seed0900` FAILS (root-class
   "unported-feature", no registered per-turn snapshot instrument). Build/register
   a per-turn **flushed-snapshot diff** in [[reference... tools/lib/subsystem-instruments.mjs]]
   (the "physical painted terminal vs gbuf during more()" ground truth), validated
   zero-divergence on a PASS canary, BEFORE any port.
2. **Structural port**: defer ALL move-newsyms (not just deaths — JS already defers
   dead-monster newsym via `_deferred_newsym` at js/dogmove.js:1981; insufficient)
   during the movemon `--More--` paging window, AND retain a last-painted buffer to
   emit on the `--More--` frame. Touch points: js/dogmove.js:2484-2486,
   js/monmove.js:687/764 (immediate move newsyms), js/allmain.js (the movemon paging
   window), and the screen serializer.
3. **CAVEAT — possible FROZEN-BLOCKER**: the frozen terminal model
   (js/terminal.js / js/game_display.js, overwritten from frozen/) may need to
   expose the "last-painted buffer" — if the decouple can't be done purely in the
   hand-maintained js/display.js + js/allmain.js, it is a frozen-contract blocker
   (escalate; do not edit frozen).

**RESOLVED 2026-06-04 — snapshot-diff drove TWO flips (cross-session reuse proof).**
The instrument was built, then `tools/snapshot-diff.mjs` guided the structural
decouple that flipped **seed0900 #23** (commit 86eedcb: `_inMovemonBlock` +
`_maybe_snapshot_painted_screen` in js/display.js/allmain.js — emit the last-painted
frame, NOT current gbuf, during the movemon `--More--`). Then it INDEPENDENTLY drove
**seed0200 #24** (the eat-occupation `--More--` hit the SAME C-tty decouple via a
different message path — `done_eating`'s pageable line routed through `_resultMessage`
OUTSIDE `_inMovemonBlock`, so the seed0900 snapshot didn't trigger; fix =
`occupation_painted_tick/_freeze_snapshot` recording each occupation turn's painted
frame). Lesson: the painted-snapshot decouple recurs for ANY multi-turn occupation
(dig/eat/search/…) that ends with an overflowing pageable message — when porting a
new occupation, check snapshot-diff on its `--More--`. NOT a frozen-blocker (js/display.js
owns the glyph buffer; the snapshot is reconstructible).

**Blast radius is HIGH**: this affects EVERY session where monsters move or die
during a paged (`--More--`) message — so it's likely a multi-session lever (not
just seed0900), but a wrong port risks the 22 PASS broadly → mandatory full P+S
gate + the new snapshot instrument. This is the structural-fidelity class
MEMORY.md flags (build the ground-truth gate FIRST). Companion near-flips also
blocked on Gate-0 instrument-builds: seed0060/seed0200 (mhitm/uhitm combat —
un-instrumented, see the combat subsystem absence), seed0314 (apply-pick-axe/dig —
un-instrumented; entry bug js/cmd.js doapply hardcodes slot 'e'→pick_lock, a Rogue
assumption, see [[reference_cascade_root_false_positives]]).
