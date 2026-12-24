---
name: project_stackobj_decomp_structarg_identity
description: stackobj DECOMPOSED — struct-arg pointer-identity class (o_id-fallback convention) + floorobjmerge Gate-0 instrument
metadata: 
  node_type: memory
  type: project
  originSessionId: 340262aa-5cc0-4794-b968-4723236077e2
---

stackobj packet (5-model exhausted: deepseek-flash/pro, glm-5.2, sonnet, opus)
DECOMPOSED 2026-07-13 on branch decomp/stackobj-1783947943724 (docs/DECOMP-stackobj.md).

**Root class = STRUCT-ARG POINTER IDENTITY** (new, generalizable). Capture-replay
marshals a `struct obj *` ARG (via applyPlan) as a fresh JS object that is a
**same-o_id-but-different-instance** from its copy seeded into
`game.level.levelObjects[x][y]` + global `game.fobj` (seedLevelObjectsFromCapture,
replay-core.mjs). So any C fn relying on pointer identity across arg↔floor-chain
(`otmp != obj`, `obj_extract_self(obj)`) is UNSATISFIABLE with raw `===` — the arg
never matches a pile node → extract fails → captured `fobj.count`/`objs_deleted.count`
diff never materializes (`fobj.count MISSING got=null`). **Fix = the established
o_id-fallback: `o === obj || o.o_id === obj.o_id`** (already in js/mklev.js:2610
remove_object, js/cmd.js dropx freeinv splice). None of the 5 models knew it — it's
nowhere in the packet. Sibling of the [[project_objects_side_channel_capture_gap]] /
_ptr out-param stale-capture class, but this one is NOT a capture gap — capture is
adequate; it's a WIRING CONTRACT. Do NOT file it in harness-infra-gaps.json (that
ledger routes to harness-unpark/recapture, which has nothing to fix here).

**Also found:** js/trap.js:310 has an OVERFIT LOCAL stackobj (mergable_trap =
missile-only subset + merge_floor_obj ===-splice) — passes 493/500 for the wrong
reason (tooling-philosophy anti-pattern #8), fails the 7 real-merge records.

**Instrument built + registered:** tools/equiv-test/stackobj-mergeclass-diff.mjs,
subsystem `floorobjmerge` in subsystem-instruments.mjs (Gate-0 PASS). Partitions the
500-record stackobj capture into single-pile(460 no-op)/multi-nonmerge(33)/real-merge(7,
the only records with a nonempty state_after_diff). `--audit` = green canary (asserts
oracle DISCRIMINATES: single⟺empty-diff — a DATA property true with zero ported code);
`--sweep` = monotonic mergeProgress N/40 red→green gate (buckets DIAG_ALL_DIVERGENCES=1
sweep output by class + single-pile regression guard); `--selftest` anti-rubber-stamp.
Baseline 33/40.

**Packets (packet lane, cheap fleet), leaf-first:** is_reviver(trivial macro,js/mondata.js)
→ mergable(js/cmd.js, full faithful, stub same_price — unpaid-shop branch never in corpus)
→ merged(js/cmd.js, the o_id-fallback obj_extract_self/obfree path = load-bearing packet)
→ stackobj(js/cmd.js, 8-line wrapper, o_id-fallback loop; supersedes port-stackobj.yaml).
Already-ported callees imported not stubbed: obj_extract_self/remove_object/obfree/weight/
oname/has_oname/erosion_matters. Optional general harness fix (marshal-plan reconciles
struct-arg o_id → pass the seeded pile node as arg) documented in the DECOMP doc as a
standalone harness_change, NOT auto-filed.
