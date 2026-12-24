---
name: project_attack_checks_transient_global_and_paranoid_input_blocker
description: "attack_checks (uhitm.c→mhitm.js) is un-greenable — reads uncaptured gb.bhitpos + gg.gbuf, plus flags.confirm option-default and paranoid_query user-input for the TRUE-return records"
metadata: 
  node_type: memory
  type: project
  originSessionId: 660c26e2-605c-40ad-823a-43d666509346
---

`attack_checks(mtmp, wep)` packet (tasks/generated/port-attack_checks.yaml, tier L,
185 records) escalated to claude-lane after fleet ladder RED 185/185. Diagnosed
2026-07-13 as a **multi-factor capture/model gap — genuinely un-greenable by a
faithful single-function port.** Corpus split is clean: 90 records return FALSE
(all `mpeaceful=0`, never reach the confirm block) and 95 return TRUE (all
`mpeaceful=1`, `mtame` pets — hero tried to attack own pet, declined the
"Really attack?" confirm). Only observable in state_after_diff is
`hero.context_move`→0, set on exactly the 95 TRUE records (the
`!paranoid_query → svc.context.move=0; return TRUE` branch).

Four independent blockers, in evaluation order:
1. **`gb.bhitpos` (transient global) not seeded.** C: `glyph = glyph_at(gb.bhitpos.x, gb.bhitpos.y)` runs UNCONDITIONALLY before any branch. In replay `game.b` is undefined → `Cannot read properties of undefined (reading 'bhitpos')` on rec#0 → **all 185 crash here** (matches the fleet's 185/185). bhitpos is a caller-set transient (do_attack/kick_monster set it to the target's mx,my); not part of any persistent snapshot.
2. **`gg.gbuf` display buffer side-channel not seeded.** Even past bhitpos, `game["gg.gbuf"][y][x].glyphinfo.glyph` would crash. glyph_at reads the DISPLAY buffer (display.c:2528 `_glyph_at = gg.gbuf[y][x]`), NOT `levl[][].glyph` — level_tiles wouldn't help.
3. **`flags.confirm` option-default not modeled.** C default is On (optlist.h:237). resetGame() doesn't set `game.flags.confirm` and it isn't captured → reads undefined→falsy → the 95 TRUE records would return FALSE (confirm block skipped) even if 1+2 were fixed.
4. **`paranoid_query` answer = uncaptured user input.** The load-bearing decision for all 95 TRUE records is `!paranoid_query(ParanoidHit, "Really attack X?")` — a keypress ('n') consumed from the session input stream, NOT in rng_consumed (empty) or any field. Underivable from args/state. Hardcoding `paranoid_query→false` to match the corpus = oracle fraud (fabricating the exact decision the oracle checks; violates structural-faithfulness doctrine).

glyph's VALUE is actually dead on this corpus (canspotmon short-circuits every use of glyph_is_warning/glyph_is_invisible), but C still evaluates the `glyph = glyph_at(...)` assignment, so 1+2 crash regardless.

**Verdict: STOP.** A faithful port was written (js/mhitm.js `export function attack_checks`, plain derefs that ERROR on missing state per the "let it ERROR" rule) — it is the correct transcription and pinpoints blocker #1. It will NOT land (185/185 RED) until the harness: (a) captures/derives gb.bhitpos, (b) provides gg.gbuf (or a glyph_at side-channel), (c) models flags.confirm default On, and (d) captures the paranoid-confirm keypress. blocker_class = `state_not_captured: gb.bhitpos(transient-global) + gg.gbuf(display-buffer side-channel) + flags.confirm(option-default) + paranoid_query(user-input)`. Related: [[project_getpos_cmdq_early_return_capture_gap]] (COMMAND_QUEUE_BLIND — same user-input-not-captured class).
