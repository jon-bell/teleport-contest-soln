---
name: project_mkobj_at_downstream_capture_gaps
description: "mkobj_at packet already ported & faithful; residual 11/500 divergences are 3 downstream capture-state gaps in mksobj_init/mkobj_erosions, not in mkobj_at."
metadata: 
  node_type: memory
  type: project
  originSessionId: 02157d69-0aa8-42af-b183-8a774ceedebf
---

port-gen-mkobj_at-001 (js/mklev.js `mkobj_at`) is a faithful 3-line delegation
(`mkobj` + `place_object` + return) and is ALREADY in-tree. The sweep is RED
only from 11/500 downstream divergences in already-ported helpers — none in
mkobj_at. Verified via RNG-log trace (rng.enableRngLog on the replay bridge):

- **8 recs — SLIME_MOLD (otyp 285) spe exp=1 got=0.** mksobj_init reads
  `svc.context.current_fruit` (default 1 at game start). NOT captured →
  `game.svc?.context?.current_fruit ?? 0` = 0. blocker: state_not_captured:current_fruit.
- **2 recs — WAN_NOTHING (otyp 416) spe exp=13 got=6.** `objects[WAN_NOTHING].oc_dir`
  is RANDOMIZED at game init (o_init.c:234 `rn2(2) ? NODIR : IMMEDIATE`; see
  js/o_init.js `_wan_nothing_oc_dir`/`isWanNothingNodir`). NODIR→rn1(5,11)=13,
  IMMEDIATE→rn1(5,4)=6. Runtime oc_dir not captured; mksobj_init WAND branch also
  uses a static range `otyp>=WAN_LIGHT && <=WAN_STASIS` that excludes 416 anyway.
  blocker: state_not_captured:objects[WAN_NOTHING].oc_dir.
- **1 rec — iron armor (otyp 156) oeroded2 exp=1 got=0.** `may_generate_eroded`
  gates on `(svm.moves<=1 && !game.in_mklev)`. Neither svm.moves NOR in_mklev is
  captured → gate returns false → JS skips all mkobj_erosions RNG (traced: JS pops
  9 tape values, C pops 14; the missing 5 = rn2(100),rn2(80),rn2(80),rn2(9),rn2(1000)).
  C created the obj with moves>1 so erosion ran. blocker: state_not_captured:svm.moves|in_mklev.

Confirmed: 0/500 records carry svm.moves, in_mklev, current_fruit, or oc_dir.
No faithful edit to mkobj_at (or mksobj_init) closes these; hardcoding the C
defaults would be oracle-fitting (anti-cheat reject). Correct outcome = STOPPED →
harness recapture task to add these 3 fields to the capture schema. Same family as
[[project_objcreation_campaign_landed]] and the many level_tiles/side-channel gaps.

**DECOMPOSED & MECHANIZED 2026-07-10 (branch decomp/mkobj_at-*, docs/DECOMP-mkobj_at.md).**
Root machine bug: capture-adequacy-gate falsely read mkobj_at ADEQUATE→porter
(scanned only the 3-line wrapper body; args never collide) → 5 models burned.
FIX: extended tools/equiv-test/capture-adequacy-gate.mjs with CLOSURE_SCAN +
CLOSURE_CHANNELS (scans the mkobj→mksobj→mksobj_init/mkobj_erosions/may_generate_eroded
callee closure, ONLY for registered thin wrappers so blast radius = mkobj_at/mksobj_at).
Now `--fn mkobj_at` = SUSPECT_BLIND exit 1; new self-validating `mkobj` canary
(mkobj_at RED, weight/splitobj GREEN, monotonic flip). NB: `mkobj` SUBSYSTEM_INSTRUMENTS
key already exists (obj-creation-order-diff.mjs, per-session) — did NOT add a dup.
Packets: harness-unpark-mkobj_at-channels.yaml (schema_add leaf: add svc_current_fruit
+ oc_dir_runtime + svm_moves/in_mklev, rebuild, recapture) → verify-mkobj_at-green.yaml
(no-port close). port-mkobj_at.yaml PARKED (blocked_on_capture). Gap-ledger entry filed.
Lane = harness recapture. DO NOT re-dispatch a porter until adequacy-gate exit 0.
