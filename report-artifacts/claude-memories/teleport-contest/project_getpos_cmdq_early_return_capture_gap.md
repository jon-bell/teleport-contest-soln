---
name: project_getpos_cmdq_early_return_capture_gap
description: getpos packet un-greenable — early-return path decided by uncaptured command-queue (gc.command_queue/gi.in_doagain); 30/30 RED capture gap.
metadata: 
  node_type: memory
  type: project
  originSessionId: 3297bb24-cb0a-43e3-8f0a-6ea96aa6424e
---

getpos (nethack-c/src/getpos.c:770, packet port-gen-getpos-001, Tier L) is
UN-GREENABLE by any faithful port — capture gap, not a port bug. Fleet ladder
exhausted 3x (RED_DIVERGED 30/30); WS5 claude-lane confirmed STOPPED 2026-07-11.

**Why:** All 30 capture records exercise ONLY getpos's early-return block
(getpos.c:815-828): `rng_consumed=[]`, `state_after_diff=[]`, return `0` for a
queued `CMDQ_DIR && !dirz` command (26 recs) or `-1` for a non-dir command
(4 recs, hits `cmdq_clear(CQ_CANNED)`). The return is decided entirely by the
`cmdq_pop()` entry (`.typ/.dirx/.diry/.dirz`) plus `gi.in_doagain` — neither is
captured. `js/mapstate_game_bridge.js` restores none of `gi.in_doagain`,
`gc.command_queue`, `gc.Cmd.spkeys`, `flags.verbose`, `gs.showsyms`. So JS
`cmdq_pop()` sees an empty queue, the early return can't fire, and a faithful
port falls into the unported `readchar_poskey` input loop (throws). Sweep errors
first at `g.gi.in_doagain` (game.gi undefined) — the correct RED instrument
signal per no-lazy-init anti-cheat.

**How to apply:** Route to harness — needs a capture-schema extension: a
command-queue side-channel (CQ_CANNED chain entries: typ + dirx/diry/dirz/key)
+ a `gi.in_doagain` scalar. Same class as the other STALE/BLIND-oracle
capture-gap packets ([[project_get_cost_of_shop_item_nochrg_stale_capture]],
[[project_make_stunned_hstun_capture_gap]]). Until then, do not re-dispatch —
the blocker is the recorder, not the porter.

**DECOMPOSED 2026-07-11 (decomp/getpos lane).** The adequacy gate was
false-reporting getpos ADEQUATE ("Clear to port") — THAT is why the fleet burned
5 models. Added a `COMMAND_QUEUE_BLIND` half to
`tools/equiv-test/capture-adequacy-gate.mjs`: fires iff (reads `cmdq_pop(`) AND
(no `command_queue` channel) AND (every rec `rng_consumed=[]` & `state_after_diff=[]`)
AND (non-constant return) — verified UNIQUE to getpos corpus-wide (getdir excluded
by non-empty state-diff; display_inventory by constant return, and it's the green
false-positive guard). Now `--fn getpos` → RED (exit 1); registered Gate-0 subsystem
`getpos` in `tools/lib/subsystem-instruments.mjs` (instrument-first-check passes;
synthetic monotonic flip proves RED→GREEN on recapture). Gap-ledger entry filed
(fn getpos, reason `state_not_captured:command_queue`). Plan =
`tasks/generated/plans/getpos.plan.json`: L0 `harness-getpos-command-queue-channel`
→ L1 `port-getpos-002` (supersedes port-gen-getpos-001; HARD Gate-0 precondition
`--fn getpos` GREEN before dispatch). Full diagnosis: `docs/DECOMP-getpos.md`.
