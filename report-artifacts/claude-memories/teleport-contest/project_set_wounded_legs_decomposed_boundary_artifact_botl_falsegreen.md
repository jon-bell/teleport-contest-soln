---
name: project_set_wounded_legs_decomposed_boundary_artifact_botl_falsegreen
description: set_wounded_legs DECOMPOSED — void write-set blind oracle; NEW lever = state_after_diff populated ONLY by display.botl (boundary artifact) makes generic capture-adequacy-gate FALSE-GREEN (channels_required:0)
metadata: 
  node_type: memory
  type: project
  originSessionId: 5e2b1fa5-f7a1-4e86-ada8-9c64a4d09fc3
---

`set_wounded_legs` (do.c:2451) exhausted all 5 models. Root = WEAK/BLIND ORACLE, not a port bug.

Void, RNG-free fn. Its whole write-set — `u.atemp.a[A_DEX]` (ATEMP(A_DEX)--), `uprops[WOUNDED_LEGS=26].intrinsic` (set_itimeout), `.extrinsic` (EWounded_legs |= side) — is ABSENT from `state_after_diff`. Captured diff carries ONLY `display.botl` (SET_BOTL boundary artifact) on 3/5 recs, `[]` on 2/5. Proof: rec3 before uprops[26]={i:0,e:0} → intr 0→70/extr 0→131072/A_DEX-- but after_diff=[]; rec4 {i:70,e:131072} → extr →393216 but after_diff=[]. A `SET_BOTL()`-only stub passes all 5.

**NEW LEVER:** a `state_after_diff` whose ONLY populated channel is a **boundary artifact** (`display.botl`/`botlx`/`time_botl`) FALSE-GREENS the generic `capture-adequacy-gate.mjs --fn <fn>` → `{verdict:ADEQUATE, blind:false, channels_required:0}` (it has no per-fn write-set model, sees a non-empty diff on majority of recs). This is the class rescope-lane mis-labels `TRUE_RESIDUE` ("oracle non-weak, E1–E3 fell through"). When a void fn's ladder exhausts → check whether after_diff is boundary-artifact-only before believing "hard residue".

**Fix = recapture, not porter.** Callees ALL already ported (set_itimeout js/potion.js:1186, encumber_msg js/do_wear.js:1416, ATEMP/getAtemp js/attrib.js) — packet's `calls_unported:[set_itimeout]` STALE, NOT a missing-callee cluster.

Deliverables (branch decomp/set_wounded_legs, commit 21cd3c6d):
- `tools/equiv-test/set-wounded-legs-oracle-adequacy.mjs` — bespoke gate (computes expected semantic mutations from before uprops[26]+args, RED if after_diff has 0 semantic channels). Validated RED 5/5. Standalone, NOT a SUBSYSTEM_INSTRUMENTS green entry (o_on precedent).
- gap-ledger entry (state_not_captured) naming 3 after-channels: u.atemp.a[], uprops[26].intrinsic/.extrinsic.
- `harness-set_wounded_legs-recapture` (harness-unpark) → `port-set_wounded_legs-002` (blocked_until_gate_green). Lane = PACKET gated behind one recapture.

Sibling void-write-set blind oracles: [[project_set_mimic_sym_decomposed_doubly_blind_makemon_gate0]], [[project_mon_break_armor_decomposed_blind_oracle_coverage_observability]], [[project_dowear_decomposed_boundary_artifact_botl_uac_and_oc_delay_table]].
