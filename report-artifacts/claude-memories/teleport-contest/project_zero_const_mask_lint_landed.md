---
name: project-zero-const-mask-lint-landed
description: "zero-const-mask-lint landed as Gate-0 subsystem 'zero-const-mask'; MEASURED C never mask-tests any zero-valued const (0/174), so HIGH is empirical not assumed; sibling undefined-const-lint.mjs is DARK"
metadata: 
  node_type: memory
  type: project
  originSessionId: ecd63b31-8beb-47e1-8ab8-f497536e1458
  modified: 2026-07-27T13:06:09.357Z
---

`tools/zero-const-mask-lint.mjs` (2026-07-25, claude-lane instrument-build,
commission:zero-const-mask-lint) catches `x & CONST` where CONST resolves to 0 —
provably always false, so the guarded branch is dead. Registered in
`tools/lib/subsystem-instruments.mjs` as subsystem **`zero-const-mask`**
(rootClasses: dead-predicate, zero-const-mask, always-false-branch), so Gate-0
auto-runs it. Gate: `--self-test --json`.

**The non-obvious measurement:** across all 174 zero-valued constants × every
`.c`/`.h` in `nethack-c/`, C writes `& <zero-const>` **ZERO times**. Masking
against a zero-valued enum member is simply not a NetHack C idiom. So
"always-false mask ⇒ JS transcription bug" is an *empirical result about the C
corpus*, not an assumption — which is what licenses the HIGH default without
violating Cardinal Rule 1 ("port the bug"). The tool still keeps a REVIEW arm
(fires if C ever does write the mask test) and drives it with synthetic C
sources in the self-test, so the arm can't rot.

**Why the class is expensive:** it is invisible to every gate we own — `node
--check` passes (valid syntax), the RNG oracles pass (a dead zero-RNG display
branch consumes no randomness), and the per-fn capture-replay sweep passes (the
branch is never entered, so no record exercises it). Only a screen diff hundreds
of steps downstream notices. The seed2200 farlook frontier sat on one
(`cell.doormask & D_NODOOR`, rm.h:220 = 0x00) and it cost a Tier-2 session
reading display.c to find what a grep decides. Fixed in 1f4cde3a.

**Clean tree is currently 0 findings** — this is a ratchet/regression gate, not
a backlog generator. Don't re-commission it expecting a harvest.

**RE-DISPATCH HAZARD (burned a Tier-2 session 2026-07-27).** The lane dispatched
`commission:zero-const-mask-lint` again ~13h after it landed (d2beb19c, already
in origin/main). Cause: **a landed commission's queue entry is never marked
done** — in `tasks/generated/claude-lane-queue.json` the entry still read
`done: undefined` even though its own prior-attempt ledger in the generated
brief said `result landed`. The feeder ranks on the queue entry, not on the
ledger, so a landed commission stays eligible forever. Fix is in the feeder's
integration step (set `done` on the entry when a candidate is integrated), not
in the porter. Until that lands, a Tier-2 session whose brief shows a `landed`
row in its own prior-attempt ledger should verify-and-STOP (`stop-bad-brief`)
rather than rebuild. Cheap generic guard: have brief generation refuse to emit a
commission brief when the target artifact already exists in `origin/main`.

**Two live follow-ups:**
1. `tools/undefined-const-lint.mjs` is on the **DARK shelf** (shelf audit
   2026-07-25: not registered, not on the board, nothing runs it) despite having
   found 84 HIGH latents. Cheapest fix per the audit: register it Gate-0 or give
   it a `<session>` usage line. See [[project_leaf_porter_lane_and_undefined_const_lint]].
2. Its stripper collapses newlines inside block comments, so its reported line
   numbers drift in files with long banner comments. `zero-const-mask-lint`'s
   stripper preserves newlines and pins that with a fixture — port the fix over.

The same getpos fleet-feedback note commissioned **two more un-built lints**:
(a) hardcoded keycode literal in a branch where `movecmd`/`cmdbind_get` is in
scope, (b) prompt string literal ending in a space passed to `getlin()` (getlin
already owns the separating space — the step-71 off-by-one).

Related: [[project_two_tier_charter_2026_07_24]],
[[feedback_instruments_for_everything_goal]].
