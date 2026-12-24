---
name: project-doorganize-l1-dispatched-before-l0-instrument
description: "port-doorganize-adjust-cluster-001 (L1) keeps getting dispatched before its L0 instrument landed; gate is un-RUNNABLE, not just un-green — land L0 first, don't re-dispatch the port"
metadata: 
  node_type: memory
  type: project
  originSessionId: 15116c04-530d-4362-a308-64647f040586
---

**port-doorganize-adjust-cluster-001** (the #adjust coordination cluster port into
js/cmd.js) is being dispatched to porters (5 fleet attempts + a claude-lane
escalation 2026-07-20) while its L0 dependency
**build-instrument-doorganize-invlet-postcompare-001** has NOT landed. The gate

`command-replay-oracle.mjs --records .../doorganize.jsonl --extcmd adjust --post-keys 'az' --invlet-postcompare`

**cannot even RUN**, let alone go green, on main:
- `--invlet-postcompare` is unimplemented in command-replay-oracle.mjs (parsed as an
  unknown flag → silently ignored).
- `doorganize` is not whitelisted in clean-dispatcher-fixtures.mjs `handlerIrrelevant`,
  so all 21 records (ret=ECMD_OK, rng=[], state_after_diff ⊆ {display.botl}) are gutted
  as "no-op bail" → **"error: no records after filter" exit 2**. The scoring signal
  (args_after.invent_delta.invlet_*) lives in args_after, which handlerIrrelevant never
  inspects — exactly the vacuity the L0 commission exists to fix.

**Passability of the gate is itself unproven** (an L0-canary question, NOT a porter's):
of the 8 invlet-delta records, 2 are session-derived with transitions inconsistent with
the global `--post-keys 'az'` — rec16 k→m (o_id 73), rec18 e→x (o_id 37) — and carry NO
per-record post_keys. With global 'az' the JS moves the 'a' obj to 'z', so
--invlet-postcompare on "all 21" is un-greenable unless L0 adds per-record post_keys to
16/18 or scopes the assertion. That is precisely what L0's own red→green canary must
settle before the port is gated (DECOMP-doorganize.md §d: "L0 ... Must land first").

**Why the escalation did NOT port:** building L0 (the oracle flag) is a separate
commission on a separate lane (instrument-commission-lane.sh) and would be the porter
grading its own port — violates WHO-PORTS + oracle-separation. Porting blind against a
gate that can't run and whose passability is unproven violates instrument-first (Gate 0).
The WS5 claude-lane precondition (3) "gated behind the full oracle wall" is unmet because
the wall (L0) doesn't exist. Refusing to port is the system working.

Non-obvious mechanics learned: there is NO general `getobj()` in js/cmd.js — getobj/
yn_function are inlined per-command (a general getobj exists in js/eat.js). The item-less
command-replay oracle asserts rng-wall + return + state_after_diff ONLY (no tty screen
frame diff), so once L0 lands the port is validatable at world-state level; `--include-cancel`
bypasses the gutting filter (currently 5 GREEN/16 RED — the 16 want botl=1) as a partial
pre-L0 smoke. display_used_invlets is missing entirely from js/ (needed by doorganize_core
only on '?'/'*' at the 'to' prompt; not hit by 'az').

**Lever:** dispatch/execute L0 (build-instrument-doorganize-invlet-postcompare-001) via the
instrument lane, validate its red→green canary (resolving the 16/18 question), THEN dispatch
the L1 port. Do NOT re-dispatch the L1 port until the gate RUNS. See
[[project_decomp_do_play_instrument_missing_callee_coordination]] for the sibling
coordination-lane pattern.
