---
name: project_use_pole_decomposed_rngfree_outer_callee_partition
description: "use_pole DECOMPOSED — RNG-free outer fn over mixed callees; partition gate grounded on inventory.rng_consuming===false lets fleet land the 65/66 core, defer the 1 combat record"
metadata: 
  node_type: memory
  type: project
  originSessionId: a133fd73-5ac6-44da-a05f-40f6681d0a7d
---

`use_pole` (apply.c `#a` polearm) failed 5 porter attempts; both Claude runs were
`records_run=66 records_diverged=1` — **model-independent ⇒ structural, not model-quality**.

**Root:** `MISSING_CALLEE_CLUSTER + WEAK_ORACLE`. `use_pole.rng_consuming===false`
(zero direct RNG) ⇒ any RNG draw in a record comes from a callee. Corpus = 65 records
`rng_consumed:[]` (CORE, portable now) + 1 record idx45 `[5,4,2,15]` (combat path
`attack_checks→overexertion→gethungry`, callees stubbed-to-throw ⇒ can't replay ⇒ sweep
marks whole packet RED). The port was correct on 65/66; the ORACLE couldn't tell
"correct-modulo-callee" from "buggy".

**Instrument:** `tools/equiv-test/use-pole-callee-partition.mjs` (registered `use-pole-polearm`
in subsystem-instruments). Grounded predicate `rng_consumed.length>0 ⇔ callee-blocked`.
`--check` runs sweep w/ `DIAG_ALL_DIVERGENCES`, asserts `diverged ⊆ BLOCKED`, monotonic
`core_green/core_total`. `--selftest` = no-port canary (green now). Gate-0 PASS.

**Decomp (packet lane):** Packet A `port-use_pole` = use_pole **+ folded** pure every-path
helpers `calc_pole_range`+`find_poleable_mon` (NO own capture ⇒ can't be standalone routable
packets ⇒ fold in, validated transitively), stub combat callees, gate = partition `--check`
core_green==65 → **lands 65/66 NOW, record 45 deferred**. Callee packets unblock record 45:
`port-overexert_hp`(21rec,leaf) → `port-overexertion`(32rec) + `port-attack_checks`(185rec,
js/uhitm.js). thitmonst=0 captures→fuzz-steering (record 45 only shows hunger decrement ⇒
thitmonst not even reached). NOT a capture gap — no harness-infra-gaps entry.

**Generalizable:** RNG-free outer fn over mixed RNG-free/RNG-consuming callees is a recurring
class (cf [[project_use_defensive_decomposed_missing_callee_stub_miscount]],
[[project_spitmu_decomposed_delegator_over_stubbed_rng_callee]]). The partition predicate
grounded on `inventory.rng_consuming===false` deserves promotion from this one-off gate to a
parameterized fleet `callee-partition` tool.

**Why:** 5-attempt-RED packet was un-landable purely because the sweep can't defer a
callee-blocked record. **How to apply:** when a records-run porter attempt is model-independently
stuck at N-1/N green and the diverging records are exactly the rng>0 ones on an rng-free outer
fn, build a partition gate + defer, don't retry the porter.
