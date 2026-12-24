---
name: project_getbones_level_transition_2026_06_09
description: "getbones cluster (7 quest-tour sessions) root = two MISSING level-transition triggers in JS, not a bones bug"
metadata: 
  node_type: memory
  type: project
  originSessionId: c4d05d18-007d-4e07-998f-303d9976734b
---

2026-06-09: the 7 "getbones(bones.c:643) rn2(3)" failing sessions are NOT a
bones-loading bug. `getbones rn2(3)` is a SYMPTOM — it fires inside `mklev`
during a mid-game level transition that JS never triggers. Two sub-clusters,
both Gate-0 clear (bones + level-transition + object-layout instruments PASS;
diagnosed via `tools/bones-load-diff.mjs` MISSING-IN-JS counts +
`tools/level-transition-diff.mjs` "0 mid-game transitions in JS"):

**Sub-cluster B (5 sessions: seed0362/0364/0370/0371/0372)** — wizard-mode level
teleport "?" menu. Session sends Ctrl+V then "?" then Enter. C `level_tele`
(teleport.c:1225 `levTport_menu:`) calls `print_dungeon(TRUE,...)` (dungeon.c:2284)
→ PICK_ONE dungeon-level menu (Enter picks item 'a' = quest home level) →
goto_level→mklev→getbones. JS `wiz_level_tele` (js/cmd.js:~2807) does
`parseInt("?",10)=NaN` → early return; `print_dungeon` does not exist in JS at
all. The menu keys C consumed then get misprocessed as game commands in JS.

**Sub-cluster A (2 sessions: seed0500/0777)** — tutorial. C `maybe_do_tutorial`
(allmain.c:638-655) calls `ask_do_tutorial()`; if true → schedule_goto +
deferred_goto → goto_level→mklev→getbones. JS (js/allmain.js:~419) calls
`await ask_do_tutorial()` but DISCARDS the return value → never transitions.

goto_level/mklev mid-game is already ported (the descend campaign); only the
TRIGGERS were missing. Dispatched 2 porters 2026-06-09: print_dungeon menu (Opus,
js/cmd.js) and tutorial-return-capture (Sonnet, js/allmain.js). Both
screen-affecting → gated with depth --strict AND full P+S. See
[[project_goto_level_campaign]], [[feedback_node22_path_for_tools]].
