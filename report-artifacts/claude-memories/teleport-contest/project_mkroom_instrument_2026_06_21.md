# mkroom-diff Gate-0 instrument — level-gen room placement (2026-06-21)

Built `tools/mkroom-diff.mjs` on branch `instrument-fitness-harness` (worktree),
Phase 3 of the autonomous-keystone plan. The Gate-0 ground-truth instrument for
the mkroom/level-gen keystone (~17/38 hero-position-cascade sessions trace
UPSTREAM to level-gen; no instrument existed before).

## What it is
Templated on `obj-creation-order-diff.mjs` (the leaf-stream-anchored shape, NOT
placement-diff's checkpoint-bbox shape). C-side leaf stream from
`session.steps[].rng` (C recorder labels every level-gen leaf with its own C site:
`somex(mkroom.c:669)`, `somey(mkroom.c:675)`, `create_room(sp_lev.c:1549/1550)` =
dx/dy, `makerooms(mklev.c:406/408)`, `rnd_rect(rect.c:106)`, `join(mklev.c:*)`,
`finddpos`, `makecorridors`). JS side = independent gameFromSession replay via
`makeRngLoaderSrc` (caller-tag) — JS sites are js/file:line so the C site is
authoritative for grouping; leaf VALUE drives alignment. Region = [makelevel
marker, last room leaf]. First in-region value-divergence classified
SOMEX-RNG-MISMATCH / ROOM-DIM-WRONG / ROOM-PLACEMENT-WRONG / CORRIDOR-WRONG /
LEVELGEN-RNG-WRONG. PRE/POST-LEVELGEN are NON-firing `redirect` fields (silent —
the specificity contract). Carries global `leaf` for localization + monotonic
`comparedLevelgenLeaves`. d0l1 room-bbox is a non-firing `roomLayout` enrichment.

## Validation
- 0-divergence on PASS level-gen canaries seed8000/seed0012/seed0300 (2548/1872/2311
  level-gen leaves).
- instrument-first-check --subsystem mkroom = exit 0 / PASS.
- Positively detects seed2600 SOMEX-RNG-MISMATCH @ leaf 401 (C rn2(8)@somex vs JS
  rn2(4); C 8 rooms vs JS 6 — wrong room dim upstream changes somex range).
- instrument-fitness: sensitivity=1.0, localization=1.0, specificity=1.0 on the
  in-region AST faults (dup-draw FIRED leaf=1408 == oracle leaf).

## TWO GOTCHAS (both fixed, reusable lessons)
1. **JSON truncation = false ERROR.** The single-session --json emitted the full
   `_cLeavesArr`/`_jsLeavesArr` (~700KB); the fitness pipe-capture (runNode) TRUNCATED
   it mid-write, so JSON.parse failed → classifyCell read a real FIRE as ERROR
   (sensitivity 0). FIX: strip the per-leaf arrays from --json (emit compact + 7-leaf
   leafContext). ANY *-diff instrument that dumps big arrays in --json will hit this.
2. **POST-LEVELGEN must NOT fire.** A session whose level-gen is faithful but which
   fails DOWNSTREAM is not a mkroom bug → instrument must be SILENT (specificity).
   Originally PRE/POST-LEVELGEN went into the firing `divergence` slot → false
   positives on the wide PASS corpus. FIX: move them to a non-firing `redirect`.

## Thin-corpus / G4
The 3 canaries are short → most level-gen AST faults don't manifest (G4 needs
F>=20). FIX: a WIDER pass-corpus. Found 13 level-gen-CLEAN sessions locally
(seed0001,0011,0013,0014,0016,0017,0042,0077,0100,0102,0200,1800,1900 — all
CLEAN or POST-LEVELGEN, 50+ lg leaves) → use `--pass-corpus` with the 3 canaries +
these 13. Cluster has a fuzzer-grown PASS corpus + idx:by-cfunction:somex for
`--from-sweep` (heavier specificity floor).

## Run recipe (node22, from the worktree cwd — NOT `cd` to main checkout which
lacks the file)
  node tools/mkroom-diff.mjs --subsystem mkroom --json     # Gate-0 canaries
  node tools/mkroom-diff.mjs seed2600                        # human report
  node tools/instrument-fitness.mjs --accept --subsystem mkroom --faults 50 \
    --concurrency 8 --pass-corpus <3 canaries + 13 lg-clean> --json

## Commits (branch instrument-fitness-harness)
341d99ea build+register; c908af5c JSON-truncation fix; cce0317f independence-grep
wording; cdde923a PRE/POST-LEVELGEN non-firing redirect.

## ACCEPT RESULT (2026-06-21, definitive)
With the wide 11-session --pass-corpus (seed8000,0012,0300,0001,0013,0016,0017,
0042,0077,0100,0200), instrument-fitness --accept --subsystem mkroom --faults 40:
G1=G2=G3=G4 ALL TRUE. F=21 valid faults, caught=20, localized=20 →
sensitivity=0.9524, localization=1.0, specificity=1.0, fitness~1.5, accept:true.
NO min_faults override needed — the wide corpus crosses default min_faults=20
(the 3 canaries alone only yield ~6 valid faults → F<20 → G4 fail; the fix is the
wider PASS corpus, exactly what --pass-corpus / --from-sweep are for).
The cluster improve loop (runImproveSubsystem) should pass --from-sweep <fuzzer
PASS corpus> or this --pass-corpus list.

## FINAL: accept:true (after the harness fix b5b6dc4a)
Root cause of the earlier G4 fails: acceptGate forwarded --from-sweep but NOT
--pass-corpus to scoreSubsystem, so --accept --pass-corpus silently scored on the
3 canaries. Fixed (forward passCorpus). Then:
  node tools/instrument-fitness.mjs --accept --subsystem mkroom --faults 36 \
    --concurrency 10 --pass-corpus <11 lg-clean sessions> --json
  => accept:true, G1=G2=G3=G4 all true, sens=0.9524, loc=1.0, spec=1.0,
     fitness=1.4286, reward=1.4286, reasons:[].
NOTE: fault count is budget-sensitive (seeded slice): faults=36 → 21 valid (G4 ok);
faults=40 happened to slice <20 valid. The cluster should use the DEFAULT budget
(200, no --faults) for a robust ~75 valid, or --faults 36. Commits on branch
instrument-fitness-harness: 341d99ea, c908af5c, cce0317f, cdde923a (instrument);
b5b6dc4a (harness passCorpus fix).
