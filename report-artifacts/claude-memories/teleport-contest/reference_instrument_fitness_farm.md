---
name: reference-instrument-fitness-farm
description: How the instrument-fitness harness points an instrument at a FAULTED js/ tree (validated mechanism)
metadata: 
  node_type: memory
  type: reference
  originSessionId: 2641ff79-8768-4551-b778-d132ee7c90eb
---

The load-bearing mechanism for `tools/instrument-fitness.mjs` (M1, `docs/INSTRUMENT_FITNESS_PLAN.md`), validated 2026-06-20.

**Problem:** instruments (turn-diff etc.) hardcode `ROOT = path.resolve(__dirname,'..')` and replay `ROOT+'/js/...'`. To score an instrument against a faulted `js/`, ROOT must point at a faulted tree — with ZERO edits to the 19 instruments (§0 "compose, don't rebuild").

**Solution — copy-farm tree (NOT symlink for tools):** build `T/` where `tools/` is a **real copy** (36M; `rsync --exclude equiv-test/captures`, then symlink `T/tools/equiv-test/captures`→real 537M dir), `js/` is a **full real copy** (6.4M, mutate one file per fault), and `sessions/nethack-c/harness/node_modules/frozen/sysconf/...` are symlinks. Run `node T/tools/<instrument>.mjs <session> --json` — **NO node flags**; ROOT=`resolve(__dirname,'..')` resolves to T because the tool file is real.
WHY tools must be a REAL copy, not a symlink: instruments spawn child subprocesses (e.g. turn-diff's `linearRngComplete` spawns `first-divergence.mjs`) with plain `node` and NO `--preserve-symlinks`. If `T/tools` were a symlink, node realpaths the child's main module → ROOT escapes back to the REAL unfaulted js/, so EVERY fault silently looks benign (linearRngComplete=true, rngComplete=true). A real `T/tools` copy keeps every spawned subprocess inside the farm. (The `--preserve-symlinks-main` symlink approach works for the OUTER process only and is a trap — abandoned.)
Reuse one tree per worker: mutate-in-place + restore from pristine between faults (8 workers, not 200 trees). Route trees to /var/tmp via scratchRoot, never /home (Ceph).
Confirmed 2026-06-20 on seed8000: clean repro (matchedTurns 10, exit 0); duplicate-draw fault at monmove.js:90 → first-divergence rngComplete=false {leaf:2983,turn:2,site:js/monmove.js:90} AND turn-diff exit 1 firstDivergeTurn=2 (caught+localized).

**M1 scoring loop (validated):** (1) generate AST mutation on a subsystem js file in the farm; (2) NON-VACUITY + GROUND TRUTH: run `first-divergence.mjs` (independent oracle, NOT the instrument under test) on the faulted farm — keep the fault only if rngComplete=false, recording its `{leaf,turn,site}`; benign mutations (rngComplete=true, e.g. arg-only value tweaks whose value is unused / same draw count) are discarded from |F|; (3) run the INSTRUMENT on the faulted farm: caught⇔FIRES(exit1/non-null divergence) where clean on baseline; localized⇔reported turn==oracle turn (leaf within leaf_tol). Money operators for STRUCTURAL instruments (turn-diff): drop/duplicate/reorder RNG draws (change count/order). Arg-only value mutations are mostly benign or belong to the linear-RNG gate's domain.

**Gotcha — turn-diff "caught" semantics:** turn-diff is sensitive to RNG draw-COUNT/POSITION faults, NOT value-only faults. An rn2(5)→rn2(6) arg change keeps the linear draw stream length identical (rn2 consumes one draw regardless of N), so turn-diff downgrades it to **exit 3 `LINEAR-RNG-COMPLETE` grouping-artifact (SKIP, not FIRE)** — `classifyCell` reads exit 3 as SKIP. So M1 Class-A operators for STRUCTURAL instruments must favor drop-RNG-stmt / off-by-one-loop-bound / reorder-calls (count/position) over arg-only mutations; arg-only value faults belong to the linear-RNG/depth gate, a different instrument's domain. Implication: "caught" may need to also inspect groupingArtifact.firstDivergeTurn, or per-instrument fault-class weighting. See [[feedback-node22-path-for-tools]].
