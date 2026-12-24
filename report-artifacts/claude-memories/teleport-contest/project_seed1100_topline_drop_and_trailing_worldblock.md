---
name: seed1100-topline-drop-and-trailing-worldblock
description: "seed1100 chain: force_more() DROPS the live topline (C pages the OLD line); counted-multi-move dropped its trailing world block; both are general classes, not seed1100 quirks"
metadata: 
  node_type: memory
  type: project
  originSessionId: 386e767d-a711-4fcc-8bc3-fd3366e57a33
  modified: 2026-07-26T17:40:23.675Z
---

Landed 2026-07-26 on `claude-lane/seed1100-1785086000553` (4 commits, floor 36/64
held with a byte-identical passing set on every step). seed1100 advanced:
first-divergence leaf 2714→2804, matchedKeystrokes 11/164→23/164, authoritative
render screens 11→19, stepsOk 130→133. Four generalizable classes:

**1. `force_more(msg)` pages the NEW text and DROPS the live topline.**
C `win/tty/topl.c update_topl`: when the topline holds an unacknowledged message,
a fresh pline either JOINS it (`n0 + strlen(gt.toplines) + 3 < CO - 8`) or
`more()`s the **OLD** line and replaces it. It never pages its own text. But
`force_more()` ASSIGNS `_pending_message`, so any caller that force-pages a NEW
message silently deletes whatever was on the topline. `_pline_paged`'s
`!last || redrawPending || wouldWrap` rule did exactly that. Fix = when either
topline channel is live, append through the join-preserving path (`pline()` for
`_pending_message`, `_result_append_join()` for `_resultMessage`) and let
`_topl_split_for_more` decide. **This is NOT the falsified "blanket page-suppression
rule" hypothesis** — it is the opposite: routing *through* the (correct) split model
instead of around it. See [[project_paging_model_wrap_dimension]].

**2. `_topl_joins` is SINGLE-SLOT; `_resultMessageJoins` is a second, unlinked slot.**
`_result_append_join` recorded boundaries only in `_resultMessageJoins`, which is read
ONLY by the rhack(key=0) restore. When the same turn also produces movemon plines,
`moveloop_core_faithful` merges via `_topl_merge_result(..., _topl_joins_snapshot(...))`
— which reads `_topl_joins`/`_topl_joins_src`. Boundaries vanish, the merged topline
becomes one atomic pline, and it renders UNPAGED. Symptom: adding *any* pline to a turn
that already has a `_resultMessage` chain makes a previously-correct --More-- disappear.
Fix = mirror into `_topl_record_join()` too.

**3. A counted multi-move must still run its TRAILING world block.**
C `allmain.c:590-594`: `if (multi < COLNO && !--multi) end_running(TRUE); domove();`
— `domove()` is UNCONDITIONAL, and the ONLY place moveloop_core forces
`context.move = 0` is the PRE-domove `if (!gm.multi)` check at 584-588. So once a
domove ran, the next moveloop_core head ALWAYS runs one more world block before rhack
reads a key. js/allmain.js gated its trailing turn on `multiBeforeDomove !== 0`, which
is false exactly when the count exhausts — so every `"Nl"`-style counted walk dropped
its last turn's movemon. Detection trick: the pet's `dog_goal` `rn2(4)` (dogmove.c:621)
short-circuits on `!IS_ROOM(levl[u.ux][u.uy].typ)`, so a one-square hero over-advance
onto a door/SDOOR shows up as a MISSING rn2(4) — a cheap tell for hero-position lag.

**4. `maybe_smudge_engr`'s gate is NOT "position changed".**
C hack.c:2711 requires `gd.domove_succeeded & (DOMOVE_RUSH|DOMOVE_WALK)`, which is
`gd.domove_attempting` masked at hack.c:2977 — and hack.c:2715 CLEARS
`domove_attempting` at the end of every `domove()`. Only `set_move_cmd` (via the
command handler) arms it, and multi-repeats call `domove()` directly, so **C does not
smudge on any repeat step of a counted walk or rush.** js/ approximated the gate as
"position changed" and never cleared `domove_attempting` at all (so `set_move_cmd`
could never re-arm `context.run` after the first movement command of a session).

**How to apply:** when a session's first divergence is a topline/--More-- text
mismatch, check whether a `force_more()` ate a live `_pending_message`/`_resultMessage`
BEFORE theorising about paging rules. When the pet's `rn2(4)` is missing at a
divergence, suspect a dropped trailing world block, not dogmove. Related:
[[project_umovement_keystone]], [[feedback_structural_faithfulness_gate]].
