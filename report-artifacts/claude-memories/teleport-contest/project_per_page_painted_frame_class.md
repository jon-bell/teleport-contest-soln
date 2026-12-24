---
name: project-per-page-painted-frame-class
description: PER-PAGE PAINTED FRAME class — C freezes a DIFFERENT screen at every --More-- page; JS reused one snapshot. Landed for pline() windows; the _resultMessage channel is still un-hooked.
metadata: 
  node_type: memory
  type: project
  originSessionId: 35b632ab-12d3-4c6c-8a86-3fb120c7c63c
  modified: 2026-07-26T16:41:38.859Z
---

Render-divergence class found on seed0600 (2026-07-26, claude-lane). C's
`win/tty/topl.c update_topl()` calls `more()` at the instant EVERY non-fitting
pline is appended, so a window that pages N times freezes N *different* physical
screens. Our replay batches a whole window's messages and pages them later in
`flush_screen`, and reused the single first-overflow `_paintedSnapshot` for all
pages. On an 88-turn sleep-ray `nomul` this painted the pet at its page-1 square
for ~20 pages.

Fix (landed, `js/display.js`): `_maybe_snapshot_painted_screen()` records one
frame per overflow instant, keyed by `_topl_page_count()`; the paging loop
installs `frames[pageIdx]` for pages 1..N-1 (page 0 keeps `_paintedSnapshot`, so
single-page windows are byte-identical). seed0600 frozen-scorer screens
140/357 -> 252/357; floor 36/64 with an identical passing set.

**Still open — the two-channel gap.** The hook lives in `pline()`, so it only
sees `_pending_message`. Command output that goes to `_resultMessage` via
`_result_append_join()` (js/cmd.js, e.g. look_here's "You see here X.") never
reaches it, so a counted-walk/run window still falls back to `_runPageFrames`,
which ticks at the WORLD-BLOCK boundary instead of the pline instant — one turn
too early on the hero (seed0600 step 255: C hero (46,16) + pet (45,15), JS hero
(45,16)). Fixing it needs the frame log driven from BOTH channels with page
indices that survive `_topl_merge_result`. Do not "fix" it by re-timing
`run_page_frame_tick`; the two channels genuinely page as one merged topline.

Related: [[project_issue25_display_timing_floor_safe_instrument]],
[[project_paging_model_wrap_dimension]].
