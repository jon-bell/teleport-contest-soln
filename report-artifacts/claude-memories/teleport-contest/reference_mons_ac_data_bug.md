---
name: reference_mons_ac_data_bug
description: "MONS_AC monster armor-class table had 68 of 383 entries wrongly defaulted to 10 (a table-generator parse gap) — corrupts mon-vs-mon and hero combat hit/miss. Triplicated in js/dogmove.js + js/uhitm.js + js/trap.js. Regenerate ALL from monsters.h LVL(...,ac,...). Found 2026-06-04 via combat-diff."
metadata: 
  node_type: memory
  type: reference
  originSessionId: 756ed600-0001-498b-af2b-0c3414210972
---

**The `MONS_AC` JS data table (monster base armor class, indexed by PM number)
had 68 of 383 entries WRONGLY DEFAULTED TO 10** — a table-generator parse gap that
silently substituted `10` whenever it failed to read a monster's real AC. Affected
monsters include kitten (PM_KITTEN=32: should be 6, was 10), queen bee, little/large
dog, housecat, gold/silver dragon, ki-rin, Archon, the liches, etc. Found 2026-06-04
debugging seed0060 THROUGH [[reference... combat-diff]] (`tools/combat-diff.mjs`).

**Why it matters:** AC feeds the to-hit computation everywhere combat happens —
`tmp = find_mac(defender) + attacker.m_lev; strike = (tmp > rnd(20))`. A wrong AC
flips HIT↔MISS, diverging the entire downstream RNG. seed0060's first divergence
(leaf 2416) was exactly this: kitten AC 10 vs C's 6 made JS treat a newt's
return-attack as a HIT (rolled damage) where C MISSED (only the passive fired).
The "MISSING-PASSIVE" classification combat-diff first reported was a DOWNSTREAM
symptom — the real root was the AC datum. (Lesson: a combat divergence labeled
MISSING-PASSIVE / WRONG-DAMAGE may actually be a wrong AC/m_lev/MR DATA value
feeding the hit roll — check the data table before porting control flow.)

**The triplication trap:** `MONS_AC` is COPY-PASTED into THREE files —
`js/dogmove.js` (mon-vs-mon), `js/uhitm.js` (hero-hits-monster), `js/trap.js`
(thitu). All three had the identical 68-entry gap. Fixing one (cd22c7f fixed only
dogmove.js for seed0060) leaves the other two latent — they don't show a SCORED
regression only because no failing session's FIRST divergence currently lands in a
uhitm/trap AC read, but they WILL surface as upstream divergences get fixed. The
2026-06-04 follow-up syncs all three (regenerated identically from the authoritative
source). **If you touch MONS_AC, fix all 3 copies + keep them byte-identical.**

**Authoritative source / how to regenerate:** the `ac` field of `LVL(lvl, mov, ac,
mr, aln)` in every active `MON(...)` in `nethack-c/include/monsters.h`, parsed
PREPROCESSOR-AWARE (exclude `#if 0` blocks and CHARON; 383 active entries; the count
must equal NUMMONS and PM_KITTEN must land at index 32). The generator that produced
the gap should itself be fixed (grep the build/codegen for where MONS_AC is emitted)
so the gap can't recur — and ideally de-duplicate to ONE shared table the 3 files
import. Other LVL-derived tables (m_lev/MONS_MMOVE, MR/MONS_MR, MON_MCOLOR) may have
the SAME parse-gap class — audit them with the same combat-diff / object-layout-diff
ground truth.
