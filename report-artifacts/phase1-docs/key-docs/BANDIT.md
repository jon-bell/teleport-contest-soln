# Bandit: Mutator Scheduling and Task Allocation

We use multi-armed bandits in two places: (1) inside the AFL custom mutator
to choose between mutation strategies, and (2) in the orchestrator to
allocate porter tasks across the bug board. Both use Thompson sampling
over Beta priors with exponential decay.

This document specifies the arms, the reward signals, the math, and the
research-arm framing that justifies the parametric crossover (linked
crossover) work.

For where bandits fit in the pipeline, see `ARCHITECTURE.md`. For the
parametric IR the mutator operates on, see `IR_SPEC.md`.

---

## Why bandits

Both decisions — "which mutator should I run?" and "which task should I
allocate next?" — are sequential decisions under uncertainty where the
reward distribution is non-stationary and we'd like to learn online.

A naive uniform-random policy throws away the information that some
mutators or task types are more productive than others. A hand-tuned
fixed schedule freezes the policy at our prior beliefs, which we know
are wrong (we have no idea whether linked crossover beats IR splice on
a NetHack-style stateful target — that's a research question).

Thompson sampling addresses both: it explores arms with high uncertainty,
exploits arms with high mean reward, and the exploration/exploitation
balance falls out of the math without a hyperparameter we have to tune.

## Mutator-level bandit (Pool D)

### Arms

| Arm | Operation | Cost | Hypothesis |
|-----|-----------|------|------------|
| `structural-mutate` | Insert / delete / duplicate / swap / replace one Step in the IR | Cheap | Broad exploration; reliable baseline |
| `parametric-mutate` | Perturb a single Step's params (slot ±1, dir flip, etc.) | Cheap | Narrow refinement once a structural change finds new coverage |
| `splice-ir` | Graft a Step subsequence from another corpus entry, IR-aligned | Medium | Domain-specific recombination at the Step boundary |
| `linked-crossover-shallow` | Linked crossover (Hough & Bell, ICSE'24) using call-tree vertices at depth ≤2 | Medium | Coarse-grained semantic exchange (e.g., whole `mklev` invocations) |
| `linked-crossover-deep` | Linked crossover using full call tree | Expensive | Fine-grained semantic exchange (specific helper calls) |
| `splice-byte` | AFL's classic byte-level splice | Cheap | Control: how much of linked crossover's win is structure-awareness vs. crossover itself? |

The shallow/deep linked-crossover split is deliberate: the original Zeugma
result is at full call-tree depth on Java QuickCheck-style generators with
shallow trees. NetHack's call tree is much deeper, and we don't know which
depth is most productive. Splitting into two arms lets the bandit answer
this empirically.

### Reward signal

Per fuzz iteration:

```
reward = 1.0  if the child input is saved to the corpus (new edges discovered)
       = 0.5  if the child input is interesting (some saturation of new behavior
              but no new edges; tracked separately)
       = 0.0  otherwise
```

The "interesting but no new edges" partial reward is to give credit to
mutations that produce inputs with novel state without yet covering new
edges — this is a known issue in pure coverage-driven fuzzing on stateful
targets.

### Posterior update

For arm `i` with prior Beta(α_i, β_i):

```
on success (reward=1):  α_i ← α_i + 1
on partial (reward=0.5): α_i ← α_i + 0.5
                        β_i ← β_i + 0.5
on failure (reward=0):  β_i ← β_i + 1

decay (every 1000 iterations):
  α_i ← α_i * 0.99
  β_i ← β_i * 0.99
```

The decay is non-stationarity insurance: as the corpus matures, the
"shape" of useful mutations changes (early corpus needs broad exploration;
mature corpus needs targeted refinement). Decay lets the posterior track
this shift instead of getting stuck on early-campaign preferences.

### Sampling

For each arm, sample θ_i ~ Beta(α_i, β_i). Pick the arm with the highest
sampled θ. This is standard Thompson sampling.

Implementation lives in `harness/bandit.c`. The state is shared across
all AFL workers via Redis `bandit:arm:*` keys, atomic updates via
`HINCRBYFLOAT`.

### Initial priors

All arms start at Beta(1, 1) — uniform. We do not encode our priors
about which arms should win; we let the campaign discover that. The
uniform initialization is the research-clean choice.

If a campaign run wants to compare bandit-controlled vs. uniform-random
arm selection (the obvious ablation), set `BANDIT_POLICY=uniform` in the
fuzzer's environment. The same arms are sampled but uniformly.

### v0 execution: in-process integration and the standalone CLI

There are two ways the same `harness/bandit.c` library drives arm selection.
Both are live; they differ in where the posterior lives and who calls
`bandit_select`.

**(1) In-process (the hot path).** The AFL custom mutator
(`harness/mutator.c`, built into `harness/build/mutator.so`) owns a
`bandit_state_t` and calls `bandit_select()` at the top of every
`afl_custom_fuzz` to choose which mutation arm to apply. It then rewards the
selected arm in `afl_custom_queue_new_entry` (`bandit_update(arm, 1.0)` when
AFL saves a new corpus entry — i.e. the reward signal *is* AFL's
"input was interesting enough to keep"). State is loaded from / saved to
Redis (`bandit:arm:*`) by `bandit_init` / `bandit_save`. This is the design
the mutator already implements; it needs no glue and does not consult any
env var beyond `REDIS_HOST/REDIS_PORT/REDIS_PASSWORD` and the optional
`BANDIT_POLICY=uniform` ablation switch.

In v0, where the cluster Redis is not always reachable from the local fuzz
process, `bandit_init` degrades gracefully: a failed Redis connect is
non-fatal. As of **FU-C1 (R10.2)** the mutator no longer drops the posterior
on the floor in that case — when `_redis_fd < 0` it loads/persists a
**per-worker file-backed posterior** via `bandit_init_file` /
`bandit_save_file`, so arm selections and rewards actually accumulate and are
observable post-run with `bandit --state <file> dump --json`.

**Per-worker, not shared (deliberate).** AFL runs N `mutator.so` instances,
one per worker. A single shared state file would race on the non-atomic
read-modify-write inside `bandit_save_file` (it does `fopen("w")` → `rename`,
which clobbers concurrent writers' updates). Per-worker files are race-free.
The campaign-level view is recovered by aggregating the per-worker files
post-run (sum `total_runs`/`total_rewards`, or just inspect any one worker's
file — each worker converges to the same arm ranking on a shared corpus).

**Path resolution** (`afl_custom_init`, only when Redis is unreachable):

| `BANDIT_STATE_FILE`            | Resulting per-worker path                    |
|--------------------------------|----------------------------------------------|
| unset                          | `/tmp/bandit-state-<pid>.txt`                |
| a directory (trailing `/` or an existing dir) | `<dir>/bandit-state-<pid>.txt`  |
| a plain path                   | used verbatim (intended for single-worker)   |

When Redis *is* live, the file path stays empty and the Redis path
(`bandit:arm:*`) owns persistence — the two backends remain mutually
exclusive, as the R9.7 contract below requires.

**`BANDIT_FORCE_ARM=<idx>` (FU-C1).** Setting this env var pins
`afl_custom_fuzz` to arm `<idx>` (0..5) every iteration instead of Thompson
sampling; `total_selections` still advances so the pin is visible in the
dump's per-arm `runs`. Unset/out-of-range ⇒ normal Thompson selection. This
realizes the external-scheduler contract's mutator-side switch that R9.3
flagged as the minimal insertion point (it sits alongside `BANDIT_POLICY=uniform`).

**Reward signal in v0 (deferred binary crediting).** The AFL custom-mutator
ABI only notifies the mutator on a *save* (`afl_custom_queue_new_entry` ⇒
reward 1.0); it has **no callback** for "this mutation was tried and not
kept", and `afl_custom_fuzz`'s return value carries no feedback. Without a
failure signal the posterior only ever grows α and β stays at the prior, so
Thompson never steers. FU-C1 bridges this: each fuzz iteration marks its arm
*pending*; if the next iteration arrives with the flag still set (no save in
between) the previous arm is credited a 0.0 failure before the new selection.
A save clears the flag (success). This is what makes the posterior diverge
from Beta(1,1) and the selection non-uniform — verified live below.

The doc's 0.5 "interesting-but-not-saved" partial reward is **not implemented
in v0** and is not feasible through the standard AFL custom-mutator API: AFL
does not surface the "novel state, no new edges" signal to the mutator (no
callback, no return-channel). Emitting 0.5 would require AFL-internals access
(reading the coverage map / `afl_state_t`), which the mutator deliberately
does not include (it forward-declares `afl_state_t` as opaque). The reward is
therefore binary {0,1} in v0; 0.5 stays documented as a v1/Redis-path
aspiration. The Beta math in `bandit_update` still handles 0.5 should a future
caller (e.g. the standalone CLI, or the external-scheduler `update`) supply it.

**Verified (R10.2, Redis forced unreachable via `REDIS_HOST=127.0.0.1`).**
A 60s single-worker AFL run (`AFL_CUSTOM_MUTATOR_LIBRARY=.../mutator.so`,
`BANDIT_STATE_FILE=<dir>/`) produced `total_selections=132` with a posterior
diverged far from (1,1): `structural-mutate` α=257/β=9 (mean 0.97, P(sel)
0.90) vs `splice-byte` α=5/β=113 (mean 0.04). Selection is strongly
non-uniform — Thompson is steering. `BANDIT_FORCE_ARM=2` pins `splice-ir`:
in a direct-ABI driver (200 iters, parseable IR, no fallback noise) arm 2
took **all 200** selections (runs=200) while every other arm stayed at
Beta(1,1)/runs=0; the unforced control spread runs 9–79 across all six arms.

**(2) Standalone CLI (the integration / observability path).** The same
library is linked with `harness/bandit-cli.c` into the `harness/build/bandit`
executable (built via `make -f harness/build/bandit.mk`). It exposes the
bandit as a shell command with **file-based** persistence
(`bandit_init_file` / `bandit_save_file`, default `./bandit-state.txt`,
override with `--state FILE` or `BANDIT_STATE_FILE`). This is the v0 fallback
the local execution model calls for: no Redis required, posteriors resume
across invocations through the flat state file.

Subcommands:

```
bandit [--state FILE] select                  # Thompson-sample one arm; prints "<idx> <name>"
bandit [--state FILE] update <arm> <reward>   # reward in {0,0.5,1}; updates + persists
bandit [--state FILE] dump [--json]           # full arm table (alpha,beta,runs,mean,P(sel))
bandit [--state FILE] prob <arm> [nsamples]   # Monte-Carlo P(arm selected)
bandit [--state FILE] simulate <p0,...,p5> <rounds> [--warmup N]  # closed-loop convergence
bandit [--state FILE] reset                   # back to Beta(1,1)
```

`arm` may be an arm name or a 0..5 index. The arm-index→name mapping is the
fixed order in `bandit_arm_names[]` (structural-mutate, parametric-mutate,
splice-ir, linked-crossover-shallow, linked-crossover-deep, splice-byte).

#### Contract for R9.7 orchestration glue

R9.7 wires the bandit into a live AFL run. The integration point is **not** a
new AFL feature; AFL already consults the bandit through the in-process path
(1) inside the loaded `mutator.so`. R9.7's job is the *campaign supervisor*
around `afl-fuzz`, and it has two supported contracts:

- **Default (recommended):** let path (1) drive selection. R9.7 launches
  `afl-fuzz` exactly as in `harness/build/afl.mk`'s verified invocation, with
  `AFL_CUSTOM_MUTATOR_LIBRARY=harness/build/mutator.so` and the Redis env
  vars set (or unset, accepting per-worker local posteriors in v0). The
  bandit needs no external scheduler; R9.7 only observes it via
  `bandit [--state ...] dump --json` (file path) or `tools/bandit-status.mjs`
  (Redis path) for the dashboard / health checks in this doc.

- **External scheduler (ablation / coarse control):** if R9.7 wants to drive
  arm choice from outside the mutator — e.g. to pin an arm for an experiment,
  or to schedule across *seed-corpus subdirectories* rather than mutation
  operators — it calls `bandit --state <campaign-state> select` to get the
  arm index, exposes that index to the mutator through an env var the mutator
  reads at `afl_custom_init` (today the only such switch is
  `BANDIT_POLICY=uniform`; adding a `BANDIT_FORCE_ARM=<idx>` honored in
  `afl_custom_fuzz` is the minimal mutator change required and is **out of
  R9.3 scope** — flagged here so R9.7 knows the exact insertion point), and
  feeds the realized reward back with `bandit --state <campaign-state> update
  <idx> <reward>` after each AFL sync cycle. The `<reward>` is read from AFL's
  fuzzer_stats (`corpus_count` delta ⇒ 1.0 for "new edges", else 0.0),
  matching the in-process reward semantics.

The wire interface is therefore: **arm index (int 0..5) out of `select`;
reward (0|0.5|1) into `update`; Beta(α,β) posterior persisted to a state file
(v0) or Redis `bandit:arm:*` (v1).** No other state crosses the boundary.
R9.7 picks one contract per campaign; mixing them on the same posterior is
coherent only through one persistence backend at a time (don't point the CLI
at a file while the mutator writes Redis for the same campaign — they are
separate posteriors).

A self-test that demonstrates convergence and persistence end-to-end is
`harness/bandit-selftest.sh`.

## Orchestrator-level bandit (task allocation)

### Arms

The orchestrator's "arms" are not fixed but emerge from the bug board.
Each unported C function on `idx:unported-fn-blocks` is a potential arm.
The orchestrator's choice is: which task to allocate next.

But raw "pick the highest-scored function" is greedy and ignores cost.
A function that blocks 100 sessions but is genuinely hard (multiple
attempts have failed) might be worse to allocate than a function that
blocks 20 sessions and is reliably ported in one attempt.

So the bandit's arms are **(c_function, agent_capability_tier)** pairs:

| Arm | Meaning |
|-----|---------|
| `(fn, cheap)` | Allocate `fn` to a cheap-model porter |
| `(fn, mid)` | Allocate `fn` to a mid-tier porter |
| `(fn, expensive)` | Allocate `fn` to a top-tier porter |

### Reward signal

```
reward = (sessions_unblocked) / (cluster_minutes_used + model_dollars * conversion)
```

Sessions unblocked is the difference in passing-session count attributable
to the merged port. Cluster minutes are the total compute consumed across
all retries. Model dollars are the LLM API spend. The conversion factor
keeps the units commensurate; we calibrate it weekly based on actual
cluster-minute and dollar costs.

This rewards efficient outcomes, not just successful ones. A porter
that ports a function in one attempt is rewarded more than a porter that
ports the same function after three failed attempts at the same tier.

### Posterior

Same Thompson-sampling Beta(α, β) as the mutator-level bandit, but
rewards are continuous (not binary). We discretize: reward > median is
a "success," reward < median is a "failure." The median is recomputed
weekly.

### Decay and exploration bonus

Functions that haven't been attempted recently get a Bayesian UCB-style
exploration bonus added to their sampled θ. This prevents the bandit
from collapsing onto a small set of "known easy" functions while the
hard ones languish. The bonus is:

```
bonus = sqrt(2 * log(total_attempts) / arm_attempts)
```

## Observability

Both bandits expose state to the dashboard:

- Per-arm running α, β, sample θ, reward history.
- Aggregate exploration vs. exploitation ratio.
- Drift detection: a CUSUM monitor on per-arm reward; sustained drops
  trigger an alert.

The bandit state is not a black box. Plotting arm probabilities over
time is itself a research artifact: it answers "which mutator strategies
were most productive at which phase of the campaign" with empirical data.

## Bandit health checks

Tier 3 CI gates include bandit-health checks:

- **No arm dominance:** No single arm should hold >70% selection probability
  for >24 hours. Indicates either a real preference (good, but worth
  knowing) or a bug (e.g., one arm crashes the harness and the others
  look bad by comparison).
- **No arm starvation:** No arm should have <1% selection probability for
  >7 days unless it has produced zero rewards in that window. Starved
  arms with positive history may indicate a logged-but-not-rewarded
  success (a bug in the reward pipeline).
- **Posterior coherence:** α + β should grow monotonically (with decay,
  asymptotically). A drop indicates state corruption.

These run on Pool C as part of the merge-to-main gate suite.

## Research framing

The bandit is not just a scheduling mechanism — it's an experimental
apparatus. Two specific things it lets us measure:

**Arm-by-arm productivity over campaign phases.** We log every (arm,
exec, reward) tuple. At campaign end we can answer: which arm was most
productive in week 1 (broad exploration phase)? Week 4 (refinement
phase)? Round 2 (after a new C checkpoint introduces new code)? This
is novel data — the original Zeugma paper measured heritability on
stateless transformers, not stateful targets over multi-week campaigns.

**Linked-crossover-shallow vs. -deep ablation.** By splitting linked
crossover into two depth-bounded arms, we get an empirical answer to
"at what call-tree depth is structure-aware crossover most effective?"
The Zeugma paper used a single full-depth implementation; the depth
question is open. NetHack's deep call hierarchy makes this a particularly
sharp test.

**Bandit vs. uniform.** Running a control campaign with `BANDIT_POLICY=uniform`
in parallel gives us the standard fuzzing-paper comparison: does the
bandit's adaptive scheduling actually improve on uniform-random? At
your cluster scale this is affordable and the comparison strengthens
any paper that comes out of this.

## Lineage and post-hoc analysis

Every saved corpus entry carries full provenance — parents, arm,
arm-internal decisions, generation depth, the bandit posterior at the
moment of the decision, and the realized reward (see "Lineage records"
in `IR_SPEC.md` for the schema). This turns the campaign from a black-box
producer of a corpus into an auditable experiment.

The bandit reward signal feeds the scheduler. The lineage records
feed the analysis. They overlap but are not the same: the bandit cares
about "which arm should I pick *next*"; the analysis cares about "which
arm did the work *historically*, controlling for what."

### What lineage lets us claim

In rough order of how much each finding moves a paper:

**Share of saved entries by arm.** Trivial baseline. Plot from
`idx:by-arm:*` directly. Useful as a sanity check; weak as a finding
because arms that produce more total entries aren't necessarily the ones
finding new behavior.

**Share of *novel-edge* entries by arm.** Strip the freeriding by
crediting only the arm that first covered each edge (`novel_edge_count`
field). This is the honest "which arm matters" plot — frequently quite
different from the saved-entries plot, especially in mature campaigns
where parametric-mutate produces many entries that re-find existing
edges.

**Pedigree-depth productivity profile.** For each arm, plot novel-edge
rate as a function of parent generation. Hypothesis: linked-crossover-deep
needs a mature donor pool to be productive (it can only graft
sophisticated subsequences once those subsequences exist), while
structural-mutate is productive from generation 1. Computed by joining
`corpus:lineage:*` against `corpus:novel-edges:*` on hash, grouped by
arm and bucketed generation. Genuinely novel finding for stateful
targets — we haven't seen this measured.

**Phase analysis.** Per-arm productivity by campaign quartile. Does
linked-crossover-shallow dominate week 1, then taper as the corpus
saturates? Does linked-crossover-deep light up only after week 2?
Filter by `wall_time` quartile, group by arm, plot novel-edge rate.

**Counterfactual: bandit vs. uniform.** The killer plot. For each
decision point, we logged `bandit_state` (the posterior at decision
time) and `selection_prob` (the probability the bandit assigned the
arm it actually picked). Under uniform-random selection, every arm
would have probability 1/K. The importance-sampled estimator for
"expected reward under uniform" is:

```
E_uniform[reward] ≈ (1/N) * Σ_i reward_i * (1/K) / selection_prob_i
```

This recovers the counterfactual *without re-running the campaign*.
Compare against the realized bandit reward — if the bandit beats
uniform by a meaningful margin with confidence interval excluding
zero, that's a publishable finding.

**Heritability of coverage by arm.** Direct analogue of the Zeugma-paper
heritability claim, but for stateful targets. For each child entry,
compute the Jaccard similarity between its edge bitmap and (the union
of) its parents' bitmaps. Plot the distribution per arm. Linked-crossover
should show high heritability (children inherit most parent coverage
plus some); pure mutation arms lower (children explore farther from
parents). The shallow-vs-deep crossover comparison drops out as a
secondary axis on the same plot.

**Effective branching factor.** Per arm, compute the mean number of
descendants per saved entry (read directly from `idx:descendants:*`).
This measures "how often does this arm's output become a productive
parent itself" — an arm with high branching factor is producing
*generative* corpus, not just terminal corpus. Arguably a better
single-number summary of arm value than the simple novel-edge count.

### Where this analysis runs

Not in the hot path. The analytics live in offline notebooks (the meta
agent's territory; see `.claude/skills/meta/`) operating on the Parquet
exports of `corpus:lineage:*`. Redis stays fast; the lineage graph
becomes a dataframe.

The Parquet exports are partitioned by `(campaign_id, generation_decile)`
so common queries like "linked-crossover-deep entries from the second
half of the bandit-vs-uniform campaign" are sub-second even at hundreds
of thousands of entries.

### Practical traps

A few things to watch:

- **Crossover has two parents.** The lineage `parents` field is a list,
  always — even mutate arms write `[parent_hash]` rather than a scalar.
  Analysis code that assumes single-parent breaks subtly on crossover
  entries (silent miscounting of generation depth, dropped ancestry
  chains). Length-1-vs-length-2 is the only branching the analysis
  needs to handle, but it must handle it everywhere.
- **Storage growth from bandit_state snapshots.** ~6 arms × 2 floats per
  arm × 50K corpus entries ≈ a few MB. Fine. Don't be tempted to log
  the *full posterior trajectory* (per-arm Beta over time) on every
  entry — that explodes. If you want trajectory plots, log a separate
  bandit time series at coarser granularity.
- **Cmin'd entries' descendants.** When `afl-cmin` evicts an entry, its
  *descendants* still exist and still need their lineage chain back to
  the seed. The eviction policy (see `IR_SPEC.md`) preserves the
  lineage record while archiving the IR/trace/coverage to Ceph — this
  is mandatory, not optional. An evicted entry whose lineage record is
  also deleted breaks every descendant's ancestry walk.
- **Importance sampling variance.** The counterfactual estimator's
  variance blows up when `selection_prob` is near zero (a rarely-picked
  arm). Self-normalize and report confidence intervals; don't quote a
  point estimate without one. If a particular arm has very low
  selection probability throughout the campaign, the counterfactual
  for *that arm* is unreliable — but the global "bandit vs. uniform"
  number is fine.
- **Generation depth under crossover.** `generation = max(parents.generation) + 1`
  is the convention (depth of the deeper parent plus one). Picking
  `min` or averaging produces incoherent depth distributions. Stick
  with `max` everywhere.

## Cross-role allocation: Phase 1 data model

The orchestrator-level bandit described above ("Orchestrator-level bandit
(task allocation)") is, today, a sketch — the arm definitions exist, the
reward signal is specified, but no code persists per-`(fn, tier)` state and
nothing selects from it. Phase 1 lays the data substrate: arm shape, Redis
schema, and an idempotent initialization path. **Phase 1 deliberately does
NOT implement selection or reward updates** — see the explicit non-goals
list at the end of this section.

This is a separate namespace from the AFL mutator bandit (`bandit:arm:*`).
Cross-role arms live under `bandit:cross-role:*` so that:

- The mutator's 6-arm Thompson sampler is unaffected by orchestrator
  experiments (no risk of a tooling change corrupting active fuzzing
  state).
- `bandit-status.mjs` continues to enumerate only the mutator arms it
  knows about. A future `cross-role-arms-status.mjs` (Phase 2+) takes the
  same shape against the new namespace.
- `SCAN`-based introspection has a clean prefix for each table.

### Arm shape

Each arm represents a `(porter_role, target_c_function, model_tier)`
triple. Porter is the only role with cross-arm semantics today; the
namespace leaves room for future roles (`triage`, `harness`, etc.) if and
when they grow per-target reward variance worth modeling.

```
bandit:cross-role:arm:<role>:<target_c_function>:<model_tier>
```

Where:

- `<role>` is always `port_function` in Phase 1. The literal string
  matches the `type:` field of the porter-task envelope (see
  `CLAUDE.md` "How agents receive work" example).
- `<target_c_function>` is the C function name — no parentheses, no file
  prefix. Examples: `u_init_misc`, `mklev`, `find_ac`. For state-diff
  bug-board entries that don't carry an explicit function name, the
  init script uses the bug's `phase::key` joined with `__` as a
  fallback identifier (e.g. `post_init__hero.ux`); this lets the
  substrate exist even before every divergence is tied to a specific C
  function.
- `<model_tier>` is one of `top` | `mid` | `low`, matching the
  orchestrator's three complexity tiers from
  `.claude/skills/orchestrator/SKILL.md`:
    - `top` — Opus, for >200 lines C, >20 RNG calls, >10 callees, or
      repeated failure on this task.
    - `mid` — Sonnet (default).
    - `low` — Haiku, for utility ports and simple functions.

The orchestrator skill uses the names "Top / Mid / Cheap"; we store
lower-case `top / mid / low` to keep Redis keys ASCII-lowercase and to
sidestep the "Cheap vs. low" naming inconsistency. `low` is canonical
on the wire; humans can call it whatever they want in prose.

### Hash fields (per arm)

| Field              | Type   | Default | Notes                                       |
|--------------------|--------|---------|---------------------------------------------|
| `alpha`            | double | `1.0`   | Beta(α, β) numerator, same as mutator arm.  |
| `beta`             | double | `1.0`   | Beta(α, β) denominator.                     |
| `total_runs`       | uint64 | `0`     | Lifetime selection count (not decayed).     |
| `total_rewards`    | double | `0.0`   | Sum of realized rewards.                    |
| `last_selected_at` | string | `""`    | ISO 8601 timestamp; empty until first pick. |
| `last_reward_at`   | string | `""`    | ISO 8601 timestamp; empty until first reward. |
| `role`             | string | role    | Redundant with key; aids `HGETALL` debugging. |
| `target_c_function`| string | fn      | Redundant with key; aids `HGETALL` debugging. |
| `model_tier`       | string | tier    | Redundant with key; aids `HGETALL` debugging. |

Defaults match the mutator bandit's uniform Beta(1, 1) prior — Phase 1
encodes no preferences. Whether a top-tier port is "easier" than a
low-tier port for a given function is exactly what the bandit should
discover (Phase 2+, once reward writes exist).

The two ISO-timestamp fields are stored as strings because Redis HASH
values are strings anyway and ISO 8601 sorts lexicographically — easier
to read in `bandit-status`-style CLIs than Unix-epoch integers. Empty
string is the "never" sentinel; we don't use `null` because RESP2 nulls
on `HGET` of a missing field are indistinguishable from an unset arm.

### Persistence rules

- **Idempotent initialization.** Running `init` twice on the same
  function set must not reset alpha/beta on existing arms. The init
  path checks `EXISTS` before writing and skips arms that already have
  state. This matches `scripts/init-redis.js`'s pattern for the mutator
  arm table.
- **No deletion in Phase 1.** Phase 1 only writes new arms or leaves
  existing ones alone. There is no "retire arm" path; that decision
  belongs in Phase 2 alongside the selection logic that would reason
  about retirement.
- **No decay in Phase 1.** The mutator bandit's
  `BANDIT_DECAY_INTERVAL = 1000` decay rule does not apply yet —
  Phase 1 has no selection counter to drive decay off, so the field is
  simply absent. Decay scheduling is a Phase 2 design decision (it may
  be per-`(role)` instead of global if porter and triage cadences
  differ).
- **No reward writes in Phase 1.** The init function writes the
  default Beta(1, 1) and zero counters; nothing else writes these
  keys. If you find code outside `harness/bandit.c::bandit_init_cross_role_arms`
  or `tools/orchestrator/cross-role-arms-init.mjs` writing to
  `bandit:cross-role:arm:*`, that code is Phase 2 work that escaped its
  scope — flag it.

### Phase 1 non-goals (explicit)

The temptation to "just add the obvious selection function" is real and
must be resisted. The following are out of scope for Phase 1 and are
intentionally not implemented anywhere in this commit:

1. **Selection logic.** No `bandit_select_cross_role()` in
   `harness/bandit.c`. The orchestrator continues to pick tasks using
   its existing priority queue; the cross-role table is dark.
2. **Reward update function.** No `bandit_update_cross_role()`. The
   reward formula `sessions_unblocked / (cluster_minutes + dollars*K)`
   from "Orchestrator-level bandit" above is documented but not
   computed.
3. **Orchestrator integration.** `tools/orchestrator/index.js` does not
   read or write the cross-role arm table. No new env var, no new
   code path. Adding integration is a separate PR that must follow a
   Phase 2 design discussion.
4. **Reward median calibration.** The continuous→binary discretization
   (reward > weekly-median ⇒ success) requires a history to compute
   the median against. Phase 1 produces no history.
5. **Exploration bonus.** The Bayesian-UCB bonus in
   "Decay and exploration bonus" above is not computed.
6. **Decay schedule.** See "Persistence rules" — Phase 1 has no
   selection counter, so there is nothing to decay against.
7. **Per-arm starvation alerts.** `bandit-status.mjs`'s starvation
   predicate operates on the mutator arms; a cross-role equivalent
   ships in Phase 2 once the table has movement to alert on.

### Initialization tooling

`tools/orchestrator/cross-role-arms-init.mjs` materializes one arm per
`(target_c_function, model_tier)` pair for a seed set of functions. The
seed set comes from one of:

- `--functions <f1,f2,...>` — explicit comma-separated list of C
  function names.
- `--from-bugboard` — read `.state-diff-bugboard.json` at repo root
  and derive a function-name identifier per bug entry (see "Arm shape"
  above for the `phase::key` fallback heuristic).

The CLI is idempotent: re-running it leaves existing arm state intact.
It accepts `--list` to print the current arm table in a format mirroring
`tools/bandit-status.mjs`, and `--help` for usage text.

Exit codes match the bandit-status convention: `0` on success, `2` on
Redis-unreachable / config error.

## What I'm uncertain about

A few things to flag honestly:

- **Reward-function calibration.** "Sessions unblocked per cluster minute
  per dollar" has the right shape but the right constants are
  empirical. We'll need to recalibrate weekly based on actual costs.
  Plan for this.

- **Arm proliferation in the orchestrator.** As the bug board grows, the
  orchestrator's effective arm count grows. Pure Thompson sampling assumes
  a fixed arm set; we're closer to contextual bandits. For the weekend,
  we'll get away with treating each `(fn, tier)` independently. For
  serious campaign use we may need to switch to a contextual model.

- **The partial reward (0.5 for "interesting").** Picking 0.5 is a
  heuristic. It might be 0.3 or 0.7 in practice. We'll need to either
  ablate this or remove it if calibration becomes a tarpit.

- **Linked crossover correctness on a deep stateful target.** The Zeugma
  result transferred from QuickCheck-style generators may not transfer
  to a deep call tree like NetHack's. The shallow arm is our safety net
  — if the deep arm consistently underperforms, we'll learn that, and
  it's a real finding either way.
