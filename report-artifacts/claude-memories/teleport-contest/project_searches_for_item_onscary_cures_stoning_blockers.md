---
name: project_searches_for_item_onscary_cures_stoning_blockers
description: searches_for_item port faithful (422/490 green); blocked by onscary + cures_stoning unported-function calls the corpus reaches
metadata: 
  node_type: memory
  type: project
  originSessionId: f3b7e910-17c1-45bf-bbeb-d4f942e14e3b
---

WS5 claude-lane port of `searches_for_item` (muse.c:2704 → js/makemon.js). Port
is FAITHFUL and correct: 422/490 capture records GREEN. The 68 divergences are
NOT port bugs — they are two unported-function calls that the corpus reaches and
that cannot be resolved in a one-function port or faked (anti-cheat):

- **onscary** (54 recs): the very first branch calls `onscary(ox,oy,mon)` when
  the obj is on the floor at the monster's tile (`where==OBJ_FLOOR && ox==mx &&
  oy==my` — ALL records have where=OBJ_FLOOR). onscary (monmove.c:242) is a
  throwing stub in makemon.js; it's a level-state blind oracle (sengr_at
  Elbereth, sobj_at scare-scroll, altar tile, inhishop/inhistemple). Its return
  provably never changes searches_for_item's return on this corpus (all 54 →
  FALSE regardless), but C calls it so a faithful port must too.
- **cures_stoning** (14 recs): CORPSE(265) branch calls
  `!resists_ston(mon) && cures_stoning(mon,obj,FALSE)`. All 22 CORPSE monsters
  are non-stone-resistant (mresists|mextrinsics|mintrinsics & MR_STONE==0) and
  lack W_ARMG gloves, so cures_stoning is evaluated. It is `calls_unported` in
  the packet, defined nowhere in js/ — charter mandates stubbing → throws. (8 of
  the 22 CORPSE recs throw at onscary first, leaving 14 at cures_stoning.)

**DECOMPOSED 2026-07-12** (branch decomp/searches_for_item-*, docs/DECOMP-searches_for_item.md):
registered a Gate-0 **`muse`** capture-adequacy entry (tools/lib/subsystem-instruments.mjs
+ muse CANARY in capture-adequacy-gate.mjs: RED onscary / GREEN searches_for_item,
monotonic RED→GREEN flip). `--fn searches_for_item`=ADEQUATE (clear to port),
`--fn onscary`=SUSPECT_BLIND (levl/level_tiles null). 3 serial leaf-first packets:
(1) harness-unpark-onscary (populate level_tiles) → (2) port-gen-onscary-001 →
(3) port-gen-searches_for_item-002 (co-ports staticfn cures_stoning, which has NO
capture — can't --wrap). onscary blindness = level_tiles (parked); engravings
side-channel is a secondary coverage_gap NOT needed here (all 54 onscary-branch recs
→ FALSE regardless, onscary rng=0, so searches_for_item just needs onscary LIVE).
Same shape as the level_tiles-null / unported-helper blind-oracle blockers
([[project_goodpos_level_tiles_blind_oracle]], [[project_monkilled_unported_helper_blocker]])
and the selvar decomp ([[project_capture_adequacy_gate_levl_class]]).

BUILD-SPECIFIC OTYP GOTCHA (this trimmed object set, NOT vanilla 3.7): potions
anchor POT_HEALING=307 → **POT_ACID=320, POT_OIL=321, POT_WATER=322**
(POT_CONFUSION=299, POT_BLINDNESS=300, POT_PARALYSIS=301, POT_SPEED=302,
POT_INVISIBILITY=305, POT_SLEEPING=314, POT_FULL_HEALING=315, POT_POLYMORPH=316).
CORPSE=265, EGG=266, TIN=296, FROST_HORN=250, FIRE_HORN=251, EXPENSIVE_CAMERA=229,
PICK_AXE=259, UNICORN_HORN=261, containers LARGE_BOX=214..BAG_OF_TRICKS=220,
AMULET_OF_LIFE_SAVING=202/REFLECTION=208/GUARDING=210. Vanilla objects.h parsing
is OFF (this build has CORPSE=265 not 271) — trust js/u_init.js + capture corpus,
NOT a fresh objects.h index count. makemon.js's muse-enum globals (CORPSE=19,
FROST_HORN=6, WAN_STRIKING=9, POT_ACID conflicts) are MUSE_* selectors, NOT otyps
— scope real otyps locally to avoid collisions.
