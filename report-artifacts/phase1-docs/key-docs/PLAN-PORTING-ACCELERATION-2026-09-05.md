# Porting Acceleration Plan — 2026-09-05

**Written by the supervisor session after a three-agent research pass (throughput
audit, queue/blocker census, machinery inventory). All numbers below are from
those measured reports or from docs they verified; file:line evidence is in the
agents' findings, summarized here.**

Goal: multiply ports/day. The steering pair stays CLAUDE.md Amendment 4's:
**coverage UP + dark unported drawing functions DOWN (179 remaining of 196).**

---

## Diagnosis — three findings, each measured

**D1. The constraint flipped from rows to supervisor bandwidth.**
`roadmap-2026-08-31-b.md` §3 measured agent capacity at ~36x verified-row
supply — rows were scarce. The capture-replay oracle abolished that: the board
holds ~407 actionable diverged records after botl-censusing, plus 238
stub-shadow findings with one-line fixes, plus the 196-row dark queue. Yet
every landing still serializes through ONE supervisor session (~3 supervised
blocks/day; 2026-09-04's 163 port commits all funneled through one session —
336 commits co-authored by one Opus session over 3 days, 0 fleet, 0
claude-lane). The supervisor is the 1x term in a loop whose every other term is
≥5x parallel.

**D2. The immediately-portable surface is thin — the queue is HARNESS-gated,
not porter-gated.** Of the board's diverged records: ~279 architectural botl
(declined), ~304 async_input_starved (missing keystroke channel), ~121
uncaptured struct fields, and only ~39 records portable right now. So
parallelizing porters without refilling the queue buys little. Harness/schema
unlocks have repeatedly outvalued ports (one missing `"greased "` string
unblocked 371 records; `seen_resistance` took find_offensive 35→0).

**D3. Purpose-built machinery is idle for stale reasons.** The Tier-1
DeepSeek/GLM fleet idled on wave V89's "corpus-EXHAUSTED of validatable cheap
wins" verdict (2026-06-22) — which **predates the capture-replay oracle
entirely**. Its own `port-runner` charter already gates on exactly this sweep
("red→green against the capture-replay sweep"), and ~801 `port-*.yaml` packets
sit minted and never consumed. The claude-lane feeder (queue, brief renderer,
batch-final-judge, ledger) is idle 4 days with no documented reason. The
Two-Tier Charter's own routing rule: "if a packet CAN land cheap, it MUST be
tried cheap."

Consumption baselines to beat: **~4.3 dark functions/day** (17 of 196 rows
gained real js/ bodies Sep 1→5), ~15–20 board records cleared per wave-day.

---

## Phase 0 — Refill the queue (harness unlocks; supervisor-grade; days 1–2)

Batch all recaptures into as few recorder rebuild/verify/restore cycles as
possible — the rebuild cycle is the expensive unit, not the field.

- **0.1 One batched recapture** picking up everything landed-but-inert: the
  mtmp_mw minvent-chain resolver (js/struct_reconstructor.js:983, needs
  recapture to pay: mattacku 15 + addinv 13) + the remaining schema fields in
  one patch-010 edit set (`mgivenname` ~17, hero `ustuck` — no state_before
  key at all, `uswallow` — absent entirely, `oextra` ~30, per-prefix `oeroded`
  ~66). **~150 records**, proven-safe procedure (RNG N/N invariant).
- **0.2 The keystroke channel** — a `getch_returns` hook on the scored
  recorder's tty nhgetch (patch 010's existing hook is on the harness binary
  only). Unblocks ~250–300 records: all async_input_starved, the getobj-arity
  command family (dowear/doputon/dotakeoff/doremring, 83 records), and makes
  doapply's 122 export_missing gradeable. The campaign's own assessment:
  "worth more than every remaining port on the board combined."
- **0.3 Board expansion, tranche 1** — add ~50 of the **273 extern,
  corpus-reached, PRNG-drawing functions not in CAPTURE-FNS.txt** (leaf-ish
  first; check `calls_unported` — only leaf-ish functions discriminate) and
  recapture. A 5.7x board-surface expansion is available at one config line
  per function. This converts dark-queue helpers into graded oracle rows.
- **0.4 rng-trace SQLite lookup** — replace the `grep -m N` rescan with the
  existing `tools/capture-index` records table; kills the measured 84% of the
  main diagnosis tool's runtime. "Unbuilt and easy."

## Phase 1 — De-serialize the loop (build days 1–3, then run continuously)

- **1.1 Automated packet pipeline from existing parts** (nothing new-shaped):
  `classify-board.mjs` (census BY CAUSE; filter architectural botl, starved,
  UNDER-EXERCISED) → `gen-port-tasks.mjs` regenerated against the current
  board → auto-briefs in the `claude-lane-brief.mjs` pattern, with
  `js_counterpart` read from `tools/c-function-inventory.json` (the measured
  brief-error), the correct `rng_consumed` format (flat ints), and the proven
  defect-pattern checklist (`__return__`-undefined ×6, `objs_deleted` ×4,
  display-order vs A_* ×3, local-copy shadows ×7/day, `is_youmonst()` rule) →
  `mkwt.sh` committed to the repo → fan out N Sonnet porters,
  worktree-isolated, propose-only.
- **1.2 Mechanical return gate**, in order: diff scope = the packet's one
  file; sweep `--json` delta ≥ 0 with an UNDER-EXERCISED guard (the sweep is
  exit-0-always — parse JSON, never exit codes); per-session `floorcheck.mjs`;
  `anti-scaffold-check.mjs`; then a **batched strong-model final-judge** (the
  claude-lane `batch-final-judge.mjs` shape). The human reviews ONLY: harness
  lockstep fixes, adjudication of "this red is not mine" claims (make that a
  first-class machine-readable RESULT field — 3 of 4 harness bugs came from
  porters refusing out-of-file reds), and Cardinal-Rule-5 calls where a
  C-faithful fix RAISES the sweep count (weffects 73→90 was correct).
- **1.3 Serialize only integration**: a cherry-pick queue + one batched floor
  run per block; nightly automated re-sweep + census (boards go stale within
  hours — automate the staleness away rather than re-censusing by hand).
- **1.4 Re-price the cheap fleet on the new gate**: one measured 20-packet
  DeepSeek/GLM trial on NAMED-FIELD rows only. V89's exhaustion verdict does
  not price the fleet on this oracle; but claude-lane history says each
  non-landing dispatch cost ~30 supervisor-minutes, so: small, measured,
  revocable. Decision rule: landed-rate ≥30% → scale it; <10% → stay Sonnet.
- Concurrency target: **8–12 porters in flight**; the supervisor becomes 2
  integration blocks/day instead of the inner loop.

## Phase 2 — Aim at the dark queue; wire the steering metric (weeks 1–2)

- **2.1 M4 intra-TU capture for the 96 staticfn dark rows** (half the dark
  queue is uncapturable by `--wrap`). The path is built and control-measured
  (0 records unwrapped vs 21 with M4) and never applied at scale. Batch by TU;
  `trampoline-signature-lint --only <fn>` before trusting each capture.
- **2.2 Dispatcher-wiring wave** — landed code that is dead on the scored
  path: `pickup()` (674 lines, unwired in cmd.js), `worm_move` → makemon.js,
  `bhitm` WAN_LOCKING/SPE_WIZARD_LOCK (closeholdingtrap already ported),
  WAN_OPENING/mhurtle, `boxlock` on floor containers. ONE at a time, each
  floor-gated (re-pointing a stub once cost 2,059 points).
- **2.3 Generator arms** for the three never-graded declared targets
  (eat_brains, dipfountain, drinkfountain) + branch-varying sessions for the
  weak greens (find_defensive 275 records / find_misc 256, each 1 branch).
- **2.4 Wire the dark-branch metric** with the Lua exclusion rule
  (`nhl_*`/`l_obj_*`/`l_selection_*`/`lspo_*` unless registered in a shipped
  `.lua`) — the campaign's headline metric (196→0) currently has NO computing
  tool. Add a small daily readout: dark rows remaining, actionable board
  depth, records cleared/day, ports landed/day, coverage %.
- **2.5 `generatorIdentity` hashing in manifests** — small change, protects
  the oracle asset (85% silent corpus invalidation measured without it).

## Phase 3 — Operating cadence (steady state)

- Nightly: automated re-sweep + census-by-cause + packet regeneration.
- Supervisor day: 2 integration blocks + 1 harness unlock; all else delegated.
- Weekly: re-measure the COMPLETE coverage union (state the session count),
  dark-queue count, per-lane landed-rates; update CLAUDE.md's standing.
- Per closed wave: `port-reviewer` batch pass (oracle-fitting audit) and
  fleet-feedback notes converted into pipeline fixes.

---

## Targets

| Metric | Baseline (measured) | Target |
|---|---|---|
| Ports landed/day | ~20–30 real scoped ports on the best hand-run day | 3–4x within 10 days |
| Dark unported drawing fns | 179 (was 196 on 2026-09-01; −4.3/day) | <100 in 2 weeks, 0 in ~5–6 weeks |
| Actionable board depth | ~39 portable now (harness-gated) | kept >200 (refill faster than drain) |
| Supervisor role | inner loop of every landing | 2 integration blocks/day + harness unlocks |

## Guardrails (retained falsifications — cite before proposing)

No taint/directed tape fuzzing (15.5 ≤ blind 17.8); no bandit (7% axis vs 10x
axis); no export-to-unlock (vacuous green); no dispatching architectural botl
(~279 records, declined); boards are non-monotone by design — census by cause
before dispatch; recapture hazards (binary rebuild-clean, HACKDIR <155 chars,
load guard, 512MB even-sampling); `sealed/` never read; reach/finder corpora
never behind the regression gate; frozen/ untouched; per-session floor on every
landing.

## Decisions surfaced (30-minute GO default applies)

1. **Cheap-fleet 20-packet trial** (Phase 1.4) — small spend, measured,
   revocable. Default GO.
2. **Keystroke channel on the scored recorder** (Phase 0.2) — touches patch
   010; the RNG-invariance verification procedure is proven. Default GO.
3. **Committing the pipeline tooling + mkwt.sh** — housekeeping. Default GO.
