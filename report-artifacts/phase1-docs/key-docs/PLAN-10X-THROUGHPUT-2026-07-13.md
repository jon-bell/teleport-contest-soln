# Plan — 10x Fleet Throughput (2026-07-13)

> **Delivery status (2026-07-20).** W1 (scoped mints + buildtool warm-start), W2
> (gate-cost-aware ladder + provider-error refunds), W3 (`wsi-merge --kind instr`
> commission-merge lane), and W4 (dispatcher-road registry fill via
> `registry-fill.mjs`, now multi-dispatcher) are **landed**. The subsequently
> discovered dominant bottleneck was NOT covered by the original W1–W5: harness
> commissions pile up unexecuted, so the porter pool starves on capture-blocked
> packets. That gap is closed by the **harness-batch-execution flow** —
> `tools/fleet/harness-batch-queue.mjs` + the supervisor-run recapture→gen-port-tasks
> chain (`docs/HARNESS-BATCH-EXECUTION.md`), which produced a stream of autonomous
> restore/save landings. Score floor held at 36/64 throughout. Remaining W5
> (screen frontier) tails are keystone-class (async blocking-pline; see the
> seed4200 memory chain) — correctly parked, not force-minted.

Companion to `NEXT-SESSION-PLAN-process-hardening.md`. That plan is the defect
taxonomy and audit list; this plan is the growth model built on it: what
"performance" means, where the measured bottleneck actually is, and the three
multiplier stacks that compound to ~10x. Standing constraints unchanged
(WHO-PORTS, floor gate, frozen files, Cardinal Rules, research goal =
generalizable autonomous method).

## 0. What "performance" means

Two numbers, both per unit of wall-clock, neither per supervisor-hour spent
substituting for the fleet:

- **P1 — fn-landings/day on main** (fleet-ported, oracle-gated, floor-held).
  Measured now: ~55 integrations over 3 days ≈ **18/day, and falling** (see §1).
- **P2 — session flips** (the leaderboard). Now 36/64; cadence ≈ 1/day at best,
  and each flip today consumes heavy supervisor diagnosis.

10x = **P1 ≈ 150–200 landings/day sustained** and **P2 bounded by keystone
campaign progress, not by infra stalls or supervisor attention**. Headroom
exists: 2,177 unported fns (402 RNG-consuming), ~350 dispatcher-road commands,
21 of 28 failing sessions in 5 keystone classes.

## 1. The measured bottleneck stack (today's survey)

Measured on the live system, most-binding first:

1. **Packet supply is EXHAUSTED.** `porter-feed-loop` log: `0 never-attempted
   remaining` every cycle; retry bench = 171 packets of which **~165 held
   (infra/mis-scoped)** — the fleet is running **waves of ONE porter** while
   the loop is configured for 10 and the box/cluster could run 30+. The fleet
   is not weak; it is starving.
2. **Packet generation is capture-bound.** 648 packets ever generated from
   2,177 unported fns. The gaps ledger (`harness-infra-gaps.json`, 54 entries)
   says why: **43/54 are `weak-oracle`** — records exist but are too thin
   (n<5, records_run:0) for the oracle to validate a correct port. Not schema
   bugs; corpus depth/variety.
3. **The dispatcher road is proven but ~10% exploited.** Command-replay oracle
   is E2E-proven (use_camera landed by deepseek-pro, oracle-gated). Registry
   has **38 rows**; the addressable surface is ~207 apply-class handlers +
   144 `do*` commands. Same-dispatcher handler = 1 registry row (data work);
   new dispatcher = 1 trampoline + 1 wish-seed recipe.
4. **Silent infra defects tax every run.** 2026-07-13: ~14 consecutive "model
   can't do it" verdicts decomposed into the 10 defect classes; each burned
   3–5 fleet rounds *plus supervisor diagnosis hours*. Supervisor attention is
   the scarcest resource in the system; today it is spent as a human debugger
   of silent failures.
5. **Concurrency knobs are conservative** (MIN_RUNNING=3, WAVE=10,
   INTERVAL=900s) — currently irrelevant (supply-starved), binding the moment
   supply returns. Cost is a non-issue: ~$0.05/run at DeepSeek cache-hit
   prices; tokens were already proven to be the wrong thing to ration.

The 10x model: **throughput = supply × yield × concurrency.** Each stack below
is worth 2–8x independently; they multiply because they bind at different
points.

## 2. Stack S — Packet supply (target: never <50 feedable; est. 5–8x)

**S1. Scale the dispatcher road (fastest, proven).**
- Fill registry rows for the remaining doapply handlers (~170 beyond the 38).
  Data-map work — fleet/agent-doable from the C switch + capture fixtures.
- Build the 4–5 new dispatcher lanes: doread / dozap / doeat / doquaff /
  dodrink — each is one `#ifdef CAPTURE_FN_<disp>` trampoline + one wish-seed
  recipe (the SCALING recipe), then the handler rows are data again.
- The `--mintrap` mode (just landed) is the same pattern for monster-side
  traps: 52 bear-trap records waiting; thicken per-ttyp fixtures via synthetic
  trap seeds. Unlocks the trapeffect_* TOP packets (seed0004/seed0500 —
  supply AND score).
- Yield estimate: ~300 packets on a paved road with a working oracle class.

**S2. Standing capture-growth lane (the weak-oracle killer).**
Today capture-growth is reactive per-fn hand work. Make it a loop:
- Rank every thin-oracle fn by (packets blocked × sessions touched × record
  count deficit). Inputs exist: gaps ledger, oracle-strength audit
  (`tools/oracle-strength.json` — currently 165h stale; refresh it and put it
  on a cadence), capture-adequacy gate.
- Auto-execute the named seed recipes from the ledger (wish-lane, session-lane,
  synthetic seeds), ship captures, and let the existing `--reprobe-held`
  machinery unhold packets (already wired and observed working: reprobe flipped
  5 VACUOUS→UNPORTED_READY this session).
- Converts the 43 weak-oracle holds and, more importantly, keeps NEW packets
  from being born held.

**S3. Class-unpark schema batches (each fix unblocks tens of fns).**
harness-unpark is pre-authorized and parallel-32. Queue by class size:
uprops/HStun (29 fns), prev-position ux0/uy0/uz0 (~25 fns), level.flags
scalars (noteleport class), eshk/mextra marshal, migrating_objs chain,
buried-obj chain, objects side-channel (g_at/obj_here/container_at — the
221-fn side-channel-blind class is the single biggest named multiplier in the
memory base). Batch several schema fixes per recorder rebuild+recapture cycle
— the rebuild is the expensive step, so amortize it.

**S4. Regeneration cadence.** Re-run gen-port-tasks after every capture ship —
AFTER the audit-D fix (it destructively rewrote the gaps ledger once). Every
capture ship should mechanically translate into new feedable packets without a
supervisor touch.

## 3. Stack Y — Yield per dispatched run (the process-hardening plan; est. 2–3x)

Part 1 audits A–H of the process-hardening plan, re-ordered by leverage:

- **Y1 (FIRST): tracer packets + nightly lane-walk** (plan Part 3). One
  synthetic packet per lane class in `tasks/generated/tracers/` (dir does not
  exist yet) walked through selection→prompt→execution→gate→integration
  (dry-run) nightly. This converts *every* other defect class from a
  silent-stall-diagnosed-by-supervisor into a red tracer — it is the
  meta-fix, so it goes first.
- **Y2: contract test** (audit A): emitted-vs-parsed field diff across all
  packet producers/consumers, `tools/fleet/test-packet-contract.mjs`, wired
  into ship-fleet-tools.sh. Kills the field-dropped class (5 bounces/instance).
- **Y3: two-sided gate controls** (audit C): every gate proves RED-on-baseline
  and GREEN-on-a-landed-port, and PASS entails frozen-runner survival (import
  smoke / one-session frozen replay). Kills oracle-cannot-say-PASS (7–13
  wasted checks/run/instance) and the savelife-0/64 near-miss class.
- **Y4: selection reconciler** (audit F) in the reprobe slot: Redis markers vs
  ground truth (sweep status on main, packet existence); repairs sticky-RED
  starvation, stale landed:false proposals, already-green retries. Directly
  raises the useful fraction of every wave.
- **Y5: limit telemetry** (audit E): every role RESULT says why it stopped;
  weekly scan; re-tune any limit binding >10% of runs. (Budget starvation
  killed 17/17 runs of an entire wave once.)
- **Y6: silent-skip markers + dedup-identity audit** (audit D), **capture-fault
  re-audit** (audit H — the chargen-tty shifted-stream discovery invalidates an
  unknown set of session-lane fixtures; re-audit before more fleet rounds are
  spent against wrong-game-state records), and lane-coverage classifier
  (audit B — every packet class must name its consuming lane; teach the
  instrument-builder cron to consume the 8 orphaned commissions).
- **Y7: validation discipline** (plan Part 3): every fix ships with its
  two-sided control. No fix without a demonstrated repaired instance + a
  regression canary.

Evidence for the 2–3x: on 2026-07-13 the fleet was "never once the limiting
factor on an honest oracle" — meaning a large fraction of all dispatched
rounds before these fixes were burned against dishonest oracles, dropped
fields, or starved budgets.

## 4. Stack C — Concurrency & cadence (est. 2–4x; activates when S delivers)

- Feed loop: MIN_RUNNING 3→12, WAVE 10→24, INTERVAL 900→300s. Gate the raise
  on feedable-supply (>50) so we don't just burn the bench faster.
- Watch the two real ceilings: model-API rate limits and integrator drain.
  The batch integrator is deterministic and runs score.sh once per batch — it
  scales; keep it the only heavy step.
- Ladder autonomy: flash→pro→glm escalation and WS5 claude-lane emission
  (with documented exhaustion) must happen without supervisor touch — the
  retry/reprobe machinery mostly does this already; audit F closes the gaps.
- Warm-start retries are live (packet-porter + claude-lane); confirm the
  buildtool lane also warm-starts.

## 5. Score lane (P2 — flips)

The frontier survey says the score is CLASS-concentrated: input-desync (8
sessions), umovement-cascade (5), sp_lev quest tails (4), hero-trap (2),
exercise (2) = 21 of 28 failing sessions in 5 keystone classes, plus 7–9
named investigator singletons (seed2600-class one-screen wins live there).

- Keystones fall instrument-first (umovement/g.moves precedent). The
  input-desync-triage instrument just landed — its `--all` readout is the
  chain scoreboard for the 8-session class. Same recipe per keystone: build
  the monotonic instrument, then let porter packets ladder against it.
- Trap + sp_lev classes are already packetized TOP with unblocks_sessions —
  they ride Stack S (mintrap fixtures, seed-crafting for
  mkroll_launch/touch_artifact).
- Keep the investigator queue drained in parallel — singletons are cheap,
  independent, and occasionally one screen from a flip.
- Every verified flip raises the floor (now 36).

## 6. Sequencing (next session)

- **Hour 0–2:** Y1 tracer harness + audits A–H as parallel background agents
  (exactly plan Part 1), each delivering findings-table + fix-or-file with
  two-sided controls.
- **Hour 0+ (parallel):** dispatch Stack S — dispatcher-registry fill +
  new-dispatcher capture recipes + S3 unpark batch #1 + oracle-strength
  refresh. All fleet/agent work; the supervisor commissions and gates.
- **Continuous:** lanes run; integrator lands behind floor 36; raise
  concurrency (Stack C) when feedable >50.
- **End:** paused user review per plan Part 4 (score+floor, landings by lane,
  audits fixed-vs-filed, decision list).

## 7. The 10x dashboard (watch these, not vibes)

| Metric | Now | 10x target |
|---|---|---|
| Feedable packets (never-attempted + retryable) | ~1–6 | never <50 |
| Landings/day (P1) | ~18 | 150–200 |
| Retry-bench held fraction | ~96% | <30% |
| Dispatched runs reaching an oracle consult | unknown (add Y5) | >90% |
| weak-oracle ledger entries | 43 | <10 and non-accumulating |
| Dispatcher registry rows | 38 | ~350 |
| Score / floor | 36/64 | keystone-bounded |

Arithmetic check: at 180 landings/day the 2,177-fn backlog is ~12 days of
supply — Stacks S1–S4 must run as standing lanes, not one-shots, or P1
collapses back to capture-bound within two weeks.

## 8. What could falsify this plan

- If, after Y1–Y4 land, held-fraction stays >50% with honest oracles, the
  bottleneck is genuinely model capability → shift budget to ladder-top (glm /
  WS5 claude-lane) share and spec-injection quality, not supply.
- If landings/day rises but score stalls, P1 is mining inert fns → re-weight
  selection toward rng_consuming + unblocks_sessions + keystone-adjacent
  packets (the bandit's job; give it the score signal).
- If capture-growth can't thicken a class (coverage_blocked like
  mkroll_launch), that's a seed-crafting instrument gap — commission it,
  don't hand-port around it.
