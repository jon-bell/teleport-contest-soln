---
name: project_seed0006_getpos_travel_loop_landed
description: seed0006 chain 3 landed the getpos travel cursor loop (gather_locs/getpos_menu/auto_describe); all 10 oracle axes now converge on step 32 = unported findtravelpath. Capture corpus for the whole getpos family is EMPTY — Tier-1 cannot gate this class.
metadata: 
  node_type: memory
  type: project
  originSessionId: 3d4d60e3-1b29-4965-8135-839230bde896
  modified: 2026-07-28T04:53:36.255Z
---

2026-07-28, branch `claude-lane/seed0006-1785213080527` (2 commits, floor 37/64
held, zero regressions/flips). Ported getpos.c's travel cursor loop into
`js/cmd.js` dotravel: the loop body, NHKF_GETPOS_MENU ('!'), gather_locs +
gather_locs_interesting(GLOC_EXPLORE) + cmp_coord_distu, getpos_menu, and
auto_describe. seed0006 render-step-diff went 29/32 → **32/32, first render
divergence NONE**; input-consumption 49→53, more-pagination 31→53,
first-divergence leaf 2905→2945.

**The frontier is now a single named target: `findtravelpath` +
`dotravel_target` (cmd.c:6023-6053).** Every axis (render, input-consumption,
more-pagination, cascade-localize, hero-cursor, display-timing, turn-diff,
hero-drift) now points at seed0006 step 32 — the '.' pick whose travel run JS
does not perform. That is a subsystem-port dispatch, not a chain fix.

Three non-obvious things worth not re-learning:

1. **`pline()` fills the buffer; it does NOT paint.** `js/display.js pline()`
   only sets `game._pending_message`. C's getpos paints via `nxtc:` →
   `curs(); flush_screen(0)`. A getpos arm that plines without a following
   `await flush_screen(1)` renders the PREVIOUS topline and looks exactly like a
   join/paging bug. This cost a debug cycle — the render oracle reported
   "JS renders the old prompt" and the natural (wrong) hypothesis was the
   topline join rule. See [[project_per_page_painted_frame_class]].
2. **`glyph_at()` and `levl[][].glyph` are DIFFERENT layers** and
   gather_locs_interesting uses both. glyph_at = display buffer
   (`loc.disp_cls`/`disp_ch` in this port); IS_UNEXPLORED_LOC = hero memory
   (`loc.remembered_glyph`, `{ch:' '}` or absent = unexplored) — a magic-mapped
   cell has a remembered glyph and no seenv and still counts EXPLORED. Reading
   both off the same layer silently changes the menu contents.
3. **`do_look_moreinfo` (js/cmd.js) is the port's only do_screen_description**
   — `js/display.js:3529 do_screen_description` is still a throw-stub. Anything
   needing a `firstmatch` (getpos_menu entries, auto_describe) goes through it,
   so gaps there surface as missing menu rows. It had no closed-door arm.

**Fleet feedback (Tier-1 gateability):** `auto-replay-sweep --filter` reports
`empty_corpus` for dotravel, gather_locs, getpos_menu, auto_describe,
do_look_moreinfo AND truncate_to_map — the recorder wraps none of the getpos
family, so a cheap porter has no red→green signal at all here. The only usable
gate was `tools/render-step-diff.mjs` (screen-level). Either wrap the getpos
family in the recorder, or register render-step-diff as the packet gate for
display/UI subsystems. Related: [[project_charptr_nonempty_blind_oracle_and_capture_build_skew]].
