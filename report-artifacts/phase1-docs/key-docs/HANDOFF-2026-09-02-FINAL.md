# Handoff — coverage 29.29% → 51.17%, and what the next 39 points needs

**Written 2026-09-02 at `2b0c5ba0`. Supersedes
`docs/HANDOFF-90-PERCENT-2026-09-02.md` (written mid-session, before three of
its premises were tested). Self-contained: read this, then `CLAUDE.md`'s goal
block. 45 commits; `js/` touched once, `frozen/` never.**

---

## 1. STATE, MEASURED

```
BRANCH     82,176 / 160,590   51.17%     region 62.16% · function 77.72% · line 64.21%
corpus     train688 + 11 hand-authored arms = 1,215 sessions
floors     public 11,391 / 11,405, 43 of 44 passing, 0 errored   (re-scored, unmoved)
recorder   md5 072012c7640b89c58717f7c599a05f0f                  (unchanged all session)
gates      manifest-reproduce-lint 43 FAITHFUL / 0 UNDER-DECLARED
           generator-spec-lock 13 corpora spec-for-spec
```

Trajectory, all on the pinned denominator, profiles MERGED:
```
public44 only                        47,034   29.29%
+ train688                           53,553   33.35%
+ waves 1-5   reach-directed         63,419   39.49%
+ round 1     uimeta, consume        72,217   44.97%
+ round 2     excavate, shop         78,238   48.72%
+ round 3     equip, tools           82,176   51.17%
90% = 144,531                                 GAP 62,355
```

Eleven arms: `itemuse` `zap` `melee` `untrap` `read` (reach-directed) ·
`consume` `uimeta` `excavate` `shop` `equip` `tools` (coverage-directed). Each
reproduces from its committed MANIFEST `reproduce` line.

---

## 2. THE ARITHMETIC THAT SHAPES EVERYTHING

Per-function coverage over the merged profile (5,652 functions):

```
NEVER-ENTERED functions   1,311   holding 15,670 uncovered branches   20.1%
ENTERED functions         3,321   holding 62,428 uncovered branches   79.9%
```

**Cover every never-entered function perfectly and you reach ~61%.** The
never-entered plan refines this to a hard ceiling of **60.59%**, realistic band
**62.2–68.4%** (`docs/PLAN-NEVER-ENTERED-2026-09-02.md` §5). 90% is arithmetically
impossible without the *insides* of functions we already run — spread over 3,321
functions, top 500 holding only 64.5%. Not hand-enumerable.

Two corrections to that census, both measured:
- **It over-counts by ≥547.** `sfbase.c` claims 520 branches against 93
  uncovered, `sfstruct.c` 152 against 32 — macro-generated. Use **15,123**.
- **1,212 branches are our own patch code**, not NetHack.
  `c-branch-coverage`'s instrumentation exclusion is TU-granular and misses
  `cmd.c`'s mapdump block and `rnd.c`'s log helpers.

---

## 3. THE CENTRAL DESIGN POINT: OPERATOR EFFICACY IS SATURATION-DEPENDENT

**This is the correction that matters most, and it arrived last.** Every
operator measurement in this session was taken at ONE point on the curve. They
are not verdicts for all time:

```
operator                measured at        yield            what it means
hand-authored arm       29-51% saturation  62.7-122 /sess   the phase we just left
reseed train templates  33%                10.1 /sess       undirected, early
reseed an arm           51%                11.0 /sess       undirected, late
STRUCT4 tape mutation   51%                10.3 /sess       directed-blind, late
greedy selection        51%                +54% per kept    orthogonal to operator
```

Note what the table shows: **reseeding is ~flat at 10-11/session across an 18-point
saturation range**, while hand-authored arms decayed x0.68 then x0.65 per round.
Different operators have different decay curves, and we have sampled each at one
or two points.

**So M2's verdict — "reseed beats STRUCT4" — is a measurement at 51.17%, not a
law.** Undirected novelty should decay as the easy surface fills; directed
mutation should decay more slowly, because its targets are chosen. The crossover
may exist and we have not looked for it.

**The architecture that follows is a PORTFOLIO with a bandit over OPERATORS, not
a chosen operator.** Concretely:

- Keep every operator that has ever paid: reseed, STRUCT-k, rc genome, splice,
  hand-authored arms, and (when built) dependence-directed mutation.
- **The bandit's arms are operators, and its reward is branches per RECORDED
  session** — not per kept session, which is the metric that flatters selection.
- **Re-estimate continuously.** An operator retired at 51% must be re-tried at
  65%. Log every operator's yield against the saturation level at which it was
  measured, so the decay curve is recoverable rather than inferred.
- `docs/BANDIT.md` specs the machinery and has never been built against v5. Its
  arm space is currently "the 11 programs"; **the change is to make the arm space
  the OPERATORS, with programs as a nested arm.**

**Falsifier for the portfolio claim:** if every operator's yield curve turns out
parallel, the portfolio collapses to "always use the best one" and the bandit is
overhead. Test cheaply by re-running the M2 control at two saturation levels
(now, and after the next +5pp) and comparing the ratio, not the level.

---

## 4. WHAT WAS PROVEN, AND WHAT WAS FALSIFIED

Four designs were tested this session. **Three failed, and the failures are the
most valuable output** — each cost hours instead of the weeks a build would have.

| claim | verdict | evidence |
|---|---|---|
| decision tape is a valid substrate | **PROVEN** | 18/18 arms round-trip byte-identically |
| `--eventlog` observation is free | **PROVEN** | 48/48 draw streams byte-identical, 1.7M markers added |
| greedy set-cover selection pays | **PROVEN** | +54% per kept corpus, on BOTH operators |
| tape mutation beats reseeding | **FALSIFIED** | +495 vs +528; reseed's p5 = STRUCT4's median |
| 4-gram novelty ranks operators | **FALSIFIED** | ranks STRUCT4 above reseed; yield ranks it below |
| state predicates give a gradient | **FALSIFIED** | c1≡c2≡c3; false summit, anti-correlated with truth |

**The two falsified-by-me claims were mine**, and both were absence claims made
from a search rather than from the C: "`js/` never defines `rnd_otyp_by_namedesc`"
(it does, renamed `_js`) and "the levl grids make room types directly readable"
(they do not; `rtype` is never emitted). A third, "no wizard command creates a
trap", was falsified by wave 9 — the wizard *wish* does, via `wizterrainwish()`.

---

## 5. THE ARCHITECTURE, AS IT NOW STANDS

```
TARGETS    247 C-verified rows, preconditions + arrival witnesses   BUILT
           1,311 never-entered bucketed; ceiling 60.59% proven      BUILT
SUBSTRATE  decision tape (proven), rc genome (exists, unexposed),
           splice (unmeasured), reseed (the incumbent)              PARTIAL
FITNESS    coverage novelty on basis.secondary                      BUILT (M0)
           precondition-cost where graph distance is flat           BUILT + validated
           guard trace for accumulators                             SPECCED
SELECTION  greedy set cover                                         BUILT + MEASURED
SCHEDULER  bandit over OPERATORS x programs, saturation-aware       SPECCED, unbuilt
INFERENCE  slot->guard dependence (GreyOne-style)                   SPECCED, unbuilt
```

Specs, in dependency order:
- `docs/SPEC-GUIDED-FUZZER-2026-09-02.md` — substrate, selection, feedback path.
  §1 #1 is falsified; #2 (rc genome) and #3 (splice) are the live fallbacks.
- `docs/SPEC-GUARD-TRACE-2026-09-02.md` — instrument the guard, not the world.
  Replaces the state-predicate approach.
- `docs/SPEC-DEPENDENCE-INFERENCE-2026-09-02.md` — GreyOne-style, no taint.
  Its first job is **diagnostic** (is this arm worth mutating?), not directive.
- `docs/SPEC-STATE-DIRECTED-FITNESS-2026-09-02.md` — **FALSIFIED IN PART**,
  banner at head; kept for what survived.
- `docs/PLAN-NEVER-ENTERED-2026-09-02.md` — the 20.1% track, with its ceiling.

---

## 6. RECOMMENDED ORDER

1. **Build greedy selection into the pipeline.** Measured, operator-independent,
   +54% per kept session. `tools/coverage/greedy-select.mjs` exists; wire it.
   **Report per-RECORDED, not per-kept.**
2. **Wave 0 of the never-entered plan — 45 CPU-seconds, no new program.** The
   merged profile has ZERO multi-segment sessions, so `dorecover` and the whole
   restore/bones cluster (~405 branches) is cold, while 17 recorded save/restore
   sessions sit on disk unmeasured. Free.
3. **Run the never-entered waves** (`wizcmds` 1,584 br; terrain+chat 994; altar
   1,176). Known ceiling ~62-68%, but they are the only work that reaches new
   subsystems, and `^md.hero.uluck`/`ublesscnt` are already readable for the
   altar wave.
4. **Compute the dependence map on `tools` (positive control) then `uimeta`.**
   ~30 and ~600 recordings. This closes M2's open caveat — every M2 number is one
   arm, and `tools` has a pathological gene map (slots 2-3 carry ~0.9 of novelty,
   so STRUCT-4 was effectively STRUCT-2).
5. **Then the portfolio bandit**, with saturation-tagged yield logging from day
   one.

**Do not** build the loop before step 4 reports. M2 is the precedent: the loop is
the expensive part and the substrate is what is in doubt.

---

## 7. THE CEILING CAVEAT — 90% OF THIS DENOMINATOR MAY NOT EXIST

`c-branch-denominator.json` deliberately keeps `panic`/`impossible` (837 source
lines) and our own `capture.c` (1,070 branches). Structurally dead code found
this session: `TTY_PERM_INVENT` uncompiled, `do_statusline1/2`, `#debugfuzzer`,
mouse input, a `dowear` arm reachable only from the monster path, plus the 834
branches the never-entered plan buckets as (c3) and 115 as census artefact.

**Price the dead fraction before funding a 90% push.** `CLAUDE.md` already
prefers holding 90% as direction and ratcheting on the curve: *"a programme that
stalls at 62% and names WHY is a better outcome than one that reports 90% of a
denominator it chose."* Nothing measured this session changes that.

---

## 8. TRAPS THIS SESSION PAID FOR

- **`--spec-dump` byte-identity is mandatory on every merge.** Eleven arms in one
  `switch` means every wave after the first conflicts. One resolution dropped a
  `return s;` and an arm emitted the literal string `"undefined"` into 14 of 48
  keystreams — valid syntax, `node --check` clean. Only spec-dump caught it.
- **Module-scope const collisions.** Three arms declared `N_GOLD`/`N_PICK`/
  `N_MATTOCK`; two `N_GOLD`s had *different* arguments. Prefix per arm.
- **A file a wave has "done" can still be mostly uncovered.** `itemuse` left
  `apply.c` at 26.1% because it was reach-directed (wishing *cursed* tools so
  their `obj->cursed && !rn2(N)` arms would draw); `tools` took it to 51.4%.
- **A fixture that is not the real thing passes its own test.** `greedy-select`'s
  regex could not parse real `.profraw` names (`%c` expands to empty), but its
  fixture used a shape the pipeline never produces. And `c-branch-coverage`
  printed a full report for a run that replayed ZERO sessions.
- **Validating only the failure side is not validating.** That is what hid the
  state metric's missing `c5`.
- **Absence claims are claims about the search.** Three were falsified today.
- **Coverage is measured through the C recorder; `js/` is not involved.** Porting
  and coverage lanes never contend.
- **Disk.** `/home` is 98 GB; it hit 100% once and a worktree creation failed
  mid-write. Agent worktrees are ~5 GB each, corpora 0.2-1.4 GB. `git worktree
  remove` deletes the directory, not the branch — every commit stays reachable
  via its `worktree-agent-*` ref, so reclaiming is lossless. Never trust a
  `pgrep` liveness check; exclude live agents by id.
