---
name: project_dorub_ported_boundary_artifact_unweapon_and_djinni_arm
description: "dorub (#rub) PORTED faithful in js/cmd.js (WS5 claude-lane); 21/21→18/21 GREEN once hero.unweapon registered as boundary-artifact; residual 3 = unported djinni arm"
metadata: 
  node_type: memory
  type: project
  originSessionId: a6e5f4c7-4cae-465e-b9a7-de356e8985b5
---

**dorub (#rub, apply.c:1785) PORTED faithful** in js/cmd.js via WS5 claude-lane
(fleet ladder exhausted, deepseek-pro→glm, 21/21 RED_DIVERGED). Implemented as a
`doextcmd` cmdName==='rub' case (dosit shape) + `dorub()` body + `rub_ok` +
`_rub_is_graystone` + `cmdq_add_key` (faithful sibling of cmdq_add_ec, CMDQ_KEY)
+ 'dorub' in _cmdq_ec_dispatch. Uses the LOCAL cmd.js `wield_tool` (13523, real
port) — NOT eat.js. Stubbed unported callees: check_unpaid_usage,
djinni_from_bottle, use_stone, use_royal_jelly.

**Sweep: 10/21 GREEN under the bare acceptance command; 18/21 GREEN with
`--boundary-artifact hero.unweapon`; residual 3 = djinni arm.** Two blocker
classes (NOT port defects — body is faithful):

1. **8 wield records (0,3,6,9,11,14,17,20) = hero.unweapon BOUNDARY-ARTIFACT.**
   The wield turn (obj!=uwep → `wield_tool(obj,"rub")` → cmdq re-queue →
   ECMD_TIME) faithfully runs setuwep(lamp), which sets `gu.unweapon=TRUE`
   (lamp is a non-weptool TOOL; wield.c:124). But **hero.unweapon is captured
   in 0/21 records' state_before** (capture.c CAN emit s_unweapon but these
   crafted disp7 records omit it), so the replay loader defaults u.unweapon=0
   while C's crafted pre-state carried it =1 (stale from the wizard-wish setup
   that set uwep=crysknife via worn-manipulation, not setuwep). Faithful JS
   then produces a real 0→1 change the record can't corroborate → false EXTRA.
   FIX (harness, NOT port): register hero.unweapon as boundary-artifact for the
   wield-turn records OR recapture with hero.unweapon in state_before. This is
   the SAME shape as the do_wear do* family — sibling of
   [[project_dotakeoff_decomposed_boundary_artifact_uac_botl_and_delay_data]],
   [[project_dowear_decomposed_boundary_artifact_botl_uac_and_oc_delay_table]],
   [[project_doremring_decomposed_boundary_artifact_botl_and_worn_slot_identity]]
   (there it was display.botl + hero.uac; here it's hero.unweapon on the wield turn).

2. **3 djinni records (1,4,7) = unported DJINNI ARM.** uwep MAGIC_LAMP(228),
   spe>0, rn2(3)==0 → `check_unpaid_usage(uwep,TRUE)` then (after otyp→OIL_LAMP,
   spe=0, age=rn1(500,1000)) `djinni_from_bottle(uwep)` — ~49 rng draws, creates
   a djinni (fmon.count+1, context.ident+1). Both callees unported → throw. A
   follow-up port packet for djinni_from_bottle (+ makemon chain) lands these 3.

Record taxonomy (disp7 crafted lane, sessions s1000–s1007, magic lamp @ invlet
'e'): 8 wield-turns (worn W_WEP 256→0, 0 rng), 7 nothing-happens (uwep OIL_LAMP
227 → ECMD_TIME 0 rng), 3 smoke (uwep MAGIC_LAMP, rn2(3)!=0 then rn2(2), 2 rng),
3 djinni (blocked). Regression control docmd-green-dopray stays 32/32 GREEN.

LEVER: a do* command stuck all-RED on a wield/getobj turn with the sole diff an
EXTRA hero.unweapon (or display.botl / hero.uac) is a BOUNDARY-ARTIFACT capture
gap, not a port bug — confirm with `--boundary-artifact <key>` before decomposing;
NEVER save/restore unweapon around wield_tool to force parity (charter rule 5).
