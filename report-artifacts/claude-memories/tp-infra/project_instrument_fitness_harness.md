---
name: project-instrument-fitness-harness
description: "2026-06-20 strategy — cheap-fleet (GLM/DeepSeek via Strands, cost-driven) for INSTRUMENT-building behind a deterministic instrument-fitness harness; spec at docs/INSTRUMENT_FITNESS_HARNESS.md"
metadata: 
  node_type: memory
  type: project
  originSessionId: 1a279600-60fa-482a-ba05-8e0fc0de9114
---

**2026-06-20 user direction:** finish bethack via a Claude-Code-Opus supervisor
over a fleet of CUSTOM agents (Strands/TypeScript, GLM or DeepSeek) running
in-cluster (128 cores / 512 GB). Driver chosen via AskUserQuestion = **cost at
scale**. User's key reframe: use the cheap fleet for **focused infra building**,
specifically **building better instruments**, validated **deterministically by
fuzzing** — not (only) for porting.

**Why this is the strongest framing (agreed):** instruments are a BETTER
cheap-fleet target than ports because (1) two-sided mechanical validation (low
FP on PASS + high catch-rate on injected faults) vs ports' one-sided gameable
sweep [[project-v81-vacuous-wave]]; (2) ZERO floor risk — instruments are
read-only/diagnostic, can't drop the 29/64 floor, so no `git reset --hard main`
leak danger; (3) scalar fitness → perfect bandit reward + cross-model A/B.

**DELIVERABLE: docs/INSTRUMENT_FITNESS_HARNESS.md** — full buildable spec for a
new `tools/instrument-fitness.mjs` giving every registered instrument a
deterministic two-sided scalar fitness.

**What ALREADY exists (compose, don't rebuild — verified in repo 2026-06-20):**
- `docs/INSTRUMENT_FEEDBACK_LOOP.md` + `docs/INSTRUMENT_BUILDER_PROMPT.md` — the
  designed fuzzer→instrument loop + the instrument contract.
- `tools/instrument-sweep.mjs` (Tier 1) — runs all registered instruments ×
  session batch; mines OOD-overfit (FP at fuzzer scale = the SPECIFICITY side),
  firing fixtures, PASS-canary candidates.
- `tools/lib/subsystem-instruments.mjs` — authoritative registry
  {instrument,gate,canaries,rootClasses,cFiles}.
- `tools/reviewer/instrument-first-check.mjs` (Gate 0) — already enforces the
  SPECIFICITY floor (0-divergence on PASS canaries) + NON-VACUITY floor
  (non-zero turns compared).
- `tools/fortress-mutation.mjs` — mutation-KILL methodology (apply N weakening
  mutations, kill-rate ≥90%) BUT aimed at the port gate (compound-gate.mjs), not
  instruments. `tools/fortress-self-test.mjs` = the self-test pattern to copy.
- `tools/fuzzing-pool/instrument-gap-tasker.mjs` (Tier 3) emits build_instrument
  tasks; `continuous-loop.mjs --instrument-every N` wires it in.

**THE GAP (the only genuinely-new build):** a first-class, deterministic,
per-instrument **SENSITIVITY** score against a CONTROLLED generated fault
population + **LOCALIZATION** accuracy. Port fortress-mutation's methodology from
the port gate to each instrument. Fault classes: (A) seeded JS-AST mutations in
the subsystem's js/ (off-by-one/predicate-swap/drop-rng-stmt/reorder-rng/
sibling-field — modeled on real divergence classes); (B) captured-field
corruptions (generalize the args_after self-test, commit ec7689e).

**Fitness:** `w_sens·sens + w_loc·(sens·loc) − λ_fp·(1−spec)`. HARD GATES (merge
preconditions): G1 spec floor (0 FP on canaries, ≤fp_max on fuzzer PASS corpus —
KILLS cry-wolf), G2 sens floor ≥0.85 (kills blind), G3 localization ≥0.90 (kills
fires-for-wrong-reason / cascade-mislabel), G4 non-vacuity (from Gate 0).
Thin-fault subsystems → exit 2 ERROR (unvalidatable is first-class, not a pass —
mirrors porting non-vacuity filter).

**MUST-HAVES:** determinism (seeded, no Date.now/random, deterministic_hash +
cache so bandit/A-B reproduce); anti-cheat `--self-test` injecting a BLIND
(always exit 0 → must fail G2) + CRY-WOLF (always exit 1 → must fail G1)
reference instrument (fortress-self-test pattern — proves the harness keeps
teeth); independence (instrument can't read fault metadata; grep-guard).

**Division of labor:** CRISP-SPEC instruments (correctness criterion already
mechanical: capture channels, field extractors, leaf-for-leaf diffs) → cheap
fleet drives-to-green on the fitness scalar. RESEARCH-SPEC instruments
(correctness criterion IS the open question, e.g. the moveloop keystone's
per-command turn boundary [[project-loop-pivot-score-keystone]]) → Opus authors
the localization oracle (defines expected_turn/expected_leaf), then hands impl to
the fleet. The harness MECHANICALLY tells you which class (can you generate a
localizing fault population w/ ground truth? → crisp → fleet).

**Bandit reward = fitness (or Δfitness).** Milestone M6 = GLM-vs-DeepSeek-vs-haiku
bake-off on build_instrument tasks scored by this harness — THIS is the
experiment that decides whether the Strands/cheap-fleet is worth standing up.
RECOMMENDED first build over the Strands rebuild itself.

**GIT HISTORY AS GROUND TRUTH (user insight 2026-06-20, folded into spec):** the
853 `js/*.js` fix commits are a LABELED REAL-FAULT corpus — each (buggy,fixed)
diff is a real port divergence with known fix location. = Fault Class C
(PREFERRED over synthetic Class-A AST mutations; complements them — survivorship
bias means keep synthetic for breadth). Replay via REBASED-FAULT (reverse-apply
the js hunk onto current tree when interface stable) or ERA-PINNED (checkout whole
old commit). Two killer uses, both verified buildable: (1) HARNESS SELF-TEST gets
a REAL instrument-regression layer — `first-divergence` pre/post 43688dc9
(20k-truncation false-neg) + `turn-diff` pre/post 967f7da2 (anchor mislocalize)
are labeled buggy/fixed instrument pairs; harness MUST score fitness(pre)<fitness(post)
or it's too weak. (2) M6 BAKE-OFF = "rebuild-a-known-instrument": checkout
pre-967f7da2, give the anchor bug to GLM/DeepSeek/haiku, the committed fix is the
answer key → directly measures the cheap fleet's CEILING on research-spec work.
Run M6 BEFORE the Strands runtime rebuild; metric = accept-rate-under-G1–G4 + mean
fitness + cost-per-accepted-instrument.

NEXT: build M1 (sensitivity core, validate on moveloop turn-diff) → M2 (fuse
instrument-sweep specificity) → M3 (field corruptions) → M4 (self-test+anticheat)
→ M5 (fleet wiring) → M6 (A/B). See [[feedback-validate-instrument-not-porting]],
[[feedback-opus-supervisor-fable-evaluates]].
