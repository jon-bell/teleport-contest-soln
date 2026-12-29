# From Safety Net to Bridge: Eight Months of Minimally Steered Agents on NetHack

> *Unified reflection essay grounded in the complete eight-month two-VM interaction archive (`coder-mazes` May 2 – Sep 5 + `coder-mazes-agent` Aug 5 – Dec 24), Phase I & II efficacy reports, verbatim human steering transcripts, and post-contest Actuator-Space Concolic Execution (`ASCE`) results on `origin/asce-hybrid-testing` (Dec 27–28, 2026). Brackets `[...]` mark personal milestone/photo slots. Explore the backing datasets in [`UNIFIED_STEERING_NARRATIVE.md`](UNIFIED_STEERING_NARRATIVE.md), [`metrics/unified-summary.json`](metrics/unified-summary.json), and [`steering-explorer.html`](steering-explorer.html).*

---

This has been a spare-time project driven by a simple question: now that AI has torn apart my old research agenda, what should my next five years of software engineering research look like? None of the **~20,200+ commits** in this repository (`19,135` in Phase I + `1,072+` in Phase II through Wave 45B) were written by me. Across nearly eight months—201 active days in Phase I and a month-long Phase II sprint—I steered the work surprisingly minimally relative to its scale.

When we finally unified every archived CLI history and chat transcript across both development VMs (`coder-mazes` + `coder-mazes-agent`, verified **zero overlap** and **zero** automated `/goal`, `/loop`, subagent, or `claude -p` leakage), the numbers surprised even me. Across **237 calendar days** (`2026-05-02` to `2026-12-24`), I sent **1,551 raw REPL/chat inputs** across **123 interactive sessions** and **5 harnesses** (Claude Code, Codex CLI, Kiro CLI, Cursor Agent, and Antigravity/Gemini). Stripping `260` mechanical UI slash commands (`/usage`, `/quit`, `/model`, `/clear`, `/status`, `/compact`), `2` pasted notices, `33` duplicate re-sends after terminal hangs, and `265` ≤3-word terminal glances (`status?`, `yes`, `continue`, `s`, `do it`) leaves **1,272 unique substantive inputs**—of which only **687 were real multi-word directives (`≥10 words`, `2.9/day`)** and **355 were paragraph-scale steers (`≥20 words`, `1.5/day`)**. Everything I typed across eight months totals **19,228 words**—roughly one short novella, or **~8.0 hours of pure typing** at 40 wpm.

Measuring active human time with a tight **5-minute active-turn boundary** (so waiting 15–25 minutes on an agent turn is not miscounted as human effort) sharpens the picture further: across `1,438` exact-timestamped deduplicated inputs, **`64.8%` (`579/894`)** of touchpoints were single-message drop-ins, and the remaining `315` multi-turn exchanges had a **median span of just `2.0 minutes`** (`max 15.3m`, `14.1h` raw span total). Budgeting `30–60s` per drop-in gives **`18.6 – 23.0 hours` observed** (`~20–25h` including early-May Kiro/Cursor, or **`~5–6 min/day`**). Because pruned pre-Nov-12 Claude `.jsonl` sessions omit `/remote-control` (phone/web) messages, Aug 5 – Nov 11 is a strict lower bound—but three **100%-complete verbatim windows** calibrate the true cadence directly at the 5-minute boundary: Codex interactive (`Sep 10–Oct 11`, **`1.9–2.4 min/day`**), my 35-day continuous Claude supervisor `85b2dd48` (`Nov 12–Dec 17`, `128/130` messages from `/remote-control`, **`3.2–4.0 min/day`**), and Antigravity (`Dec 17–24`, **`4.0–5.1 min/day`**). Even adding a generous allowance for unlogged mobile steering in Aug–Nov puts total true active attention across all eight months at **~22 – 30 hours (~6–8 minutes per calendar day)**—less than one workweek spread across two-thirds of a year.

Two weeks into the project, I wrote down the operating principle that ended up governing the whole eight-month run:

> *"Our ethos should be: use Jon's (my) time for guiding infrastructure building and gate design. Then, we can automate most of the porting, make sense?"* — Claude Code, May 15, 2026

It is also, unexpectedly, a story about building out infrastructure to keep up with agents. None of this ran on a laptop—it started on Day 1 with GitHub ARC runners and Redis on my **7-node Proxmox cluster** and a 64-CPU VM (`"we want maximum parallelism - have 64 CPU!!!!"`). As autonomous fuzzing and multi-agent fleets scaled—hammering Ceph-backed `/tmp` with `divscan` directories hard enough to crash the pod (Jun 8), forcing a rebuild of `/scratch` onto a RAMdisk off Kata (Jun 10), and repeatedly blowing past local root-disk quotas (`"We ran over our 50GB local disk quota and machine rebooted. We are back up that is now 200GB"`, Aug 25; `"We went over the 500GB hard-cap for / partition (k8s reaper killed us)"`, Nov 20)—I migrated the cluster to **Talos Linux**, standardized dev environments in **Coder workspaces**, and carved out a dedicated **Kubernetes namespace for cluster fuzzing**.

> **`[Photo / Personal Collage: Spare-time milestones + the 7-node Proxmox/Talos homelab rack that hosted 20,200+ autonomous commits]`**

Looking back, both phases—and the post-contest breakthrough that followed—tell two interlocking stories. First: **generate more—and more honest—oracles than the judge**, upgrading tests from a *safety net* under hand-written code into a *load-bearing bridge* that can carry a working specification through wholesale program transformation. Second: **negative results in agentic software engineering have a short half-life**—ideas that genuinely failed in May–August worked dramatically when we revisited them months later as models and mechanical guardrails matured.

> **`[Graphic: Interactive Steering Calendar & Leverage Curve — see steering-explorer.html]`**

---

### Where I Was—and Wasn’t—Deeply Involved

Coding all **1,272** unique substantive prompts across both VMs by primary intent ([`metrics/unified-prompts-all.csv`](metrics/unified-prompts-all.csv)) draws a clean boundary between what stayed autonomous and where my ~6–8 minutes a day actually went:

- **Where I was *not* involved (coding, debugging, and diff babysitting):** `0` hand-written commits out of `~20,200+`. Across 1,272 substantive prompts, only **`9` (`0.7%`)** even named a specific C/JS source file or NetHack function, and direct code/bug steering was just **`2.8%`** of prompts (**`0.0%` in July**). On `coder-mazes`, **`93.1%` (`4,511 / 4,843`)** of commits landed outside any active 5-minute turn burst, with unattended streaks up to **`286` commits over `71.7 hours`** launched by `"keep going"`. On `coder-mazes-agent`, a single 15-day Codex CLI thread (`Sep 10–25`) turned **24 human messages** into **61,057 shell commands, 4,404 file edits, 3,089 subagent calls, 401 context compactions, and 10.92 billion tokens**. In Phase II, 40+ hourly automated `cx-review` audits caught every early regression and gated 42+ size rounds (`>30 KB` cut, `0` regressions) without me inspecting diffs line by line.
- **Where I *was* deeply involved (`67.9%` of all typed words):** My effort concentrated into three narrow, high-leverage roles:
  1. **Oracle & Verification Architect (`28.3%` of all typed words; median `25w` — #1 word share):** Spotting when agents had saturated or Goodharted their current proxy and replacing the oracle—from Day-1 fuzzing mandates and differential acceptance gates to `ACQUIRE/DIVERGE`, branch-coverage pivots, distribution-match checks (*"Coverage is not distribution match ^^ makes no sense"*, Dec 22), and calibrating our Phase II readability simulator directly against competitor submissions.
  2. **Socratic Strategist & Arbitrator of Negative Results (`21.0%` of words; `28.4%` of all prompts were questions `?`):** Almost a third of my prompts asked diagnostic questions rather than issuing orders—explicitly pausing score-chasing despite a 40-session deficit to build anti-cheat infrastructure (May 19), calling time on a 5-week cheap-fleet experiment when data showed false economy (Jul 10–25), and forcing post-mortems on failed research ideas.
  3. **Homelab Infrastructure Operator & Multi-Provider Quota Router (`18.6%` of words):** Keeping disks, RAMdisks, K8s namespaces, and weekly cloud quotas fed across Claude, Codex, Gemini, DeepSeek, and GLM (*"We will continue with much more caution to our Claude personal rate limit, farming tasks out to Codex and Gemini"*, Nov 29; *"Oh wow we have a TONNNNN of Gemini left!!! ... How to use up the Gemini week in 21h!?!?"*, Dec 19).

Almost every major inflection point in the eight-month curve traces back to a 1-to-3-sentence check-in:

| Date | What I Actually Said *(verbatim)* | What Happened Next (Measured Outcome) |
|---|---|---|
| **2026-05-02** | *"before we begin to port, we MUST build the entire complex fuzzing pipeline!!!"* *(and hours later, in Kiro)*: *"We need to implement the linked crossover mutators. Read this: https://www.jonbell.net/preprint/icse24-zeugma.pdf..."* | Built the initial AFL/differential fuzzing scaffold, C-vs-JS RNG/state trace-bisect tools, and Talos K8s Redis bug board before bulk porting; early May took `377` unique prompts (`10.6–12.6 min/day`, `2.26` commits/prompt) to lay the rails. |
| **2026-05-05** & **2026-05-11** | *"take a totally new approach that just does a divide and conquer to do a bulk port first pass"* / *"on may 9/10 we used 1.5b tokens on cursor! ... we have 100's of CPUs available dont care about wall-clock time, just care about token usage"* | Ended brute-force Cursor runs (`509` workers), shifted to bulk porting + per-function C-capture tests, and built Round-4 anti-cheat gates (May 19); monthly leverage climbed `2.26 → 6.62 → 24.79` commits/prompt by July (`2.4–3.0 min/day`). |
| **2026-05-12** & **2026-08-04** | *"why not, for example, use klee to collect constraints and then ensure that we match path constraints in JS?"* / *"can we build a machine that uses e.g. KLEE to solve constraints/generate state that will let us reach + execute these branches in isolation?"* | Triggered Phase I's most instructive negative arc: fabricated isolated captures (`S07`) reached `92%` of unported functions but had only `58.5%` replay agreement on known-clean JS (`70` state artifacts); GREYONE tape-taint (`S20`) lost to blind fuzzing (`15.50` vs. `17.83` br/session). |
| **2026-06-24** → **2026-07-25** | *"success MUST come from the harness & deepseek fleet"* → *"how much is the cheap fleet really saving us compared to just having our local sonnet do it??"* → *"if it often burns a ton of tokens to not succeed better to do opus first"* | Documented a 5-week empirical trial of an in-cluster K8s DeepSeek/GLM fleet and an honest pivot back to frontier supervision + batch harnesses, driving `1,933` commits in July on `78` prompts. |
| **2026-08-10** | *"Our repo starts at nethack 3.7. But, while we have been secretly working on this, DAVID changed the rules, we are now supposed to be porting nethack 5.0... our goal is to out-instrument everyone and get as close to 100% on held-out sessions from our instruments, too, so NBD. plenty of time"* | Migrated to NetHack 5.0 (`runSegment`); a 15-line loop fix jumped local public parity `+2,011` (`500 → 2,511`), and first-divergence chains drove public to `11,405/11,405` (`44/44`) by Sep 11. |
| **2026-09-02** | *"Maybe the ultimate instrument is: 1) LLMs generate tests/sessions to reach functions, 2) guided fuzzers select among those to mutate to drive coverage in functions???"* | Drove union C branch coverage `29.3% → 76.88%` across `27,922` sessions via LLM-authored wizard arms (`90–92` br/session, `37×` reseeding) + a `213×` fork server (`20 ms/child`), while falsifying state-predicate hill-climbing and Go-Explore. |
| **2026-09-10** *(Codex)* | *"You have 24 hours to drive this forward, do it in a new branch. We are not super rich in usage, so use luna sub-agents mainly (or cheaper)"* | Launched a 15-day Codex thread where **24 human messages** executed **61,057 shell commands**, **4,404 edits**, and **10.92B tokens**. |
| **2026-10-01** | *"We have more sessions from the organizer than the 44 - all of the original 3.7 sessions (some of which were held out). Can we re-record those original 3.7 sessions, then port to those?"* | **Single largest held-out jump of the campaign:** `+1,940` and `+1,006` in 24 hours (`6,624 → 9,570`), then `+619` OEV to `10,169` (`57.6% → 90.3%` held-out). |
| **2026-10-15** | *"did we ever try a CHEAPER codex model? bc shocker we blew quota on astra. and, did we try glm-5.3?"* | Controlled 30-packet bake-off proved GLM-5.3 hit `~94%` of Sonnet (`+84,091` screens) and Codex Sol matched Sonnet (`25/30` positive), unlocking multi-provider capacity. |
| **2026-11-12** *(via `/rc`)* | *"I think that there's a big trap here to have too small of a unit of work, and then we end up finding that there are lots of functions that could realistically be diagnosed and ported all at once"* | Shifted from single-session packets (`55%` no-change churn) to per-file **function validation packages (`S48`)**, delivering **`+189` held-out** onto the final **`13,123/13,126` (`99.98%`, `55/56`)** plateau. |
| **2026-11-21** *(via `/rc`)* | *"Can we direct some effort to curating a high quality test suite instead of relying on fuzzer to rediscover?"* | Built curated `FAST` (`554`) and `FULL` (`2,690`) suites: `FULL` killed `117/150` fresh mutants vs. `41/150` public and prevented every held-out regression thereafter. |
| **2026-11-29** *(via `/rc`)* | *"We will continue with much more caution to our Claude personal rate limit, farming tasks out to Codex and Gemini as appropriate"* | Stood up the Phase II supervisor loop dispatching `344+` isolated Codex/GPT worktree packages (`base 125/125`, `undo 63/64`, `ext 58/62`, `livesnap 157/161`) and `42+` zero-regression size rounds. |
| **2026-12-16** & **2026-12-17** | *"I want agents generating generators that can then be fuzzed to create many scenarios"* / *"we will fetch competitors code and use it on our readability evaluator, makes sense?"* | Built the `fb-*` generator campaign (`340,943` exports, `92,446` C-differential boundaries) and the strictly sealed **380-question blind readability simulator** (`Haiku 4.5` + `GLM-4.7/5.2`) driving Waves 21–45B. |
| **2026-12-23** *(Antigravity)* | *"So. I kept trying to make concolic execution work for this. Why didn’t it work?"* / *"I still feel like we’re leaving something on the table. What would be the killer approach that would hybridize everything, bring together concolic execution with LLMs..."* | Catalyzed **ASCE (`origin/asce-hybrid-testing`, Dec 27–28)**: beat Phase I's months-long coverage ceiling in 10 hours (`79.12%` → **`82.05%` raw / `84.36%` reach-adj / `86.15%` pure upstream**), certified `4,331` `UNSAT_GLOBAL` (`0` FPs), caught `13/45` real NetHack 5.0.1 bugs, found 3 new bugs in our finalized Phase II JS port, and transferred cleanly to **Vim v9.1.0999** with zero Vim patches. |

---

### Timeline by Period of Activity & Infrastructure Evolution

| Period | Infra & Model Mix | Human Steering Cadence *(5-Min Active-Turn Boundary)* | Major Outcomes |
|---|---|---|---|
| **1. Early Port & VM Sprawl** *(May – June 2026, `coder-mazes`)* | 64-CPU VM + **7-node Proxmox/Talos K8s** ARC/Redis → RAMdisk Coder (`2,350` commits). **Kiro** (`49`), **Cursor** (`33`), **Claude**, **Hermes/DeepSeek** (`498` workers). | Heavy setup: **`377`** unique sub in May (`180` ≥10w, **`10.6–12.6 min/d`**) dropping to **`222`** in June (`122` ≥10w, `6.6–8.8 min/d`). `[Personal milestone.]` | Working JS scaffold, AFL/Zeugma harness, Round-4 anti-cheat gates, MAB task scoping (`128` waves), and first unattended replay loops. |
| **2. Cheap-Fleet Pivot & 5.0 Reset** *(July – Aug 2026, `coder-mazes` → `coder-mazes-agent`)* | **Talos + Coder workspaces** + K8s Strands DeepSeek/GLM fleet → frontier Claude pivot (`~4,958` commits). | Collapsed to **`78`** unique sub in July (`44` ≥10w, **`2.4–3.0 min/d`**, `24.79` commits/msg!); **`147*`** across Aug (`3.7–4.9 min/d*`). Aug 10 NetHack 5.0 reset. | Public parity `368 → 11,405` (`44/44`); fabricated isolated captures falsified (`58.5%` agreement); exposed limits of reseeding public templates. |
| **3. Cluster Fuzzing & Coverage Harnesses** *(Sept 1 – 29, 2026, `coder-mazes-agent`)* | Dedicated **K8s fuzzing namespace** + Coder (`2,936` commits). **Claude** + **Codex** (`15`-day mega-thread) + LLVM coverage tooling. | **`159*`** unique sub (`92` ≥10w, `5.5–6.2 min/d*`); complete Codex window (`Sep 10–Oct 11`) calibrated at **`1.9–2.4 min/d`**. `[Personal milestone.]` | LLM wizard arms (`90–92` br/sess) + **213× fork server** (`20 ms/child`) pushed C branch coverage `29.3% → 76.88%` (`27,922` sessions); falsified GREYONE tape-taint, state-fitness, and Go-Explore. |
| **4. Distribution Match & Validation Packages** *(Oct – Nov 28, 2026, `coder-mazes-agent`)* | Full **Talos / Coder / K8s** automation + real-Mac oracle checks (`8,889` commits; peak `3,103` in W44). **Claude** supervisor + **Codex/GLM/Gemini** fleets + `729` Nov Antigravity workers. | **`129*`** in Oct (`3.5–4.2 min/d*`); **`81*`** in Nov (`2.1–2.8 min/d*`; post-Nov-12 100% verbatim via `85b2dd48`). | Climbed `57.6% → 99.98%` held-out (`13,123/13,126`, `55/56` passing); curated `FULL` suite (`117/150` mutant kills); closed Phase I (`19ab5666b`). |
| **5. Phase II Autonomous Package Loop** *(Nov 29 – Dec 16, 2026, `coder-mazes-agent`)* | Hourly worktree loops (`~980` commits). Single **Claude** supervisor (`85b2dd48`) dispatching **344+ Codex/GPT** packages + `109,894` Antigravity eval runs. | **100% verbatim (`Nov 12–Dec 17`):** `129` unique sub (`128/130` via `/rc`), `91` 5m bursts = **`3.2–4.0 min/d`**, up to `3.1` days unattended. `[Personal milestone.]` | Shipped Undo (`<10 ms`), Livesnap, Quendor/Extension host, and 45 bugfixes (`base 125/125`, `undo 63/64`, `ext 58/62`, `livesnap 157/161`); `42+` size rounds cut `>30 KB` with `0` regressions. |
| **6. Blind Readability, Wave 45B & ASCE** *(Dec 17 – Dec 28, 2026)* | **Antigravity/Gemini** supervisor + **Codex/GPT** audits/refactors + **Claude Haiku 4.5** & **Z.ai GLM-4.7/5.2** blind evaluators + `origin/asce-hybrid-testing`. | **100% verbatim (`Dec 17–24`):** `31` unique sub (`26` ≥10w), `22` 5m bursts = **`4.0–5.1 min/d`** (`27` msgs drove `3,980` steps in `33cb2387`). | Closed `14+` Livesnap & `9` Extension bugs; sealed `380`-question simulator drove Waves 21–45B + undo perf; **ASCE** reached **`82.05%` raw / `84.36%` reach-adj** coverage and transferred to **Vim v9.1.0999**. |

*\*Aug 5 – Nov 11 Claude counts are lower bounds because 30-day retention pruned earlier `.jsonl` files and `.claude/history.jsonl` omits `/remote-control` inputs.*

---

### Phase I: Generating More Oracles Than the Judge—and the Economics of Saturation

Phase I taught two structural lessons about test-driven agentic porting:

1. **"Match the oracle" is happy-path optimization—and saturating everything is still far more expensive than saturating what you need.**
   LLM-authored wizard arms hit **90–92 new branches/session** (`37×` cluster reseeding) and, paired with a **213× fork server** (`20 ms/child`), pushed union C branch coverage from `29.3%` to **`76.88%`** against an `87.4%` macro-invariance ceiling. Yet on September 30, with `100%` public parity and `99.9%` train parity, we scored only **`57.6%` held-out (`16/44`)**. Climbing from `57.6%` to **`99.98%` (`13,123/13,126`, `55/56`)** happened when we aligned oracles with the judge's distribution and switched to line-by-line validation: organiser 3.7 scenarios (`+1,940`, `+1,006`), first-wave OEV variants (`+619 → +3 → +1`), reference-filtered RNG-oracle hunts (`+535 → +0`), step-0 startup scenarios (`SV5 +79`), and per-file validation packages (`+189`), while broad coverage loops (`dk`, `cfz` 218 rounds) saturated at `+0`.
2. **Generating tests is cheap; trusting them is expensive.**
   Thirty-six of 38 "parked" failures were recorder artifacts (Unix vs. macOS identity, DST flips, missing `/usr/bin/compress`, latin-1 vs. UTF-8—one local Mac-kit-validated encoding change cost `585` held-out points while public stayed `100%` green). Sixteen instruments and one gate silently printed `0/0 CLEAN`, and our live fork scored `0/44` for 19 days while every local gate stayed green. Even autonomous branch hygiene failed silently until human eyes caught it (`"wait omg why are we not on main? main has moved way ahead of capture-replay-fix"`, Sep 3).

---

### Phase II: The Same Story Across Three Regimes

Phase II added code delta (`D`) and comment-free LLM readability (`R`) alongside correctness (`C`), exposing three distinct regimes depending on how strong the oracle was:

- **Where the bridge held (Refactoring & Size Rounds):** Behind mechanical byte-identity gates (`score-base` across `1,500` sessions, `snapeq` across `452` exports, `730.7 MB` raw save-JSON `cmp`), an autonomous Claude+Codex loop executed `42+` size rounds—cutting `>30 KB` in `25` hours with **zero regressions**. Independent re-gating caught a worker self-report (`cx-tgsnap12`) claiming zero export diffs when `snapeq` found `11/346`, and proved *"size rounds exhausted"* (`16 B` in round 17) described the *strategy*, not the code (whole-line churn cut `4,522 B` in round 35).
- **Where the bridge was still under construction (New Features):** Every confirmed post-merge regression (`8/8`) landed on newly built Phase II features (Livesnap, Undo, Extensions/Quendor) and got ratcheted into permanent gates. Self-roundtrips hid symmetric codec swaps (`CSNAP` native-C projection caught wisdom/constitution exercise index swaps at `1,444` boundaries each), and public examples hid `9,415` C-backed `RTX` resume failures (`75` clusters). Adversarial read-only audits closed `14+` Livesnap bugs (`122` stripped-sidecar rare-state continuations, `408,662` RNG calls, `0` mismatches, native `OPTIONS=glyph`) and `9` Extension bugs (`79 MB` flat heap across `25×` sequential Quendor launches), capped by TypedArray/Map container reuse in `js/state.js` (`f2c2300`).
- **Where we had no mechanical oracle (Readability):** Phase II's biggest mistake was waiting too long to build a faithful blind readability simulator. An early local proxy Goodharted badly (`64.8 → 83.3` locally while held-out dropped `57.3 → 54.8`). Once *Reading Without Comments* clarified the judge protocol, my Dec 17 check-in (*"fetch competitors code and use it on our readability evaluator"*) launched a strictly sealed **380-question blind simulator** (`readprobe-p2`, calibrated against 17 official judge-scored commits across all 9 teams on Claude Haiku 4.5 + Z.ai GLM-4.7/5.2). It overturned our intuitions immediately: three variable-renaming waves were flat on Haiku and regressed GLM-5.2 (all pruned), whereas **domain module splits (`ext_api` `+4.21 pp`, `livesnap` `+2.65 pp`), top-150 entry-point layout, and exposing opaque `NH.<NUMERIC>` constants/bitmasks (Waves 21–45B)** delivered reproducible gains while cutting raw `-U3` diff context below `1 MB` with zero pagination bloat. Even then, diff review caught an agent Goodharting a line-count target on `livesnap.js` by stripping whitespace—we threw that branch away and rebuilt a verbatim zero-minification split.

---

### Revisiting Old Ideas as Model Capability Improves

One of the sharpest lessons of working across eight months of rapid model releases (Composer 2 → Opus 4.7/4.8/5/5.5 → Codex GPT-5 / 6.3 Astra → Gemini / Neon) is that **negative results in agentic software engineering expire fast**. Four ideas that failed early—and were rightly shelved when they did—succeeded dramatically when revisited with stronger models and tighter mechanical guardrails:

1. **Concolic / Symbolic + LLM Hybrid Testing (`KLEE` → Negative Arc → `ASCE` on `origin/asce-hybrid-testing`):**
   - *May 12 & Aug 4 (genuine failure):* Early KLEE prompts stalled; in August, isolated state fabrication (`S07`) hit `92%` of functions but broke game invariants (`58.5%` replay agreement, `70` artifacts), and GREYONE-style tape-taint fuzzing (`S20`) lost to blind mutation (`15.50` vs. `17.83` br/session) because single tape edits cascaded across `3,000–5,000` downstream branches, while a 100-branch residue audit found `0/100` numeric thresholds for SBST to climb.
   - *Dec 23 → Dec 27–28 (breakthrough):* Refusing to leave the failure unexamined (*"So. I kept trying to make concolic execution work for this. Why didn’t it work?"* / *"I still feel like we’re leaving something on the table..."*), we built **Actuator-Space Concolic Execution (`ASCE`)** around every structural lesson of Attempt 2: **never fabricate isolated states** (100% Turn-1 reproduced recipes on the unmodified canonical binary), **never taint-mutate raw tapes** (compile LLM-synthesized, live-verified relational macro-skills with `0` runtime LLM tokens), pair SMT-based `slice_smt.py` **mechanically certified `UNSAT_GLOBAL` pruning** with a CEGAR inline-annotated C-source Sniper, and amplify with ForkServer prefix sharing.
   - *The `origin/asce-hybrid-testing` results shattered our Phase I ceiling:*
     - **Grand Validated Suite (`bbc6d93`, just `10h 02m` wall clock & `9.89M` LLM tokens, `0` public sessions):** Hit **`79.12%` raw (`125,271/158,336`) / `81.34%` reach-adjusted / `83.11%` pure upstream** gameplay branch coverage (beating Phase I's months-long `76.9%` in 10 hours), entering **`96.33%` (`4,410/4,578`)** of gameplay functions; mechanically certified **`4,331` `UNSAT_GLOBAL`** with **`0 / 125,731` false UNSATs**; caught **`13 / 45` (`28.89%`)** real historical NetHack 5.0.1 bugs (`0` FPs — **6.5×** public sessions); killed **`235 / 500` (`47.00%`)** stratified JS mutants in just `320` recipes (beating the 604-recipe 8-corpus union at `231/500`); and audited our finalized Phase II JS port across `500` recipes (`13.37M` PRNG calls, `98.29%` parity, `0` crashes), **finding & `ddmin`-minimizing 3 brand-new real C-vs-JS bugs**—including a **4-byte** trigger (`b'3\n l'`) for a missing `rn2(7)` safepet displacement roll in `do_attack(uhitm.c:474)`.
     - **Scale Campaign Wave B (`04cb4d1`, cumulative `17.7` CPU-h & `38.6M` tokens):** Pushed further to **`82.05%` raw (`129,915/158,336`) / `84.36%` reach-adjusted / `86.15%` pure upstream**, **`96.79%` (`4,431/4,578`)** gameplay functions, and **`80.96%` (`50,162/61,962`)** MC/DC condition sides.
     - **5-Arm Ablation & Cross-App Transfer (`2a8bcaf`):** Won 3/3 seeds against every baseline (`2.11×` vs. `BlindT1+Skills`; `1.68×` branches and `4.34×` MC/DC vs. equal-token `Direct LLM` in half the wall time) and lifted to **Vim v9.1.0999** (`145,194` branch sides, zero wizard mode) with **`0` Vim C patches**, **`0` ASCE core edits**, `446` LOC of link-wrapped shim glue, just **`4` LLM calls (`74,253` tokens)**, and **`0/100` false `UNSAT_GLOBAL`** across 88 Vim translation units.
2. **Low-Cost & Multi-Provider Worker Fleets (`May–Jul` Failure → `Nov–Dec` Workhorse):** Our 5-week K8s DeepSeek/GLM fleet thrashed on stateful keystones (`"better to do opus first"`, Jul 25). Four months later, with stronger frontier-adjacent models (`Codex/GPT`, `GLM-4.7/5.2`, `Haiku 4.5`) behind tight mechanical worktree gates, multi-provider delegation shipped **344+ isolated Codex packages** in Phase II and ran zero-cost GLM-4.7/5.2 alongside Haiku 4.5 for continuous blind readability gating.
3. **LLM-Synthesized Generators + Guided Fuzzing (`Jun` Stall → `Sep` Breakthrough → `Dec` Compiled Skills):** June's AFL/IR fuzzer couldn't descend past dungeon level 1 (`Jun 10`). Splitting the role in September (*"1) LLMs generate tests/sessions, 2) guided fuzzing..."*) yielded `90–92` br/session + the 213× fork server; pushing it one layer further in December (*"agents generating generators"*) produced ASCE's **52 compiled, live-verified zero-runtime-token macro-skills**.
4. **Automated Readability Optimization (`Early Dec` Proxy Goodharting → `Late Dec` Sealed Multi-Model Science):** Rebuilding the failed local proxy into the competitor-calibrated sealed 380-question simulator (`readprobe-p2`) transformed readability from guesswork into disciplined hypothesis testing through Wave 45B.

---

### Looking Ahead

`[Your closing 1–2 paragraphs in your own voice: how ~22–30 hours of intermittent, high-leverage steering (~6–8 min/day, 687 real directives, zero hand-written commits) driving 20,200+ agent-written commits reshaped your 5-year research agenda—moving from raw coverage % to task-relative load-bearing test bridges, hybridizing Actuator-Space Concolic Execution (ASCE) with amortized LLM skill compilation so CPU replaces repetitive inference, recognizing that agentic negative results must be re-tested as models leap forward, and keeping humans in control through end-to-end/visual specifications rather than auditing thousands of generated tests.]`

> **`[Photo: Personal closing snapshot / spare-time moment tied to finishing the contest]`**

---

# Agent Appendices

> *Technical appendices compiled from both VMs' git histories, unified interaction archives (`metrics/unified-*.{csv,json}`), Phase I/II efficacy reports, and `origin/asce-hybrid-testing` evaluation ledgers.*

## Appendix A: Unified Two-VM Human Steering & Cadence Ledger (`May 2 – Dec 24, 2026`)

### 1. Deduplicated Prompt Funnel (Zero Automated-Prompt Leakage)

| Filter Layer | Count | Notes |
|---|---:|---|
| **Raw logged REPL / chat inputs (both VMs, 5 harnesses)** | **1,551** | `coder-mazes` (`950`) + `coder-mazes-agent` (`601`), **`0` overlap**, `123` sessions, `169` active days |
| Minus UI/control slash cmds (`260`), pasted `OPS NOTICE` (`1`), redacted paste (`1`) | **1,289** | Removes `/usage`, `/quit`, `/model`, `/clear`, `/context`, `/status`, `/compact`, etc. |
| Minus exact duplicate re-sends within 15 min (`17` sub, `16` ctrl) | **1,272** | Unique substantive inputs (`165` active days; `19,228` typed words ≈ `8.0 h` pure typing @ 40 wpm) |
| Minus ≤3-word terminal glances (`265`) | **1,007** | Actual phrases / sentences (`≥4 words`) |
| **Real multi-word directives (`≥10 words`, unique)** | **687** | **`2.9` real directives / calendar day** |
| **Paragraph-scale steers (`≥20 words`, unique)** | **355** | **`1.5` substantive steers / calendar day** |

### 2. Tight 5-Minute Active-Turn Boundary, Sensitivity & Complete-Window Calibration

- **Primary (`gap > 5 min`, `1,438` exact-timestamped dedup inputs):** `894` bursts = `579` single-message drop-ins (`64.8%`) + `315` multi-turn exchanges (**median `2.0 min`**, mean `2.7m`, max `15.3m`, span `14.1h`) → **`18.6 – 23.0 h` observed** (`~20–25h` incl. early-May Kiro/Cursor).
- **Threshold sensitivity:** `2m` → `11.0–17.3h`; **`5m` (primary) → `18.6–23.0h`**; `10m` → `31.3–34.7h`; `30m` (wide wall-clock upper bound) → `85.9–88.0h`.
- **Three 100%-complete verbatim calibration windows (5-min boundary):**
  - **Codex interactive (`Sep 10 – Oct 11`, 31.1d):** `83` unique sub (`1.32` ≥10w/d), `50` bursts → **`1.9 – 2.4 min/day`** (`2,900` turns, `72,243` shell cmds, `5,942` file edits, `3,316` subagents, `12.11B` tokens).
  - **Claude 35-day supervisor `85b2dd48` (`Nov 12 – Dec 17`, 34.6d; `128/130` via `/remote-control`):** `129` unique sub (`2.23` ≥10w/d), `91` bursts → **`3.2 – 4.0 min/day`** (`9,074` turns, `4,544` tool calls, `638` background tasks).
  - **Antigravity interactive (`Dec 17 – Dec 24`, 6.9d):** `31` unique sub (`3.77` ≥10w/d), `22` bursts → **`4.0 – 5.1 min/day`** (`33cb2387` drove `3,980` steps from `27` messages).
- **Calibrated 8-month active attention total** (including unlogged `/remote-control` mobile steering during Aug 5 – Nov 11): **`~22 – 30 hours` (`~6–8 min/calendar day`)**.

### 3. Steering Intent Breakdown (`n = 1,272` Unique Substantive Inputs)

| Primary Intent | Prompts | % Prompts | Words | % Words | Median Words |
|---|---:|---:|---:|---:|---:|
| **L2 — Oracle, Testing & Instrumentation** | 181 | 14.2% | **5,441** | **28.3%** | **`25.0`** |
| **L4 — Strategy, Meta-Analysis & Plans** | 209 | 16.4% | **4,047** | **21.0%** | `16.0` |
| **L3 — Infra, Ops, Cost & Models** | 196 | 15.4% | **3,569** | **18.6%** | `15.0` |
| **L1 — Autonomy & Workflow Dispatch** | 217 | 17.1% | 3,291 | 17.1% | `14.0` |
| **L0 — Monitor, Ack & Nudge** | 381 | **30.0%** | 1,564 | 8.1% | `3.0` |
| **L6 — Direct Code / Bug Steering** | **35** | **2.8%** | **664** | **3.5%** | `16.0` |
| **L5 — Git, Sync, Branch & Docs Hygiene** | 53 | 4.2% | 652 | 3.4% | `9.0` |

Full monthly and per-prompt tables live in [`UNIFIED_STEERING_NARRATIVE.md`](UNIFIED_STEERING_NARRATIVE.md), [`metrics/unified-monthly.csv`](metrics/unified-monthly.csv), [`metrics/unified-prompts-all.csv`](metrics/unified-prompts-all.csv), and [`STEERING_ANALYSIS.md`](STEERING_ANALYSIS.md).

## Appendix B: Model & Infrastructure Mix Over Time

- **May – June 2026 (`coder-mazes`, 64-CPU VM + Proxmox/Talos K8s ARC/Redis → RAMdisk Coder):** Mix of **Kiro CLI** (`4` human sessions, `82` workers), **Cursor Composer** (`10` chats, `509` workers; `1.5B` tokens May 9–10), **Hermes** (`498` `deepseek-v4-flash` runs), early **Claude** generations, and a K8s Strands **DeepSeek + GLM-5.2** worker fleet.
- **July – Nov 2026 (`coder-mazes` → `coder-mazes-agent`, Talos + Coder + K8s fuzzing namespace):** Dominated by successive **Claude** generations (peaking at `6,066` commits in October, `3,103` in Week 44), paired with **Codex** (`15`-day CLI mega-thread + `8,156` headless `exec` runs), **GLM-5.3**, `729` Nov **Antigravity** fix workers, and real Intel/M2 Mac oracle verification.
- **Nov 29 – Dec 16, 2026 (Phase II package loop):** Single **Claude** supervisor (`85b2dd48`) dispatching `344+` isolated **Codex/GPT** worktree packages + early **Gemini** (`~25`) and **GLM** runs, alongside `109,894` Antigravity readability runs.
- **Dec 17 – Dec 28, 2026 (Final audits, Wave 45B & ASCE):** **Antigravity/Gemini** supervising **Codex/GPT** read-only audits and refactors, continuously gated by blind `sealed-380.jsonl` readability runs on **Claude Haiku 4.5** and **Z.ai GLM-4.7 / GLM-5.2**, followed by the Dec 27–28 **ASCE** hybrid-testing campaign on `origin/asce-hybrid-testing`.

## Appendix C: Phase I Oracle & Coverage Ledger

| Operator (`2026-09-03`) | Branches / Session | Notes |
|---|---:|---|
| LLM-authored wizard arm (first 8 sessions) | **90–92** | `29.3% → 67.6%` union coverage in 3 days (`~37×` cluster reseed) |
| Blind tape mutation | 17.8 | Global key-count cascade |
| GREYONE-style taint-directed tape mutation | 15.5 | Falsified: `3k–5k` branch diffs downstream, `1.82×` within/between agreement |
| Cluster reseeding onto full union | 2.44 | Matched independently measured `2.4` plateau |
| Fork-server blind wizard fuzzing (`20 ms/child`) | `~7,800` new total | `213×` speedup; union reached **`76.88%`** vs. **`87.4%`** structural ceiling |

- **Held-out climb (`57.6% → 99.98%`):** `6,490/11,265` (`16/44`, Sep 30) $\to$ organiser 3.7 scenarios (`+1,940`, `+1,006`) $\to$ OEV wave 1 (`+619 → +3 → +1`) $\to$ coverage pool (`+167`) $\to$ startup `SV5` (`+79`) $\to$ leader recipe genre (`+128` adjusted across 44→56 break) $\to$ RNG-oracle hunts (`+535 → +0`) $\to$ function validation packages (`+189`) $\to$ **`13,123/13,126` (`99.98%`, `55/56`)**.
- **Curated suite (`S47`):** `FULL` (`2,690` sessions) killed `117/150` fresh mutants vs. `41/150` for the public `44`, with zero held-out regressions after adoption.

## Appendix D: Phase II Architecture, Gates & Empirical Readability (`Waves 21–45B`)

- **Correctness subsystems:** Base `125/125` (`1.000000`), Undo `63/64` (`0.999333`, `~2.8 ms` p95 capture, `~5–8 ms` p95 restore + TypedArray/Map container reuse in `f2c2300`), Extension `58/62` (`0.997975`, `79 MB` flat heap across `25×` Quendor launches), Livesnap `157/161` (`122` stripped-sidecar rare-state continuations, `408,662` RNG calls, `0` mismatches, native `OPTIONS=glyph`).
- **Independent verification gates:** `run-example` (`4/4` under `--permission`), `game2` (`72/72`), `t-ops` (`108`), `t-walk` (`870` screens), `undo` (`143/143`), `snapeq` (`452` bit-identical checkpoints + `730.7 MB` `cmp` on size rounds), `score-base` (`1,500` sessions), and `40+` post-merge `cx-review*` audits.
- **Blind `sealed-380.jsonl` readability findings (`Waves 21–45B`):** Micro-renaming waves (W22, W24, W25) were flat on Haiku 4.5 and regressed GLM-5.2 (pruned); naming semantic mappings/invariants (W21, `+2.03 pp` Haiku / `+3.14 pp` GLM-5.2), top-150 entry-point inversions (W23, `+1.97 pp` extension), domain module splits (`ext_api` W26 **`+4.21 pp`** extension; verbatim `livesnap` W27b **`+2.65 pp`** livesnap), and eliminating opaque `NH.<NUMERIC>` / exposing Tier-A bitmasks and bare constants while shrinking raw `-U3` diff below `1 MB` (Waves 40A–45B, `43531a1`) drove clean, pagination-neutral clarity gains.

## Appendix E: Post-Contest Breakthrough — Actuator-Space Concolic Execution (`origin/asce-hybrid-testing`)

Formalized in [`coder-mazes-agent/reports/SPEC-ACTUATOR-CONCOLIC.md`](coder-mazes-agent/reports/SPEC-ACTUATOR-CONCOLIC.md) after the Dec 23 post-mortem and validated Dec 27–28 on `origin/asce-hybrid-testing`:

| Evaluation Benchmark (`origin/asce-hybrid-testing`) | Key Measured Result |
|---|---|
| **Grand Validated Suite** (`bbc6d93`, `10h 02m` wall, `9.89M` tok, `0` public sessions) | **`79.12%` raw (`125,271/158,336`) / `81.34%` reach-adj / `83.11%` pure upstream** gameplay branch coverage (surpassing Phase I's `76.9%` in 10h); **`96.33%` (`4,410/4,578`)** gameplay functions |
| **Scale Campaign Wave B** (`04cb4d1`, cum. `17.7` CPU-h, `38.6M` tok) | **`82.05%` raw (`129,915/158,336`) / `84.36%` reach-adj / `86.15%` pure upstream**; **`96.79%` (`4,431/4,578`)** gameplay functions; **`80.96%` (`50,162/61,962`)** MC/DC condition sides |
| **SMT `UNSAT_GLOBAL` Soundness** (`slice_smt.py`) | **`4,331`** certified infeasible branch sides; **`0 / 125,731` (`0.000000%`)** false UNSATs |
| **Real Historical NetHack 5.0.1 Bugs** (`45` curated commits) | **`13 / 45` (`28.89%`)** caught, `0` false positives (**6.5×** public sessions `2/45`; **3.25×** `portfolio_wiz` `4/45`) |
| **Stratified JS Mutation Testing** (`500` mutants) | **`235 / 500` (`47.00%`)** killed by `320` ASCE recipes (`4.0%` of suite), beating the `604`-recipe 8-corpus union (`231/500`) and nearly doubling `public_sessions` (`133/500`) |
| **Finalized Phase II JS Port Differential Audit** (`500` Turn-1 recipes) | `13.37M` PRNG calls, `98.29%` normal-play parity, `0` crashes, and **3 brand-new `ddmin`-minimized C-vs-JS divergences** (incl. 4-byte `b'3\n l'` for `do_attack(uhitm.c:474)`) |
| **5-Arm Ablation** (`2a8bcaf`, 3 seeds) | `Full ASCE Portfolio` won **3/3 seeds** (`2.11×` vs. `BlindT1+Skills`; `1.68×` branches & `4.34×` MC/DC vs. equal-token `Direct LLM` in half the wall time) |
| **Cross-App Transfer: Vim v9.1.0999** (`145,194` branch sides, zero wizard mode) | **`0` Vim C patches**, **`0` ASCE core edits**, `446` LOC link-wrapped shim, **`4` LLM calls (`74,253` tok)**, and **`0/100` false `UNSAT_GLOBAL`** across 88 Vim translation units |
