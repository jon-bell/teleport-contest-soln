---
name: project_dfeature_at_level_tiles_capture_gap
description: "dfeature_at (invent.c) is unwinnable — level_tiles null in 100% of records → all-STONE reconstruction → char* variety-0 assertion-coverage; harness recapture, not a porter."
metadata: 
  node_type: memory
  type: project
  originSessionId: 90b1e6c2-ce99-4e03-ab0f-9fa679c9e98b
---

**UPDATE 2026-07-09 (branch decomp/dfeature_at-*, commit 210e1eab):** despite this
memory, the fleet + claude-lane were re-dispatched (5 model attempts: flash/pro/glm/
sonnet/opus, all RED). Decomposer filed the mechanical guard so it can't happen again:
gap-ledger `dfeature_at` (missing_side_channel:level_tiles) + `dfeature_at#return-content`
(weak-oracle) in tasks/generated/harness-infra-gaps.json; leaf-first plan
tasks/generated/plans/dfeature_at.plan.json (SP1 harness recapture=blocker; SP2/SP3
export ported-private is_lava/is_pool; SP4 reuse stairs_description packet; SP7 rescoped
port with HARD precondition gate). DISPATCH GUARD = `node tools/equiv-test/capture-adequacy-gate.mjs
--fn dfeature_at` (RED SUSPECT_BLIND now → GREEN after recapture). Remedy is one line:
add `dfeature_at` to LEVEL_TILE_FNS in tools/generate-auto-trampolines.mjs (~805) + rebuild
recorder + recapture; auto-replay-sweep.mjs:541 ALREADY forwards level_tiles (no fixture
change needed). Lane = harness-first-then-packet. See docs/DECOMP-dfeature_at.md.

WS5 claude-lane escalation of `port-gen-dfeature_at-001` (invent.c:4036 `dfeature_at`,
target js/cmd.js): **STOPPED — capture gap**, not portable. Fleet ladder had failed
3× (flash→pro→glm, RED_DIVERGED); the real cause is harness-side.

**Root:** `dfeature_at` names the feature at `levl[x][y]` (door/fountain/throne/
lava/ice/pool/sink/altar/stairs/drawbridge/grave/tree/ironbars). Its entire output
is a function of the level map. In the capture (`tools/equiv-test/captures/dfeature_at.jsonl`,
51 records, reps seed0777-wizard-options-help + seed3100-wizard-polyself) the
`level_tiles` side-channel is **null in every record**, so the replay fixture's
`loadGameFromMapstate(state_before)` (which passes ONLY state_before — not level_tiles
nor stairs) reconstructs a **default all-STONE grid**. Every record's cell is STONE
⟹ no dfeature branch fires ⟹ port returns null on all 51.

**Why the sweep can't be honestly green:** return mode is `pointer-identity-only`
(char* captured as opaque ptr id: null / 1) so the sweep NEVER asserts the return
(proved: a `return null` stub is "clean, 0 diverged"). The ONLY gate separating a real
port from a stub is assertion-coverage (`tools/port-fleet/assertion-coverage-check.mjs`):
char* needs ≥2 distinct non-empty output strings across the corpus. All-STONE ⟹
variety 0 ⟹ perpetual UNDER-EXERCISED / "char* return not asserted", CONF never hi.
Record #10 (seed0777, x=5,y=9) is the ONE C-non-null (feature present); JS can't
reproduce it because that terrain isn't captured. See [[project_capture_adequacy_gate_levl_class]]
and [[project_test_move_unreplayable_capture_gap]] — same level_tiles side-channel-blind class.

**Secondary blocker:** the STONE path calls `is_lava` then `is_pool` — both UNPORTED
and unexported in js/ (only is_pool_or_lava in look.js; is_ice IS exported from
engrave.js). Faithful one-fn-per-task stubs throw ⟹ RED. Even if ported, blocker #1 stands.

**Fix = harness recapture** populating `level_tiles` (non-null) for these records AND
the fixture forwarding level_tiles+stairs into loadGameFromMapstate. blocker_class:
`missing_side_channel:level_tiles`. Do NOT re-dispatch dfeature_at to the fleet until
capture-adequacy-gate --fn dfeature_at passes. The faithful port body (defsym.h
explanation map for cmap 12/13/15/18/34/35/36/37/40/42/44, door-switch fallthrough,
stubs for is_drawbridge_wall/is_lava/is_pool/ice_descr/align_str/stairs_description;
a_gname already exists in cmd.js) is trivial once the terrain is captured.
