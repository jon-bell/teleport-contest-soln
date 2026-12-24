---
name: project_paranoid_query_input_blind_yn_keystroke
description: "paranoid_query un-greenable — INPUT-blind oracle; recorded return is the player's yn keypress, uncaptured"
metadata: 
  node_type: memory
  type: project
  originSessionId: 80923d4a-f876-4d77-9055-e782ff497f8d
---

`paranoid_query` (cmd.c:6333) is an un-greenable per-function replay packet — an
INPUT-blind oracle, same class as [[project_async_command_fns_unswept_by_replay_oracle]]
and [[project_lookaround_input_blind_context_run_scalar_gap]].

**Why:** body is `return (paranoid_ynq(be_paranoid, prompt, FALSE) == 'y')`. All 12
capture records have `be_paranoid=0`, so C runs `c = yn_function(prompt, ynchars, 'n',
FALSE)` — an interactive `nhgetch` read. The recorded `return` (1 for "Are you sure you
want to pray?"/"Really step into that teleportation trap?", 0 for "Die?"/"Really step
into that pit?") is ENTIRELY the player's y/n keypress. That keystroke is not in `args`,
not in `state_before`, and there is NO keystroke channel in the record (top-level keys:
fn,args,rng_consumed,state_before,state_after_diff,return,args_after,level_tiles,worn,
objects,invent,traps,depth,hell,sensing,uprops,viz,fmon,youmonst,splbook,stairs,rooms,
obj_discovery — no input/cmd/key field). The replay fixture only installs rng tape +
mapstate; `js/input.js` `_inputQueue` is empty during per-function replay and `nhgetch`
is async anyway.

**How to apply:** the warm-started faithful body in js/cmd.js is CORRECT — keep it,
`paranoid_ynq` stubbed (one-fn scope). Do NOT branch the return on the prompt string to
fit the corpus; that is oracle fraud (anti-scaffold-check.mjs). STOPPED, blocker_class =
`input_not_captured:yn_function_keystroke`. Fix requires a harness keystroke side-channel
(capture the delivered yn/getlin key), not a js edit. Generalizes to the whole
yn_function/getlin-driven prompt-return class (paranoid_ynq, y_n, ynq, getlin).

**UPDATE 2026-07-18 (WS12 decomposer RE-RUN — the 07-16 artifacts had NOT reached
main; re-landed on branch decomp/paranoid_query-1784403954323, 2 commits):** Verified
against a fresh origin/main worktree: the 07-16 "INPUT_BLIND half + yn_input subsystem +
harness-keystroke-channel.yaml + doc" did NOT land — only the gap-ledger entry survived,
and `capture-adequacy-gate.mjs --fn paranoid_query` STILL read `ADEQUATE / route:porter`
(the exact mis-route that burned all 5 models). The DYNAMIC collision half misses it
because the 12 records are coincidentally self-consistent per prompt (every "pray?"→'y',
every "Die?"→'n'), so args→output looks like a function; the STATIC half misses it because
a keystroke is neither global nor arg. This run actually LANDED: (1) INPUT_BLIND third
detector in capture-adequacy-gate.mjs (body reads input reader AND no KEYSTROKE_CHANNELS
populated ⇒ INPUT_BLIND/route:harness-unpark; monotonic via inputBlindFlipTest, rot-proof;
new `yn_input` canary RED=paranoid_query GREEN=selection_filter_percent; selvar/shk/wear
canaries + --all unaffected). `--fn paranoid_query` now RED/INPUT_BLIND. (2) leaf
`tasks/generated/harness-keystroke-channel-001.yaml` (type:harness_change) = THE single
blocker; one readchar/nhgetch-boundary keystroke side-channel unparks the whole class
(paranoid_query, paranoid_ynq, yn_function, readchar, get_count, getdir, getpos, getlin,
pgetchar). (3) `port-paranoid_query.yaml` re-scoped in place: depends_on the harness leaf +
blocked_until_gate_green, stays records-backed (lane-routable, no new audit FIND). (4)
enriched gap-ledger entry + docs/DECOMP-paranoid_query.md. Lane = harness-unpark; NEVER a
6th porter attempt until the gate flips ADEQUATE. LESSON: a decomposer's tool edits only
count once merged to main — verify the instrument's live verdict, don't trust the prior
memory's "landed" claim.

**UPDATE 2026-07-16 (WS12 decomposer — now INSTRUMENTED + PARKED, not just diagnosed):**
Built the INPUT_BLIND half of `tools/equiv-test/capture-adequacy-gate.mjs` (a THIRD
blindness class beyond STATIC side-channel + DYNAMIC collision — those miss it: keystroke
is neither global nor arg, and prompt correlates perfectly with return across only-12
records so no collision). Detector = C body (or one hop through a wrapper like paranoid_ynq)
calls an input reader AND no KEYSTROKE_CHANNELS key populated. Registered Gate-0 subsystem
`yn_input` in tools/lib/subsystem-instruments.mjs (canary PASS incl. synthetic
INPUT_BLIND→ADEQUATE monotonic flip; instrument-first-check exit 0; selvar/shk canaries
unaffected). `node tools/equiv-test/capture-adequacy-gate.mjs --fn paranoid_query` = RED
now, auto-GREEN on recapture. Parked port-gen-paranoid_query-001 behind the gate, added
harness leaf `tasks/generated/harness-keystroke-channel.yaml` (the ONLY blocker — one
side-channel unparks the whole class: yn_function, paranoid_ynq, readchar, getdir,
get_count, pgetchar…), appended gap-ledger entry, wrote docs/DECOMP-paranoid_query.md.
Lane = harness-unpark, NEVER a porter attempt. Branch: decomp/paranoid_query-*.
