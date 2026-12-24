---
name: project_doremring_decomposed_boundary_artifact_botl_and_worn_slot_identity
description: "doremring DECOMPOSED — un-greenable via TWO instrument bugs (display.botl boundary-artifact + worn-accessory-slot pointer-identity gap), not a port; residual = context.move leaf"
metadata: 
  node_type: memory
  type: project
  originSessionId: ddb9c0de-5e18-4794-9d21-a08296623901
---

doremring (do_wear.c 'R') exhausted 5 models RED 2/2 but its C body was ALREADY
faithfully ported (js doremove/doremove_obj, wired at rhack('R')). Two INSTRUMENT
bugs made the command-replay gate un-greenable regardless of the JS:

1. **display.botl is a BOUNDARY ARTIFACT** for a `do*` command driven through
   rhack: float_down()/SET_BOTL sets botl=1, then the dispatch branch's trailing
   `flush_screen(1)` → `bot()` (js/display.js) clears it — past C's `--wrap`
   capture boundary (fn RETURN). C records botl=1, JS window ends at botl=0/null.
   Same class the `dowrite` handler documents. **Lever: a porter stuck on a
   display.botl diff for a rhack-driven do* command = boundary-artifact smell →
   set the handler's oracle_args to `--boundary-artifact display.botl
   --strict-return`, NOT another porter attempt.** doputon's botl is NOT an
   artifact (its P branch has no trailing flush) — so that one is real port work.

2. **worn-accessory slot pointer-identity gap** in tools/equiv-test/lib/replay-core.mjs
   `seedWieldSlotsFromInvent`: it re-pointed only uwep/uquiver/uswapwep at the
   game.invent node; uleft/uright/uamul/ublindf stayed SEPARATE worn-block objects
   (worn-block owornmask is short-truncated to 0 for accessories, capture.c:1119/1152,
   since W_AMUL/W_RING*/W_TOOL are all >=0x10000). C's `armor_or_accessory_off` keys
   the ring branch on setworn identity `obj==uleft||uright`, so the ring fell into
   the ARMOR branch. FIX: re-point accessory slots at the invent node (full-width
   owornmask). Do NOT re-point armor slots — find_ac reads a_ac off the worn-block
   objects, which the compact invent node lacks. See [[feedback_rc_path_length_capture_desync]].

With both fixed the sole residual is a genuine portable leaf: the ring-removal
path returns ECMD_TIME but never writes game.context.move (siblings 'x'/'X' do
`context.move=(res&ECMD_TIME)?1:0`). Rescoped: tasks/generated/port-gen-doremring-rescoped-001.yaml
(retired the old port-doremring.yaml). Capture.c short-truncation filed in
harness-infra-gaps.json (non-blocking, workaround landed). Full doc:
docs/DECOMP-doremring.md. Branch decomp/doremring-1784376830614.

Generalizes the pattern in [[project_seed5500_puton_prinv_message_loss_not_paging]]
and the command-replay blind-oracle family [[project_command_replay_transition_record_blind_oracle]].
