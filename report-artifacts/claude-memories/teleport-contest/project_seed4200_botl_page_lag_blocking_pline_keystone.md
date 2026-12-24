---
name: project_seed4200_botl_page_lag_blocking_pline_keystone
description: "seed4200 mhitu BOTL page-lag packet is MIS-SCOPED as a display-snapshot extension — the real fix is C blocking-pline / deferred-mdamageu interleave, a keystone-scale async restructure of the sync movemon path"
metadata: 
  node_type: memory
  type: project
  originSessionId: e851f412-3dfc-49a4-82d8-c6c910e93a9a
---

seed4200-wizard-sorcerer-chaos, packet `port-seed4200-mhitu-botl-page-lag-001`
(target >= 755 matchedRenderScreens, baseline 746). Ladder-exhausted claude-lane
escalation verdict (2026-07-20): **the page-lag piece is NOT a display-freeze
snapshot extension — it requires C's blocking-pline semantics, which the JS
synchronous movemon architecture cannot reproduce without an async keystone
restructure.** Supersedes the packet's premise (memory
[[project_seed4200_hp_damage_boundary_pacing_evidence]]).

**The 13 exclusive-BOTL frames:** 2 are ENCUMBRANCE (step 350 JS"Burdened"/C none;
step 562 JS"Stressed"/C"Burdened") — a `near_capacity()` timing bug in weight.js,
OUT of packet scope (target files are display.js/mhitu.js only), unrelated to HP.
The other 11 (638,676,713,756,763,778,780,782,783,784,786) are the HP page-lag.
Need +9 of these 11 → 755.

**Ground truth from the C RNG trace (steps 636-639, ettin mummy 2-attack volley):**
per attack N, C order inside hitmu is: hitmsg pline "hits!" → mhitm_adtyping →
mhitm_knockback (pline "knocks back") → **mdamageu (applies HP, sets botl)** →
loop `if (disp.botl) bot()` @ mhitu.c:935. Crucially C's `pline()` is BLOCKING:
each topline overflow calls more() INLINE and waits for the dismiss key, THEN
returns. So `^botl[mdamageu]` for attack N executes only AFTER attack N's hitmsg
(and its more) AND after the knockback pline (and ITS more) are dismissed. Trace
proof: attack1 hitmsg+d(2,6)=4 in step 636, but attack1 `^botl[mdamageu]` in step
637; attack2 d(2,6)=7 in step 637, but attack2 `^botl[mdamageu]` in step 639 —
each damage application lags its own hit message by one-or-two --More-- dismissals.
That deferral is why the botl at each --More-- shows the running (not final) HP.

**Why display-snapshot can't do it (empirically falsified two candidate rules):**
- "HP = after last hit whose msg is on the page": fails E-cluster p637 ("hits!
  hits again!" shows 114 = after h1 only, NOT h2).
- "HP = after attacks whose last-msg ends < page-end offset": fits cluster E
  (636/637/638/639 all match) but FAILS cluster F p676 ("...runes. hits!" shows
  101 = after h1, rule predicts 107). The two clusters need OPPOSITE answers for a
  same-shaped page because the distinguisher is whether the overflow-trigger is a
  NEW attack's hitmsg (damage applied) vs the SAME attack's knockback pline
  (damage NOT yet applied) — an INTERNAL hitmu ordering fact a topline-length
  heuristic cannot see. Any snapshot rule that green-fits one cluster red-breaks
  the other → it would be overfit, not faithful (anti-scaffold/faithfulness reject).

**Architecture blocker:** js/dochug.js `dochug`, js/fastforward.js
`ff_movemon_phase`/`ff_movemon_one_pass`, js/mhitu.js `mattacku`/`hitmu_je` are ALL
synchronous; plines accumulate into `g._pending_message` and page only at the async
`flush_screen`. So by paging time ALL volley damage is already applied (eager). To
match C, the volley plines must block (await more()) with mdamageu deferred to after
each block — an async conversion cascading dochug→movemon→moveloop. Large blast
radius, high risk to the 746 render baseline + RNG/keystroke gates. This is a
KEYSTONE (needs its instrument: a per-mdamageu-vs-topline-offset schedule diff that
mechanizes "which page shows which HP"), NOT a packet. Do NOT re-mint as a
display packet.

**LANDED this session (faithful, non-regressing, gate still RED at 746):** the
botl HP=0 display floor + 9999 caps — js/display.js `_statusLine2`, porting
botl.c:140-146 (`if (hp < 0) hp = 0; min(hp,9999)`, Upolyd-aware, Pw capped).
Clears 0 exclusive frames alone (all negative-HP frames also carry map-glyph
diffs) but is correct C and should be cherry-picked into the fleet. Verified:
matchedRenderScreens 746 held, render canaries (seed0016/0300/0100) + paging
canary GREEN.

Related: [[project_seed4200_read_topline_005_misscoped_tty_artifact]],
[[project_seed4200_final_keystroke_zhitm_spell_resist]],
[[project_wrap_paging_pline_paged_spec]], [[project_paging_model_wrap_dimension]].
