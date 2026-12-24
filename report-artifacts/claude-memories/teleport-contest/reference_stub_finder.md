---
name: reference_stub_finder
description: "tools/stub-finder — divergence-group bug board for the per-turn-stub root; groups by (jsArg, cFn), classifies GENUINE vs OFFSET, surfaces shared JS sites across groups (parallel-collision avoidance)"
metadata: 
  node_type: memory
  type: reference
  originSessionId: 0bef203f-8367-4b16-b1a4-db9300b3ac34
---

`node tools/stub-finder/scan.mjs [--from <score.json>] [--json] [--dispatch <i>]`

Built 2026-05-22 to attack [[project_perturn_stub_root]] systematically. The
per-session @function bug board kept tripping
[[feedback_parallel_subsystem_collision]] because many @functions trace to
ONE upstream stub. Stub-finder groups divergences by `(jsArg, cFn)`, runs
[[reference_cref_extract]] per group, and classifies:
- **GENUINE**: `jsArg` IS a literal RNG site in `cFn` → porter task on `cFn`.
- **OFFSET**: not in `cFn`'s table → investigator task on upstream JS.

For each group it grep-resolves up to 12 JS sites firing `rn2(jsArg)`
literally, plus locates any existing JS port of `cFn`. **The same JS site
appearing across multiple groups = ONE stub, ONE dispatch** — that's the
parallel-collision-avoidance signal made numeric.

`--dispatch <i>` renders a complete porter prompt (worktree setup,
stale-base guard, cardinal rules, GENUINE-vs-OFFSET method, strict-gate
requirement, affected-session list). Paste into an `Agent` call.

**Proof, 2026-05-22**: scan against post-W3 score showed 10 OFFSET groups
firing `rn2(5)` all pointing at `js/dochug.js:46` (a labeled distfleeck
stub) — 18 unique sessions on one stub. One sonnet porter, narrow prompt,
~22k tokens, ~63min, found the real 1-line cause one hop upstream
(`js/cmd.js:1354` unconditionally setting `game.context.move=1` after every
movement key, overriding the `=0` that `domove` sets on blocked moves).
Landed (`0380c18`): +5 sessions (mean Δ +41, seed0700 +94), 0 regressions,
anti-scaffold clean. Cost-per-session-unblocked dramatically lower than
prior @function-keyed dispatches.

6/6 smoke tests at `tools/stub-finder/scan.test.mjs`. Pure reader of score
JSON + nethack-c + js/.
