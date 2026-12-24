---
name: project_wrap_paging_pline_paged_spec
description: "_pline_paged wrap-dimension spec delivered (branch spec/wrap-fix @ 036af94d) — seed0500 43->77/398 keystrokes; two consumer routes for topline wrap, only one fixed"
metadata: 
  node_type: memory
  type: project
  originSessionId: 5b9c4088-c3f9-4c78-9b62-6e556ac1cc24
---

Diagnosis+spec pass (no js/ edits) for [[project_paging_model_wrap_dimension]]'s
wrap-aware model (`not-last-or-pending-redraw-or-wrap`, 99.46%/16 residuals,
merged `c9b44fc7`). Delivered `tasks/generated/keystone-spec-wrap-paging.md` +
`tasks/generated/port-cmd-wrap-paging-fix-001.yaml`, branch `spec/wrap-fix` @
`036af94d`, pushed, propose-only (docs only, verified in worktree then reverted).

**Key structural finding — TWO SEPARATE consumer routes for topline wrap,
only one needs (and got) this fix:**
- `_pline_paged(msg, last, redrawPending)` (js/cmd.js, landed 02f84fe0) — the
  `read_engr_at` reveal-pline helper. Was missing the wrap OR entirely
  (`!last || redrawPending`, no length check). Fix: add
  `wouldWrap = msg.length > 79` as a third OR'd condition (3-line diff).
- `_topl_record_join`/`_topl_split_for_more` (js/display.js) — the general
  multi-pline accumulate-then-split machinery (used by e.g. container-pickup
  `prinv`+`encumber_msg`). Its own docstring says a line with NO recorded
  JOIN is a single atomic pline and is **NEVER split, regardless of width** —
  it only reserve-checks at pline-to-pline join boundaries (`TOPL_LIMIT =
  CO-1-8 = 71`), never a single long pline's own width. This is why
  seed0002 step 345 (`prinv(invent.c:2889)`, "You have a little trouble
  lifting...") is a DIFFERENT, NOT-YET-FIXED wrap residual — same symptom
  class, structurally different fix site. Flagged as next follow-up, not
  fixed in this pass.

**Measured effect (worktree /tmp/spec-wrapfix-wt, applied+reverted):**
seed0500 matchedKeystrokes 43→77/398, RNG leaf unchanged (2786, no-regress),
paging-model step43 event flips agree:false→true, firstModelJsDivergence
moves to the unrelated pre-existing step-112 `unmul` over-paging bug.
seed0777 UNAFFECTED (25/397 unchanged — its own pre-existing step-25
under-paging frontier, a different pline in the same read_engr_at call,
code path provably untouched). Full 64-session score-parallel sweep: 35/64
both before/after, byte-identical per-session pass/fail set (programmatic
diff, zero mismatches).

**Passing-session control check (structural, not just empirical):** only 3
sessions in the ENTIRE 64-session corpus dataset have any `wouldWrap` event
at all — seed0002, seed0500, seed0777 — and all three are currently FAILING
(not in the 35/64 PASS set). So no currently-passing session can regress
from this class of fix even in principle; the full-sweep zero-diff isn't a
coincidence.

**Two more same-route residuals not yet confirmed fixed:** seed0500 steps
150/208, seed0777 steps 137/187/231 — same `_pline_paged` code path, same
fix, but the LIVE `--js` replay can't reach an aligned state to confirm
them because each session's live frontier is now a DIFFERENT unrelated
pre-existing bug further downstream (seed0500 step112, seed0777 step25).
Expect these to self-resolve once those separate blockers are fixed — no
further wrap-model work needed then.

**How to apply:** next paging task should (a) integrate/rebase branch
`spec/wrap-fix` (patch-apply the packet's diff — it's fleet-portable,
mechanical), then (b) as a FOLLOW-UP, spec the analogous fix for the
`_topl_split_for_more` route (seed0002/345) — a single long atomic pline
inside a joined chain needs its own wrap check, structurally different
from `_pline_paged`'s helper-parameter approach since it operates on the
already-concatenated display-time string, not a single pline() call site.
