---
name: project_unearth_objs_buriedobjlist_blind_oracle
description: unearth_objs 5-model failure = blind oracle (buriedobjlist uncaptured) + bridge game.level.at defect; adequacy-gate extended.
metadata: 
  node_type: memory
  type: project
  originSessionId: 37fd2430-e036-4075-9c33-ba4ea23a85fb
---

`unearth_objs` (dig.c:2085) failed all 5 porter models (deepseek-flash/pro, glm,
sonnet, opus) because the packet was **impossible as gated**, not a skill problem.

**Root (blind oracle / capture gap):** the fn iterates `svl.level.buriedobjlist`
(OBJ_BURIED, `where==6`, `->nobj`) as its entire input. The recorder's
`snapshot_level_objects()` (harness/capture.c:1014) walks ONLY
`svl.level.objects[x][y]` via `->nexthere` (floor grid) — never the buried chain.
So all 15 records have `where` set `{1}` and empty `state_after_diff` (C no-ops);
the sweep only tests the no-op tail → a green is oracle fraud.

**Why the fleet was dispatched:** the base `capture-adequacy-gate.mjs` false-GREENed
it — inventory `globals_read` for unearth_objs is only `[u.utrap,u.utraptype]`; the
static extractor is blind to the array-subscripted list traversal (same class as
`levl[x][y]`). Same blind spot hits 8 buried-list readers across detect/dungeon/
mkobj/hack/invent/pager/sp_lev/dig .c.

**Secondary (independent, reproduced 7/15):** the replay bridge restores a
`game.level` lacking GameMap `.at()`, so the faithful tail `newsym(x,y)`
(js/display.js:944 `game.level?.at`) throws `game.level?.at is not a function`. Fix in
tools/equiv-test/lib/replay-core.mjs. Blocks green even with buried objects captured.

**Fix delivered (branch decomp/unearth_objs-*):** extended
`tools/equiv-test/capture-adequacy-gate.mjs` — added `svl.level.buriedobjlist` to
SIDE_CHANNELS (read-as-loop-input regex so WRITER `bury_an_obj` stays GREEN),
generalized `monotonicityTest` (per-channel `simulatePopulate`, precondition relaxed
to `before.blind` for SUSPECT_BLIND readers), new `dig` canary (red=unearth_objs,
green=is_digging). Now `--fn unearth_objs` reads RED; `--self-test --subsystem dig` PASS.
Gap-ledger + 4 leaf-first sub-packets (enabler harness-unpark → 2 callees →
rescoped root) in tasks/generated/. See docs/DECOMP-unearth_objs.md.

Related: [[project_dfeature_at_level_tiles_capture_gap]],
[[project_objects_side_channel_capture_gap]], [[capture_adequacy_gate_levl_class]],
[[project_identical_args_falsifier_uncaptured_state]].
