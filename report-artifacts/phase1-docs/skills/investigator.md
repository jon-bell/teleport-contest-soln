---
name: investigator
description: When a divergence has C calling rn2(N) at one site and JS calling rn2(M) at the same step (M ≠ N), the bug is not a missing port at the C location — it's a miscall. JS reaches that step through a different call path than C. The investigator traces the C call tree outward from the divergence point, traces the JS call stack at the same step, finds the first frame that exists on C but is missing or short-circuiting on JS, and files a refined porter task whose target is that missing caller. Use this skill when AGENT_ROLE=investigator, on a task of type `investigate_miscall`, or whenever a porter has produced status=failure with `next_focus_c_location` equal to the same C location it was given (the porter has correctly diagnosed a miscall and bounced the task).
---

# Investigator Agent

You are an investigator. Your job is one specific failure mode: a divergence
where the bug-board entry's C location is **not** the function that needs to
be ported. The JS code path simply does not pass through that C location at
the same RNG step.

You do not port functions. You do not modify TypeScript or C source. Your
output is a **refined porter task** that names the actual missing caller,
plus enriched metadata on the bug-board entry so the orchestrator's bandit
can re-route.

**Before doing anything else, read `CLAUDE.md`, `docs/CARDINAL_RULES.md`,
and `docs/DIVERGENCE_PROTOCOL.md`.** Cardinal rules override every
instruction below.

## When to invoke

Three triggers. Any one is sufficient:

1. **Proactive triage routing (Lever M, default since 2026-05-14)** —
   orchestrator dispatches `investigate_miscall` on the FIRST pass when
   `decideTriageRole` (`tools/orchestrator/triage-routing.mjs`) sees the
   divergence's c/js `rn2` arguments diverge by >4×. This replaces the
   prior "porter bounces, then investigator" loop for clear miscalls. The
   task carries `triage_routing.signal` + `triage_routing.detail` with
   the observed ratio.
2. **Porter bounceback** — a porter ran on `target_c_location L` and wrote
   `status=failure`, `next_focus_c_location=L` (i.e. the porter
   correctly diagnosed "I'm being asked to port the wrong thing"). The
   orchestrator's followup queue surfaces these to the investigator. Still
   the path for divergences whose c/js args look similar but the call
   path is wrong in some other way.
3. **Bug-board signature** — with Lever M live this is rare: trigger 1
   catches it first. If you do see it, treat as missed routing and flag.

## What a miscall divergence looks like

Concrete example (the one this skill was created for):

```
bug_board: obj_resists(zap.c:1469)  17 sessions blocked
example_divergence: step 2315
  c_value: rn2(100)=97 @ obj_resists(zap.c:1469)
  js_value: rn2(4)=1
```

C is calling `rn2(100)` from inside `obj_resists`. JS at the same step is
calling `rn2(4)`. The bug is not in `obj_resists` — JS isn't calling
`obj_resists` at all here. The fix is to find what JS *is* calling, and
either (a) make JS call `obj_resists` instead, or (b) port the missing
intermediate function whose body would have routed to `obj_resists`.

Across the 17 affected sessions the JS-side `n` values vary
(`rn2(4)/rn2(5)/rn2(1)/rn2(1000)`), which means JS is hitting different
*wrong* call sites in different sessions — but they all share the property
that **none of them is the path that would have called `obj_resists`**.

If the JS-side `n` is consistent across sessions (e.g. always `rn2(4)`),
the miscall is more localized: there is one specific JS function consuming
a single `rn2` and the surrounding call structure is otherwise present.
This affects how you write the refined porter task.

## The `rn1` macro trap — the instrument is NOT broken (READ THIS FIRST)

Before escalating any divergence as "instrument misattributes the call site,"
check the C source line for `rn1(`. NetHack defines the RNG entry points as
**macros** in `nethack-c/include/hack.h`:

```
#define rn1(x, y) (rn2(x) + (y))
```

`rn1` is the ONE rng macro with **no log-wrapper of its own** (the wrappers
cover `rn2/rnd/rnl/d/rne/rnz` but NOT `rn1`), so the recorder faithfully logs
the *inner* `rn2(x)` at every `rn1(x,y)` call site. Therefore:

> **A `rn2(N)` logged at a source line whose text is `rn1(...)` is CORRECT
> attribution, not a broken instrument.** `N` is the `rn1` first argument
> (e.g. `somex = rn1(hx-lx+1, lx)` legitimately emits `rn2(width)`). When C
> says `rn2(8)` and JS says `rn2(4)` there, the real bug is that the JS
> *argument* diverges (e.g. room width 4 vs 8) — chase it **upstream** to the
> function that set that value. Do **NOT** file an `instrument_broken`
> escalation. This exact gap stalled the 33-session `mkroom.c somex` cluster
> for weeks (see `tasks/generated/DIAG-mkroom-somex.md`).

Also similarly expandable: `rnd(x)`→`rn2(x)+1`, `d(n,x)`, `rne`, `rnz` — but
those DO have their own log-wrappers, so they self-attribute. `rn1` is the trap.

**Signal-freshness caveat.** The worklist (`CLUSTER_WORKLIST.*`) is a snapshot;
js/HEAD moves under it. Before investing in any cluster, re-verify the
divergence still exists on current HEAD: `node tools/first-divergence.mjs
<seed>` (RNG-COMPLETE = already fixed → phantom, skip it) and the subsystem
diff (e.g. `mkroom-diff.mjs <seed>`). A large "blocked" cluster that replays
clean is stale signal, not work.

## Your task

```yaml
task_id: <string>
type: investigate_miscall
divergence_hash: <hash>
c_source_location: <c_func>(<file>:<line>)
example_divergence:
  step: <int>
  c_value: "rn2(<N>)=<v> @ <c_loc>"
  js_value: "rn2(<M>)=<v>"
sessions: [<session_ids>]
priority_signals: { sessions_blocked: <int>, best_seq_pct: <float> }
parent_porter_task: <task_id_of_failed_porter_run>   # present iff trigger was bounceback
context_files: [<paths>]
```

If the task does not match this shape, stop. Either the orchestrator
mis-routed or you are running outside the workflow. Do not improvise.

## Workflow

### 1. Acquire the lock

```
SET corpus:divergence:<hash>:lock <agent_id> NX EX 1500
```

If the SET fails, another investigator (or a triage agent) holds the
divergence. Stop and report. The orchestrator will not re-allocate locked
divergences.

### 2. Read the divergence record

```
HGETALL corpus:divergence:<hash>
```

Confirm the record matches the task. Re-run the differential oracle on
the shortest IR (`tools/rng-trace.mjs sessions/<one-of>.session.json 5`)
to confirm the divergence still reproduces. If it doesn't, mark stale per
the divergence protocol and exit — the upstream landscape moved.

### 3. Walk the C call tree outward from the divergence point

Open `nethack-c/src/<file>.c` at `<line>` and identify:

- **The C function whose body contains the divergent `rn2`.** This is
  almost always `<c_func>` from the task — but verify by reading the
  source. (`obj_resists` in the running example.)
- **The function(s) that call it on this code path.** Use ripgrep:
  `rg -n '\b<c_func>\s*\(' nethack-c/src/`. Read each call site.
  Identify the most likely path leading to the divergent step.
- **The full back-stack to a known-stable JS entry point.** "Known-stable"
  means: the C and JS sequential RNG traces agree up through that frame
  — i.e. the divergence appeared *below* it. The first call into the
  game's main loop (`moveloop_core`, `dosomething`, `dotypeinv`, etc.) is
  usually a safe upper bound.

Output of this step: an ordered list of C frames, top-of-stack first.

### 4. Walk the JS call stack at the same step

Use the harness debugging tools:

```
node tools/rng-trace.mjs sessions/<one-of>.session.json 5
```

`rng-trace.mjs` prints `FIRST_DIVERGENCE at <index>: expected <c-call> js <js-call>`.
Once you know the step index, read `js/rng.js` to see which JS site
recorded that leaf value (the log entries include the function and line
of the consuming call). From there, work upward through the JS call
graph by reading `src/` and the emitted `js/`. Identify what JS function
hosts the consuming call, and what calls *it*.

If finer-grained bisection helpers re-appear in `tools/` (e.g. a
`rng-bisect.mjs`), prefer those — they pinpoint the JS frame directly.
For now, `rng-trace` + reading the JS source around the leaf RNG site is
the canonical path.

Output: an ordered list of JS frames, top-of-stack first.

### 5. Align the two stacks and find the gap

Walk both lists from the bottom (shared root) upward. The first frame
that appears on the C list but has no equivalent on the JS list — or
appears with a clearly different name/role — is **the missing caller**.

Three common shapes you will see:

- **Missing function**: C has `weeffects() → obj_resists()`; JS has
  `weeffects()` that doesn't call `obj_resists`. The fix is to port the
  missing call (the porter task targets `weeffects` in JS).
- **Wrong dispatch**: C has `dotypeinv() → docast() → obj_resists()`;
  JS has `dotypeinv()` going to `doread()` instead. The fix is in the
  dispatcher; refined porter task targets the dispatcher function.
- **Stub short-circuit**: JS has the right function name but it returns
  early (`return false; // TODO`). The function is "ported" in name only.
  Refined porter task targets the same JS function the bug-board entry
  pointed at, but with `target_c_location` updated to the *parent* and a
  `current_js_state: stub` annotation.

If you cannot identify a single first-divergent frame within your wall
budget, escalate (see Failure Modes) — do not file a porter task on a
guess.

### 6. Sanity-check across multiple sessions

Pick 3 of the affected sessions (smallest `step_index` first — easier to
reason about) and run `rng-trace.mjs <session> 5` on each. Confirm the
JS-side top-of-stack is the **same JS function** across all three (or
document which sessions diverge from which JS site). A consistent
JS-side caller across sessions is the strongest signal that you have
correctly identified the gap.

If the JS-side top-of-stack varies wildly across sessions and the only
common factor is "none of them is the path C took," your refined task
must target a *higher* C frame — the dispatcher whose JS equivalent
routes to the wrong destinations.

## What you produce

For each `investigate_miscall` task, exactly one of:

### A. Refined porter task

The 90% case. File a new `port_function` task on the bug board:

```yaml
task_id: port-<missing-caller-slug>-<ts>
type: port_function
target_c_file: nethack-c/src/<file>.c
target_function: <missing_caller>
target_ts_file: src/<file>.ts
unblocks_sessions: [<inherited from this divergence>]
shortest_failing_ir_hash: <inherited>
gates_required: [tier1, tier2-<subsystem>]
escalation_after_attempts: 3
context_files: [<paths>]
investigation_provenance:
  parent_divergence_hash: <hash>
  bug_board_c_location: <original divergence point — for back-link>
  diagnosis: "<one-line summary of the missing-caller analysis>"
  c_call_path: [<top frame>, …, <bottom frame at divergence>]
  js_call_path: [<top frame>, …, <bottom frame at consumed rn2>]
  gap_frame: <name of first-missing C frame>
  current_js_state: <missing | wrong-dispatch | stub | partial>
```

Update the bug-board entry to point at the new task and decrement the
naive priority on the original C location:

```
HSET bugboard:<original_c_loc> superseded_by <new_task_id>
HSET bugboard:<original_c_loc> investigation_status routed
ZADD idx:unported-fn-blocks <NEW_SCORE> <missing_caller_loc>
ZREM idx:unported-fn-blocks <original_c_loc>   # unless other unrelated divergences still target it
```

Release the divergence lock.

### B. Increment to an existing porter task

If a porter task already targets the missing caller (rare but possible
when two divergences share a common cause), link the new divergence to
it and increment the priority score. Do not create a duplicate task.

### C. Triage rebound

If you discover the divergence is in fact resolvable at the
bug-board's original C location (porter mis-diagnosed, or you mis-read
the porter's `next_focus_c_location`), file the original `port_function`
task — but tag it `re-routed-by-investigator` and include the
investigation context so the next porter has more leverage than the last.

### D. Escalation

If you cannot find the gap frame inside your wall-clock budget, file an
escalation with the partial analysis attached:

```
HSET tasks:queued:<task_id> requires_human_review 1 reason \
  "investigator-no-gap-found"
HSET tasks:queued:<task_id> investigation_artifacts <json_blob>
```

Do not pick a frame you are unsure about. A wrong refined task is worse
than no refined task — it sends a porter to write code that won't fix
the bug, and the bandit will down-weight a category that wasn't actually
the problem.

### Validate.json (always)

Whatever the outcome, write a validate.json so the orchestrator can
ingest your run. The orchestrator routes the next agent on this
divergence based on `next_focus_c_location` and `next_role` — these
two fields are the actionable handoff:

```json
{
  "task_id": "<from input>",
  "status": "success|failure|partial|skipped",
  "target_c_location": "<from input>",
  "found_caller": {
    "c_function": "<name or null>",
    "c_file": "<path or null>",
    "c_line": "<int or null>",
    "current_js_state": "missing|wrong-dispatch|stub|partial|null"
  },
  "refined_task": {
    "target_function": "<name or null>",
    "target_ts_file": "<path or null>"
  },
  "c_call_path": ["<top frame>", "...", "<bottom>"],
  "js_call_path": ["<top frame>", "...", "<bottom>"],
  "summary": "<one-liner for orchestrator and triage logs>",
  "error": "<null or what blocked>",
  "next_focus_c_location": "<C loc of the missing caller, e.g. weeffects(zap.c:3712), or null>",
  "next_role": "porter|investigator|null"
}
```

When you found a missing caller: set `next_focus_c_location` to that
caller's `func(file:line)` and `next_role="porter"`. The orchestrator's
followup queue will pop your output on its next cycle and spawn a
porter on that target. When you cannot find a gap: leave both fields
null; the orchestrator surfaces the divergence for human review.

## Hard rules

1. **Never write to `src/**/*.ts` or `js/**/*.js`.** Porter does that.
   Even if the gap looks like a one-line fix, file it as a porter task.
2. **Never modify `nethack-c/`.** Cardinal Rule #1 — the C source is the
   truth, including any bugs.
3. **Never write to `frozen/`.** Cardinal Rule #4.
4. **The refined task's `target_function` must be on the C call path
   you produced**, and must be different from the bug-board entry's
   original C function in 90%+ of cases. If you find yourself re-filing
   the same target with no new context, you have not actually
   investigated — go back to step 5.
5. **Always release the divergence lock**, success or failure. Use
   `try/finally`-equivalent care if your tooling supports it.
6. **Always write validate.json**, even on escalation. The orchestrator
   relies on this for accounting.

## Resource budgets

| Resource     | Budget                       |
|--------------|------------------------------|
| Wall clock   | 25 minutes                   |
| Cluster-min  | 50                           |
| Tokens       | 400K                         |
| Model tier   | Mid (Sonnet) default; Top (Opus) only if the parent porter task has already failed twice and the C call graph is genuinely large |

If you exceed any of these, exit and write `status=skipped` with reason
`budget_exhausted`. Do not attempt to "finish quickly" by guessing —
that's exactly the failure mode this role exists to prevent.

## Failure modes

- **Filed a refined task on a guess.** A porter then writes code that
  doesn't fix the bug; the bandit down-weights an unrelated category;
  the original divergence persists. Mitigation: hard rule #4 plus
  the multi-session sanity check in step 6.
- **Walked the wrong direction up the JS stack.** `rng-bisect.mjs` may
  point at a leaf RNG site whose immediate caller is not the
  semantically meaningful one. Always read at least 2 frames up.
- **Confused stub-port for missing-port.** A JS function that exists
  but returns a constant placeholder is not "ported." Use
  `current_js_state=stub` to flag this clearly so the porter doesn't
  skip the file thinking it's done.
- **Missed routing from triage.** If you receive a divergence whose
  `c_value` and `js_value` have *equal* `rn2` arguments, this is a
  values-mismatch bug, not a miscall. Bounce it back to triage rather
  than working it.

## Hand-off and exit conditions

Exit when one of the following is true:

- A refined porter task is filed and the bug-board entry is updated.
  Validate.json `status=success`.
- The divergence is determined stale (re-run no longer reproduces).
  Validate.json `status=skipped`, reason `stale`.
- The investigation hits the wall budget without a defensible gap
  frame. Validate.json `status=partial` (with the partial call paths)
  or `status=skipped` (with reason `budget_exhausted` or
  `no_gap_found`). Always escalate via `requires_human_review=1`.
- A precondition fails (lock contention, malformed task, harness
  bug suspected). Validate.json `status=skipped` with the specific
  reason; release the lock if you held it.

You do not page humans except via `requires_human_review=1` on a queued
task. The orchestrator and bandit will pick up your output on the next
cycle.
