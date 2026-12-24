# Handoff Plan — Fuzzer Leverage + Moveloop Keystone (2026-05-28)

Self-contained plan for continuation on another machine. Written by the
orchestrator session of 2026-05-28. Lead items are the two fuzzer-leverage
tools (#1, #2); the keystone follow-up chain is captured because its diagnosis
was deliberately not committed (see §4) and must not be lost.

---

## 0. State snapshot

- **PASS: 7/64** (unchanged this session — all gains were depth, not flips).
- **Commits landed this session** (on `main`, local-only — push from this or
  the other machine):
  - `8a42181` port(m_initinv): `MONS[mndx][5]→[6]` row-index fix (isAnimal/
    mindlessMon were broken for all monsters) + attacktypeExpl. seed0362 +6.
  - `85d322f` port(dog_goal): implemented missing `,` pickup (`dopickup`) +
    `could_reach_item` + `clear_path`. seed0005 +49.
  - `468830b` tool(orchestrator): cross-role bandit Phase-2 wiring, gated behind
    `ORCH_CROSS_ROLE_BANDIT=1`, **default-off = legacy greedy (verified
    bit-identical)**. Not yet enabled (see §5).
- **Infra now working:** Redis is UP (cluster DNS, not localhost — see §1);
  the fuzzing pool runs end-to-end (`tools/fuzzing-pool/run.mjs`).
- **Regime:** stub-finder shows 41/44 divergence groups are OFFSET (miscalls →
  investigator), only 3 GENUINE. The project is **investigation-bound**, not
  port-bound. Tools below are about making the fuzzer feed that reality.

## 1. Environment & discipline (read before doing anything)

- **node22 for ALL tooling/gates:** `export PATH="$PWD/node-v22.18.0-linux-x64/bin:$PATH"`
  (default `node` is v18 and fails gates). On a fresh machine, install node 22
  if that tarball isn't present.
- **Redis:** UP at `redis-master.teleport.svc.cluster.local:6379`, reachable
  from the dev VM directly (no port-forward). `source ~/.config/teleport/secrets.env`
  then `redis-cli -h redis-master.teleport.svc.cluster.local -p 6379 -a "$REDIS_PASSWORD" --no-auth-warning ping`.
  In node use `tools/redis-config.mjs` (`loadSecretsEnv()` + `resolveRedisConfig()`).
  Do NOT ping `127.0.0.1` and conclude "Redis down" — that's the recurring trap.
- **Never `git add -A`** — the tree has many untracked binaries (node, sessions-shrunk,
  harness/build artifacts). Always `git add <explicit paths>`.
- **Strict re-gate every porter change:** `git checkout <prior-commit> -- tools/depth-baseline.json`
  then `node tools/depth-of-divergence.mjs --strict`. Require **0 regressions**
  (all 7 passing sessions stay passing) AND net advance. Never edit the baseline
  to absorb a regression (Cardinal Rule 5). Baseline ratchet UP after a clean
  advance is legitimate; commit it explicitly and say so.
- **Worktree isolation has a HEAD-reset bug** — prefer sequential porters on
  `main` (no worktree) or read-only investigators.

## 2. PRIORITY 1 — Fuzzer tool #1: init-artifact filter (highest ROI)

**Problem (measured):** In the smoke run, **~43% of the corpus (897/2068, the
top-3 signatures) was a single init-replay *artifact*** — `randomize_gem_colors`
diverging at RNG index 1–2 (C calls `rn2(2)@o_init.c:89`, JS calls nothing).
This is NOT a bug: `randomize_gem_colors` is correctly ported AND called (the 7
passing sessions match early-init RNG). It's the JS replay harness initializing
fuzz-mutated IR differently than the C recorder. The fuzzer "finds" this same
non-bug ~900×, swamping the signal.

**File:** `tools/fuzzing-pool/divergence-scan.mjs` (the differential oracle over
fuzz corpus).

**Approach (bounded; deeper init-alignment is a follow-up):**
1. Investigate WHY fuzz IR replays a different init path (is `randomize_gem_colors`
   genuinely skipped in JS replay for mutated IR, or an init-order/option
   difference?). Compare the C recorder init vs JS replay init for a fuzz entry.
2. Add a classifier that tags a divergence as `HARNESS_INIT_ARTIFACT` when the
   first divergence is in the init prefix (small RNG index, before gameplay) on
   a function known to be ported-and-called. Quarantine that class out of the
   porter-task stream; emit a stat: "N entries / M signatures reclaimed."
3. Ideal end-state (follow-up): align JS replay init to the recorder for fuzz IR
   so these never register as divergences.

**Test fixture:** `/tmp/fuzzing-pool-run-*/findings.jsonl` is ephemeral —
regenerate with §6. Acceptance: the `randomize_gem_colors` idx-1/2 class no
longer appears as porter tasks; report shows ~half the corpus reclaimed as
either PASS or pushed to a real (deeper) first divergence.

## 3. PRIORITY 2 — Fuzzer tool #2: inline GENUINE/OFFSET classifier + routing

**Problem (measured):** `triage.mjs` files raw divergence tasks with
`target_c_function` unresolved and NO GENUINE-vs-OFFSET classification. But
`tools/stub-finder/scan.mjs` already implements exactly that classification
(via `tools/cref-extract`). Run after-the-fact, it showed 41/44 OFFSET. The
fuzzer should self-classify and auto-route.

**File:** `tools/fuzzing-pool/triage.mjs` (reuse `tools/stub-finder/scan.mjs` /
`tools/cref-extract/extract.mjs` — do NOT reimplement the classifier).

**Approach:**
1. For each filed task, run the cref-classification: is the JS `rn2(arg)` a
   literal RNG site in the named cFn?
   - **GENUINE** (site is real, wrong earlier branch) → `port_function` task.
   - **OFFSET** (arg not in cFn's literal table → upstream miscall) →
     `investigate_miscall` task (route to investigator).
   - **artifact** (from #1) → drop/quarantine.
2. Resolve `target_c_function` and stamp the classification + suggested role onto
   each task so the orchestrator dispatches the right agent type (the bandit
   role dimension already includes `investigate_miscall`, see `468830b`).

**Test fixture:** the same regenerated `findings.jsonl` + `porter-tasks.jsonl`.
Cross-check against `node tools/stub-finder/scan.mjs --json` on the 64 contest
sessions (44 groups, 3 GENUINE) to confirm classifier parity.

**Why #1 + #2 first:** together they convert the fuzzer from "mechanically runs,
produces mostly noise + mis-typed tasks" into "produces correctly-typed,
deduplicated, novel work" — the precondition for any continuous/autonomous loop.
Without them, turning on continuous fuzzing floods the bug board with
`randomize_gem_colors` × 900.

## 4. Keystone follow-up chain (highest PASS-leverage — diagnosis captured here)

The Round-4 Opus agent pinned the moveloop keystone but **did not commit** (the
C-faithful fix exposes 8 coupled regressions; Rule 5 forbids committing them).
The diagnosis, captured so it isn't lost:

- **seed1900 root:** with `rest_on_space=Off` (corpus default), C routes
  top-level **space** through `bad_command` (`cmd.c:4502`): `context.move=0`,
  prints `Unknown command ' '.`, consumes no turn. JS (`js/cmd.js`, the
  `else if (ch===' ')` branch ~line 2083) wrongly sets `context.move=1` (treats
  space as wait) → fires a spurious per-turn block (distfleeck) before the next
  command. C-faithful fix advances seed1900 +5 with RNG matching C completely.
- **mfndpos hypothesis SUPERSEDED:** the distfleeck `rn2(5)` mismatch is
  wrong-*turn* firing, not a neighbor-count (6-vs-8) bug.
- **Why the space fix can't land alone (8 regressions):** in seed0060 and
  seed0361–0367, spaces are `--More--`/welcome/level-up dismissals that should be
  consumed INSIDE the command via `nhgetch`/`more()` but LEAK to `rhack`. The old
  wrong `move=1` coincidentally RNG-matched C there.

**CONVERGED CONCLUSION (4 agents, 2026-05-29): the keystone is the
`multi`/occupation moveloop port — do it FIRST, everything else is downstream.**
`js/allmain.js moveloop_core` (229-344) is a strict one-key-per-call,
at-most-one-per-turn-block model with NO `gm.multi` loop. Proof: seed0362 step
41 `T` → C `dotakeoff→armoroff` schedules `nomul(-5)` (multi-turn occupation,
afternmv=Armor_off); the per-turn engine fires 26× across the 5-turn `multi<0`
countdown before `unmul` (hack.c:4095). JS can't express that. So:
**PORT FIRST** — the `gm.multi`/occupation machinery in `js/allmain.js moveloop_core`:
C `allmain.c:295` (`do{}while(multi>0)` repeat-count loop) + `:543-569`
(`go.occupation` driver) + the `multi<0` `nomul`/`afternmv` countdown that fires
the per-turn engine once per delayed turn and runs `afternmv` on completion.
Then T/W/P, run-commands, lock-pick (seed0077), and the welcome+space drop-ins
all attach on top. The steps below are now *downstream* of this port.

**Execution order (do upstream first, then the space fix):**
1. **`--More--`/welcome space-leak (NEW blocker).** Ensure the "Hello X, welcome
   to NetHack!" pline issues a `more()`/`nhgetch` that consumes its dismissing
   space (`allmain.c` newgame / `js/allmain.js`). And `#levelchange`/`pluslvl`
   loop (`js/wizcmds.js:105` → `js/exper.js:273`) must consume one space per
   level-up `--More--` so none leak.
2. **Apply the space fix** in `js/cmd.js`: `else if (ch===' ' && game.flags?.rest_on_space) await donull(); else → "Unknown command ' '.", context.move=0`. Re-gate (expect seed1900 +5, distfleeck cluster movement, 0 regressions).
3. **Run-commands** `H/J/K/L/Y/U/B/N` — `js/cmd.js rhack` dispatch + `gm.multi`/
   `context.mv` run-state in `js/allmain.js moveloop_core` (C `allmain.c:573-600`).
   seed0060 is the canary; seed0004 (dog_move) unblocks via this.
4. **Occupation subsystem** — `js/allmain.js moveloop_core` `go.occupation` block
   (C `allmain.c:543-569`), currently unported; gates seed0077 + ~17 latent
   (apply lock-pick / search / dig / eat occupations).
5. **moves++ timing** — C increments `svm.moves++` at the TOP of `moveloop_core`
   (allmain.c:295) before `rhack`; JS increments AFTER (`js/allmain.js:337`).
   Reconcile so `fastforward_step` selects the right per-turn variant. Coupled to 1–4.

These all touch `moveloop_core` and are **coupled** — sequence them, one owner,
strict-gate each. This is the path most likely to convert depth into PASS flips
(it gates the #1 distfleeck-14 cluster + the closest-to-PASS sessions).

## 5. Broader roadmap (after #1/#2)

**More fuzzer leverage:**
- **#3 Divergence-novelty reward for the Pool-D mutator bandit** (`harness/bandit.c`,
  `harness/mutator.c`) — reward arms on *new unique first-divergence cFn*, not raw
  edge coverage. Arms are still at α=β=1 (never rewarded; `bandit:global.total_execs`
  was 0). C/harness change — outsized blast radius, do carefully, not in parallel.
- **#4 First-divergence-depth corpus minimizer** — keep one representative per
  (first-divergence cFn), prefer deepest matched-prefix. Collapses ~2068→~174.
- **#5 Divergence-frontier tracker** — map cFns ever driven to a divergence vs
  `tools/c-function-inventory`; direct fuzzing toward the unexplored frontier
  instead of re-grinding the per-turn engine.

**Agent loops:**
- **Closed loop:** Pool-D fuzz → divergence-scan (with #1 filter) → cref-classify
  (#2) → bandit-routed dispatch → reward back to BOTH bandits (mutator=novelty #3,
  orchestrator=sessions-unblocked). The CLAUDE.md architecture diagram minus the
  three missing links (#1 filter, #2 classifier, #3 novelty reward).
- **Investigator-first fleet:** 41/44 OFFSET means the bottleneck is tracing
  miscalls to missing callers. Fuzzer surfaces the OFFSET frontier; investigators
  convert OFFSET→GENUINE porter tasks.
- **Root-mass re-sensing:** use the fuzzer as a sensor of which root holds the
  most corpus mass; after a keystone lands, re-fuzz and watch the mass shift.

**Enable the bandit (commit `468830b`):**
1. Bootstrap arms from the live bug board: `node tools/orchestrator/cross-role-arms-init.mjs`
   (also emit `investigate_miscall` arms, not just `port_function`).
2. One-liner: have `tools/orchestrator/commit-protocol.js` return
   `sessionsUnblocked` so the reward denominator is exact (today's fallback uses
   validate `status==='success'` ⇒ {0,0.5,1}, right sign only).
3. Run with `ORCH_CROSS_ROLE_BANDIT=1` and watch `[bandit]` logs; A/B vs greedy.

## 6. Regenerate the fuzz test fixtures (they live in /tmp, not the repo)

```bash
export PATH="$PWD/node-v22.18.0-linux-x64/bin:$PATH"
export AFL_SKIP_CPUFREQ=1 AFL_I_DONT_CARE_ABOUT_MISSING_CRASHES=1 AFL_NO_AFFINITY=1
node tools/fuzzing-pool/run.mjs --duration 60 --cores 4 --dry-run --json \
  > /tmp/fuzz.json 2> /tmp/fuzz.err
# outputs: /tmp/fuzzing-pool-run-<ts>/{findings.jsonl,porter-tasks.jsonl,merged-queue}
```
Requires AFL++ (`afl-fuzz`), `harness/build/{nethack-afl,mutator.so,bandit,sysconf}`.
If `nethack-afl` isn't built on the new machine, rebuild via `harness/build/afl.mk`
(see `reference_fuzzing_toolchain` — AFL++ 4.09c + clang, apt-installed).

## 7. Pointers

- Live status: `tools/dashboard/state.json`.
- This session's investigations: `tools/investigate-seed0077-mcalcmove.md`,
  `tools/investigate-seed1900-zapyourself.md`.
- Bandit design: `docs/BANDIT.md`; the wired proposal:
  `tools/orchestrator/cross-role-bandit.PROPOSAL.md`.
- Cardinal rules: `docs/CARDINAL_RULES.md`. Tooling philosophy:
  `docs/TOOLING_PHILOSOPHY.md` (the 30/60 rule; schema-expansion > visible-bug —
  the #1 init-artifact filter is exactly an oracle/schema fix).
