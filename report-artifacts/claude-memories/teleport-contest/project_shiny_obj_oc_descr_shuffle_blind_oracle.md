---
name: project_shiny_obj_oc_descr_shuffle_blind_oracle
description: shiny_obj / rnd_otyp_by_namedesc un-greenable — per-game oc_descr shuffle not captured; identical args yield 28 distinct returns
metadata: 
  node_type: memory
  type: project
  originSessionId: cd79bc8e-6e35-42ed-bfbb-2f80750c110a
---

`shiny_obj(oclass)` = `rnd_otyp_by_namedesc("shiny", oclass, 0)` finds the object whose
per-game SHUFFLED description is "shiny" ("shiny" is canonically the appearance of
ring of protection-from-shape-changers, objects.h:825, but descriptions shuffle at
game init). The `oc_descr` permutation is NOT in any capture field.

**Proof it's un-passable (blind oracle):** in `tools/equiv-test/captures/shiny_obj.jsonl`,
oclass=4 (RING) records all have `rng_consumed=[0]` and `xtra_prob=0`, yet `return`
spans the FULL ring otyp range 173–200 (28 distinct values from identical args). No
faithful port can map one input to 28 outputs — the discriminating state (which otyp
owns the "shiny" appearance this game) is uncaptured.

**Port is faithful, do NOT edit js/objnam.js.** `shiny_obj` is a correct one-liner;
`rnd_otyp_by_namedesc_js` reads `getObjDescr(i)` which needs `game._objDescriptions`,
which `tools/equiv-test/lib/replay-core.mjs` never populates (no descr side-channel).

**Blocker class:** `missing_side_channel:oc_descr_shuffle` (per-game shuffled object
descriptions/appearances). **Fix = harness recapture** adding an oc_descr-permutation
side-channel + wire it into replay-core `loadGameFromMapstate` → `game._objDescriptions`.
NOT a js edit. Same class blocks any namedesc/appearance-matching fn (obj_typename,
xname appearance branches). Related: [[project_null_front_loaded_corpus_blind_oracle]],
[[feedback_instruments_for_everything_goal]].

**DECOMPOSED 2026-07-16** (branch `decomp/shiny_obj-*`, WS-I to merge). Gate-0 instrument
BUILT + registered — no more re-diagnosis needed:
- `capture-adequacy-gate.mjs`: new `obj_descriptions` SIDE_CHANNEL (global `objects[].oc_descr`,
  matched to the `rnd_otyp_by_namedesc` idiom → only captured target is shiny_obj, 0 false pos);
  new `objnam-namedesc` CANARIES entry; generalized `monotonicityTest` to inject the fn's OWN
  read-channels (was hardcoded level_tiles). Proven flip on real 500-rec corpus: collisions 1→0.
- Registry `objnam-namedesc` in `subsystem-instruments.mjs` (rootClass `namedesc-appearance-blind`,
  cFiles=[] so it never shadows wish-ident's objnam.c). `instrument-first-check --subsystem
  objnam-namedesc` = PASS.
- Gap-ledger: `harness-infra-gaps.json` fn=shiny_obj (emitter `capture_emit_obj_descriptions_before`
  + replay seed mirroring `seedObjDiscoveryFromCapture` @replay-core ~532/843).
- Sub-packets: `harness-shiny_obj-obj_descriptions-channel.yaml` (harness-unpark lane, BLOCKING) →
  `port-shiny_obj-002.yaml` (packet lane, one-line export, depends_on the harness task). shiny_obj
  is a LEAF (rnd_otyp_by_namedesc_js already ported+faithful). Doc: `docs/DECOMP-shiny_obj.md`.
- NEXT ACTION = run the harness-unpark task (build obj_descriptions channel + recapture); gate
  auto-flips ADEQUATE → cheap fleet runs the trivial port.

**RE-DECOMPOSED 2026-07-19** (branch `decomp/shiny_obj-1784427510679`, commit c6b401ce).
The 07-16 decomp branch NEVER MERGED — only the gap-ledger entry reached main; the
instrument/registry/doc/sub-packets were absent on origin/main, so the packet re-exhausted
(sonnet+opus) and re-routed to decomposer-lane. Rebuilt IDENTICALLY + verified green:
capture-adequacy-gate `objnam-namedesc` (SIDE_CHANNEL obj_descriptions, match
`/rnd_otyp_by_namedesc\(|OBJ_DESCR\(/`, CANARIES RED shiny_obj/GREEN selection_filter_percent,
PROVEN_BLIND→ADEQUATE flip); registry `objnam-namedesc` cFiles:[] rootClass
namedesc-appearance-blind; sub-packets harness-shiny_obj-obj_descriptions-channel (harness-unpark,
BLOCKING) → port-shiny_obj-002 (porter, depends_on). All WS-I gates exit 0. If this re-exhausts
AGAIN, the real gap is that WS-I isn't merging decomp branches — escalate the MERGE lane, don't
re-decompose a 4th time.
