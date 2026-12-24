---
name: project_mksobj_migr_to_species_decomposed_missing_callee_blind_migrating_objs
description: "mksobj_migr_to_species 5-model exhaustion = COMPOUND missing-callee (add_to_migration throwing stub, stale inventory) + blind oracle (migrating_objs side-channel uncaptured => 440/500 un-greenable ceiling); NOT a port"
metadata: 
  node_type: memory
  type: project
  originSessionId: fd34d76c-36ae-49ba-ab4b-8d4d414c6482
---

`mksobj_migr_to_species` (mkobj.c:253) exhausted all 5 models (opus/sonnet/deepseek-pro 500/500; one deepseek-pro **440/500**; glm 0) with NO js port defect. Decomposed 2026-07-18 on branch decomp/mksobj_migr_to_species-*.

**Compound root (both outside js/mksobj_migr_to_species):**
1. **MISSING CALLEE** — `js/dokick.js add_to_migration` is a throwing stub, though c-function-inventory says `port_status: live` (export exists, body throws — the recurring STALE-INVENTORY trap). Faithful caller transliterations throw 500/500. Sibling of [[project_mtele_trap_decomposed_missing_callee_cluster]], [[project_dmonsfree_dealloc_monst_throwing_stub_false_green]].
2. **BLIND ORACLE** — even wired to a faithful add_to_migration, only 60/500 records green. The caller oracle rests on `state_after_diff={context.ident,migrating_objs.count}` (struct obj* return SKIPPED). `migrating_objs.count` is the ABSOLUTE post-count `preCount+1`, but the pre-existing `gm.migrating_objs` OBJ_MIGRATING chain is **not captured** → loadGameFromMapstate starts empty → port bumps 0→1, C is preCount+1. The 440 records with state_before count 1..14 are un-greenable (== the deepseek 440 attempt). **Seeding the chain to preCount flips all 500 GREEN.** The consumer `seedMigratingObjsFromCapture` (replay-core.mjs:436) already exists — only recorder EMISSION is missing.

**LEVER:** a migration/chain-mover fn stuck at K/N where the RED records are exactly those with `state_before <chain>.count > 0` ⇒ run `node tools/equiv-test/mksobj-migr-oracle-adequacy.mjs` (verdict CALLEE_STUB/BLIND_ORACLE, ORACLE CEILING = records needing the side-channel). Ceiling>0 with redEmpty==0 ⇒ recapture the chain side-channel, NOT re-attempt. Also always grep declared-live callee js bodies for `not yet ported` before trusting `calls_ported`.

**Instrument:** tools/equiv-test/mksobj-migr-oracle-adequacy.mjs (registered SUBSYSTEM_INSTRUMENTS.obj_migration; --self-check PASSes, RED→GREEN seed-flip validated). Gap-ledger: harness-infra-gaps `side_channel_not_captured:migrating_objs`.

**Sub-packets (leaf-first):** port-add_to_migration-001 (leaf, GREENABLE NOW — its 39-rec corpus is all empty-chain) → harness-migrating_objs-sidechannel-002 (capture fix, harness-unpark) → port-mksobj_migr_to_species-003 (re-scoped caller, predispatch-gated on adequacy greenable_now===500). Original port-gen-mksobj_migr_to_species-001 HELD/superseded. Sibling of [[project_null_front_loaded_corpus_blind_oracle]], [[project_getnow_decomposed_stale_datetime_blind_oracle]].
