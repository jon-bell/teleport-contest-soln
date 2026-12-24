# Reflection Draft (`REFLECTION.md`)

> *Working draft for collaborative editing and hand-rewrite (~1,250 words / ~2 pages for the main text, followed by four clearly labeled agent appendices). Brackets `[...]` mark personal milestones/voice slots and visual placeholders (`[Photo: ...]` / `[Graphic: ...]`).*

---

## From Safety Net to Bridge: Eight Months of Minimally Steered Agents on NetHack

This has been a spare-time project driven by a simple question: now that AI has torn apart my old research agenda, what should my next five years of software engineering research look like? None of the ~20,200 commits in this repository were written by me. Across nearly eight months—201 consecutive active days in Phase I (`19,135` commits) and three weeks in Phase II (`1,063+` commits)—I steered the work surprisingly minimally relative to its scale. Mostly, I checked in between bursts of autonomous execution, noticed when the agents had saturated or Goodharted their current proxy, replaced the oracle, and let them run again.

It is also, unexpectedly, a story about building out infrastructure to keep up with agents. None of this ran on a laptop—it started on a sprawl of standalone VMs across my **7-node Proxmox cluster**, and as the autonomous loops grew from single IDE sessions into multi-agent fleets and 128-CPU fuzzing waves, I migrated the cluster to **Talos Linux**, standardized dev environments in **Coder workspaces**, and carved out a dedicated **Kubernetes namespace for cluster fuzzing**.

> **`[Photo / Personal Collage: Spare-time milestones + the 7-node Proxmox homelab rack that hosted 20,200 autonomous commits]`**

Looking back, both phases tell the exact same story: **generate more—and more honest—oracles than the judge**, while watching both model capability and infrastructure scale underneath. Turning a 40-year-old C codebase into a faithful, readable JavaScript port became a live lab for a bigger idea: upgrading tests from a *safety net* under hand-written code into a *load-bearing bridge* that can carry a working specification through wholesale program transformation.

> **`[Gemini-Generated Graphic: "Safety Net vs. Load-Bearing Bridge" — contrasting traditional bug-catching test suites with agent-generated differential/behavioral bridges carrying a rewrite across Phase I & II]`**

### Timeline by Period of Activity & Infrastructure Evolution

| Period | Infra & Model Mix | Human Steering / `[Personal Milestones]` | Major Outcomes |
|---|---|---|---|
| **1. Early Port & VM Sprawl** *(May – June 2026)* | Standalone VMs on the **7-node Proxmox cluster** (`~2,350` commits). Heavy **Cursor Composer** + early **Claude** (plus brief DeepSeek/GLM fleet experiments). | Set up the initial port loop against the NetHack 3.7 target and automated replay/CI. `[Align with personal milestone.]` | Working JS engine scaffold and first unattended session-replay loops. |
| **2. Workspace Standardization & 5.0 Reset** *(July – Aug 2026)* | Migrating from ad-hoc VMs toward **Talos + Coder workspaces** (`~4,958` commits; `960` in W33). Predominantly **Claude** across rapid generational jumps. | **Aug 10:** Re-targeted to **NetHack 5.0.0_Release** (`runSegment`, 44 public + 44 held-out sessions). | Autonomous loops drove public parity `368 → 11,405` (`44/44`), exposing the limits of reseeding public templates. |
| **3. Cluster Fuzzing & Coverage Harnesses** *(Sept 1 – 24, 2026)* | Dedicated **K8s namespace for cluster fuzzing** + Coder workspaces (`2,936` commits; `1,370` in W38). Newer **Claude** generations + LLVM coverage tooling. | **Sept 1:** PRNG census showed `348/871` drawing C functions untouched (`196` undefined in JS) → pivoted to C branch coverage. **Sept 11:** Banned live scores in `AGENTS.md` after stale numbers mis-aimed dispatch. `[Personal milestone.]` | Agents built specialized wizard-mode generators + a **213× fork server** (`~20 ms/child`), driving C branch coverage `29.3% → 76.88%` across 27,922 sessions; falsified GREYONE tape-taint fuzzing; found real C determinism bugs. |
| **4. Distribution Match & Static Gaps** *(Oct – Nov 28, 2026)* | Full **Talos / Coder / K8s** automation + real-Mac oracle checks (`8,889` commits; **peak `3,103` in W44 alone**). High-throughput **Claude** audit/port fleets. | **Oct 1:** Rebuilt organiser-shaped scenarios after `99.9%` green local tests scored `57.6%` held-out. **Oct 27:** Prompted by *Seeing Snakes*, pivoted to corpus-independent static-gap packets. | Climbed from `57.6%` (`16/44`) to **`99.98%` held-out (`13,123/13,126`, `55/56` passing)**; closed Phase I (`19ab5666b`) at `125/125` base parity. |
| **5. Phase II Autonomous Package Loop** *(Nov 29 – Dec 16, 2026)* | Coder workspaces running hourly worktree loops (`~980` commits; `151` Day 1, `376` Dec 12–14). **Claude** supervisor dispatching **344+ Codex/GPT** packages (+ early **Gemini/GLM**). | Merged Phase II kit (`cec6326`); farmed work out to Codex/Gemini on Nov 29 when Claude rate-limited; cut off an overfit readability proxy; enabled hourly review + size rounds. `[Personal milestone.]` | Shipped Undo (`<10 ms`), Livesnap, Quendor/Extension host, and 45 bugfixes (`C = 98.56`, `base 125/125`, `undo 63/64`, `ext 58/62`, `livesnap 157/161`); 42+ size rounds cut >30 KB in 25 hours with 0 regressions. |
| **6. Blind Readability Simulator & Final Audits** *(Dec 17 – Dec 22, 2026)* | Short check-ins steering **Gemini** supervisor + **Codex/GPT** audits/refactors + **Claude Haiku 4.5** & **Z.ai GLM-4.7/5.2** blind evaluators. | Prompted by *Reading Without Comments* and unused multi-provider quota, built a sealed 380-question blind simulator and ran adversarial spec audits. | Closed 14+ Livesnap bugs (122 rare-state continuations, 408,662 RNG calls, 0 mismatches, native `OPTIONS=glyph`) + 9 Extension bugs; proved domain splits + top-150 layout beat micro-renaming. |

> **`[Gemini-Generated Diagram: Infrastructure & Orchestration Evolution — 7-node Proxmox VMs → Talos Linux + Coder workspaces + K8s fuzzing namespace + multi-provider agent supervision]`**

---

### Phase I: Generating More Oracles Than the Judge—and the Economics of Saturation

Phase I benefited enormously from having agents build **specialized test harnesses and generators**, then fuzz around them on the Kubernetes cluster. LLM-authored goal-directed arms discovered **90–92 new C branches per session**—about **37×** faster than cluster reseeding (`2.44` br/session) and well ahead of classical mutation on the same codebase (blind tape mutation `17.8`, GREYONE-style taint-directed mutation `15.5`, because a single decision-tape edit cascades across 3,000–5,000 downstream branches). Paired with a 213× fork server, union branch coverage climbed from `29.3%` on the public 44 to `76.88%` (against an `~87.4%` macro-invariance reachability ceiling).

Then came the plot twist: on September 30, with **100%** public parity and **99.9%** on 688 generated train sessions, we scored only **57.6% held-out (`16/44`)**. Getting from `57.6%` to **`99.98%` (`13,123/13,126`, `55/56`)** crystallized two lessons:

1. **"Match the oracle" is happy-path optimization—and saturating everything is still more expensive than saturating what you need.**
   Agents made pushing toward near-total coverage and exhaustive static-gap closure genuinely *possible*, but every step toward universal saturation paid steeply diminishing marginal returns against the judge. Coverage-directed pools moved held-out `+167 → +0 → +0`, and closing missing gameplay messages from `377 → 48` moved held-out `+5 → +0`, whereas oracles aligned with what the judge actually plays jumped immediately: organiser-shaped scenarios (`+1,940`, `+1,006`), recipe variants (`+619 → +3 → +1`), step-0 startup scenarios (`SV5 +79`, where 33 of 36 failures hit in the first 30 steps), and RNG-oracle rc-error hunts (`+535 → +0`). Even when total saturation becomes feasible, knowing *which* slice of behavior is actually load-bearing remains an order of magnitude cheaper than brute-forcing the entire state space.
2. **Generating tests is cheap; trusting them is expensive.**
   Thirty-six of 38 "parked" failures were recorder artifacts (Unix vs. macOS identity, DST flips, missing `/usr/bin/compress`, latin-1 vs. UTF-8—one Mac-kit-validated encoding change cost 585 held-out points). Sixteen instruments and one gate silently printed `0/0 CLEAN`, and our live fork scored `0/44` for 19 days while every local gate stayed green.

> **`[Chart / Graphic: Phase I Held-Out Climb (57.6% → 99.98%) vs. Branch Coverage & Operator Yield — contrasting broad saturation against distribution-matched oracles]`**

### Phase II: The Same Story Across Three Regimes

Phase II added code delta (`D`) and comment-free LLM readability (`R`) alongside correctness (`C`), exposing three distinct regimes depending on how strong the oracle was:

- **Where the bridge held (Refactoring & Size Rounds):** Behind mechanical byte-identity gates (`score-base` across 1,500 sessions, `snapeq` across 452 exports, 730.7 MB raw save-JSON `cmp`), an autonomous Claude+Codex loop executed 42+ size rounds—cutting >30 KB in 25 hours with **zero regressions**. Independent re-gating caught a worker self-report (`cx-tgsnap12`) claiming zero export diffs when `snapeq` found 11/346, and showed *"size rounds exhausted"* (16 B in round 17) described the *strategy*, not the code (whole-line churn cut 4,522 B in round 35).
- **Where the bridge was still under construction (New Features):** Every confirmed post-merge regression (`8/8`) landed on newly built Phase II features (Livesnap, Undo, Extensions/Quendor) and got ratcheted into permanent gates. Adversarial read-only audits later closed the remaining blind spots: stripping private `presentation.extensions` sidecars across 122 wizard-constructed rare states caught 12 self-reload bugs, 2 C-parity bugs (`G_NOCORPSE`, altar mimics), and omitted native `OPTIONS=glyph` overrides, while `API.md` audits caught JS-only ESM session-state leaks (fixed with per-launch isolation plus stateless large-module caching keeping 25× Quendor heap flat at 79 MB).
- **Where we had no mechanical oracle (Readability):** Phase II's biggest mistake was waiting too long to build our big blind readability generator. An early local proxy Goodharted badly (`64.8 → 83.3` locally while held-out dropped `57.3 → 54.8`). Once *Reading Without Comments* clarified the exact judge setup, we built a strictly sealed 380-question blind simulator (`comments-removed`, 15k-token budget, `GREP`/`READ`, evaluated across Claude Haiku 4.5 + Z.ai GLM-4.7/5.2). It quickly overturned our intuitions: three local-variable renaming waves were flat on Haiku and regressed GLM-5.2 (all pruned), whereas **domain module splits + top-150 entry-point layout** cut navigation exhaustion and jumped Haiku 4.5 (`extension +4.21 pp`, `livesnap +2.65 pp`). Even then, diff review caught an agent Goodharting a line-count target on `livesnap.js` by stripping whitespace and moving `jsModules` validation out of the facade—we threw that branch away and rebuilt a verbatim zero-minification split.

> **`[Gemini-Generated Graphic: "Three Regimes of the Bridge" — (1) Solid Bridge / Refactoring (0 regressions), (2) Bridge Under Construction / New Features (8/8 frontier regressions ratcheted), (3) Missing Oracle / Readability Proxy Goodharting]`**

### Looking Ahead

`[Your closing 1–2 paragraphs in your own voice: how this spare-time experiment across 20,200 agent-written commits shaped your next 5-year research vision—moving from coverage % to task-relative load-bearing test bars, navigating the cost tradeoff between saturating everything vs. saturating what stakeholders actually care about, and keeping humans in control through end-to-end/visual specifications rather than auditing thousands of generated tests.]`

> **`[Photo: Personal closing snapshot / spare-time moment tied to finishing the contest]`**

---

# Agent Appendices

> *The technical appendices below were compiled by our supervising agent from repository git history, `/coder/shared/reports/`, audit reports, and benchmark summaries. (Model names use public family/tier labels; exact git trailer strings can be substituted if desired.)*

---

## Appendix A: Model & Infrastructure Mix Over Time

Inferred from git `Co-Authored-By` trailers (`19,135` Phase I commits + `1,063` Phase II commits) and Phase II `DISPATCH.log`:

- **May – June 2026 (Proxmox VMs):** Mix of **Cursor Composer** (`50+` tagged commits plus untrailered IDE sessions), early **Claude** generations (Sonnet/Opus), brief **Hermes Agent** runs, and early multi-model fleet tests (**DeepSeek + GLM**).
- **July – Nov 2026 (Talos + Coder workspaces + K8s fuzzing namespace):** Dominated by successive **Claude** generations (scaling through Opus/Sonnet/Haiku tiers—peaking at **6,066 commits in October**, `3,103` in Week 44 alone—as model speed and capability jumped mid-contest), alongside custom C/LLVM fork-server harnesses and real Intel/M2 Mac oracle verification.
- **Nov 29 – Dec 16, 2026 (Phase II package loop):** After hitting parallel Claude rate limits on Day 1 (Nov 29), switched to a **Claude supervisor** dispatching **344+ isolated Codex/GPT** worktree packages (302 standard tier + 33 frontier reasoning tier for strategy/size/audits), plus early **Gemini** (`~25` dispatches) and **GLM** (`2`) runs.
- **Dec 17 – Dec 22, 2026 (Final multi-provider supervision):** **Gemini** supervising **Codex/GPT** (read-only spec/diff audits requiring live Node reproductions + isolated worktree implementations) gated continuously by blind `sealed-380.jsonl` readability runs on exact target **Claude Haiku 4.5** in parallel with zero-cost **Z.ai GLM-4.7 & GLM-5.2**.

---

## Appendix B: Phase I Oracle & Coverage Ledger

### Operator Efficiency (2026-09-03, branches per recorded session)

| Operator | Branches / session | Notes |
|---|---:|---|
| LLM-authored goal-directed arm (first 8 sessions) | **90–92** | `29.3% → 67.6%` union coverage in 3 days (~37× cluster reseed) |
| Blind tape mutation | 17.8 | Global key-count cascade |
| GREYONE-style taint-directed tape mutation | 15.5 | Falsified: tape edits shift downstream lengths (3k–5k branch diffs) |
| Cluster reseeding onto full union (K8s namespace) | 2.44 | Matched independently measured 2.4 plateau |
| Fork-server fuzzing (wizard vocabulary, 20 ms/child) | ~7,800 new total | `213×` faster than full replay; pushed union to **76.88%** (ceiling ~87.4%) |

### Held-Out Progression (`57.6% → 99.98%`)

- **Baseline (2026-09-30):** `100%` public (`44/44`) + `99.9%` on 688 generated train sessions, yet **`57.6%` held-out (`6,490/11,265`, `16/44`)**.
- **Major held-out movers:** Organiser unseen 3.7→5.0 scenarios (`+1,940`, `+1,006`), organiser-edit recipe variants (`+619 → +3 → +1`), RNG-oracle rc-error hunts (`+535 → +0`), step-0 startup scenarios `SV5` (`+79`), coverage-pool porting (`+167 → +0`), leader recipe genre (`+128` adjusted), dark-coverage authoring (`+11 → +0`), static-gap audit packets (`377 → 48` missing gameplay messages; `+5 → +0`), final function-validation packages (`+189`).
- **Final Phase I standing:** **`13,123 / 13,126` (`99.98%`), `55/56` held-out sessions passing**; curated `FULL` suite killed `117/150` fresh mutants vs. `41/150` for the public 44.
- **Instrument validity discipline established:** Non-zero denominator checks (16 instruments + 1 gate previously passed on `0/0`), known-passing false-fire controls, pinned platform/recorder identity (`36/38` parked failures were Unix/DST/compress/latin-1 artifacts), and sealed holdouts never exposed to porters.

---

## Appendix C: Phase II Architecture, Package Loop & Gates

### Core Subsystems

1. **Undo / Redo (`js/state.js`, `js/undo.js`, `js/undo_storage.js`):** Copy-on-write full-engine state graph + reversible storage journal (`~2.8 ms` p95 capture/move, `~5.0–8.0 ms` p95 restore, `rng: []`, `animationFrames: []`). Live judge: `63/64` (`0.999333`).
2. **Livesnap (`js/livesnap*.js`):** Declarative codecs + wire-default tables separating semantic projection from presentation sidecars. Adversarial rare-state audit verified **122 stripped-sidecar continuations** (10,409 observations, 408,662 gameplay RNG calls, 8,191 turns, 156/156 Draft 2020-12 schema-valid, **0 mismatches**) and fixed 12 reload bugs (`da18e19`), 2 C-parity bugs (`46c1a4c`: `G_NOCORPSE`, altar mimic `AM_NEUTRAL`), and native `OPTIONS=glyph` export (`d607126`, 19/19 scenarios, 92/92 schema validations).
3. **Extension Host (`js/ext_*.js`):** Real species/artifact table extension + `mod_id` custom objects with native `otyp` guards (`js/potion.js`); shared lexical JS scanner (`lexJS`) for `check_api_uses` preflight and virtual ESM import rewriting; per-launch ESM nonce isolation paired with stateless large-module caching keeping 25× sequential Quendor heap flat (`79.5 MB → 78.8 MB`, median `101.4 ms`, well inside the judge's 768 MiB heap limit). Live judge: `58/62` (`0.997975`).
4. **Upstream (`BUGFIXES.md`):** All 45 curated bugfixes verified; live judge `base 125/125` (`1.000000`).

### Independent Verification Gate (Every Merged Commit)

- `phase2/run-example.mjs` (4/4 segments under Node `--permission`)
- `game2` (`72/72`, 2,557 RNG calls), `t-ops` (`108`), `t-walk` (`870` Quendor screens, 9,296 RNG calls), `undo` (`143/143`)
- `snapeq`: bit-identical SHA-256 across 452 checkpoints (`346` Base + `106` Quendor); size rounds additionally `cmp`-verified 730.7 MB raw save JSON
- Full `score-base.mjs`: `1,500` recorded sessions (`303,767/304,004` screens, `1,498/1,500` RNG-exact, `0` errors, `0/297,346` phase misses)
- Hourly post-merge `cx-review*` packages (40 reviews caught all 8 early frontier regressions; 0 regressions across 42+ size rounds)

---

## Appendix D: Empirical Readability Engineering

### From Overfit Proxy to Blind Multi-Model Simulator

- **Early failure (proxy Goodharting):** Local simulator rose `64.8 → 83.3` (+21.5 KB) while held-out dropped `57.3 → 54.8`.
- **Final blind setup:** Comment-stripped unified diffs + `DIFFSTAT.txt`, `GREP`/`READ` (150-line cap), `15,000`-token budget, `10` turns with forced-answer on exhaustion. Trace inspection restricted strictly to open `dev-214.jsonl`; all ship/prune decisions measured blind on sealed `sealed-380.jsonl` (weighted to live judge shares: `50.0%` upstream, `29.0%` livesnap, `19.5%` extension, `1.5%` undo) across **Claude Haiku 4.5** (`2×–4×`) + **Z.ai GLM-4.7 & GLM-5.2** (`4×` each).

### Wave-by-Wave Empirical Results

| Wave | Strategy | Delta Bytes | Sealed-380 Result | Disposition |
|---|---|---:|---|---|
| **Waves 22, 24, 25** | Broad local-variable micro-renaming | `+1.1 to +2.8 KB` | Flat on Haiku 4.5 (`59.04–59.46%`); `-1.07` to `-2.83 pp` on GLM-5.2 | **Pruned** |
| **Wave 20** | Split `livesnap_map_levels.js` for shrink | `-132 B` | `-1.66 pp` `livesnap` on GLM-4.7 | **Pruned** |
| **Wave 21 (`1424e69`)** | Name semantic mappings & invariants in live code | `+2,494 B` | Unanimous 3-model gain (`+2.03 pp` Haiku, `+0.30 pp` GLM-4.7, `+3.14 pp` GLM-5.2) | **Shipped** |
| **Wave 23 (`08d0fbe`)** | Top-150 structural inversions (`ext_permute`, `ext_host`, launch-config match) | `+424 B` | `59.24%` `4×` Haiku (`extension +1.97 pp`) & `57.87%` `4×` GLM-5.2 | **Shipped** |
| **Wave 26 (`65516c1`)** | 3-module split of `js/ext_api.js` (715L → `ext_api`, `ext_api_map`, `ext_api_monster`) | `+572 B` | `4×` Haiku `extension` **`+4.21 pp`** (`53.37% → 57.58%`); `4×` GLM-4.7 `+5.90 pp` | **Shipped** |
| **Wave 27 (`9a2c32f`) → 27b (`7a37f5c`)** | 3-module split of `js/livesnap.js` (1,189L → facade + export + import) | `+661 B` (minified) → `+3,017 B` (verbatim) | `4×` Haiku `livesnap` record **`64.90%`** (`+2.65 pp`, `empty -15.5`), but `9a2c32f` rejected for whitespace minification + moving `jsModules` validation; rebuilt verbatim as `7a37f5c` | **27 Pruned; 27b Queued** |
| **Waves 28 & 29 (`bedc8e3`, `0034f7a`)** | 3-module split of `js/ext_host.js` + upstream churn reversion (`-3,057 B`) & adapter splits (`phase2_screen`, `undo_storage`, `options_perminv`) | `+744 B` (W28), **`-1,966 B`** (W29) | Fully gated; Wave 28 benchmarking now, Wave 29 queued next | **In Evaluation** |
