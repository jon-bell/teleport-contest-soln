---
name: project_decomp_u_init_inventory_attrs_staticfn_coordination
description: "u_init_inventory_attrs decomp verdict — capture-poor staticfn missing-callee cluster, route to coordination lane, don't re-mint per-fn packet"
metadata: 
  node_type: memory
  type: project
  originSessionId: 22d65fd6-c972-4b3b-8a8c-6072ac60276b
---

**u_init_inventory_attrs DECOMPOSED (2026-07-21, branch decomp/u_init_inventory_attrs-*).**
Apex of the char inventory+attribute-init tree (u_init.c:1369). Own body draws 0 rng but
captured tape = **61 values** = product of the whole subtree. 5-model exhaustion
(deepseek 62/62 diverged, glm RED_DIVERGED, export_missing on main) is **STRUCTURAL, not
weak port**: 10/11 unported callees (u_init_role/u_init_race/ini_inv/u_init_carry_attr_boost/
ini_inv_mkobj_filter/knows_object…) are `staticfn` → **UNWRAPPABLE by --wrap recorder** →
0 captures (subsystem-decompose: 10 no-capture). Per-fn replay sweep gates the apex
all-or-nothing with NO monotonic per-callee attribution.

**Why:** same class as thrwmu/do_play_instrument (staticfn-unwrappable capture-poor). The
`chargen` instrument does NOT cover this — it's bounded at the o_init boundary; u_init_inventory_attrs
is downstream bestowal. Wiring smell: js already reproduces the tape via bespoke
`consumeUInitInventoryAttrsRng` shadow wired into fastforward (output-parity-wrong-reason,
TOOLING_PHILOSOPHY #8) — apex is export_missing.

**How to apply:** DON'T re-mint port-u_init_inventory_attrs.yaml as a per-fn replay packet
(RETIRED/git-rm'd). Route to COORDINATION lane: `keystone-porter --subsystem uinit` (plan
tasks/generated/plans/subsystem-uinit.plan.json, leaf-first). Oracle = added `uinit` to
COORDINATED_TARGETS (subsystem-coordination-diff.mjs = monotonic matchedCalls). Prereq =
build-instrument-uinit-coordination-001 (recorder rebuild COORDSEQ_SUBSYSTEM=uinit +
coordseq-assemble → C corpus; currently vacuous totalCalls=0 until rebuilt). Keystone must
EXPORT u_init_inventory_attrs from js/u_init.js so the loader can wrap it. No green
SUBSYSTEM_INSTRUMENTS['uinit'] until canary-clean. NO gap-ledger entry filed (staticfns
unfixable by recapture — would mis-route to harness-unpark). See
[[index_decomposed_diagnoses]], [[project_decomp_thrwmu_missing_callee_capture_poor_coordination]].
