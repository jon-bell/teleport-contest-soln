---
name: project_dotakeoff_decomposed_boundary_artifact_uac_botl_and_delay_data
description: dotakeoff DECOMPOSED — blind-oracle plateau (display.botl + hero.uac boundary/blind axes) masked 3 small genuine js/do_wear.js bugs; body already ported. Same family as doremring.
metadata: 
  node_type: memory
  type: project
  originSessionId: 54ce596d-b0c4-4e68-b100-27c68c33541f
---

dotakeoff (do_wear.c 'T') exhausted 5 models (deepseek-flash→pro→glm→sonnet→opus,
7/7 records RED every run) and was parked `skip=async_not_replayable`. But its BODY was
ALREADY faithfully ported (js/do_wear.js:528) — this was a BLIND-ORACLE plateau, NOT a
missing port. Direct sibling of [[project_doremring_decomposed_boundary_artifact_botl_and_worn_slot_identity]]
(they share armor_or_accessory_off). Branch decomp/dotakeoff-1784382368534, commit 3abb30f7.

**Root cause = un-greenable gate.** The command-replay gate (rhack('T'), no boundary
flags) compares two axes NO faithful port can satisfy:
1. **display.botl = BOUNDARY ARTIFACT** — SET_BOTL then trailing flush_screen(1)->bot()
   clears it past the --wrap boundary; UNSTABLE (C captures botl=1 on idx0/3, empty on
   idx1/4/10 for identical cloak take-offs). Same class doremring/dowrite document.
2. **hero.uac = NOT in the dispatcher's captured state_after_diff scalar set** — find_ac's
   AC recompute never appears in ANY of the 11 records even where C recomputes it; JS
   uac=10 (naked AC) = permanent EXTRA. (NEW axis vs doremring, which was accessory/ring.)

**Lever:** a rhack-driven do* command stuck 7/7 RED with EXTRA on display.botl and/or
hero.uac = boundary/blind-oracle smell ⇒ register oracle_args
`--boundary-artifact display.botl,hero.uac --strict-return` in
tools/equiv-test/dispatcher-handlers.json, NOT another porter attempt. Excluding both
isolated EXACTLY 3 genuine small single-file (js/do_wear.js) portable bugs:
- **P1 (7/7):** dotakeoff leaves g.context.move UNWRITTEN on ECMD_TIME (add
  `g.context.move=(res&ECMD_TIME)?1:0`). Every un-ported do* incl. dowear 'W' fails
  --strict-return the same way; dopray/dosit set it. SAME residual leaf as doremring.
- **P2 (idx0/9/10):** armor delay DATA bug — ARMOR_DELAY_CAT_BY_OTYP mis-read the CLOAK()
  macro delay field (objects.h:431, 7th param = 0): robe(143)=5→0, cloak_of_displacement(149)=1→0.
  JS armed spurious nomul(-5)/nomul(-1) ⇒ hero.multi EXTRA. cloak of MR(148)=0 already right.
- **P3 (idx3):** Helmet_off omits `case FEDORA: if Role_if(PM_ARCHEOLOGIST) change_luck(-1)`
  (do_wear.c:519-525) ⇒ hero.uluck MISSING.

Rescoped: tasks/generated/port-gen-dotakeoff-rescoped-001.yaml (reminted_from
port-gen-dotakeoff-001; old port-dotakeoff.yaml deleted). lane=packet, single re-scoped
gatefix (genuine leaf, no callee cluster). Regression = docmd-green-dopray under
--strict-return (32/32); dowear-green-pin is green ONLY without --strict-return so it's
NOT a valid control for a strict gate. Capture gap (hero.uac uncaptured / botl unstable)
filed non-blocking in harness-infra-gaps.json (fn=dotakeoff, coverage_gap). Full doc:
docs/DECOMP-dotakeoff.md.

CAUTION (this session): the worktree shares .git with the main tree at
/home/researcher/teleport-contest. Editing files via ABSOLUTE /home/researcher/teleport-contest
paths writes the MAIN tree (branch main), not the worktree — I accidentally committed to
main, then fixed via cherry-pick onto the decomp branch + `git reset --hard` main. In a
decomposer worktree, edit/commit with RELATIVE paths from the worktree cwd, never absolute
main-tree paths.
