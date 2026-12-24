---
name: project_seed0368_getobj_reprompt_and_known_model_gap
description: "seed0368 chain 2 (7 fixes, floor held 36/64) — getobj must LOOP on an unknown letter; making doname read obj->known exposed a 5-session ini_inv oc_uses_known model gap"
metadata: 
  node_type: memory
  type: project
  originSessionId: e5fdd955-bb20-40fc-8223-7559277f22ae
  modified: 2026-07-27T14:56:31.525Z
---

seed0368 second claude-lane chain, 2026-07-27 (branch `claude-lane/seed0368-1785162399437`,
base c271bf26). Floor held exactly 36/64, zero regressions. Screens 165→184/335,
cursor 197→209/335, matchedKeystrokes 154→184, render screens 158→177/184.
Input desync advanced step 155 → 185.

**Root of the step-155 MISSING-CONSUME: getobj is a `for(;;)`, not a single read.**
C invent.c:1916-2069 — a letter naming no carried object plines "You don't have
that object." (invent.c:2059) and `continue`s (topline more() eats the ack key,
prompt re-renders); a quitchar `" \033\n\r"` cancels with Never_mind.
`getWornObjFromGetobj` (js/cmd.js) did ONE nhgetch and returned null, so 'W' then
'i' silently cancelled and C's six re-prompt/ack keys leaked to rhack. The same
loop already existed in the throw and read paths — **when a getobj-shaped prompt
desyncs, check whether that command's copy has the loop.**

**★ THE TRAP: a faithful fix can expose an upstream model gap that looks like a
regression.** objnam.c:1255-1261 takes `known` from `obj->known`, NOT `obj->dknown`;
js/cmd.js `_doinv_format_item` read `dknown ?? true`. Making it C-faithful
regressed 5 passing sessions (seed0070/0314/0900/1050/2600) — because
js/u_init.js's ini_inv approximated u_init.c:1212 (`if
(objects[otyp].oc_uses_known) obj->known = 1`) with a "WEAPON or ARMOR or
weptool" class allowlist, leaving WANDS at mksobj's known=0. With doname reading
dknown the wrong flag was invisible; reading the C field surfaced it as
"an uncursed wand of sleep" vs C's "a wand of sleep (0:6)". Fix was upstream
(read the generated `OC_USES_KNOWN` column, now exported from js/mklev.js), NOT
re-widening doname — Cardinal Rule 5, the coupled bug was real. See
[[feedback_structural_faithfulness_gate]].

**Subset-table class recurred again** ([[project_objects_h_subset_table_divergence_class]]):
js/cmd.js `ARMOR_OTYP_NAME` keyed otyps 109..120 with objects.h's HELM block while
the real column has dragon scale mail / scales there — 12 wrong names (the wished
yellow dragon scale mail listed as "orcish helm"). Replaced by a derivation from
the GENERATED js/armor_data.js. **Grep js/ for other hand-transcribed otyp→X
literals that a generated table already covers.**

Other landed fixes: doname's W_WEP arm says " (wielded)" for anything that isn't a
singular hand weapon (objnam.c:1561-1595) — a wielded cloak was 13 chars too long
and split a topline page; dowield now calls setuwep (wield.c:225) instead of
assigning u.uwep, so the displaced weapon loses W_WEP; '+' → dovspell; read's
getobj "[*]" bracket + read.c:557 silly-thing arm; the g/G/F prefix rejection
message (needed a new `ext_cmd_from_key` = cmd.c cmdbind_get in js/cmd_binds.js)
plus parse()'s topline clear on g/G; itemactions' missing 'T'/'W' arms.

**Frontier now = step 185 "You materialize on a different level!--More--"** — the
Ranger quest-home arrival (goto_level: "Home 1" botl, "You arrive in familiar
surroundings…", the whole quest map). Subsystem-scale, not a single fix.
Also still open before it: steps 51-53/151 botl+map lag = the
[[project_per_page_painted_frame_class]] / blocking-pline keystone (left alone
deliberately — [[project_claude_lane_blocking_pline_floor_coupling]]), and steps
166-168 row 22, the itemactions `statusClip` empirical tty model (no win/tty
source in nethack-c, so it can only be fitted from recorded screens).

**Capture gap:** `auto-replay-sweep --filter` reports `empty_corpus` for doname,
dowield, doread, itemactions, armoroff and has no records at all for ini_inv /
u_init — none of this chain was gateable by the per-fn sweep.
