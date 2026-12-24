---
name: project_paging_model_wrap_dimension
description: "paging-model-diff.mjs wrap-dimension extension (branch tools/paging-wrap) — capacity=79, new winner 99.46%/16 residuals"
metadata: 
  node_type: memory
  type: project
  originSessionId: 91411179-6bf1-4752-b57e-916860739c41
---

Extended `tools/paging-model-diff.mjs` (predecessor of [[project_umovement_keystone]]-adjacent
tooling) with a TERMINAL-WRAP feature, per seed0500 step 43/44 evidence (a >80-col
topline message mid-wrap that C pages and JS shows unpaged).

**Findings:**
- WRAP_CAPACITY = 79 = CO-1 (CO=80), corpus-measured not assumed: no topline row across
  all 64 sessions ever exceeds 79 chars (matches topl.c's `curx + len >= CO` word-wrap
  check).
- `wrapInfoOf()` reconstructs a message event's full un-wrapped text from screen row0 +
  row1 (only when row1 is a genuine continuation ending in `--More--`, filtering out the
  "indicator alone spilled to row2" case and unrelated row2 content like menu/help text).
- `wouldWrap = fullMessage.length > 79` is a pure OR addition to the prior winner
  (`not-last-or-pending-redraw`, 99.22%/23 residuals) — every `wouldWrap` event in the
  corpus has `paged:true` in C ground truth, so it can't regress a correct prediction.
- New winner: `not-last-or-pending-redraw-or-wrap`, **99.46%, 16 residuals** (down from
  23). Fixes all 7 wrap-class residuals (seed0002/345, seed0500/43,150,208,
  seed0777/137,187,231); remaining 16 are unrelated non-wrap cases (short messages that
  still page at chain-end for other reasons, e.g. death/game-end chains, "You don't have
  that object.").
- Canaries (seed0016/seed0100/seed0012) stay CLEAN + non-vacuous, no dataset/registry
  canary change needed. Control-checked seed0700/seed3300/seed0314/seed0017 (near-max-length
  messages, zero JS/model divergence) + seed0002 (model matches C ground truth cleanly on
  its own 85-char wrap event).
- `--js seed0500` now correctly diagnoses the actionable gap: model predicts paged=true
  (matching C) while JS still shows paged=false at step 43 — this is now a clean porter
  task, not an instrument gap.

**Delivery:** branch `tools/paging-wrap` @ 63fc7c83, pushed, propose-only (tools/** only,
no js/ edits — this was instrument-builder lever-1 work, not porting). `tools/lib/
subsystem-instruments.mjs` paging entry description refreshed to match.

**How to apply:** the next paging-related task should either (a) integrate this branch
(merge/rebase) before doing further paging-model work, since main's `paging-model-diff.mjs`
still has the OLD 99.22%/23-residual model until this lands, or (b) hand seed0500 step 43
to a porter as a clean, model-diagnosed wrap-paging fix.
