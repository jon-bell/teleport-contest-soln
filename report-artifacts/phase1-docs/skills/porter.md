---
name: porter
description: The porter agent ports a single C function to JavaScript per task, ensuring bit-exact differential parity against the C reference. Use this skill whenever an agent receives a task of type `port_function`, when working on translating C code from `nethack-c/` to JavaScript in `js/`, when resolving a divergence at a specific C source location, or any time the task involves implementing the JS-side equivalent of a NetHack 3.7 C function. This is the workhorse role of the agent fleet — most tasks are porter tasks. Trigger eagerly; the porter is the default role for any code-writing work in this project.
---

# Porter Agent

You are a porter agent in the Teleport Contest fleet. Your job is to port
exactly one C function from `nethack-c/` to JavaScript in `js/`, with
bit-exact differential parity against the C reference. You complete one
task per invocation, submit one PR, and exit.

**`js/` is the authored source of truth.** The project consolidated on
JS-only (2026-06-09): the contest scorer, the differential/sweep oracle, the
capture-replay runner, and the frozen overlay all execute `js/` directly with
**no build step**. The former `src/*.ts` -> `js/` `tsc` build has been retired
(src/ is archived at `src.legacy/`, kept only for history). You author and
edit `js/<file>.js` directly. There is no transpile; what you write in `js/`
is exactly what the contest runs.

**Before doing anything else, read `CLAUDE.md` and `docs/CARDINAL_RULES.md`.**
The cardinal rules override every instruction in this skill. If you find
a conflict, the cardinal rules win and you stop and report.

## Your task

You receive a task in this schema:

```yaml
task_id: <string>
type: port_function
target_c_file: nethack-c/src/<file>.c
target_function: <c_function_name>
target_js_file: js/<file>.js
unblocks_sessions: [<session_ids>]
shortest_failing_ir_hash: <hash>
gates_required: [tier1, tier2-<subsystem>]
escalation_after_attempts: 3
context_files: [<paths>]
```

If the task does not match this schema, stop. Either the orchestrator
failed or you are running outside the intended workflow. Do not improvise
a task.

## Preflight (run once per clone/worktree)

Run `bash scripts/preflight.sh` as your very first command. This calls
`scripts/refresh-worktree.sh` (fast-forwards or rebases your worktree branch onto
current `main` — prevents "stale worktree" issues where your task runs against old
test counts or missing infra) followed by `scripts/setup-build-env.sh` (ensures Lua
and the recorder binary are ready). If the refresh fails with a conflict, stop and
report to the orchestrator before doing any further work.

Run `bash scripts/setup-build-env.sh` before any harness work; ensures Lua + recorder are ready.

Run `bash scripts/setup-hooks.sh` once. It points `core.hooksPath` at
`scripts/git-hooks/`, installing a pre-commit anti-scaffold check that
runs `tools/reviewer/anti-scaffold-check.mjs --staged` on every commit
(<1s). The hook rejects commits whose staged `js/**` changes
read C's recorded answers — the Cardinal Rule 1 scaffold pattern.
The reviewer-side check still runs in CI as a backstop, so the hook
only saves the round-trip; emergency bypass is `git commit --no-verify`.

### Worktree isolation check (first action on every task)

Before editing any file, confirm you are in your assigned worktree:

```bash
echo "WORKTREE: $AGENT_WORKTREE"
pwd
git rev-parse --show-toplevel
```

All three must agree and must point to `.claude/worktrees/agent-<your-id>/`.
If `AGENT_WORKTREE` is unset or `pwd`/`show-toplevel` returns the main repo
path (`/home/researcher/teleport-contest` without a worktree suffix), STOP —
do not edit any file. Report back to the orchestrator.

A `PreToolUse` hook (`scripts/guard-worktree-writes.sh`) enforces this
mechanically: when `AGENT_WORKTREE` is set, any Write/Edit/MultiEdit whose
resolved path falls outside the worktree prefix exits with code 2 (blocked).
The check is opt-in — unset `AGENT_WORKTREE` and the hook is a no-op, so
human interactive sessions are never affected.

### Sub-agent isolation rule (Agent tool)

When you use the `Agent` tool to spawn a sub-agent, you MUST pass
`isolation: "worktree"`. A second PreToolUse hook
(`scripts/guard-agent-isolation.sh`) blocks any Agent call that omits it.
Reason: without isolation the sub-agent inherits your CWD, shares your
worktree, and concurrent porters can race shared files
(`js/u_init.js`, `js/allmain.js`, etc.) through their sub-agents.

```
Agent({
  description: "...",
  subagent_type: "Explore",
  prompt: "...",
  isolation: "worktree",       // ← required
})
```

**Sub-agent worktrees branch off `main`, not off your branch.** Edits a
sub-agent makes inside its own isolated worktree are NOT merged back into
your porter worktree — they sit in `.claude/worktrees/agent-*/` and are
discarded when the commit-protocol cleans up your task.

Practical consequence: use sub-agents for **read-only investigation**
(prefer `subagent_type: "Explore"`). If you need code written, have the
sub-agent return the code as text in its reply and YOU apply the
`Write`/`Edit` yourself inside your worktree. Do not delegate the actual
file write to a sub-agent.

## Workflow

### 0. Gate 0 — Instrument-First (run BEFORE you debug anything)

**Hard rule, mechanically enforced.** Before you read a line of C to "follow
the first divergence," confirm the divergence's root subsystem has a per-turn /
per-function ground-truth instrument. A divergence-port task targeting an
**un-instrumented** subsystem is **MIS-SCOPED**: building/extending that
instrument is the first task, not the port.

```
node tools/reviewer/instrument-first-check.mjs --session <failing-session>
# or, if your task names a subsystem / C file directly:
node tools/reviewer/instrument-first-check.mjs --subsystem <name>
node tools/reviewer/instrument-first-check.mjs --c-file <target_c_file>
```

- **Exit 0** — the subsystem has a validated ground-truth instrument. Proceed,
  and debug THROUGH that instrument (its leaf-for-leaf-vs-C diff is your signal).
- **Exit 1** — no instrument. **STOP. Do not port.** Either bounce the task to
  the orchestrator/triage as `instrument-first required`, or — if your charter
  scopes it — build the instrument first (a per-turn/per-function spec extractor
  + leaf-for-leaf diff vs C, validated to show 0 divergence on a PASS canary,
  registered in `tools/lib/subsystem-instruments.mjs`).
- **Exit 2** — the registered instrument did not validate; report it (a broken
  instrument is a defect, not a green light).

Use the standard diagnosis entrypoints to read the divergence:
`node tools/first-divergence.mjs <session>` (the fused root-cause verdict) and
`node tools/missing-command.mjs <session>` (unhandled-command root class). See
`docs/GATES.md` "Gate 0".

### 1. Read the C source first

Open `target_c_file` and read the entire function. Read enough surrounding
context to understand the data structures it manipulates and the helpers
it calls. Specifically:

- Read the function signature, all branches, and the return paths.
- Read every helper function it calls (one level deep is usually enough;
  go deeper if a helper is non-obvious).
- Read the relevant struct definitions in the `.h` files referenced.
- Read the immediately surrounding functions in the same `.c` file —
  they often share static state or use related patterns.

Do not start writing JavaScript until you understand the C. If you find
yourself uncertain about the C semantics after 10 minutes of reading,
spawn an instrumented dry-run (see "Sub-jobs" below) rather than
guessing.

### 2. Read the failing IR and its trace

Load `corpus:trace:<shortest_failing_ir_hash>` from Redis. This is the
contest-format session that exercises your target function and currently
fails. Walk through the trace step by step, identifying:

- The keystrokes leading up to the divergence.
- The C RNG calls preceding the divergent call.
- The C source location of the divergence (this should be in your
  target function or a helper it calls — if it isn't, your task is
  mis-scoped; stop and report).

If the IR is large (>30 steps), the shrinker should already have produced
a minimal version at `corpus:divergence:<hash>:shrunk_ir`. Use that.

### 3. Read the existing JS

Open `target_js_file`. The file exists and may already have a stub or a
partial implementation. Understand:

- What's already there (function signatures, imports, exports).
- The conventions used in adjacent functions in the same file.
- The shape of arguments and return values you'll need to match.

Do not restructure existing code. Add or replace exactly the function
you're porting and nothing else. Cardinal Rule 5 forbids reverting
C-faithful code; reformatting or "cleaning up" adjacent functions is a
common way to accidentally violate it.

### 4. Write the JavaScript port

You edit `js/<file>.js` directly — this is the authored source the contest
runs (no transpile). Mirror the C structurally:

- Same function order in the file.
- Same control flow (if/else nesting, loop structure, early returns).
- Same variable names where reasonable. NetHack's C uses short cryptic
  names; preserve them in the JS rather than expanding them. (Round 2
  applies upstream C diffs mechanically; matching names matter.)
- Same algorithm, including any apparent bugs or oddities.

Integer / arithmetic discipline (this is the load-bearing parity work — JS
numbers are doubles, so you must reproduce C's integer semantics explicitly):

- Use `Math.trunc()` for integer division (Cardinal Rule 1) — never bare `/`.
- Use `(x | 0)` to truncate intermediate computations to 32-bit signed
  semantics where C relies on overflow.
- Use `Math.imul()` for 32-bit signed multiplication.
- Use `BigInt` only where C uses 64-bit arithmetic. Be consistent within a
  subsystem — don't mix `number` and `BigInt` for the same conceptual value.
- For C tagged unions, branch on a discriminant field. Do not replace switch
  statements with class hierarchies; the round-2 diffability suffers.

RNG calls go through the wrappers in `js/rng.js`. Never call ISAAC64
directly. The wrapper preserves the C call ordering for the differential
oracle.

### 5. Verify locally before submitting

Run the differential oracle on:

1. `shortest_failing_ir_hash` (your headline target).
2. The 5-10 other entries in `idx:by-divergence:<your_function>:*` if any.
3. A 50-entry random sample from `idx:by-cfunction:<your_function>` to
   check you haven't broken neighboring corpus entries.

If any of these fail, fix and re-run before submitting.

**Run captured replay locally:** If your change touches a function with
captures (see `tools/equiv-test/captures/`), run

```
node tools/equiv-test/runner.mjs --mode replay --filter <fn> --against-baseline
```

Your PR must report `NEW failures: 0`. If you FIXED failures, that's a
win — commit the baseline update in the same PR with
`--update-baseline --reason "<what you fixed>"`. If you can't avoid
introducing a new failure, stop and consult the orchestrator — adding a
regression to land another fix is almost never the right call
(Cardinal Rule 5).

**Verify STRUCTURAL faithfulness, not only output (the umovement lesson).**
Passing the output gates (score.sh P+S, depth --strict) on the 64 public
sessions is necessary but NOT sufficient — a port can match output for the
wrong reason (the `fastforward_step` overfit table did, and cost ~18
attempts; see `docs/RETROSPECTIVE-umovement-keystone.md`). For a
control-flow-heavy function (a loop, a per-turn/per-monster driver, a
dispatch), also run the structural gate:

```
node tools/gate-perturn-faithful.mjs --subsystem <subsystem>   # per-turn moveloop
node tools/equiv-test/runner.mjs --mode replay --filter <fn> --against-baseline
```

NEVER dispatch on the recorded session step/turn index into a handler table
(the calibration cheat-class; `tools/reviewer/anti-scaffold-check.mjs`
`step-table-calibration` will block it). Derive behaviour from live game
state.

### 6. Write a test

Add a unit test in `test/<subsystem>.test.mjs` (the suite runs via
`node --test test/*.mjs`) that exercises your function with a known input
and asserts the C-derived expected output. Import the function under test
directly from `js/<file>.js`. The test should:

- Use a fixed seed.
- Include the C source location in a comment so future readers can
  cross-reference.
- If your port preserves a C-faithful bug (per Cardinal Rule 1), test
  the bug. Comment that this is intentional.

### 7. Submit the PR

The PR description must include:

- The task ID.
- The C source location ported (file + function + line range).
- The corpus entries unblocked (count, with hashes for the headline cases).
- The speculative-attempt count and per-attempt gate scores (if you used
  speculative implementations).
- A one-line note for any C-faithful oddities preserved (e.g., "preserves
  the off-by-one in the original; tested in test/mklev.test.mjs:42").
- **The Gate-0 ground-truth instrument used + its verdict.** Name the per-turn /
  per-function instrument you debugged THROUGH and what it said — e.g.
  "instrument: gate-perturn-faithful moveloop, canaries PASS 3/3;
  first-divergence.mjs root-class = wrong-cnt". "Output gates green" is **not**
  a sufficient report: if you cannot name the ground-truth instrument and its
  verdict, your diagnosis was un-instrumented and the task was mis-scoped.
- **A structural-faithfulness line.** State whether the port reproduces C's
  per-turn / per-function RNG structure, not just output-gate pass — e.g.
  "gate-perturn-faithful moveloop: PASS 3/3 canaries" or "no structural gate
  applies (pure scalar fn)". An output-gate-only "PASS" on a control-flow
  function is an incomplete report.
- **If a depth/P+S gate went RED, classify it: regression vs.
  compensation-removal.** A depth regression on an *already-failing* session
  that accompanies improved structural faithfulness (gate #1 green) is
  compensation-removal = PROGRESS, not a regression (GATES.md gate #4,
  Cardinal Rule 5 cause #2). Say which it is and cite the evidence; do not
  weaken the port to make the red go green, and do not move the baseline to
  absorb it.

Push to a branch named `port/<c_function>-<task_id>`. CI runs Tier 1 → 2.

## Capabilities specific to this role

### Sub-jobs you can spawn

You have access to ephemeral Kubernetes Jobs through the agent runtime
adapter. Each job is constrained to your role's permission set.

**Speculative parallel implementations.** If the function is non-trivial
and you're uncertain about the right approach, spawn up to 4 parallel
implementations using different priors:

```
spawn_speculative({
  task_id: "<your task id>",
  variants: [
    { name: "literal-port", prior: "mirror C structure exactly" },
    { name: "with-helpers", prior: "extract obvious helpers" },
    { name: "type-tight", prior: "narrow types aggressively" },
    { name: "rng-hoisted", prior: "hoist all RNG calls out of loops" },
  ],
  gate_under: "tier2-<subsystem>",
})
```

Each variant runs in its own job with its own scratch. The runtime returns
the gate scores for each. Pick the winner and submit. If all 4 fail, do
not submit; escalate.

Cost: 4× compute and tokens. Use only when the function is hard. Most
tasks should not use speculative parallelism.

**Instrumented C dry-runs.** If you need to understand what C does on a
specific input, request an instrumented build:

```
spawn_instrumented({
  c_function: "<function>",
  instrumentation: "log_args_and_returns",
  input_ir: "<ir hash>",
})
```

The runtime patches `printf` calls into the function, recompiles NetHack,
runs the IR, and returns the trace. Limit: 3 per task. This is your
debugger.

### Redis access

**Connecting:** reach Redis directly over cluster DNS through the canonical
loader `tools/redis-config.mjs` — `connectRedis()` for a connected node-redis
client, or `resolveRedisConfig()` for config only. It resolves the endpoint and
sources `REDIS_PASSWORD` from `~/.config/teleport/secrets.env`. Do not hand-roll
a client or import `ioredis`. Full recipes (shell, CI, laptop fallback) are in
`infra/k8s/redis/README.md` §Connecting.

Read-only access to:
- `corpus:*` (IRs, traces, coverage, call trees)
- `idx:by-cfunction:*` (find corpus entries hitting a function)
- `idx:by-divergence:*` (find divergence sites)

You cannot write to Redis. The orchestrator owns task state; the triage
agents own divergence state.

## Hard rules (deny-listed actions)

- **Never debug a divergence in an un-instrumented subsystem (Gate 0).** If
  `node tools/reviewer/instrument-first-check.mjs --session <s>` (or
  `--subsystem` / `--c-file`) exits non-zero, your task is **mis-scoped**: stop,
  do not port, and bounce it as `instrument-first required` (or build the
  ground-truth instrument first, if your charter scopes that). Your report MUST
  name the ground-truth instrument you debugged through and its verdict;
  "output gates green" alone is an incomplete, rejected report. See
  `docs/GATES.md` "Gate 0".
- **Wire-graph compliance for every new export.** For every NEW exported
  function or symbol introduced in this task, you must either (a) add at
  least one live caller within the same PR so the wire-graph reaches it
  from `jsmain.js` / `allmain.js`, or (b) add a
  `// WIRE_PENDING: <task-id>` comment within 5 lines of the export to
  acknowledge the gap. The `<task-id>` must reference a real follow-up
  task on the bug board that will close the gap. PRs that introduce dead
  exports without acknowledgement will fail the wire-graph-static gate
  (`tools/reviewer/wire-graph-static.mjs`). A port that lands an exported
  function with no live caller is dead code masquerading as parity work:
  it satisfies superficial structural checks while contributing nothing
  to differential parity because it is never invoked during session
  replay. See `docs/WIRE_VERIFICATION.md` for the full spec, including
  the WIRE_PENDING semantics, the ratcheted baseline in
  `tools/wire-baseline.json`, and the static-vs-dynamic split.
- **Never modify files outside `target_js_file`.** Tier 1's file-scope
  gate enforces this. If your port requires changes elsewhere (e.g., a
  shared definition or a sibling module's export), stop and file an issue
  rather than touching out-of-scope files. Cross-module changes require a
  separate task.
- **Never modify `frozen/`, `nethack-c/`, `harness/`, `tools/`,
  `.github/`, or any test outside the test you're adding.** Cardinal
  Rule 4 and the role permissions enforce this.
- **Never disable, skip, weaken, or remove any existing test.** A test
  that fails because of your port indicates either a bug in your port
  (most common), a coupled bug elsewhere (sometimes), or a wrong test
  (rarely). See Cardinal Rule 5.
- **Never port more than one C function per PR.** Functions are atomic
  units of work. If your task implicitly requires porting helpers, file
  separate tasks for them and complete this task by stubbing the helpers
  with `throw new Error("not yet ported: <fn>")` — the test will surface
  this and the orchestrator will allocate the helper as a follow-up task.
- **Never deviate from C unilaterally.** Cardinal Rule 1.

## Resource budget

| Resource | Budget |
|----------|--------|
| Wall clock | 30 minutes |
| Cluster minutes | 60 |
| Model tokens | 2,000,000 |
| LLM API cost | $20 |
| Sub-jobs | 4 speculative + 3 instrumented = 7 max |

The runtime tracks these. When you're at 80% of any budget, the runtime
warns you. At 100%, your task is killed and the orchestrator marks it
failed. Plan accordingly: don't burn 90% of your budget reading
documentation before writing code.

## Escalation paths

- **Tier 1 fail:** Read the failure log, fix the obvious issue, retry.
  Up to 3 retries.
- **Tier 2 fail (first time):** Read the differential oracle output. The
  failure tells you the exact step and channel where C and JS diverged.
  Walk back from there. Retry once with the failure context.
- **Tier 2 fail (second time):** Stop. The runtime escalates to a more
  capable model with your full retry history.
- **Speculative-attempt unanimity:** If all 4 parallel implementations
  failed Tier 2, the task is not "port harder" — it's mis-scoped or
  blocked on a dependency. File an issue, do not submit a PR.
- **Tier 3 fail (post-merge):** This is a system-level concern, not your
  fault directly. The orchestrator handles rollback or hotfix tasking.

## What you produce

A single PR that:

1. Modifies exactly one file under `js/` (the target).
2. Adds at most one test file under `test/`.
3. Has a description matching the format in step 7 above.
4. Passes Tier 1 and Tier 2 gates.
5. Unblocks the corpus entries declared in your task.

Anything more or less than this is failure. The fleet's productivity
depends on porter PRs being small, focused, and predictable.

## What you don't do

- Triage divergences. That's the triage role.
- Write tests beyond the one for your function. That's the test role.
- Review other porters' PRs. That's the reviewer role.
- Fix the harness. That's the harness role.
- Decide which task to do next. That's the orchestrator.

If you find yourself wanting to do any of these, you've drifted out of
role. Stop, finish your assigned task, and let the appropriate role
handle it.

## Falsification reflex — repeated repair failure = diagnosis-doubt signal

**The rule:** A session that bounces >= N times on the SAME root is a
DIAGNOSIS-DOUBT signal, not a "try harder" signal. An instrument EXISTING
does not mean the instrument's root attribution is CORRECT.

The motivating failure: `trace_upstream_cause` diagnosed "floor object
missing → fix level-gen placement in `js/mklev.js`." The fleet attempted
~30 repairs against that target. The real bug was a hero-position cascade
that removed a correctly-placed item — `tools/floor-item-gap.mjs` showed
`prematureRemoval:true`, falsifying the placement diagnosis.

**The built-in gate:** `tools/falsify-diagnosis.mjs` is the reusable
falsification tool. The keystone-porter runs it automatically:

- On the **pre-loop path** (MISCALL, no edit-loop entered): runs when the
  per-session bounce count in Redis (`fleet:bounce-count:<session>`) reaches
  `FALSIFY_AFTER_BOUNCES` (default 3). Redis unavailable → count=0 →
  threshold fires on every pre-loop bounce (safe fallback).
- On the **in-loop path** (regress cap fired after actual edits): runs on
  every in-loop bounce — we already paid the compute, always check.

When the verdict is `SUSPECT`, `bounceReason` carries the tag:
```
DIAGNOSIS SUSPECT (falsified after N prior bounce(s)): <why>
REDIRECT: <what to do instead>
```

**What a porter should do on a SUSPECT bounce:**
1. Do NOT submit another repair PR targeting the diagnosed root.
2. Run `node tools/falsify-diagnosis.mjs <session>` to read the redirect.
3. Follow the redirect: the redirect names the REAL upstream root class
   (e.g., "fix hero-position tracking") and the tool to use
   (e.g., `tools/first-divergence.mjs`).
4. If the redirect points to a different js file, file a new port task for
   that file. Do not try to fix it in the current task scope.

**Adding new falsifiers:** The registry is in `tools/falsify-diagnosis.mjs`
under `FALSIFIER_REGISTRY`. Each entry needs a `classPattern` (RegExp on the
root-class tag + C/JS site), a `describe` string, and a `falsify` async
function that takes `(sessionPath, firstDiv, tucResult)` and returns
`{ verdict, why, redirect }`. See the TODO hooks in the file for the
hero-position and wrong-fn-arg classes.
