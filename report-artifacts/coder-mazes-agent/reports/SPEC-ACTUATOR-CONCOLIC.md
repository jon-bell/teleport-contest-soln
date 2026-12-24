# SPEC: Actuator-Space Concolic Execution (ASCE)

**Status:** Design specification for clean-machine implementation  
**Target class:** Stateful interactive C applications with large discrete state spaces, modal UIs, and internal PRNGs (reference target: NetHack 5.0 C)  
**Core trade:** Replace high-inference one-off LLM test authoring with **O(actuators + skills) LLM calls** + **massive cheap CPU** (short-horizon SMT solving, classical planning, and prefix-shared forkserver execution)

---

## 1. Motivation and Empirical Priors (Why Classical Approaches Fail)

This design is constrained by seven empirical measurements from our prior NetHack 5.0 campaign. A clean-machine implementation must **not** re-learn these traps:

1. **Raw-byte / turn-1 concolic & AFL stall at the front door.** Keystrokes pass through modal parsers (`getlin`, `getobj`, `yn_function`, `--More--`) before mutating deep global state. Input bytes almost never appear as literal branch comparison operands (no REDQUEEN leverage).
2. **Input perturbation is chaotic unless world-state delta is zero.** GREYONE-style taint/dependence inference lifted to semantic decision-tape slots failed (`1.82×` within-slot vs. between-slot agreement; directed lost to blind `15.50` vs. `17.83` branches/session) because mutating an early slot cascades `3,000–5,000` branch diffs downstream. Even structured layer edits (`SETUP-SWAP`, `ACTION-SUB`, `MOVE-PERTURB`) cascaded (`1,733–2,506` median `|XOR|`); only zero-world-state-delta edits were local (median `|XOR| = 10`), which cannot reach new state.
3. **~1/3 of branches are PRNG-decided, not keystroke-decided.** At fixed keystreams, `32.7%` of branches (`4,024` in union) depended solely on `rn2` / `isaac64_next_uint64`. Overriding RNG or fabricating C structs directly (`stub-fabricated` captures) breaks game faithfulness (`58.5%` replay agreement on known-clean code).
4. **The uncovered residue has 0% numeric thresholds and ~58% unreachable expansion invariants.** Adjudicated sampling of 100 uncovered entered-gameplay branches at `76.9%` union coverage showed:
   - **58% [48–68%] structurally unreachable** at that expansion site (per-expansion macro invariants like `Lassigned`, `obj_is_piletop` on missiles, `Underwater ≡ u.uinwater`, extrinsics nothing confers like `EDeaf`);
   - **5%** environment-only;
   - **37% reachable**, dominated by **compositional state**: co-satisfaction (`13%`), worn/extrinsic items (`10%`), emergent multi-turn state like shops/timers/monster AI (`8%`), and unused actuators (`6%`);
   - **0/100 numeric thresholds** — ruling out branch-distance SBST hill-climbing, **while strongly favoring boolean/enum/bitmask SMT solving**.
5. **Actuator vocabulary dominates search heuristics.** Removing wizard actuators collapsed blind forkserver fuzzing to `0.05×` (`181` vs. `3,531` novel identities in 9 CPU-h). Go-Explore with cheap forkserver RETURN achieved `3×` more novelty per explored key, but deep-state children cost `2.2×` more CPU/key + `24%` snapshot overhead, shrinking equal-CPU gain over blind Turn-1 sampling to `+8.2%`.
6. **Exact-union branch-identity scoring is mandatory.** Per-function branch-count proxies correlate weakly (`ρ = 0.62`, up to `5×` error in both directions) and invert search verdicts. Every score must evaluate exact branch identities `(tu, fn, span, ordinal, side)` against the union bitmap.
7. **Raw C branch coverage does not automatically transfer to held-out user/contest distributions.** Reaching `76.9%` C branch coverage still left held-out parity at `57.6%`, and `~14pp` of raw coverage was unobservable on external channels. Any bug-finding/porting deployment must pair the engine with distribution/observability weighting and differential oracles (§5.7).

---

## 2. Core Idea: Lift Concolic Execution from Bytes to Actuator State

Classical concolic execution tries to solve:
$$\text{PathCondition}(\text{raw\_bytes}_{0..T}) \implies \text{branch } b$$

That couples three orthogonal problems—**parsing/modal UI**, **multi-turn planning with delete effects**, and **local branch logic**—into one intractable SMT formula.

**Actuator-Space Concolic Execution (ASCE)** decouples them:

1. **Concolic / SMT runs ONLY across a single function call** (depth 1–3 callees), anchored at a **real concrete forkserver snapshot $S$**, with symbolic variables restricted to the **declared actuator state domain** (I-1: ~few hundred typed fields/macros + local `rn2` draws), constrained by real domain invariants.
   - If `UNSAT` under domain invariants $\implies$ **mechanically prune dead macro expansions** (the 58% sink).
   - If `SAT` $\implies$ emit a **minimum-delta target state $\Delta S$** (not raw bytes).
2. **A classical CPU STRIPS planner lowers $\Delta S \to \text{keystrokes}$** using a verified executable actuator model (I-3: `{preconditions, sets, clobbers, turnCost, emitter}`), batching targets by shared expensive prefix onto **on-demand forkserver snapshots** (`~20 ms/child`, `~5 ms` exact-union `fastscore`).
3. **PRNG constraints are solved honestly on CPU** via cheap seed/jitter sweeps (`50–256` runs at `20 ms` = `1–5 CPU-s`) from the pre-trigger forkserver snapshot—never faking RNG in admitted sessions.
4. **The LLM never authors one-off test sessions.** It runs in an amortized **CEGAR (Counterexample-Guided Abstraction Refinement)** loop:
   - Bootstrap the actuator tables & modal emitters once;
   - Patch missing `clobbers[]`, Z3 invariants, or emitters when a cluster of CPU plans diverges from expected $\Delta S$;
   - Compile a reusable **parametric macro-skill** once per emergent concept (~15–25 concepts total: shop debt, engulf, temple/priest, wish grammar, etc.), which the CPU planner then freely composes with every other state atom in the game.

```mermaid
flowchart TD
    C["Target C Source + Headers"] --> D["C1: Declared State Domain (I-1)<br/>+ Domain Invariants"]
    C --> A["C2: Actuator & Modal Emitter Model (I-3)<br/>(CPU-verified sets/clobbers)"]
    Seeds["Seed Corpus / Union Bitmap"] --> FS["C3: Forkserver + Exact Fastscore<br/>+ State-Indexed Snapshot Cache"]
    FS --> Q["Uncovered Branch Queue<br/>(MC/DC pinned leaves, prioritized)"]
    Q --> L1["C4 (Layer 1): Single-Function Concolic Solver<br/>Tier 1A: Static Slice + Z3<br/>Tier 1B: Fork-Anchored SymCC/QSYM"]
    D --> L1
    FS --> L1
    L1 -- "UNSAT (+ unsat core)" --> Dead["Dead-Site Quarantine<br/>(prunes ~58% macro invariants)"]
    L1 -- "SAT: (S, delta-S, rn2)" --> L2["C5 (Layer 2): CPU Lowering Engine<br/>STRIPS Planner -> Prefix-Shared Fork Tree<br/>-> RN2 Seed Sweep -> Turn-1 Repro"]
    A --> L2
    L2 -- "Reproduced Hit" --> Fold["Admit to Union Bitmap<br/>(+ optional Diff Oracle)"]
    Fold --> FS
    L2 -- "Plan Miss / Emergent Atom<br/>(Clustered State+Guard Diff)" --> L3["C6 (Layer 3): Amortized LLM Refiner<br/>1) Patch clobbers / invariants / emitter<br/>2) Compile parametric emergent macro-skill"]
    L3 --> A
    L3 --> D
```

---

## 3. Clean-Machine Prerequisites and Determinism Rails

### 3.1 Software Stack
- **OS:** Linux x86_64 (required for `fork()` copy-on-write snapshot trees, `pidfd`, `PR_SET_PDEATHSIG`, `/proc` CPU accounting).
- **Compiler & Coverage:** Clang/LLVM 18+ with `libLLVM-18-dev` (for `-fprofile-instr-generate -fcoverage-mapping -fcoverage-mcdc` and C++ `covmap-dump`).
- **SMT Solver:** Z3 (`z3` CLI + Python `z3-solver` or Node bindings), supporting MaxSMT / `Optimize` for minimum-delta solving and unsat-core extraction.
- **Runtime:** Python 3.11+ (planner, Z3 driver, orchestration) and/or Node 22+ (fast JSON/CLI tooling).
- **Optional (Milestone M3 only):** SymCC or QSYM + LLVM pass for Tier 1B dynamic single-function concolic execution.
- **LLM Access:** Any frontier coding model via API for Layer 3 (budgeted hard cap: `< 1M` tokens for M0–M2).

### 3.2 Mandatory Determinism & Hygiene Rails (Non-Negotiable)
Every target build and runner **must** enforce these five rails from Day 1:

1. **Fixed-length game-visible `HOME` / recording path:** Pin `HOME` to a constant visible byte length (e.g., `/tmp/asce-home-00000000000000000000`, 35 chars). If the app prints `$HOME/.nethackrc` in help/options pagers, variable path lengths change line-wrapping and silently diverge keystreams.
2. **Pipe stdin, never seekable `FILE*` stdin:** If the target forks a save/bones compressor that calls `freopen()` on stdin, glibc rewinds a seekable file descriptor and replays up to 4,095 buffered keys twice. Always feed keystreams over a pipe (`NETHACK_STDIN_PIPE=1`).
3. **Explicit EOF drain on forkserver children (`--eof-drain 16`):** Exiting on the first EOF manufactures phantom coverage. Drain 16 neutral/escape keys (matching canonical `QUIT_TAIL` semantics) and assert `0` phantom identities on a `NULL` control.
4. **Zero-polling idle forkservers + leak-proof teardown:** Blocking `poll`/`select` with no 2 ms spin loop (otherwise idle snapshot parents burn `12–14 ms/s` CPU each). Set `PR_SET_PDEATHSIG(SIGKILL)` on all children and monitor controller `pidfd` so crashed drivers leave zero orphan processes.
5. **Canonical Turn-1 Reproduction Gate:** Forkserver profiles, `rng_tape` probes, and symbolic runs are **discovery instruments only**. A branch identity is counted as covered *only* after its full keystream is re-recorded from Turn 1 on the unmodified canonical coverage binary and confirmed by exact-union `fastscore`.
6. **Quarantine known nondeterministic C bugs & ASan:** Never use ASan for RNG-sensitive runs (changes argument evaluation order); maintain an explicit quarantine list for ASLR-dependent target UAFs (e.g., `#wizmakemap` on Plane of Water `hero_bubble`).

---

## 4. Component Specifications and Schemas

### 4.1 C1 — Declared State Domain (`domain/state-domain.json`, I-1)

**Purpose:** Define the symbolic variable universe as the **image of the application's actuators**, rather than arbitrary raw heap bytes.

**Extraction rules:**
- Parse target headers **pre-expansion** (`prop.h`, `you.h`, `monst.h`, `obj.h`, `rm.h`, `dungeon.h`, `optlist.h`, plus static tables `objects[]`, `mons[]`, `extcmdlist[]`).
- **Keep macro names as first-class slots** and store their exact `macroExpansion` mapping (`Blind` $\leftrightarrow$ `((HBlinded || EBlinded) && !BBlinded)`). Post-expansion MC/DC leaves *must* be re-folded back to macro names before solving or reporting.
- Distinguish `EMERGENT` (slot has write sites in `src/*.c`, none reachable by primitive actuators) from `UNKNOWN` (no write site parsed). Never merge them.

**Schema (`state-domain.json`):**
```json
{
  "schemaVersion": 1,
  "targetBuildId": "<sha256-of-c-tree>",
  "slots": [
    {
      "id": "youprop.h:Blind",
      "cExpr": "Blind",
      "macroExpansion": "((HBlinded || EBlinded) && !BBlinded)",
      "type": "bool | enum | int | bitmask | object_ref | monster_ref | level_id",
      "domain": ["false", "true"],
      "actuatorClass": "WIZ_INTRINSIC | WIZ_WISH | WIZ_LEVELPORT | WIZ_CREATEMON | WIZ_OTHER | RC_OPTION | CHARGEN | ORDINARY_CMD | EMERGENT | UNKNOWN",
      "writeSites": ["src/timeout.c:412", "src/wizcmds.c:881"],
      "observableVia": "state_dump | botl | topline | unobservable"
    }
  ],
  "invariants": [
    {
      "id": "inv_no_extrinsic_deaf",
      "smt": "(= (slot \"youprop.h:EDeaf\") false)",
      "kind": "NO_EXTRINSIC_SOURCE | TAUTOLOGY | TYPE_BOUND | CALLSITE_INVARIANT",
      "citation": "include/objects.h + src/artifact.c: no item confers EDeaf",
      "verifiedAgainstUnion": true
    }
  ]
}
```

**Mandatory non-vacuity checks (Gate 0):**
- Assert exact hardcoded ground-truth counts from C source (e.g., for NetHack 5.0: all `68` enumerators of `enum prop_types`, excluding sentinel `LAST_PROP`; `35` `WIZMODECMD` rows in `extcmdlist[]`). **Never** assert parser output against itself.
- Every Z3 invariant in `invariants[]` must be checked against the existing coverage union: `0` contradictions allowed against any already-covered concrete branch.

---

### 4.2 C2 — Executable Actuator & Modal Emitter Model (`domain/actuator-model.json`, I-3)

**Purpose:** Provide a STRIPS-like planning model + modal-safe keystroke lowering for every state-setting mechanism.

**Schema (`actuator-model.json`):**
```json
{
  "schemaVersion": 1,
  "actuators": [
    {
      "id": "wiz_intrinsic_set",
      "kind": "primitive | macro_skill | rc_option | chargen",
      "profile": "WIZARD_FULL | NORMAL_PLAY",
      "params": [
        { "name": "prop", "type": "enum", "valuesRef": "prop_types" },
        { "name": "timeout", "type": "int", "default": 50 }
      ],
      "preconditions": [
        { "slot": "synthetic:wizardMode", "op": "==", "value": true },
        { "slot": "synthetic:promptState", "op": "==", "value": "NONE" }
      ],
      "sets": [
        { "slot": "prop.h:${prop}", "value": "true", "confidence": "VERIFIED" }
      ],
      "clobbers": [
        { "slot": "synthetic:turnCount", "mode": "MAY_CHANGE", "confidence": "VERIFIED" }
      ],
      "unknown": [],
      "turnCost": 0,
      "emitter": { "module": "emitters/wiz.py", "fn": "emit_wiz_intrinsic" },
      "cpuVerification": {
        "testedCount": 68,
        "setsConfirmed": 65,
        "discoveredClobbers": ["synthetic:promptState"],
        "failedParams": ["..."]
      }
    }
  ]
}
```

**Key CPU-for-LLM Accelerator — Automated Empirical Clobber Discovery:**
Do **not** ask an LLM to guess all delete effects (`clobbers[]`) by reading 200k lines of C. Instead:
1. LLM drafts the minimal `sets[]` + modal emitter for each of the ~40–60 primitive actuators.
2. **CPU runs a single-actuator probe matrix on the forkserver:** establish a known rich baseline snapshot (known intrinsics, worn gear, stats, gender, level, inventory), execute each actuator $a$ once, dump I-1 state before and after (via PRNG-neutral state dump), and record **every slot that changed unexpectedly** directly into `clobbers[]`!
3. This runs in `< 60 CPU-seconds` and automatically catches hazards like `#polyself human` (`newman()`) mutating `flags.female`, attributes, and hunger without burning LLM tokens or pilot rounds.

---

### 4.3 C3 — Forkserver, Exact Fastscore & State-Indexed Snapshot Cache

- **Forkserver (`runner/forksrv.c` + `runner/fork_lib.py`):**
  - Forks from a parked live NetHack process after arbitrary prefix keystreams.
  - Supports nested snapshots (`server.snapshot()`) with zero idle polling CPU, pipe stdin, fixed-length `HOME`, `--eof-drain 16`, and `PDEATHSIG` cleanup.
  - Exposes a **PRNG-neutral I-1 state dump** hook (`emit_i1_state_dump()`) callable at snapshot creation or target-function entry (fixing the indexed-field parser bug so `fmon[i].*`, `invent[i].*`, `rooms[i].rtype`, `u.ushops`, `ESHK->billct`, `digging.effort`, `u.uprops[]` are all emitted cleanly and never dropped).
- **Exact Fastscore (`runner/covmap_dump.cpp` + `runner/fastscore.py`):**
  - Compiles every branch identity of the instrumented binary into a linear counter expression table once (~1.3 s).
  - Evaluates `.profraw` directly in `~5 ms/child`, returning exact `{novelCount, novelIds[], coveredCount}` identical to `llvm-cov export`.
  - Refuses zero-counter profiles or binary/universe mismatches (hard exit error, never silent `0 novel`).
- **State-Indexed Snapshot Cache:**
  - Maps canonical I-1 state signatures `sig(S) = (level_id, polyform, active_props_bitset, worn_class_tuple, emergent_tags)` to `(prefix_keystream, live_or_evictable_snapshot, covered_functions[])`.
  - Unlike blind Go-Explore, snapshots are **materialized on demand for clustered planner prefixes** and evicted immediately after a batch finishes.

---

### 4.4 C4 — Layer 1: Short-Horizon Single-Function Concolic Solver

**Input:** An uncovered branch identity `b = (tu, fn, span, ordinal, side)` where `fn` is already entered by at least one snapshot $S$ in the corpus (plus a separate low-volume queue for never-entered functions routed to call-graph/LLM entry seeds).

#### Tier 1A — Fast Static Slice + MC/DC Pinned Leaf $\to$ Z3 (Default, Pure CPU)
Runs in milliseconds per branch with zero symbolic runtime overhead:
1. **Locate gating decision:** Use `-fcoverage-mcdc` records + Clang AST/LLVM CFG to identify the exact predicate condition and dominating branch conditions inside `fn` (expanding macros via I-1's pre-expansion map so predicates speak in I-1 slot names).
2. **Bounded backward slice:** Walk def-use chains backward inside `fn` (and into pure/helper callees up to depth 3) until reaching:
   - I-1 state slots (`u.uprops`, `uarm*`, `u.uz`, `levl`, `mtmp->data`, `obj->*`, `flags.*`),
   - function parameters (`arg_0`, ...),
   - local RNG calls (`rn2_0(N)`, `rnd_0(N)`), or
   - opaque expressions (function pointers, deep heap aliasing $\implies$ mark `SLICE_OPAQUE`, escalate to Tier 1B).
3. **Construct local SMT formula:**
   $$\Psi(b) = \text{Invariants}_{\text{I-1}} \land \text{PathCond}_{\text{slice}}(b) \land \text{ConcreteContext}(S_{\text{fixed}})$$
   with soft constraints (`Optimize` / MaxSMT) minimizing Hamming distance $\|\Delta S\|_0$ from snapshot $S$, subject to cardinality bound $\|\Delta S\|_0 \le K_{\max}$ (default $K_{\max} = 4$).
4. **Classify outcome:**
   - **`UNSAT_GLOBAL`** (unsat even without $S_{\text{fixed}}$): record minimal unsat core, move $b$ to `dead_quarantine.jsonl` (subject to periodic audit).
   - **`SAT_DELTA`**: emit structured goal `{ targetBranch: b, rootSnapshot: S, deltaS: {...}, rn2Constraints: [...], triggerAction: fn_entry_cmd }`.
   - **`UNSAT_LOCAL_AT_S`**: retry against up to 3 other snapshots entering `fn` (different caller/arg contexts); if still unsat, mark `NEEDS_TIER_1B` or `CALLER_CONTEXT_REQUIRED`.

#### Tier 1B — Dynamic Single-Function Concolic Execution (SymCC/QSYM Escalation, Milestone M3)
Built *only* if Milestone M1/M2 shows `SLICE_OPAQUE` holds $\ge 15\%$ of remaining reachable residue:
- Compile a separate SymCC-instrumented build of the target C files.
- Fork concretely to entry of `fn` from snapshot $S$, toggle symbolic tracking **ON** at entry of `fn`, symbolize only the I-1 slots + `fn` args + `rn2` return hooks, execute single call of `fn` with an instruction cap (`5,000` IR steps), toggle symbolic tracking **OFF** at return, negate target branch condition, and solve in Z3 for $\Delta S$.
- **Strict invariant:** Never symbolize raw keystrokes; never cross a turn boundary.

---

### 4.5 C5 — Layer 2: CPU Lowering Engine (STRIPS Planner + Prefix Batching + RN2 Sweeper)

**Input:** Batch of `SAT_DELTA` goals from Layer 1.

1. **Actuator Feasibility Check:**
   - Partition each goal's $\Delta S$ atoms into `SETTABLE` (covered by an actuator in the active profile `WIZARD_FULL` or `NORMAL_PLAY`) vs. `EMERGENT` (no actuator currently sets it).
   - Goals with any unmet `EMERGENT` atom are **not attempted**; they are aggregated by emergent atom into the **Layer 3 Skill Queue** (ranked by uncovered branch mass).
2. **Classical STRIPS / A\* Planning (Pure CPU):**
   - Solve for a minimal-cost sequence $P = [a_1, \dots, a_m]$ over `actuator-model.json` such that starting from $S$ (or bare turn-1 root), executing $P$ establishes every atom in $\Delta S$ without a later actuator clobbering an earlier one, respecting `unknown[]` conservatively (treat `unknown` as soft may-clobber: prefer orderings that place high-unknown actuators *earlier*, e.g. `rc` $\to$ `chargen` $\to$ `levelport`/`wizloaddes` $\to$ `polyself` $\to$ `wizwish`+equip $\to$ `wizintrinsic` $\to$ `wizgenesis` $\to$ `triggerAction`).
   - Emit concrete keystrokes via the verified modal emitters.
3. **Prefix-Shared Forkserver Execution:**
   - Build a prefix trie over planned actuator prefixes (e.g., cluster all goals sharing `(rc, level, polyform, top-2 intrinsics)`).
   - Materialize **one** forkserver snapshot per internal cluster node with $\ge 4$ child goals, dispatch all suffix plans in parallel (`~20 ms/child`), score with `fastscore` (`~5 ms/child`).
   - **Bonus harvest:** Admit *any* serendipitous novel branch identities covered along the way (not just target $b$), while tracking on-target hit rate separately as the solver diagnostic!
4. **Honest PRNG Resolution:**
   - If `rn2Constraints` is non-empty and the deterministic prefix reached the function entry (verified by coverage of the dominating block) without taking `b`:
     - Optional 1-shot feasibility check with `rng_tape` (strictly tagged `NON_FAITHFUL`, never admitted) to confirm the branch *is* RNG-gated and not state-blocked.
     - Sweep $N \in [32, 256]$ real game seeds or 1-turn wait/look jitters off the pre-trigger forkserver snapshot until a **real** seed hits `b`.
5. **Turn-1 Reproduction & Diagnostic Capture:**
   - **On hit:** Re-record full keystream from turn 1 on the canonical reference binary; assert `b` is covered in exact union; fold into union bitmap.
   - **On miss:** Capture a lightweight **Execution Diff Record**:
     `{ targetBranch, plannedDeltaS, observedI1StateAtEntry, entryReached: bool, guardOutcomeAtGate, failedActuatorStep }`.
     Cluster misses by `(failedActuatorStep, mismatchedSlot)` or `(entryReached=false, lastPromptTopline)` for Layer 3.

---

### 4.6 C6 — Layer 3: Amortized LLM Theory Refiner & Macro-Skill Compiler

**Hard operational rule:** The LLM is **forbidden** from emitting one-off session keystreams for individual branches. Every LLM invocation must edit or add a **reusable, versioned, CPU-tested component**.

| LLM Role | Trigger Condition | Input Packet (Compact) | Output Artifact | Automated Acceptance Gate |
|---|---|---|---|---|
| **R1: Bootstrapper** | Once at project start | Header excerpts + `extcmdlist[]` + prompt patterns | Initial `state-domain.json`, `actuator-model.json`, modal emitters | Gate 0 schema checks + CPU single-actuator probe matrix |
| **R2: CEGAR Model Patcher** | Miss cluster reaches $\ge 10$ failed plans with identical mismatch signature | Cluster summary + 2 concrete `Execution Diff Records` + cited C lines | Minimal patch to `clobbers[]`, `preconditions[]`, Z3 `invariants[]`, or modal emitter | Replay cluster on forkserver: must improve hit rate on cluster without regressing 50-plan regression suite |
| **R3: Emergent Macro-Skill Compiler** | Top `EMERGENT` atom cluster has $\ge 50$ blocked branches (e.g. `SHOP-STATE`, `ENGULF-HELD`, `TEMPLE-PRIEST`, `WISH-GRAMMAR`) | Relevant C functions + I-1 slots + existing emitter library | One parametric Python/JS skill `emit_skill(params)` + `{preconditions, sets[], clobbers[]}` entry | CPU runs skill across parameter grid on forkserver; asserts target emergent I-1 atom becomes `true` in $\ge 80\%$ of seeds; registers in planner |

**Inference budget cap:** Log every call in `ledger/llm-usage.jsonl` (`role`, `tokens_in`, `tokens_out`, `artifact_changed`, `marginal_branches_unlocked_by_cpu`). Target: **< 50 total LLM calls** across the entire M0–M2 campaign.

---

### 4.7 C7 — Layer 4 (Optional): Differential & Distribution-Aware Porting Mode

When ASCE is used for **bug-finding or porting parity** (e.g., C vs. JS port, or Phase II Livesnap/Undo/Extension verification) rather than pure C branch coverage:
1. **Priority function on Layer 1's branch queue:**
   $$\text{priority}(b) = w_{\text{dark}} \cdot \mathbb{I}[\text{uncovered in target/JS}] + w_{\text{obs}} \cdot P(\text{checkable}) + w_{\text{dist}} \cdot P(\text{reachable under NORMAL\_PLAY})$$
2. **Dual actuator profiles:** Run `NORMAL_PLAY` (only `rc` + `chargen` + ordinary commands + non-wizard emergent skills) *first* to maximize overlap with realistic user/judge trajectories; escalate to `WIZARD_FULL` only for deep edge-case hardening.
3. **Automatic differential replay + minimization:** Every Turn-1-reproduced witness is immediately replayed through `C vs. Target` (or `Target vs. independent native state projection` like `CSNAP`); any divergence is auto-minimized via `ddmin` and deduplicated by first-divergence cause signature before queuing fixes.

---

## 5. Verification Controls and Pre-Registered Falsifiers

No benchmark result is valid unless **all five Gate 0 controls** pass on the exact binary and run configuration:

| Control | Check | Pass Criterion |
|---|---|---|
| **G0-1: Determinism (`NULL`)** | 20 unchanged forkserver children | `\|XOR\| = 0` on 20/20; identical RNG stream |
| **G0-2: Exactness (`FASTSCORE == LLVM`)** | 100 sampled children vs. `llvm-cov export` | 100/100 bit-identical novel & covered identity sets |
| **G0-3: Turn-1 Reproduction** | All novel forkserver children re-recorded from Turn 1 | $\ge 99.9\%$ claimed identities reproduced; every gap diagnosed |
| **G0-4: Non-Self-Referential Domain** | Hardcoded C ground-truth checks + state-dump parser check | 68/68 `prop_types` (no `LAST_PROP`); indexed `fmon[i]`/`invent[i]` lines $> 0$ |
| **G0-5: UNSAT Soundness** | Run Tier 1A Z3 solver on 100 **already-covered** branches | `0 / 100` false `UNSAT_GLOBAL` verdicts (any false UNSAT fails the invariant set!) |

### Milestones and Pre-Registered Kill Switches

- **M0 — Clean-Machine Harness & Baselines (Days 1–2):**
  - Build instrumented canonical binary + forkserver (`--eof-drain 16`, pipe stdin, fixed `HOME`, PRNG-neutral I-1 state dump) + `fastscore` + `state-domain.json` + CPU-verified `actuator-model.json`.
  - Run **8 CPU-h Blind T1** baseline (`sat` curve) and freeze `union-m0.bitmap`.
  - *Exit:* G0-1 through G0-5 green; baseline plateau curve logged.

- **M1 — Tier 1A Concolic + STRIPS Planner Proof of Value (Days 3–4):**
  - Freeze a uniform sample of **100 uncovered entered-gameplay branches** from `union-m0`.
  - Run Tier 1A (Static Slice + Z3) + STRIPS planner + prefix-shared forkserver with **0 CEGAR LLM calls** (pure bootstrap model), then with **$\le 10$ CEGAR LLM calls**.
  - **Falsifier F1 (Solver & Lowering Precision):** If `UNSAT_GLOBAL` has $> 0$ false-UNSAT on G0-5, or if on-target hit rate among `SAT_DELTA` (settable) goals is `< 20%` after $\le 10$ CEGAR patches, **STOP** — fix slice extraction or emitter modeling before scaling.
  - **Falsifier F2 (Equal-CPU Win over Blind T1 & Go-Explore):** Starting from saturated `union-m0`, run **8 CPU-h ASCE** ($\le 15$ LLM calls) vs. **8 CPU-h continued Blind T1** vs. **8 CPU-h Go-Explore** (3 seeds each, same CPU clock covering Z3 + planner + forkserver + fastscore + teardown).
    - **SURVIVES:** ASCE beats *both* baselines by **$\ge 2.0\times$ reproduced novel branch identities** at equal CPU on 3/3 seeds, using **$< 500\text{k}$ total LLM tokens**.
    - **KILLS:** ASCE $\le 1.25\times$ Blind T1 on $\ge 2/3$ seeds.

- **M2 — Compositional Emergent Skills (Days 5–7):**
  - Compile the top **5 emergent macro-skills** via Layer 3 (e.g., `SHOP-STATE`, `WISH-GRAMMAR`, `SPECIAL-LEVEL/#wizloaddes`, `TEMPLE-PRIEST`, `ENGULF-HELD`) in $\le 15$ LLM calls total.
  - **Falsifier F3 (Compositional Multiplier):** Measure reproduced novel identities from *planner-composed* `(emergent skill × Z3-solved atoms)` vs. running the standalone emergent skill with random reseeds at equal CPU. Must beat standalone reseeding by $\ge 2.0\times$.

- **M3 — Conditional Tier 1B Dynamic SymCC/QSYM Escalation (Week 2, Opt-In):**
  - **Gate to build:** Only implement Tier 1B if `SLICE_OPAQUE` accounts for $\ge 15\%$ of remaining *reachable* residue after M2.
  - Validate on a 30-branch `SLICE_OPAQUE` pilot against blind + LLM fallback before full integration.

- **M4 — Differential / Bug-Finding Transfer (Optional):**
  - Evaluate mutant-kill rate (150 independent injected faults) and real differential bugs found per CPU-hour and per LLM dollar vs. blind differential fuzzing (`cfz`) and direct LLM authoring.

---

## 6. Clean-Machine Repository Layout & Day-1 Checklist

```text
asce/
├── SPEC.md                        # this document
├── target/
│   ├── nethack-5.0/               # pinned upstream C source (immutable)
│   ├── patches/
│   │   ├── 001-deterministic-env.patch   # fixed HOME, pipe stdin, deterministic panic
│   │   ├── 002-i1-statedump.patch        # PRNG-neutral I-1 state & guard dump
│   │   └── 003-forkserver.patch          # zero-poll forkserver + --eof-drain 16
│   └── build.sh                   # builds canonical cov binary + forkserver binary
├── runner/
│   ├── covmap_dump.cpp            # LLVM 18 linear counter extractor
│   ├── fastscore.py               # ~5 ms exact union bitmap scorer + self-test
│   ├── fork_lib.py                # snapshot tree, CPU clock (/proc), teardown guards
│   └── repro_turn1.py             # canonical turn-1 re-recorder & verifier
├── domain/
│   ├── extract_i1.py              # pre-expansion header/table parser -> state-domain.json
│   ├── verify_actuators.py        # CPU single-actuator clobber discovery matrix
│   ├── state-domain.json          # versioned I-1 slots + cited Z3 invariants
│   ├── actuator-model.json        # versioned I-3 STRIPS operators + verification stats
│   └── emitters/                  # modal-safe keystroke emitters + emergent macro-skills
├── solver/
│   ├── mcdc_queue.py              # uncovered branch identity queue + macro re-folding
│   ├── slice_smt.py               # Tier 1A Clang/LLVM backward slice -> Z3 MaxSMT
│   └── symcc_fn.py                # (M3 opt-in) Tier 1B fork-anchored single-fn concolic
├── planner/
│   ├── strips_plan.py             # A*/STRIPS planner over actuator-model.json
│   ├── prefix_batch.py            # prefix trie clustering + forkserver batch executor
│   └── rn2_sweep.py               # 1-shot rng_tape check + honest seed/jitter sweeper
├── cegar/
│   ├── cluster_misses.py          # groups Execution Diff Records by root cause
│   └── llm_refiner.py             # R1/R2/R3 bounded LLM patcher & skill compiler
└── eval/
    ├── controls.py                # G0-1 .. G0-5 automated gate suite
    ├── prereg_m1.md               # committed before M1 run
    └── ledger/                    # llm-usage.jsonl, cpu-ledger.jsonl, union bitmaps
```

### Day-1 Bring-Up Order on the Clean Machine
1. Provision Linux host (`clang-18`, `llvm-18-dev`, `z3`, `python3`, `z3-solver`) and pin upstream NetHack C commit.
2. Apply determinism + state-dump + forkserver patches; run `target/build.sh` and `eval/controls.py --g0-1 --g0-2 --g0-3`.
3. Run `domain/extract_i1.py` + `eval/controls.py --g0-4` (assert 68 `prop_types`, indexed state dump intact).
4. Draft initial `actuator-model.json` + `domain/emitters/` (R1 bootstrap), then run `domain/verify_actuators.py` on CPU to empirically populate `clobbers[]` and drop broken emitters.
5. Run 8 CPU-h Blind T1 baseline to produce `union-m0.bitmap` and run `eval/controls.py --g0-5` (0/100 false `UNSAT` on already-covered branches).
6. Freeze the M1 100-branch sample, commit `eval/prereg_m1.md`, and execute M1.
