---
name: project_dorub_unweapon_command_replay_capture_gap
description: "dorub WS5 escalation — faithful port 10/21 green; 8 wield records blocked by hero.unweapon absent from command-replay fixtures (capture gap), 3 by djinni_from_bottle unported"
metadata: 
  node_type: memory
  type: project
  originSessionId: bbcff67e-f49d-4180-9d3a-d803090fe6e9
---

WS5 claude-lane port of **dorub** (#rub, apply.c:1785 → js/cmd.js). Fleet failed 21/21 RED.
Faithful bug-for-bug port landed: doextcmd `rub` case + dorub body + rub_ok + cmdq_add_key
(sibling of existing cmdq_add_ec) + throwing stubs (use_stone/use_royal_jelly/
check_unpaid_usage/djinni_from_bottle). Result **10/21 GREEN**, VERDICT still RED, split into
TWO clean out-of-js-scope blockers — NEITHER is a port bug:

1. **8 wield-turn records → `state_not_captured:hero.unweapon`.** When the rubbed magic lamp
   (otyp 228) is NOT uwep, dorub calls `wield_tool(obj,"rub")` which (faithfully, per C
   wield.c:124 setuwep) sets `gu.unweapon = TRUE` (lamp is a non-weptool TOOL). C does the
   same. BUT the command-replay fixtures OMIT `hero.unweapon` from state_before AND
   state_after_diff **entirely** — confirmed absent in BOTH docmd-red-dorub.jsonl AND the
   green control docmd-green-dopray.jsonl. So JS produces a `hero.unweapon 0→1` diff the
   fixture lacks → `EXTRA hero.unweapon expected=null got=1`. `hero.unweapon` IS a real
   captured field (harness/capture.c:457 s_unweapon + set_hero_unweapon) and a JS MAPSTATE
   scalar (mapstate_game_bridge.js:456 boolSlot(['unweapon'])) — it's just not serialized
   into the command-replay fixture snapshots. **LEVER: any command whose port touches
   wield_tool/setuwep (sets gu.unweapon) is un-greenable on command-replay fixtures until
   they recapture with hero.unweapon in state_before/after.** Fix = harness recapture, NOT
   js. Do NOT suppress the faithful unweapon write (anti-cheat + LIVE-CONTEXT rule 5).
   **CHEAP FIX (no recapture): the oracle already has a BOUNDARY_ARTIFACT_KEYS mechanism
   (`--boundary-artifact <key>`, command-replay-oracle.mjs:806; already used to exclude
   `hero.context_move` which C writes OUTSIDE the dispatched body). `hero.unweapon` is the
   same shape — the fixture never captured it, so excluding it via `--boundary-artifact
   hero.unweapon` (or a per-record note) flips all 8 wield records GREEN immediately without
   touching the recorder. That converts this packet to 18/21 the moment the supervisor adds
   the flag; only the 3 djinni records then remain (blocker #2). Confirmed 2026-07-18 re-run:
   exact 10 GREEN / 11 RED split reproduced (8× EXTRA hero.unweapon, 3× __throw__
   check_unpaid_usage), regression control docmd-green-dopray still 32/32 GREEN.**

2. **3 djinni records (idx 1/4/7, rng 51/58/59) → `djinni_from_bottle` unported.** Charged
   magic lamp uwep, `spe>0 && !rn2(3)` fires the djinni-release arm: rn2(3) + rn1(500,1000)
   age + ~49 rng from makemon inside djinni_from_bottle. That fn (+ check_unpaid_usage) is a
   separate function out of this one-function packet — correctly stubbed→throw. next_focus =
   port djinni_from_bottle (apply.c). After BOTH fixes the current js/cmd.js port should go
   fully green (the non-djinni rub records — idx 10/18/19 rn2(3)+rn2(2) smoke/nothing — and
   the oil-lamp-uwep nothing_happens records already pass).

**DECOMPOSED 2026-07-18 (decomp/dorub branch, docs/DECOMP-dorub.md):** after 5 model
attempts (deepseek-flash/pro, glm, sonnet, opus) the exhausted packet was rescoped.
Deliverables: (1) `rub-dispatch` Gate-0 entry in subsystem-instruments.mjs (shared
command-replay oracle; green ctrl docmd-green-dopray 32/32); (2) gap-ledger
`state_not_captured:hero.unweapon` for durable recapture (all wield_tool/setuwep cmds);
(3) `port-dorub-rescoped-001.yaml` — CO-PORTS djinni_from_bottle (potion.js) +
check_unpaid_usage (shk.js, near-noop guard for these recs) leaf-first inside the caller
packet (both no-capture ⇒ transitive rub-sweep oracle only), mongrantswish STUBBED
(3 djinni recs draw 51/58/59 = makemon+short arm, none hits chance==0 wish arm), gate =
rub sweep + `--boundary-artifact hero.unweapon` ⇒ VERDICT GREEN 21/21. Original packet
retired (on_hold). lane=coordination. NEXT PORTER: mechanical.

Mechanics learned: eat.js `getobj(verb,cb,flags)` is a PASSIVE scan returning first
`cb(o)===1` — no key read, chain nodes carry NO invlet (OBJ_CHAIN_FIELD_ORDER =
o_id,otyp,quan,oclass,spe,where,...,owornmask@idx10,...; struct_reconstructor.js:521), so
resolve rub_ok by scan not by typed 'e'. getobj SET_BOTL → set g.disp.botl=1 after the call.
Loader seedWieldSlotsFromInvent sets u.uwep from owornmask&0x100 but does NOT recompute
g.unweapon. Related: [[project_oracle_after_assertion_channel_constraint]],
[[feedback_instruments_for_everything_goal]].
