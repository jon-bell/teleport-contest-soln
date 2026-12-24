---
name: project_searches_for_item_decomposed_missing_callee_false_live_staticfn
description: searches_for_item DECOMPOSED — missing-callee cluster + TWO new levers (callee-liveness FALSE_LIVE blindspot; staticfn callees are transitive-oracle-only)
metadata: 
  node_type: memory
  type: project
  originSessionId: ad200314-509e-4b87-b5e7-490696f45a3c
---

`searches_for_item` (muse.c → js/makemon.js) DECOMPOSED 2026-07-18 (decomp lane).
Root = **MISSING CALLEE CLUSTER masked by LYING inventory** (same class as
[[project_meatmetal_decomposed_missing_callee_cluster]] /
[[project_monkilled_decomposed_missing_callee_cluster]]): inventory listed
onscary/attacktype/can_blow as `calls_ported`, but they are throwing/false-live
stubs → faithful port throws on the guarded branches → deterministic **68/490
diverged, identical on sonnet AND opus** (the tell: identical count across models
== structural cluster wall, not port quality). Fleet ladder ran 0 records
(export_missing — fn never written to js/).

**TWO durable NEW levers (generalize to all cluster decomps):**
1. **`tools/callee-liveness.mjs` has a FALSE-LIVE blindspot.** It only flags a
   THROW stub, so a `{ return false; /* stub */ }` body (e.g. js/dog.js:483
   `attacktype`) reads as `really_live`. When a caller plateaus but callee-liveness
   says "0 blockers," grep the declared-live callee bodies for constant-return /
   `/* stub */`. My gate `tools/equiv-test/searches-for-item-cluster-gate.mjs` adds
   the FALSE_LIVE check + resolves the MODULE-LOCAL shadow the port actually hits
   (makemon.js has throwing stubs for onscary/attacktype/can_blow that shadow real
   ports elsewhere — JS same-file shadow wins).
2. **C `staticfn` callees can NEVER be capture-gated.** cures_stoning/mcould_eat_tin
   are `staticfn` (muse.c:47-48) → `--wrap` trampolines can't wrap statics → 0
   captures forever. NOT a schema/gap-ledger fix, NOT fuzz-coverage. Their ONLY
   oracle is TRANSITIVE via the caller's sweep. Route them as `validate_cmd`
   (buildtool lane) leaf packets; correctness is gated by the caller's integration
   sweep. Don't file harness-infra-gaps for a staticfn.

**Corpus-liveness collapses the cluster to 3 load-bearing leaves** (onscary=54
floor-at-mon records, attacktype=potion/wand invis, cures_stoning=22 corpse recs).
onscary's deep `inhistemple`/has_shrine chain + can_blow/mcould_eat_tin/mwelded are
**dead-in-corpus** (0 priests → ispriest&& short-circuits; TIN=296 & horns absent)
→ stub-safe. onscary is NOT blind despite level_tiles:null + no engravings channel:
early-combat coords have no altar/Elbereth so empty reconstruction reproduces C's
FALSE (42/54 are weapon/coin/gem whose item branch returns FALSE regardless).

Deliverables (branch decomp/searches_for_item-*): instrument (cluster gate,
green_count/N, anti-fake --selftest, canary RED=0/4) + 3 leaf packets (onscary/
attacktype/cures_stoning) + rescoped integration packet (supersedes
port-gen-searches_for_item-001, pre-dispatch-gated by `--no-sweep`) +
docs/DECOMP-searches_for_item.md. Lane = packet. All route (porter x3 +
buildtool-next x1); 0 new lane NONEs; contract clean.
