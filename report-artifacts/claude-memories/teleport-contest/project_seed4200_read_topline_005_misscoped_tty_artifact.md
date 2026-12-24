---
name: seed4200-read-topline-005-misscoped-tty-artifact
description: "seed4200 read-prompt-topline-005 (doread step-281) MIS-SCOPED: step-281 is a C tty text/cursor recording artifact, not a read.js bug; >=740 gate needs wish-time makeknown (discovery), not read.js"
metadata: 
  node_type: memory
  type: project
  originSessionId: b60a8c53-0a64-47ac-95c7-b23151f49ad4
---

**port-seed4200-read-prompt-topline-005 (target doread/js/read.js, step-281 TOPLINE root) is MIS-SCOPED — unsatisfiable from read.js.** Two independent walls, both verified empirically in the throwaway worktree:

**Wall 1 — step 281 is a C tty recording artifact, not a doread/read.js port bug.**
The divergence at step 281 (key 'u'): C topline = "What do you want to read? [i-mp-u or ?*]" with cursor [40,0]; JS = "You begin to memorize the runes.--More--". The C frame carries the *prompt text* but the *--More-- cursor position* (col 40 = end of "You begin to memorize the runes."+--More--) — an inconsistent text/cursor snapshot (tty updated cursor for more() but not the topline text). The IDENTICAL code path (`doread → study_book → study_book_learn → pline('You begin to memorize the runes.')`, unconditional in both C spell.c:632 and js/spell.js:715) renders begin-memorize VISIBLY and correctly at steps 90,130,166,205,244,321,379,... and **JS already MATCHES C at those** (step 166 poly-study = full MATCH). No game-state branch distinguishes study #6 (turn undead, step 281) from study #4 (poly, step 166) — begin-memorize is unconditional identical text. So no non-scaffold read.js logic can show prompt-at-281 while keeping begin-memorize-at-166; "deferring the pline" would REGRESS step 166 (< 281), moving first-divergence EARLIER and failing the gate's `>281`. This is exactly the "NOT a display.js renderer bug" the packet ruled out — but the evidence says it IS a tty snapshot artifact.

**Wall 2 — matched >=740 (baseline 737) is unreachable from read.js.**
The 10 exclusive-TOPLINE frames are 281,418,421,449,452,485,488,524,527,754. NINE are OBJECT-DISCOVERY bugs, not read.js: 418/449/485/524/754 show "a leathery/light green/silver/... spellbook" where C shows "a spellbook of chain lightning/sleep/..." (wish-by-name should makeknown the otyp); 421/452/488/527 show learn() wording "You add the \"X\" spell to your repertoire" where C shows "You add \"X\" to your repertoire" (C learn() spell.c:390 branches on `objects[booktype].oc_name_known`). Root = wish parser / o_init discovery (makeknown at wish time), NOT js/read.js. Fixing every read.js-attributable frame yields at most 737→738 (only step 281), below the 740 floor. (step 600 has TOPLINE **and MAP** diffs → state already diverged, topline fix won't full-match it.)

**Recommended re-scope:** retire this packet; mint against the wish-time `makeknown`/`oc_name_known` discovery path (o_init/wish parser) which owns 9 of the 10 exclusive-TOPLINE frames and is the honest >=740 lever. Continues the seed4200 mis-scope pattern (see [[project_seed4200_final_keystroke_zhitm_spell_resist]], retired pickupfreeze-002). Per-fn `learn()` wording is a clean cheap-fleet packet once discovery state is faithful.
