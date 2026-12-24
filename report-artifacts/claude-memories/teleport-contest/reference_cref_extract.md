---
name: reference_cref_extract
description: "tools/cref-extract — per-function C porting reference (RNG sequence, body, callees, capture); also a miscall screen"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

`tools/cref-extract/extract.mjs <c_function> [--file <c_file>] [--json]` emits a
focused porter reference instead of shipping the whole C file: ordered RNG
call-site sequence (rn2/rnd/rn1/d/rne/rnz/rnl — rn1 included since it's a macro
→ rn2(x)+y), brace-matched body with line numbers, one-level callee tree
resolved to file:line+signature, struct pointers, and universal-recorder
capture presence. `--json` exposes rng_count/callee_count/bodyLineCount for
difficulty-based model selection.

Built 2026-05-21 to attack the depth-only-no-PASS signal (see
[[project_bugboard_state]]). Tests: tools/cref-extract/extract.test.mjs.

**Doubles as a miscall screen** (cheap triage): if the C-side divergent rn2 arg
does NOT appear in the named function's own RNG table, JS isn't executing that
function → the bug is upstream → route to investigator, not porter. This is how
the dog_goal dispatch correctly found the edog.apport upstream cause instead of
force-editing dog_goal.

Known gap: function-scoped, so it doesn't show call-ORDER in the *caller* (e.g.
makemon calls makemon_rnd_goodpos before rndmonst_adj) — porters still read the
caller body for wiring order.
