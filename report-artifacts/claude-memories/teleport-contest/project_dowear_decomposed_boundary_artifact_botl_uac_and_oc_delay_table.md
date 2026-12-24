---
name: project_dowear_decomposed_boundary_artifact_botl_uac_and_oc_delay_table
description: dowear DECOMPOSED — 3rd do_wear sibling; blind/boundary oracle (display.botl BOUNDARY-ARTIFACT + hero.uac UNCAPTURED) masked 2 js/do_wear.js bugs; body already ported; P2 needs a global MKOBJ_OC_DELAY table (leaf)
metadata: 
  node_type: memory
  type: project
  originSessionId: 8ac93cc2-9e1f-44f5-9350-9887cdce2f67
---

dowear (do_wear.c:2432, 'W') exhausted 5 models (deepseek-flash→pro→glm→sonnet→opus,
RED 7/7) and was parked `skip=async_not_replayable`. But its BODY was ALREADY ported
(js/do_wear.js:734) — a BLIND/BOUNDARY-ORACLE plateau, NOT a missing port. Third sibling
of [[project_dotakeoff_decomposed_boundary_artifact_uac_botl_and_delay_data]] and
[[project_doremring_decomposed_boundary_artifact_botl_and_worn_slot_identity]]. Branch
decomp/dowear-1784385741704, commit 6ac4173c. Doc: docs/DECOMP-dowear.md.

**Root = un-greenable gate.** command-replay (rhack('W'), no flags) compares two axes no
faithful port satisfies: (1) **display.botl = BOUNDARY ARTIFACT** — SET_BOTL cleared by the
dispatch branch's trailing flush_screen(1)→bot() past C's --wrap fn-RETURN boundary (C=1 on
all 7, JS window ends null); (2) **hero.uac = UNCAPTURED SCALAR** — find_ac deferred to the
Armor_on afternmv completion OUTSIDE the dowear bracket, so C's state_after_diff never shows
uac while JS's synchronous accessory find_ac = permanent EXTRA (7/2/11/6).

**Lever:** rhack-driven do* stuck 7/7 RED with EXTRA on display.botl and/or hero.uac =
boundary/blind smell ⇒ set the handler oracle_args to
`--boundary-artifact display.botl,hero.uac --strict-return` (tools/equiv-test/dispatcher-handlers.json),
NOT another porter attempt. Excluding both isolated EXACTLY 2 genuine single-file js/do_wear.js bugs:
- **P1 (7/7):** dowear leaves g.context.move UNWRITTEN on ECMD_TIME. Fix: set
  `g.context.move=(res&ECMD_TIME)?1:0`. SAME residual leaf as dotakeoff/doremring.
- **P2 (6/7):** armorMeta() (js/do_wear.js:280) reads the INCOMPLETE hardcoded
  ARMOR_DELAY_CAT_BY_OTYP subset (delays only {0,1,5}) → fallback delay:0 for otyps outside it
  ⇒ JS under-arms nomul (got null, expected -1/-2/-2/-3/-2) + over-arms idx1 (got -1, expected
  null). Expected delays 2 & 3 are NOT expressible by the subset AT ALL. **js/ has NO global
  oc_delay table** (only this subset + eat.js FOOD-only _oc_delay). Faithful fix = mint global
  MKOBJ_OC_DELAY from objects.c (leaf).

**Decomp (lane=packet), leaf-first:**
1. port-mkobj-oc-delay-001 (type: harness_change, LEAF) — mint MKOBJ_OC_DELAY Int8Array in
   js/mkobj_erosion_meta.js, auto-gen from objects.c oc_delay (same path as MKOBJ_OC_MATERIAL).
   Also unblocks dotakeoff/doremring/doputon (shared delay data).
2. port-gen-dowear-rescoped-001 (reminted_from port-gen-dowear-001; depends_on leaf) — P1+P2,
   single file js/do_wear.js, gated by the boundary-artifact instrument.

Regression control = **docmd-green-dosearch** (--dispatch s --item-less --strict-return, 54/54
GREEN). dowear-green-pin is NOT a valid strict control (shares the P1 bug, 6/6 RED strict) —
same trap dotakeoff hit. Capture gap filed non-blocking (fn=dowear_dressing_bracket,
blind_spot:afternmv_completion_outside_bracket) in harness-infra-gaps.json. Generalizes
[[project_command_replay_transition_record_blind_oracle]].
