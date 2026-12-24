---
name: project_getpos_input_blind_decomposed
description: "getpos DECOMPOSED — 5-model fail = INPUT-blind oracle (zero-RNG, return decided by uncaptured cmdq head + gi.in_doagain + readchar_poskey keystroke)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 81ae1425-a547-46cd-9d2c-b22f4cdc39f7
---

`getpos` (nethack-c/src/getpos.c:770-1168) exhausted both porter ladders (deepseek-flash/pro, glm-5.2, sonnet, opus — 30/30 diverged or no candidate). Root = **WEAK/BLIND ORACLE (INPUT-blind)**, NOT a port bug. getpos consumes ZERO rng; its return (0/-1/1) + cursor-set are decided ENTIRELY by uncaptured input: (1) `gi.in_doagain`, (2) `gc.command_queue` head {typ,key,dirx,diry,dirz} (pre-loop CMDQ_DIR branch), (3) `readchar_poskey` keystroke ('.'→0/','→1/';'/':'→LOOK_*, ESC→-1). state_before captures none.

**Mechanical proof:** `node tools/equiv-test/capture-determinism-check.mjs --fn getpos` == RED (#17 ret=1 vs #18 ret=0 share identical read-tuple). This is the general blind-oracle gate for the class.

Same class as [[project_dorub_unweapon_command_replay_capture_gap]] cousins: display_inventory (cmdq blind, harness-display_inventory-recapture) + paranoid_query ([[project_paranoid_query_input_blind_yn_keystroke]]). getpos is the 3rd INPUT-blind member on the machine ledger.

**Decomp (branch decomp/getpos-*, commit e665d957):**
- `harness-getpos-input-channel-recapture.yaml` (harness_change, LEAF) = cmdq_head side-channel + gi.in_doagain SCHEMA scalar + **`input_consumed` keystroke tape** (the general class-retiring fix — INPUT analogue of rng_consumed, installInputTape). Gate = determinism RED→GREEN.
- `port-getpos.yaml` re-scoped → type `input_consumption_port`, depends_on the harness prereq, gated capture-determinism-green → replay-sweep → input-consumption-diff-advance.
- gap-ledger getpos → `input_not_captured:getpos_cmdq_readchar_keystroke`.
- subsystem-instruments.mjs: mapped getpos.c → `input-consumption` cFiles (Gate-0 instrument `tools/input-consumption-diff.mjs` already registered).

**How to apply:** any zero-RNG fn whose return is a keystroke/cmdq value is INPUT-blind — run `capture-determinism-check --fn <fn>` FIRST; if RED, route to harness-unpark (input_consumed tape), NOT another porter attempt. The `input_consumed` tape retires the whole yn_function/getlin/getpos/getdir/menu/more-page-ack class.
