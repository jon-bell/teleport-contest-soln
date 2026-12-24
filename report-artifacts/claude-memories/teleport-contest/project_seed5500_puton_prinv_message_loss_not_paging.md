---
name: project_seed5500_puton_prinv_message_loss_not_paging
description: "seed5500 mk809 puton float+prinv is a message-LOSS (post-rhack wipe), NOT a display.js paging bug — packet mis-scoped to js/display.js, fix = on_msg/allmain wipe"
metadata: 
  node_type: memory
  type: project
  originSessionId: e4bf3fb8-7957-4bbf-8d3c-9d4ac49d20cc
---

**LANDED 2026-07-18 (claude-lane, on_msg merge).** Fix = js/do_wear.js `on_msg`:
merge the still-committed float chain (`_pending_message`) with the prinv line via
`_topl_merge_result(committed, line, _topl_joins_snapshot(committed))` and route the
join-tagged merged topline to `_resultMessage` (instead of prinv-alone). Both plines +
the float→prinv join boundary now survive moveloop_core's post-rhack wipe; the width
split (68+2+41=111 > 71) fires at the next rhack(0) flush → float `--More--` consumes
keystroke 809. Gate GREEN: seed5500 mk 808→831, leaf 5316 (RNG no-regress), paging
canary PASS. NOTE: the re-mint `port-tty-paging-notlast-prinv-5500-rescoped-001` was
DOUBLY mis-scoped onto js/monmove.js/distfleeck (a downstream rn2(5) RNG symptom of the
input-desync) — distfleeck was already faithfully ported; the real surface was do_wear.js
on_msg (option-1 of the prior diagnosis below), NOT display.js and NOT monmove.js.

Original bounce note below (superseded by the landing above):
Packet `port-tty-paging-notlast-prinv-5500-001` (target js/display.js ONLY,
gate: seed5500 matchedKeystrokes 808→>=809) is MIS-SCOPED / bounced. The
DeepSeek/GLM fleet failed it 5x and a claude-lane pass diagnosed it as the exact
[[project_priestname_stale_partial_capture_gap]]-adjacent message-LOSS class from
`tasks/generated/keystone-spec-underpaging.md` (read_engr_at precedent), NOT a
paging-predicate gap.

**Mechanism (empirically confirmed, env-gated probe at allmain.js post-rhack wipe,
reverted):** putting on the ring of levitation ('P' command, consumes a turn):
- `float_up()`+`encumber_msg()` (js/do_wear.js) → `pline()` → `_pending_message` =
  `"You start to float in the air!  Your movements are now unencumbered."` (68 chars,
  join recorded at offset 30, `_topl_joins=[30]`).
- `on_msg()` (js/do_wear.js:820-835) routes the prinv line
  `"D - a ring of levitation (on right hand)."` to `_resultMessage` (NOT pline) so it
  survives the wipe.
- moveloop_core's unconditional post-rhack wipe (js/allmain.js:1168-1170,
  `if ((g.multi|0)>=0 && g.occupation!==learn) g._pending_message=''`) DELETES the
  float chain before it is ever displayed/paged. Only the prinv survives (restored
  next turn via rhack(0) `_resultMessage`→`_pending_message`).
- Result: JS shows only the prinv line; the float message vanishes → no --More--,
  keystroke 809 (the C more() dismiss) never consumed. C paged=true, predicted=true,
  jsActual=false (paging-model-diff step 808).

**Why display.js cannot fix it:** `_topl_split_for_more` is correct; it never sees a
joined topline because the float chain is wiped and the prinv is in a separate channel.
No display.js hook runs between the allmain wipe and the next flush.

**Correct fix (do_wear.js + allmain.js, NOT display.js):** on_msg must JOIN the prinv
onto the float chain preserving both + the join tag (route the combined join-tagged
topline to `_resultMessage`), OR add a puton exception to the allmain wipe (like the
existing dopray/learn-occupation exceptions) so the un-displayed float chain survives
and the split fires. Same shape as the read_engr_at 4-statement stash-to-_resultMessage
fix. Dispatch a packet scoped to js/do_wear.js `on_msg` (+ allmain wipe exception).
See [[feedback_structural_faithfulness_gate]], [[project_wrap_paging_pline_paged_spec]].
