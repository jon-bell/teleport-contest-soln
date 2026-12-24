---
name: project_levelgen_cascade_mkroom_gate0
description: "2026-06-05: the DOMINANT failing cluster (17/38) is hero-position-cascade that traces UPSTREAM to level-generation divergence, not the movement engine. mkroom.c is the Gate-0 gap blocking the highest-leverage unlock — build that instrument first."
metadata: 
  node_type: memory
  type: project
  originSessionId: 601cba5a-36ed-4ff4-9696-86dd4cac2234
---

Authoritative `tools/first-divergence.mjs` root-class scan of all 38 failing
sessions (commit 4ff9288, 26/64 PASS, 2026-06-05). Tally:
HERO-POSITION-CASCADE **17** (dominant), UNKNOWN 7, MISSING-COMMAND 6,
SAME-FN-WRONG-ARG 5, UNPORTED-FEATURE 2, screen-only 1 (seed0014 --More--).

**Key reinterpretation (don't be fooled):** "HERO-POSITION-CASCADE" labels make
this look like a movement/umovement-engine problem. It is NOT (mostly). Verified
on seed0370 via `tools/hero-trajectory-diff.mjs`: the hero drift is **+63 in x**
(C col 7 vs JS col 70) — that is a *different hero placement*, i.e. an **upstream
LEVEL-GENERATION divergence**, not a ±1 movement miscount. seed0370's RNG
first-divergence is `rn2(3)@getbones(bones.c:643)` — called during level creation.
So the monster/pet RNG sites (monmove.js:83, dogmove.js, uhitm.js:348) where the
divergence is *reported* are cascades; the monster reads a wrong hero square
because the LEVEL (and hero placement) was generated differently. Tight shared
sub-cluster: seed0367/0369/0370/0372 drift at the identical turn2/step50/key'.'.

**The Gate-0 gap (now CLOSED):** `mkroom.c` was Gate-0 FAIL; built
`tools/mkroom-diff.mjs` (room-creation/somex/somey leaf-for-leaf instrument),
registered subsystem `mkroom`, canaries seed8000/0012/0001 at 0 divergence,
landed on main commit **0e22371** (2026-06-05).

**WHAT THE INSTRUMENT REVEALED (a negative result — the hypothesis was WRONG):**
mkroom-diff across the cluster shows the 17-session cascade is **NOT in room
placement**. Most (seed0370/0367/0369/0372/0363/0361/0362/0365/0003/0005) are
**PRE-ROOMGEN** (first divergence is before/outside a room-gen window — at the
level-ENTRY sequence, getbones-adjacent / descend-upstream), and seed2500/0600 are
**PAST-ROOMGEN** (room-gen fully matched; divergence downstream/per-turn). Only
**seed2600** has a genuine in-room WRONG-PLACEMENT divergence (C somex(mkroom.c:669)
rn2(8) vs JS rnd_rect(rect.js:59) rn2(4) at room event #9). So mkroom unlocked
**1 clean target (seed2600), not 17** — but it RULED OUT room-gen as the cluster
root, refocusing the cluster onto the level-entry/descend-upstream sequence
([[project_goto_level_campaign]]: "the 12 other descend sessions diverge UPSTREAM
first") and the per-turn engine. getbones itself is correctly ported (verified via
bones-load-diff: JS event #0 matches; JS just never reaches C's LATER
level-transition getbones calls because it diverged earlier in game flow).

**How to apply (next cycle, in order):**
1. **build_instrument:mkroom** (HARNESS role) — per the Gate-0 rule this MUST come
   before any porter touches mkroom; do NOT spawn a porter into mkroom (Gate-0 FAIL
   = mis-scoped). Model it on the existing level-gen instruments (level-transition-diff,
   obj-creation-order-diff, c-turn-spec). [[project_goto_level_campaign]] is the
   adjacent level-gen infra.
2. Then port the somex/room-placement structural divergence (seed2600 entry).
3. In parallel (different files, Gate-0 mkobj PASS via obj-creation-order-diff):
   the SAME-FN-WRONG-ARG level-gen bugs — seed0430 themeroom corpse-timeout
   (IN FLIGHT this pass), seed0209 mklev.js:2946 (C rn2(38) vs JS rn2(8)). These
   are clean, localized, porter-friendly.
4. getbones(bones.c:643) is a recurring level-gen first-div (seed0370 etc.) — bones
   file load decision during descent; was on the bug board.

Methodology lesson reinforced: [[reference_cascade_root_false_positives]] +
[[project_count_prefix_quest_cluster]] — verify roots against the SCORED js/ via
first-divergence/hero-trajectory, never static tools or src/. Full clustering map
is in tools/dashboard/state.json (authoritative_root_clustering_38_failing).
