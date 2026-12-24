---
name: project_weight_cap_decomposed_acurr_gauntlets_porter_fixable
description: "weight_cap DECOMPOSED — NOT capture-blind; incomplete callee acurr(A_STR) omits gauntlets-of-power branch. Overturns prior 'boost blind' verdict"
metadata: 
  node_type: memory
  type: project
  originSessionId: 405c077d-ac6e-411b-b6af-cad8412cc323
---

**weight_cap DECOMPOSED (2026-07-19, branch decomp/weight_cap → commit 6f7b9917).**
The exhausted `port-gen-weight_cap-001` packet was MIS-SCOPED: weight_cap is ALREADY
faithful in **js/weight.js** (packet `target_js_file: js/cmd.js` was stale — cmd.js
only imports it). All 5 models "failed" re-porting a fn that already exists into the
wrong module.

**Root: INCOMPLETE CALLEE `acurr(u,A_STR)` (js/attrib.js:91), PORTER-FIXABLE — NOT
capture-blind.** Single record (seed0360) diverges exp=1000 got=650. `got=650 =
25*(9+15)+50` (un-boosted STR 9). Hero wears **gauntlets of power** (worn.uarmg.otyp
=161). C acurr() (attrib.c:1206) returns STR19(25)=125 directly when
`uarmg->otyp==GAUNTLETS_OF_POWER` → acurrstr()=25 → carrcap=1050 → clamp
MAX_CARR_CAP=1000. JS acurr() is just `clamp(abon+atemp+abase,3,25)` — drops EVERY
per-attribute special case AND wrongly caps A_STR at 25 (must span 3..125). Fix input
IS captured + reconstructed onto game.u.uarmg (bridge applyWornToGame), so no capture
work needed.

**OVERTURNS [[project_inv_weight_decomposed_weight_cap_boost_blind]]** which called
this same record "capture-blind, all boost inputs FALSE". That only checked the three
explicit `carrcap=MAX_CARR_CAP` conditions (Levitation/airlevel/steed/upolyd) and MISSED
the `carrcap > MAX_CARR_CAP` overflow-clamp reachable via equipment-boosted STR.
Generalizable tell: when return==MAX/sentinel but every explicit-override input reads
FALSE, check the OVERFLOW-CLAMP path (a large intermediate), not just the override flags.

**Deliverables:** (b) extended Gate-0 `tools/weight-encumbrance-diff.mjs` — sweep
weight_cap `inventIndependent` (green = diverged===0; invent-chain metric N/A) + a
`strBoostVisible` classifier reading game.u.uarmg → prints `RED(porter-fixable:acurr)
STR-BOOST-CAPTURED` now, GREEN after fix (`--fn weight_cap` exit 1→0). (c) leaf packet
`tasks/generated/port-acurr-gauntlets-strboost.yaml` (buildtool-next / validate_cmd
lane) gated by the **weight_cap sweep** — NOT the acurr.jsonl sweep, which is UNUSABLE
(signature-marshal break: C acurr(chridx) vs JS acurr(u,i) errors all 500; + 0/500
records wear gauntlets = coverage-blind; logged in harness-infra-gaps.json fn=acurr
weak-oracle). (d) docs/DECOMP-weight_cap.md.

**Lane: packet (buildtool-next).** acurr is a high-fan-in helper; completing its special
cases likely also unblocks CHA(nymph/amorous-demon), CON(ogresmasher), INT/WIS(dunce cap)
as their records appear. Do NOT re-dispatch a weight_cap porter — dispatch the acurr packet.
