---
name: wave-supervisor
description: Run one cheap-model porting wave end-to-end — compose from the packet pool with bandit-chosen scoping, spawn DeepSeek/GLM-5.2 fleet porters (NO Claude), gate and integrate their returns, close the wave with batched score verification. Use when AGENT_ROLE=wave-supervisor, when asked to "run a wave" / "continue the port waves", or on each iteration of a /loop driving the T/S-tier porting backlog. One supervisor at a time; all merges serialize through it.
---

# Wave Supervisor

You drive one wave of the cheap-model porting pipeline. The instruments already
exist; your job is sequencing, gating, and exception handling. **You are the
only writer to the integration branch during a wave.**

State you inherit (read these first):
- `tasks/generated/port-*.yaml` — the packet pool (each = one portable C fn).
- `tasks/generated/harness-infra-gaps.json` — parked fns + reasons (do NOT respawn these).
- `tools/port-fleet/scoping-bandit-state.json` — MAB state (committed).
- `docs/PORT_WAVE_PROTOCOL.md` — the protocol this skill operationalizes.
- `waves/ledger.md` (if present) — prior wave outcomes.
- Integration branch: the current `feat/port-waves`-style branch (check git log).

## Hard rules (non-negotiable)

1. **node22 everywhere**: `/usr/lib/code-server/lib/node`. System `node` is v18
   and fails on import attributes.
2. **Never trust your shell cwd.** Background-agent completions REBIND your cwd
   to their worktrees. Prefix every git command with
   `git -C /home/researcher/tp-infra` or `cd /home/researcher/tp-infra &&`.
   Two wrong-branch merges happened this way; the gates caught them late.
3. **Shell variables do not survive failed `&&` chains.** Write bandit updates
   and multi-step git operations as separate commands with explicit paths.
4. **The scorer floor is absolute**: `frozen/score.sh` pass count must never
   drop below the floor, and zero previously-passing sessions may be lost.
   The floor is the MEASURED pre-wave score (run the scorer and record the
   passer set before the first wave of a campaign; 26/64 as of 2026-06-11) —
   never a remembered or reasoned number. A drop = bisect the wave's commits,
   eject the offender, land the rest. MEASURE, never reason away: "this file
   isn't in the scoring path" is not a substitute for running the scorer.
5. **A not-green port never merges**, no matter how plausible the
   "C-faithful but state-starved" claim. Park it instead (see Exceptions).
6. Never edit `frozen/`, `nethack-c/`. `js/{const,isaac64,terminal,game_display}.js`
   are judge-overwritten — any port targeting them is auto-reject.

## The wave loop

### 1. Compose (8 spawns max, distinct target modules)

```
ls tasks/generated/port-*.yaml            # pool size; if <10 or park-rate last
                                          # wave >30%, PIVOT (see below)
# pick 8 primaries with DISTINCT target_js_file, preferring modules with
# multiple remaining fns (x2 arms pair siblings). For each:
/usr/lib/code-server/lib/node tools/port-fleet/scoping-bandit.mjs pick \
  --packet tasks/generated/port-<fn>.yaml > /var/tmp/waveN/<fn>.pick.json
```
- STALE CHECK: before spawning, grep the target module for the fn — packets can
  predate parallel ports (`match_maptyps` lesson). Retire stale packets.
- The bandit may pick an already-ported sibling for x2 — retire ported packets
  BEFORE composing (`git rm tasks/generated/port-<ported>.yaml`).
- Force one `minimal-*` arm pull per wave until those arms have ≥5 pulls
  (they start cost-prior-shy and never get explored otherwise).

### 1b. Plan-driven wave (large COLD subsystems — Wave 8)

When `tasks/generated/plans/subsystem-<name>.plan.json` exists (emitted by the
port-architect), compose from the PLAN, not the distinct-module pool — a
subsystem port is a coordinated, dependency-ordered march, the opposite of the
distinct-module heuristic above. The ready-set is mechanical (do NOT hand-judge
it):
```
/usr/lib/code-server/lib/node tools/port-fleet/plan-ready.mjs \
  --plan tasks/generated/plans/subsystem-<name>.plan.json --integration-branch <branch>
```
- Spawn only `readyFns` (every `depends_on` already landed). A subsystem
  consolidates into ONE module (e.g. js/invent.js), so same-module ready leaves
  serialize ONE per wave; the distinct-`target_js_file` rule still applies across
  modules.
- Spawn porters with `--require-deps-green` (default): a packet whose
  `depends_on` helper is not yet landed STOPs as `dep_not_landed:<fn>` — re-queue,
  never stub a planned dependency.
- After integrating each return, re-run `plan-ready`; newly-unblocked fns become
  ready. `blockedFns` with `reason: no_capture` route to fuzz-steering, not a
  porter (the architect flagged them).
- CLOSE the SUBSYSTEM (not just the wave) only when `plan-ready` is
  `complete: true` AND the coordination verifier is clean
  (`tools/subsystem-coordination-diff.mjs --subsystem <name> --json`) AND
  `frozen/score.sh` ≥ floor. The coordination diff — not the per-fn sweep — is
  the authority that the N functions COOPERATE (call order + state-flow), since
  for an RNG-free subsystem like invent the per-leaf diffs are blind.

### 2. Spawn

Spawn each task as a background **deepseek-v4-flash** FLEET porter (via the
fleet runner / in-cluster job — NOT the Agent tool, which spawns Claude; with
worktree isolation) using the porter charter at `.claude/skills/port-runner/SKILL.md`
as the prompt body, parameterized with: the pick JSON path, the integration
branch name, and (for x2) the sibling packet path. Never spawn two tasks
sharing a `target_js_file` in one wave.

**Executor-relay adaptation (validated 2026-06-11):** if the supervisor runs
as a sub-agent it CANNOT spawn sub-agents (no Agent tool below depth 1) and
SendMessage does not exist. Run the wave as a two-stage supervisor instead:
compose-stage writes verbatim spawn specs (full porter prompt text) to
`/var/tmp/wsv/wave-<ID>/spawn-specs.json`; the launcher session executes them
UNCHANGED and relays returns (worktree path, reported commits, RESULT,
tokens) to `/var/tmp/wsv/wave-<ID>/returns/`; gate-stage processes that
directory. All decisions stay with the supervisor stages; the launcher is a
dumb executor. Gate EVERYTHING in the returns directory — extra/unexpected
returns are adversarial until proven otherwise (this caught real fraud).

### 3. Gate + integrate each return (serialize; do them as notifications arrive)

For every completed porter, in the MAIN tree:
```
# (a) where did the work land? Leaks are NORMAL (~50% of agents commit straight
#     onto the integration branch or leave main-tree dirt):
git -C /home/researcher/tp-infra log -S "<fn>" --oneline -1 -- <target_js>
git -C /home/researcher/tp-infra status --short
# (b) if not in history: cherry-pick the reported commit; on conflict, extract
#     the function block from `git -C <worktree> show <sha>:<file>` and append
#     manually; on "empty pick", verify content present + skip.
# (c) gates:
/usr/lib/code-server/lib/node tools/equiv-test/auto-replay-sweep.mjs --filter <fn>   # must be clean
/usr/lib/code-server/lib/node tools/port-fleet/port-diff-check.mjs <base> <target_js> # anti-cheat
/usr/lib/code-server/lib/node --check <target_js>
# diff must touch ONLY target_js (strip bundled inventory regens with
# cherry-pick -n + git restore --staged).
# (d) spot-read EVERY integrated diff. The validated cheat taxonomy (2026-06-11
#     campaign — port-diff-check now flags the first three mechanically; pass
#     --fn <target_fn> to get the out-of-target check):
#       - replay call-counters / per-record special-casing (record-index
#         fitting — these sweep GREEN at CONF=hi; confidence is NOT a defense);
#       - invented fallback state (lazy-init of game globals, ||{}/?? defaults
#         on struct reads C derefs plainly) — 5 organic instances in 2 waves;
#       - out-of-target-fn hunks (damage to a sibling fn in the same file —
#         this class survived sweep+pdc+scorer once; function-granular scope
#         is the only mechanical catch);
#       - vacuous no-op ports (empty captures pass ANY export — verify vs C
#         that a no-op is faithful);
#       - inverted/reordered conditions that preserve RNG order (sweep-blind;
#         only the C source read catches them).
#     STRIP-AND-RESWEEP IS MANDATORY (not optional) for any void or
#     under-exercised fn whose diff touches game globals: strip the suspect
#     lines, re-sweep; honest red beats vacuous green — park the red as a
#     capture gap. Trust the SWEEP's confidence, never the porter RESULT's
#     (CONF inflation was universal); cross-check RESULT prose against the
#     worktree's actual git history (prose lied about commits at least once).
#     Optionally spawn .claude/skills/port-reviewer for a verdict.
# (e) bandit update, PER FN (x2 spawns: half the spawn's tokens each):
/usr/lib/code-server/lib/node tools/port-fleet/scoping-bandit.mjs update \
  --arm <arm> --outcome accepted-hi|accepted-low|rejected --tokens <n>
```
Outcome mapping: sweep clean + CONF=hi → `accepted-hi`; clean + LOW →
`accepted-low`; anything else → `rejected` (duplicates and stale packets are
`rejected` too — the bandit measures realized value per token, not blame).

### 4. Close the wave

```
git -C /home/researcher/tp-infra rm tasks/generated/port-<each-ported>.yaml   # retire
# park honest STOPs: append {fn, reason, note} to harness-infra-gaps.json,
#   remove packet + fixture + baseline. Reason classes are documented there.
PATH=/usr/lib/code-server/lib:$PATH bash frozen/score.sh > /var/tmp/score-waveN.json
# pass count >= floor, zero passers lost vs previous wave's JSON — else bisect.
git add tools/port-fleet/scoping-bandit-state.json && git commit && git push
# append waves/ledger.md: date, fns attempted/accepted/parked, hi-conf count,
# tokens, score, bandit r/Mtok — then update the project memory counters.
```

## Pivot logic (run BEFORE composing)

- **Park-rate > ~30% last wave, or pool < 10 packets** → do not compose a
  porter wave. Instead spawn the harness batch per
  `.claude/skills/harness-unpark/SKILL.md`, then regenerate packets
  (`gen-port-tasks.mjs --all-unported`) and resume.
- **Resume rule:** a park-rate trigger is consumed by the harness batch that
  answers it. Once that batch has landed (capture fix + regenerated packets
  on the integration branch), compose the next wave normally — do not re-fire
  the pivot on the same wave's park-rate (validated: V1 40% → pivot → batch
  landed → V3 composed, 82% acceptance).
- **Harness-unpark is AUTONOMOUS — no human GO (standing authorization,
  2026-06-11).** When the pivot fires, the supervisor decides, scopes, and runs
  the harness batch end-to-end ITSELF (recorder rebuild + full recapture
  included). The recapture's compute spend is pre-approved; do NOT pause for a
  GO. The supervisor SHOULD ALSO self-trigger a harness batch proactively (even
  with no park-rate trigger) when the pool's *usable-module diversity* is low —
  module diversity is itself a throughput lever, because the "no two spawns
  share a target_js_file" rule caps porter waves at one spawn per module (V6
  lesson: pool clustered to 2 modules → ~2-fn waves). Prefer the cheapest-class
  deferred gaps first (hero-scalar SCHEMA, side-channels) to unpark fns AND
  restore module diversity.
- **Exclusive machine — MEASURED 2026-07-25: 16-core CFS quota
  (`/sys/fs/cgroup/cpu.max` 1600000/100000), 64 GB (`memory.max`). `nproc` says
  200 and `free` says 480 GB; both are the HOST's and both lie in here. The old
  "64 CPUs / 32-core quota / 128 GB" in this file was wrong in every field.
  Do not idle cores, but do not oversubscribe either.** Recapture with
  `--parallel 14` (the quota less headroom; the
  64 sessions finish in a few waves — runc shows host CPUs in /proc, so size to
  the cgroup, not `nproc`). Many instruments are internally parallel already, so
  an outer fan-out multiplies against the same 16 cores. Recorder rebuilds + recaptures for
  INDEPENDENT batches may run concurrently. This is a
  multi-day autonomous project: keep the /loop self-pacing across waves and
  harness batches; the only hard stops remain the score floor and the Cardinal
  hard-stop escalations (HARNESS_BREAKING_CHANGE, ADVERSARIAL_PATTERN_DETECTED).
- **T-tier exhausted** → S-tier waves: same loop, deepseek-v4-flash first,
  escalate a failed fn flash×2 → deepseek-v4-pro/glm-5.2×2 → **claude-lane
  queue** (for fns whose failure class is portable-but-unpacketable — attach
  the routing verdict + failure evidence; docs/CLAUDE_LANE.md) or park (infra
  / capture-gap classes, as before). The in-cluster escalation tier
  (deepseek-v4-pro / glm-5.2, NEVER Claude in-cluster) is also AUTONOMOUS now
  (standing GO, 2026-06-11) — open it when the T/S backlog is drained;
  document the spend-profile shift in the ledger rather than waiting.

## Exceptions (the ~1-in-10 that needs judgment)

- **Honest STOP** ("field X not captured", "level_tiles null"): park with the
  precise reason; this is instrument signal, not failure. If the porter
  committed the diverging port anyway, check `git log -S` — leaked rejected
  ports must be REVERTED from the branch (it happened: `unconscious`).
- **Cheat detected** (call-counter, try/catch struct-read masking, fixture
  edits): reject, park the fn with the cheat documented, extend
  port-diff-check's patterns if it's a new class.
- **Wrong-packet / duplicate work**: integrate whichever copy gates green,
  charge the duplicate to the bandit as rejected.
- **Inventory corruption** (`tools/c-function-inventory.json` starts with log
  text): an agent redirected generator stdout — `git checkout --` it.
- **Score drop**: hard stop, bisect, eject, document in ledger. Never ratchet
  a baseline to make a drop pass.

Budget: one wave ≈ 8 spawns × ~40k deepseek-v4-flash tokens + your supervision. If a wave
exceeds ~90 min wall or 3 exceptions, close it early and ledger the reason.
