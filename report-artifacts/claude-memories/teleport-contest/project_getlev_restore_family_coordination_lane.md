---
name: project_getlev_restore_family_coordination_lane
description: getlev DECOMPOSED — restore.c deserializer family is capture-replay-blind (NHFILE byte stream uncaptured + wrong oracle class); routed to coordination lane
metadata: 
  node_type: memory
  type: project
  originSessionId: 478709d5-e019-4454-9e73-1668d0fb0472
---

`getlev` (restore.c:1038) exhausted 5 porter models against a STRUCTURALLY BLIND
oracle. Diagnosed 2026-07-18 (branch decomp/getlev-*, commit d6170c38).

**Root blocker:** the per-fn capture-replay sweep marshals `NHFILE *` only as scalar
header fields (nhfp_fd/nhfp_ftype/…); the save-file **byte stream** getlev deserializes
(dlvl, doors, rooms, traps, obj/mon chains, stairs) is in NO capture record → every
Sfi_* read stubs/throws → 12/12 records diverge. The sonnet candidate is FAITHFUL; the
oracle is blind. deepseek runs were infra-noop (js/restore.js absent → import fail).

**Why NOT recapture (wrong oracle CLASS, not schema-fixable):** even a byte-capture is
wrong — in the contest JS savelev↔JS getlev roundtrip INTERNALLY; the save file never
crosses the C/JS boundary. Parity = internal roundtrip + post-restore RNG/screen, NOT
byte-equality with C's wire format.

**Lever (generalizes to the whole restore.c/save.c family):** any level-file/save
deserializer whose input is the NHFILE stream is capture-replay-blind. `subsystem-decompose
--subsystem save_restore --c-files restore.c` → 16/17 no_records = capture-POOR =
**coordination lane** (invent.c/sp_lev.c pattern). Ported by `keystone-porter --subsystem
save_restore`; oracle = tools/subsystem-coordination-diff.mjs + the REVISIT half of
tools/level-transition-diff.mjs (already the getlev RNG-leaf ground truth — "in-memory
level save/restore, SEPARATE 9-session half", subsystem-instruments.mjs:1219).

**Deliverables:** docs/DECOMP-getlev.md; save_restore added to COORDINATED_TARGETS;
build-instrument-save_restore-coord-001.yaml (Gate-0 commission); leaf-first plan
subsystem-save_restore.plan.json (L0 leaves → restobj → restobjchn → restmonchn →
getlev/restgamestate; 18 prereq TUs); gap-ledger getlev entry → status=
rescoped-not-schema-fixable. Co-requisite: savelev (save.c) UNPORTED = the matched writer.

Related: [[project_getpos_input_blind_decomposed]] (input-blind class),
[[project_capture_effect_audit_blind_oracle_gate]], [[feedback_instruments_for_everything_goal]].
