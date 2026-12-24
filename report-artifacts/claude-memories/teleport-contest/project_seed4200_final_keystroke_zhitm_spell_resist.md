---
name: project_seed4200_final_keystroke_zhitm_spell_resist
description: "seed4200 final-link packet MIS-SCOPED — real step-868 blocker is a hero-spell resist() skip in js/zap.js, not allmain/display paging"
metadata: 
  node_type: memory
  type: project
  originSessionId: 25cb04c9-7bb5-471f-afe3-d38bc43f450f
---

**SUPERSEDED 2026-07-20: the resist() fix below IS LANDED on main** (link-1
3771524f; js/zap.js:1521-1524 carries C's `type<10 ? WAND_CLASS : '\0'` branch).
Do NOT re-mint it — a stale-memory re-mint (port-zap-buzz-spell-resist-alev-001)
burned 2 cheap rungs on a semantic no-op before being caught. The REMAINING
seed4200 BOTL-HP divergence (C 114/101/78/48/1 vs JS 107/81/58/19/-9, RNG tape
COMPLETE 16881/16881) is a DIFFERENT root: same rolls, diverging damage
arithmetic (value-use bug, un-diagnosed). Verify against main before minting
from this file.

Packet `port-seed4200-final-keystroke-001` (target js/allmain.js, fallback
display.js/cmd.js; "closest flip on the board", mk 868, leaf 16370) is
**mis-scoped**. Its premise ("expect a paging/yn link, leaf clean through 16370")
is FALSE. `first-divergence seed4200-wizard-sorcerer-chaos` shows a genuine
**RNG-value** divergence AT leaf 16370, turn 317, key "l", in **monster ray combat**:

- C (raw session trace): `... zhitm d(16,6)=60 → zhitm rn2(3)=2 → resist(zap.c:6134) rn2(129)=114 → xkilled(mon.c:3574) rn2(6)=3 ...`
- JS: matches through zhitm rn2(3)=2, then **SKIPS resist()** and jumps straight to `xkilled` rn2(6)=0 (js/uhitm.js:987 treasure drop).

**Root cause (js/zap.js `_buzz_hit_monster`, ~line 1470):**
```js
const oclass_alev = (type < 10 /* ZT_SPELL(0) */) ? WAND_CLASS_ALEV : null;
if (oclass_alev !== null) { if (resist_mon(mon, oclass_alev)) tmp = Math.trunc(tmp/2); }
```
For a hero-cast SPELL (type>=10) this sets `oclass_alev=null` → resist() is
never called. C's zap.c:4382-4384 ALWAYS calls `resist(mon, type<ZT_SPELL(0)?WAND_CLASS:'\0', 0, NOTELL)`;
for the spell case oclass='\0' → resist() alev = **u.ulevel**. Verified: hero
Xp:30, monster m_lev=1 → `rn2(100 + 30 - 1) = rn2(129)`. Exact match.

**Fix (spec-injected, ~1 line):** in `_buzz_hit_monster`, for type>=10 pass
`alev = game.u.ulevel` to `resist_mon` instead of null (C default/spell branch,
zap.c:6118-6127). `resist_mon` already exists and is correct; only the caller's
null-out is wrong. dlev clamp already faithful (m_lev=1 not <1).

**RE-CONFIRMED 2026-07-19 (port-seed4200-botl-pickupfreeze-002, the 4th mis-scoped
re-mint — target js/display.js `bot` BOTL-freeze).** render-step-diff seed4200 =
737/869; gate wants ≥770 (+33). Full mismatch dump: 10 early TOPLINE (281–527),
12 BOTL, 110 MAP-GLYPH (757–868). The "33 BOTL-Burdened frames" premise is FALSE —
only 12 BOTL frames exist (+12 → 749 < 770, arithmetically impossible via BOTL).
And the BOTL frames are **HP value-divergences**, NOT encumbrance-freeze: steps
638/676/713/756/763 → C HP 114/101/78/48/**1** vs JS 107/81/58/19/**-9** (JS hero
DIES step 763, C survives) — enc word "Stressed" MATCHES. This is the resist()-skip
combat cascade: JS unresisted → extra damage → hero dies → 110-frame MAP-GLYPH state
blow-up (757–868). First render divergence is step 281 spellbook read/ID (velvet vs
"of light", read.js), a separate upstream bug; step 350/562 enc word (Burdened vs
Stressed) = weight.js overcount. The prior claude "JS-Burdened-is-correct-C-stale"
diagnosis was WRONG (looked only at step 350). NO display.js edit possible without
oracle-fitting live HP. STOPPED. Real fix stays the zap.js resist packet below.

**Doctrine call:** did NOT edit — zap.js is OUTSIDE the packet's declared scope
(allmain/display/cmd), and this is a NEW divergence class (hero-spell combat, not
tail paging). The 5-round fleet ladder was exhausted only against allmain paging,
never zap.js. Per WHO-PORTS: mint a correctly-scoped **js/zap.js** packet and route
it through the cheap fleet — the fix is small enough for deepseek/glm with this spec
injected. Flipping seed4200 (→ floor 37) still also needs step/screen parity after
mk=869; verify with the single-session gate after the zap.js fix lands.
