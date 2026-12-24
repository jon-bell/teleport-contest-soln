---
name: feedback_screen_gate
description: "depth-of-divergence --strict checks RNG only; screen-render changes MUST be re-verified with the full P+S score.sh, else a broad pline can silently regress a passing session's screens."
metadata: 
  node_type: memory
  type: feedback
  originSessionId: a37d90ee-94d1-4d2d-9c2b-1302d1b51d11
---

`tools/depth-of-divergence.mjs --strict` measures the **RNG** depth-of-divergence
only. It does NOT compare screens. So a porter change that adds/edits screen
output (a `pline`, a prompt, a per-turn message) can pass the depth gate with
`EXIT 0 / Δ=0` while still **regressing a previously-passing session's screens**
(the contest metric is P **and** S).

**Why:** the scorer passes a session only if every RNG call AND every screen at
each input boundary match. Broad screen changes (e.g. a squeaky-board message
fired from `m_move` for any monster, a "You shoot N arrows." pline in the fire
path) touch many sessions' rendered output, invisibly to the RNG gate.

**How to apply:** for any change that alters screen/terminal output, independent
verification MUST run the full scorer `bash frozen/score.sh` (P+S) and confirm
(a) the target session reaches 11/11 screens / PASSES, and (b) the entire prior
PASS set is preserved — not just `depth --strict`. Parse score.sh stdout after
the `__RESULTS_JSON__` marker; a result passes when `passed:true`. Verified on
the seed0100 PASS flip (8/64, 2026-05-29): the broad screen messages were
confirmed safe only via full P+S, not the RNG gate. Related:
[[feedback_porter_validation_false_positives]], [[feedback_baseline_tamper]].
