---
name: project_spitmu_decomposed_delegator_over_stubbed_rng_callee
description: spitmu DECOMPOSED — 1-line delegator whose ONLY capture encloses a lying constant-return-stub RNG callee (spitmm); NEW distinction 0-byte capture=coverage gap→harness_change recapture NOT harness-infra-gaps.json ledger
metadata: 
  node_type: memory
  type: project
  originSessionId: c78e65d9-7477-409d-8eeb-3e9ed4158326
---

`spitmu` (mthrowu.c:1266) DECOMPOSED (2026-07-19, decomp lane, branch decomp/spitmu-*).
5 models failed (deepseek-flash/pro, glm, sonnet, opus) because the packet is a
**missing-callee cluster masked by a LYING INVENTORY** — same class as [[project_mtele_trap_decomposed_missing_callee_cluster]], [[project_monkilled_decomposed_missing_callee_cluster]], [[project_meatmetal_decomposed_missing_callee_cluster]].

**The shape (new sub-lever):** `spitmu(mtmp,mattk){ return spitmm(mtmp,mattk,&gy.youmonst); }`
— rng_calls_count:0, a pure 1-line delegator. Its callee `spitmm` is a CONSTANT-RETURN
STUB `function spitmm(){ return M_ATTK_MISS; }` (js/dogmove.js:3177) that the inventory's
`calls_ported` FALSELY listed as ported (the heuristic sees a JS fn *named* spitmm). `m_throw`
(the projectile engine spitmm needs) is ABSENT from js/ entirely. Quantified proof from the
enclosing capture: spitmu.jsonl 347 recs → 258 consume 0 RNG (stub coincidentally GREEN),
89 consume RNG (26 HIT need m_throw, ~63 venom-miss need obfree) = exactly the 77-89
divergence the porters hit.

**Lever = the delegator's own capture is the oracle for its empty-capture callees.**
spitmm.jsonl / ohitmon.jsonl = **0 bytes**, m_throw/drop_throw = **no file**. But spitmu.jsonl
(347) fully ENCLOSES the chain's RNG, so `auto-replay-sweep --filter spitmu` (recordsDiverged
89→0) is the monotonic end-to-end oracle. Gate-0 already satisfied: mthrowu.c ∈ `combat`
subsystem (tools/combat-diff.mjs) — do NOT build a new Gate-0 or register a fake spitmu entry.

**NEW operational distinction:** a 0-byte / no-file capture is a **coverage/unwrapped gap**,
NOT a schema gap — it does NOT belong in tasks/generated/harness-infra-gaps.json (that ledger's
own note excludes coverage gaps). Route it to a `type: harness_change` recapture packet
(wrap+recapture, gated by capture-determinism-check --fn X RED→GREEN), exactly like
[[project_dmonsfree_dealloc_monst_throwing_stub_false_green]]'s harness-dmonsfree-recapture.

**Deliverables:** docs/DECOMP-spitmu.md; harness-spitmu-cluster-recapture.yaml (leaf); leaf-first
packets obfree(portable now, 446 recs)→drop_throw/ohitmon→m_throw→spitmm→spitmu-002(re-scoped
root); retired mis-scoped port-spitmu-001. **Lane=packet.** WS-I self-checks that mattered:
lane-coverage-audit FAILS on recapture-blocked packets (0 records) → must add them to
tools/fleet/lane-coverage-allowlist.json `parked` map (the sanctioned park mechanism).
