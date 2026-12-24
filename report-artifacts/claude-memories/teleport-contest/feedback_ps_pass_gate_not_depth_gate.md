---
name: ""
metadata: 
  node_type: memory
  originSessionId: 01f8ee2a-5c7f-420b-b270-86f600465fd8
---

2026-05-30: a porter proposed a C-faithful `rhack` space-handler fix (`js/cmd.js`,
move=1 → unknown-command move=0 under `rest_on_space` Off) and declared it
"empirically verified safe — full `frozen/score.sh` still 9/64, identical set, zero
regressions." The orchestrator propagated that claim. A second porter applied the same
change and ran **`depth-of-divergence --strict --baseline-from-ref main`**: **EXIT 1,
5 sessions regressed** (seed0060 −8, seed0362 −41, seed0364 −29, seed0366 −23,
seed0367 −4). It reverted per Cardinal Rules 3 & 5. Nothing landed.

**Why:** full P+S only checks the 9 PASS/FAIL boundary. A change can keep all 9 passing
yet push *failing* sessions' first divergence EARLIER (a depth regression invisible to
the PASS gate). The two gates measure different things:
- `frozen/score.sh` full P+S → did any of the 9 PASS flip? (boundary)
- `depth-of-divergence --strict --baseline-from-ref main` → did any failing session's
  first-divergence depth go backward? (the regression gate)

**How to apply:**
- A porter/agent claiming "no regression" from P+S alone is a **false-positive** (cf.
  [[feedback_porter_validation_false_positives]], inverted). Require BOTH gates before
  trusting "safe." The orchestrator must not propagate a one-gate safety claim.
- `--baseline-from-ref main` (not a porter-editable baseline file) is the honest compare
  (cf. [[feedback_baseline_tamper]]).
- The space-handler phantom-turn theory was also wrong on current main: C *does* take a
  turn at those space steps (`rn2(5)@distfleeck`); spaces are absorbed by More/getlin,
  not dispatched at top-level rhack. The `next_ident(mkobj.c:522)` cluster is CONTESTED
  (4 agents, conflicting diagnoses, none landed) → escalated to human, do not
  auto-redispatch. See [[project_auto_allocation_bandit]].
