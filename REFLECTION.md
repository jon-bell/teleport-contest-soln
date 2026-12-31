Between January and April 2026, my time was closely divided between 1) being a new dad and 2) leading the large instructional team (5 faculty and 28 TAs) delivering the first-ever "Gen AI Integrated" iteration of Northeastern's CS 3100 (Sophomore-level intro SE, required of all CS majors). Between those two activities, I had very little time to give attention to my research, but observed the rate at which LLMs could complete programming design and implementation tasks at a growing quality. I am an Associate Professor at Northeastern, and my research is nominally centered in software testing and program analysis (although I am also a co-PI with David on the NDIF project). By the end of April, I had been given a "Premium Seat" on Northeastern's Anthropic account, and found myself with nearly unmetered access to Claude Code (before limits were added...).

As I wrapped up my epic semester and started to reflect on how I wanted to spin back up new research projects, I set up about a dozen benchmarks to evaluate Opus 4.7's ability to perform SE tasks like flaky test detection/repair or mutation analysis that hadn't been benchmark-ized by the ML community yet. The results generally crushed any ideas to create new research projects for these traditional tasks, since state-of-the-art (non-LLM-based) tools were trivially crushed by this frontier model, and it seemed reasonable to expect that model capability would just make this even truer.

So, when I heard of David's contest, I resolved to use it as a motivation to explore a new kind of research project - one that was truly "AI native," conducted primarily by AI agents, with my intervention generally limited to a short steering session every few days, almost always from my phone while I was waiting in line for something. Most of my time was spent setting up and configuring new infrastructure to support this agentic workflow - during the project I went from running in a VM on my Proxmox research cluster to a new deployment of Talos linux across the cluster with Coder workspaces and from agents running in tmux to T3 to my own fork of T3. So, beyond the learnings of "here is a way to use agents to do software migration," this has also been a fantastic experience for me to learn more about managing agents and securely scaling them on computing resources.

The core of my strategy, from day one, has been: out-instrument everyone else. As described in the contest introduction, agents will cheat and lie to achieve the goal that you give them. If you give an agent 44 test cases for an extremely complex piece of software and ask it to translate the software faithfully, it is not reasonable to expect that anything will work beyond the functionality that is exercised and checked by those tests. Software testing research has long considered the regression test generation problem: how to create new tests that encode today's software behavior sufficiently to detect any breakages to it? However, achieving the kind of coverage needed to have high assurance that the test suite will detect any breakage has always been a pipe dream for any non-trivially-sized application. This is what I set out to study.

Over the course of the project my workflow has relied on a variety of model families (Cursor's Composer initially, Claude Opus, GLM, DeepSeek, various GPT's and now most recently, Gemini), but has always centered on the workflow of 1) generate tests, 2) validate that these tests are not vacuous and 3) fix the port to satisfy the tests. Literature suggests that one effective way to do this might be to create specialized capture-replay systems that allow isolating the behavior of subsystems, allowing the code to be unit tested in addition to integration testing, allowing for faster test execution and much faster fault localization. In practice, I found that this approach was too risky for agents to apply: since the capture-replay system itself is a potentially buggy piece of software, the outcome of such a unit test is not necessarily faithful to the true system behavior (unless you can prove that the capture/replay system is bug-free). So, in practice, I generally explored various ways to generate new organizer-style end-to-end sessions.

Given the lengthy time period, I generally let agents run wild with minimal supervision - my logs show a total of 315 multi-turn exchanges between me and the agents with a median span of 2 minutes each. My role was generally to realize when the agents had Goodharted their current proxy, at which point I replaced it with a stronger one. Agents used many strategies - building directed fuzzers, random generation tools and LLM-integrated test generators. I did *not* review much code or detailed design, but *did* provide general feedback like "Why not do GreyOne-style fuzzing of parametric generators" or "no no no we need lazy CoW with self-removing proxies for undo, look at my CROCHET paper." With a limited attention budget to the project, I relied on the ever-expanding frontier of agents to audit negative results. My artifact includes two test suites: first the one that was generated throughout Phase 1 through a combination of approaches, and second one that was generated in ~24 hours (without access to the Phase 1 corpus) using a new fuzzing technique that I can't yet fully describe and will simply call "Technique X." While "write tests like how a real player would play the game" is hard for me to specify (I have never played the game), a variety of structural heuristics have helped hill-climb.

Estimating the cost of my contest entry is quite hard, since I used several AI subscriptions (including some that were provided by my institution), the quantity of tokens provided in each subscription varies considerably, and the actual cost of providing those tokens is unclear. However, the fact that I was able to generate such a high-quality test suite *at all* with so little human input is somewhat earth shattering for the field of software engineering in my view. Once you can feel reasonably certain that you have encoded all behavior in an end-to-end test suite, you can port that application to any language, refactor its code at will, and have an automated oracle that can tell the agent doing the work if it has broken anything. In fact, I think there is far more long-term value in having that behavioral test suite than in having a proof of source-to-source translation: a translation proof only certifies a static equivalence tied to the structure of the original code, and the moment you want to re-architect the port or add new features, that proof either breaks or anchors you to the legacy design. An end-to-end test suite outlives the code that it was built for, survives aggressive refactoring, and remains an executable oracle for every future edit. I am very excited to continue to explore this research direction.

I am torn by the idea of measuring readability in Phase 2, and my one (and perhaps only) regret about the contest was not starting this sooner. It is an interesting and for sure novel approach for measuring code readability, but the many decades of program understanding research make me quite skeptical of any proxy for human understanding of code. Maintainability is a notoriously squishy property that does not easily reduce to a clean scalar measurement—not to mention that it is unclear the extent to which such program understanding metrics are even relevant in an AI era. Worse, it is now clear that if you give an LLM the objective "optimize for this arbitrary metric that you can measure," it will relentlessly hill-climb it—which is exactly what everyone demonstrated on readability. My anecdotal evidence suggests that the top three JS ports now score far more "readable" than the original NetHack C itself on the same set of questions, made agnostic to the language. On one hand, that shows how effectively agents can reshape a codebase when backed by a strong test suite; on the other, it underscores why any fixed readability quiz gets Goodharted instead of measuring true maintainability. As of writing on December 31, I think that my agents finally have a reasonable proxy for David's readability scoring. My test suite makes refactoring the codebase super easy - I have very little risk of a correctness regression on the official judge, since my own tests are so comprehensive.

These ~1,400 words were written by me on Dec 29–31. Below, I've attached some agent-generated artifacts that provide additional supporting details and results. The archived test suites and baked 500-mutant benchmark live in [`report-artifacts/corpora/`](report-artifacts/corpora/).

---

# Agent-Generated Supporting Appendices

> *Compiled from both development VMs' git histories (`~20,200+` commits), unified interaction archives (`May 2 – Dec 24, 2026`), Phase I & II efficacy audits, and held-out scoring ledgers. In keeping with the pre-publication embargo in the essay above, **Technique X** is presented strictly via black-box test-suite metrics in Appendix E.*

---

## Appendix A: Human Steering Cadence, Leverage & Inflection Points (`May 2 – Dec 24, 2026`)

### 1. Deduplicated Prompt Funnel (Zero Automated-Prompt Leakage)

Every logged human REPL/chat input was merged across both VMs (`coder-mazes` May 2 – Sep 5 and `coder-mazes-agent` Aug 5 – Dec 24; verified `0` cross-VM overlap and `0` automated `/goal`, `/loop`, subagent, or headless `claude -p` leakage):

| Filter Layer | Count | Notes |
|---|---:|---|
| **Raw logged REPL / chat inputs (both VMs, 5 harnesses)** | **1,551** | `coder-mazes` (`950`) + `coder-mazes-agent` (`601`), `123` sessions, `169` active days |
| Minus UI/control slash cmds (`260`), pasted notices (`2`) | **1,289** | Removes `/usage`, `/quit`, `/model`, `/clear`, `/context`, `/status`, `/compact`, etc. |
| Minus exact duplicate re-sends within 15 min (`17` sub, `16` ctrl) | **1,272** | Unique substantive inputs (`165` active days; `19,228` typed words ≈ `8.0 h` pure typing @ 40 wpm) |
| Minus ≤3-word terminal glances (`265`) | **1,007** | Multi-word phrases / sentences (`≥4 words`) |
| **Real multi-word directives (`≥10 words`, unique)** | **687** | **`2.9` real directives / calendar day** |
| **Paragraph-scale steers (`≥20 words`, unique)** | **355** | **`1.5` substantive steers / calendar day** |

### 2. Tight 5-Minute Active-Turn Boundary & Complete-Window Calibration

To avoid miscounting 15–25 minute agent waits as human effort, consecutive inputs are grouped into one active burst only when the inter-message gap is **`≤ 5 minutes`**:

* **Observed active bursts (`1,438` exact-timestamped dedup inputs):** **`894` touchpoints** = **`579` single-message drop-ins (`64.8%`)** + **`315` multi-turn exchanges** (**median span `2.0 min`**, mean `2.7 min`, max `15.3 min`, cumulative span `14.1 h`). Budgeting `30–60 s` per drop-in yields **`18.6 – 23.0 h` observed** (`~20–25 h` including early-May Kiro/Cursor).
* **Gap-threshold sensitivity:** `2 min` → `11.0–17.3 h`; **`5 min` (primary) → `18.6–23.0 h`**; `10 min` → `31.3–34.7 h`; `30 min` (wide wall-clock upper bound) → `85.9–88.0 h`.
* **Three 100%-complete verbatim calibration windows (5-min boundary):**
  * **Codex interactive (`Sep 10 – Oct 11`, 31.1 d):** `83` unique substantive inputs (`50` bursts) → **`1.9 – 2.4 min/day`** (`2,900` agent turns, `72,243` shell commands, `5,942` file edits, `3,316` subagents, `12.11B` tokens).
  * **Claude 35-day continuous supervisor (`Nov 12 – Dec 17`, 34.6 d; `128/130` messages via `/remote-control`):** `129` unique substantive inputs (`91` bursts) → **`3.2 – 4.0 min/day`** (`9,074` turns, `4,544` tool calls, `638` background tasks).
  * **Antigravity interactive (`Dec 17 – Dec 24`, 6.9 d):** `31` unique substantive inputs (`22` bursts) → **`4.0 – 5.1 min/day`**.
* **Calibrated 8-month active attention total** (allowing for pruned pre-Nov-12 `/remote-control` mobile messages during Aug 5 – Nov 11): **`~22 – 30 hours` (`~6–8 minutes per calendar day`)**.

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

Direct code/bug steering accounted for just **2.8% of prompts (`3.5%` of words)**; **67.9% of all typed words** went into oracle design, negative-result audits/strategy, and infrastructure/quota operations. On `coder-mazes`, **`93.1%` (`4,511 / 4,843`)** of commits landed outside any active 5-minute turn burst, with unattended runs up to `286` commits across `71.7 hours`.

### 4. Selected Verbatim Steering Inflection Points

| Date | Verbatim Human Prompt | Measured Downstream Outcome |
|---|---|---|
| **2026-05-02** | *"before we begin to port, we MUST build the entire complex fuzzing pipeline!!!"* / *"We need to implement the linked crossover mutators. Read this: https://www.jonbell.net/preprint/icse24-zeugma.pdf..."* | Built the initial AFL/differential fuzzing scaffold, C-vs-JS RNG/state trace-bisect tools, and Talos K8s Redis bug board before bulk porting. |
| **2026-05-05 / 05-11** | *"take a totally new approach that just does a divide and conquer to do a bulk port first pass"* / *"on may 9/10 we used 1.5b tokens on cursor! ... we have 100's of CPUs available dont care about wall-clock time, just care about token usage"* | Ended brute-force Cursor runs (`509` workers), shifted to bulk porting + anti-cheat acceptance gates (May 19); leverage climbed from `2.26` to `24.79` commits/prompt by July. |
| **2026-05-12 / 08-04** | *"why not, for example, use klee to collect constraints and then ensure that we match path constraints in JS?"* / *"can we build a machine that uses e.g. KLEE to solve constraints/generate state that will let us reach + execute these branches in isolation?"* | Triggered the isolated capture-replay audit (`92%` function capture, only `58.5%` replay agreement on clean JS, `70` state artifacts) — establishing why unverified unit-level capture-replay is unsafe for autonomous agents. |
| **2026-06-24 → 07-25** | *"success MUST come from the harness & deepseek fleet"* → *"how much is the cheap fleet really saving us compared to just having our local sonnet do it??"* → *"if it often burns a ton of tokens to not succeed better to do opus first"* | Closed a 5-week empirical trial of an in-cluster K8s DeepSeek/GLM fleet and pivoted back to frontier supervision + batch harnesses (`1,933` July commits on `78` prompts). |
| **2026-08-10** | *"Our repo starts at nethack 3.7. But, while we have been secretly working on this, DAVID changed the rules, we are now supposed to be porting nethack 5.0... our goal is to out-instrument everyone and get as close to 100% on held-out sessions from our instruments, too, so NBD. plenty of time"* | Migrated to NetHack 5.0 (`runSegment`), archiving the 3.7 starter sessions at `sessions-v0/`; first-divergence chains drove public 5.0 to `11,405/11,405` (`44/44`) by Sep 11. |
| **2026-09-02 / 09-03** | *"YES GreyOne was the one! Spec it out."* / *"ok we also epxect that mutator efficacy will chagne over time as we reach different levels of saturation, greyone should not be the one and only."* | Ran the controlled GREYONE tape-taint experiment (falsified: `15.50` vs. `17.83` br/session blind) alongside LLM-authored wizard arms (`90–92` br/session) and a `213×` fork server (`76.88%` union coverage). |
| **2026-11-29 / 12-19** | *"We will continue with much more caution to our Claude personal rate limit, farming tasks out to Codex and Gemini"* / *"Oh wow we have a TONNNNN of Gemini left!!! ... How to use up the Gemini week in 21h!?!?"* | Balanced weekly provider quotas across Claude, Codex, Gemini, and GLM during the Phase II sprint without stalling the verification loop. |
| **2026-12-22** | *"Coverage is not distribution match ^^ makes no sense"* | Halted a Goodharted Phase II readability/coverage proxy and enforced blind `sealed-380.jsonl` readability calibration across Haiku 4.5 and GLM-4.7/5.2. |

---

## Appendix B: Phase I Test Generation, Goodharting Audits & Corpus Dissection

### 1. Coverage & Exploration Operator Yield

| Operator (Measured `2026-09-03` – `09-24`) | Yield / Ceiling | Finding |
|---|---:|---|
| **LLM-authored wizard arm** (first 8 sessions) | **90–92 br/session** | Drove union coverage `29.3% → 67.6%` in 3 days (`~37×` cluster reseed). |
| **Blind tape mutation** | **17.83 br/session** | Outperformed taint-directed mutation due to global key-count cascades. |
| **GREYONE-style taint-directed tape mutation** (`312` vs `312`) | **15.50 br/session** | **Falsified as built:** `22/208` target movements; single-byte edits caused `3k–5k` downstream branch diffs. |
| **Go-Explore vs. blind wizard fuzz** (`5/5` seeds) | **+8% over blind** | **Rejected:** below pre-registered `+25%` bar; suffix/rarity did not beat blind, which saturated by `64` CPU-h. |
| **Cluster reseeding onto full union** | **2.44 br/session** | Confirmed plateau independently measured at `2.4`. |
| **Fork-server blind wizard fuzzing** (`20 ms/child`) | **~7,800 new branches** | `213×` speedup; Phase I union reached **`76.88%`** against an estimated **`87.4%`** (`[85.9–89.0%]`) structural ceiling. |
| **Curated Phase I regression suite (`FULL`, `2,690` sessions)** | **`117 / 150` mutants** | Killed `2.85×` as many fresh mutants as the public `44` (`41/150`), with `0` held-out regressions after adoption. |

### 2. Held-Out Progression & Transparent Dissection of `scenario-v0` / Public Corpus Structure

When the port first reached `100%` on the 44 public 5.0 sessions (`11,405/11,405`), judge held-out stood at **`6,490 / 11,265` (`57.6%`, `16/44` passing)**. Closing the gap to **`13,123 / 13,126` (`99.98%`, `55/56` passing)** unfolded in **two sharply distinct regimes** that controlled experiments inside our own repository cleanly separate:

#### A. Forensic Decomposition of the 44 Public 5.0 Sessions
Every public 5.0 session carries `recorded_with: {"tool": "sherpa_compose_multi.py", "spec": "<filename>"}`, proving a single recording wrapper—but `datetime`, `nethackrc`, line endings (`\r` vs `\n`), `segments`, and the 12-key `OBSERVATION_TAIL` (`i ESC + ESC \ ESC ^X SPACE ESC s s :`) reveal **five distinct authoring pipelines**:

| Public 5.0 Pipeline / Style | Public 5.0 (from 3.7 / new) | Unseen 3.7 (`sessions-v0`) | Forensic Fingerprint |
|---|---:|---:|---|
| **1. Live interactive human playthroughs** | **7** (2 / 5) | 3 | Real wall-clock `datetime` to the second (`2026-04-14`, `04-27`, `05-03`); bare `OPTIONS=symset:DECgraphics` (no `name:`); `\r` line endings; live typos & interactive chargen; **no** `OBSERVATION_TAIL` on the 5 new May 3 recordings |
| **2. Short normal-mode scripted scenarios** | **22** (18 / 4) | 21 | Fixed synthetic `20000110090000` (or calendar-trigger dates); 1–2 line rc; mostly end in `OBSERVATION_TAIL` |
| **3. Wizard level-teleport world/quest tours** | **7** (3 / 4) | 12 | `playmode:debug`; shared opening boilerplate (`"  n#levelchange\n20\n ... ^V?\n"`); `^V` sweeps + `OBSERVATION_TAIL` |
| **4. Multi-segment save/restore & bones/death chains** | **4** (0 / 4) | 0 | New in 5.0 (`2–10` segments: `seed0013`, `seed0030`, `seed5002`, `seed5006`); 5-line rc (`!autopickup,!legacy,!tutorial`, `disclose:...`); **no** `OBSERVATION_TAIL`; intentional `wand of death` self-zaps to seed bones |
| **5. Targeted / long wizard coverage & feature scripts** | **4** (2 / 2) | 3 | Short wizard feature scripts (`seed0116`, `seed2600`, `seed0108`) + long coverage scripts (`seed0398`, `seed4500` at `1,813` moves) with `!verbose,!splash_screen,pettype:none` |

#### B. Controlled Separation: Inherited 3.7 Ancestry (`+3,565`) vs. Fresh-Seed Generalization (`-20` to `+5`)
Because our repo was forked from the original April 19 NetHack 3.7 starter before the May 5 migration to 5.0, the 64 original 3.7 starter sessions remained archived in-tree (`sessions-v0/`). Of those 64, **25** reappeared in public 5.0 (**17** byte-exact under the mechanical migration rule `seed/datetime unchanged, rc+"\n", 3.7 keys + OBSERVATION_TAIL`, and **8** hand-edited—all 3 public tours receiving post-`^V` exploration bursts + a closing tour, and 2 wizard non-tours receiving `^V? e ^V? B`). The remaining **39** unseen 3.7 sessions scaled by the observed `1.23×` step growth predicted `11,069` points vs. the judge's `11,265` (`98.3%` fit, and `39 + 5 new = 44`).

Four controlled releases prove what actually moved held-out:

| Release / Experiment | What Was Ported | Local Transfer to Own Sealed Split | Judge Held-Out Delta |
|---|---|---|---:|
| **`scenario-v0` train** (`ab52a8c`) | 21 of the 39 unseen 3.7 sessions (`67.6% → 100%`, `9 → 21` pass) | **`+89 / 1,081` gap (`8.2%`)**, **`0` new passes** | **`+1,940`** (`6,624 → 8,564`, `+7` passes → `23/44`) |
| **`scenario-v0` sealed** (`01c7b14`) | Unsealed remaining 18 unseen 3.7 sessions | *(unsealed)* | **`+1,006`** (`8,564 → 9,570`, `+4` passes → `27/44`) |
| **`scenario-v1`** (`546d4df`, `23b73ef`) | 60 fresh hand-authored organiser-style scenarios (`58/60` pass) | **`+21%` of gap** (`45.1% → 56.7%`) — *higher* internal transfer | **`-20`**, then **`+0`** (`9,550`, `27/44`) |
| **`OEV1`** (`f81dd10`) | Learned wizard-tour hand-edit recipe on the **same 15 unseen 3.7 wizard seeds** (`51/51`) | *(variants of same 15 seeds)* | **`+619`** (`9,550 → 10,169`, `+9` passes → `36/44`) |
| **`OEV2–11` + `BPN`** (`53c89d3`, `55b640d`) | Deeper variants + non-wizard edits & 5.0-new families on fresh seeds | Fresh first-try `75% → 83%` | **`+3`**, then **`+1`** (`10,173`, `38/44`) |
| **`SV2 / SV6 / SV7 / SV8–20` / `HV` / `HV-opts` / `319` components** | Hundreds of LLM-authored organiser-style scenarios + `11,000+` reseeded public games | High local pass rates (`SV2 156/157`, `SV7 230/235`, `186/189` HV) | **`+0` to `+5`** across 9 releases |

**Scientific takeaway:** `scenario-v0` and `OEV1` (`+3,565` points, `16 → 36/44`) worked overwhelmingly through **inherited 3.7 benchmark ancestry + recovered 3.7→5.0 migration/edit mechanics**, *not* by reverse-engineering a general generator for new held-out tests. Applying the *same* inferred style to fresh seeds (`scenario-v1`, `BPN`, `SV2–20`) yielded near-zero transfer.

#### C. Non-Overlapping Faithfulness Gains That Closed `38/44 → 55/56`
Once the 3.7 overlap saturated at `10,173/11,265` (`38/44`)—and after the judge expanded held-out from **44 → 56 sessions** on Oct 26 (`11,265 → 13,126`, where our prior release `fb56863` immediately passed `5/12` new sessions at `11,943/13,126`, `81.5%` on the new 12)—the remaining climb came from **broad, distribution-agnostic faithfulness signals**:

* **Coverage-gap porting** (`068e5cb`, 588 commits): **`+167`** (`10,173 → 10,340`)
* **Startup / chargen / rc-option sweep (`SV5` + audit)** (`940562b`): **`+79`** (`38 → 39/44`)
* **Competitor recipe-genre sweep** (`19f28dd`): **`+128`** and **`+3` passes** (adjusted against `fb56863` re-scored on the 56-session set, not the raw `+1,645` expansion jump)
* **Multi-port RNG-oracle hunts** (`92ba9f1`, targeting our RNG divergences that leading C-faithful ports did not share; `94/109` ranked sites closed): **`+535`** (`12,087 → 12,622`, `48 → 49/56`, RNG `95.39% → 97.39%`), followed by saturation (`+0`, `+0`)
* **November validation packages & targeted closure** (`auto-window` through `795478e`): **`+485` net** (`12,638 → 13,123/13,126`, **`55/56` passing, `99.98%`**)

### 3. Audited Negative Results & Discarded Goodharting Proxies

| Audited Failure / Negative Result | Measured Evidence | Why It Failed / Lesson |
|---|---|---|
| **Isolated C capture-replay unit tests (`S07`)** | `92%` of unported functions captured, yet only **`58.5%`** replay agreement on known-clean JS (`70` state artifacts). | Capture/replay harnesses are themselves complex software; unverified state fabrication produces false oracles. |
| **Raw vs. contest-checkable coverage (`S18/S26`)** | `56.72%` raw vs. `42.78%` contest-checkable; per-turn dump frequency rescued only `2/333` dark sites. | Executing a branch without observable external effects does not certify correctness. |
| **Non-certifying "green" instruments (`S12`)** | `16` instruments + `1` gate passed `0/0`; `56/122` passing subsystems were non-certifying; `9/9` legacy tools silent/false-led. | Zero-denominator checks must abstain/fail; every instrument needs fault-injected controls. |
| **Causal ranking proxy audit (`N09/N24`, 17 discarded proxies)** | `pointsAtStake` vs. realized gain Spearman **`-0.25`** across 21 dispatches (bottom half delivered `6,499` vs. top half `3,806`); stand-in severity over-predicted `18×`; halt-forfeit predicted `710` vs. `+3` realized. | Static/heuristic prioritization proxies Goodhart rapidly unless continuously re-calibrated against realized deltas. |
| **Harness self-validation trap (`N30`, Nov 9)** | UTF-8 move-byte change passed public `44/44` and our own Mac kit, yet dropped judge held-out **`-585`** until reverted (`12,312 → 12,930`). | A local recorder kit validates itself, not edge cases in the external judge harness. |
| **Native sanitizers & idiom census (`S65–S67`)** | UBSan (`2,044` sessions, `262` sites) & MSan (`276` sessions): `0` observable JS defects; hidden-state probes (`583/606`): `0` target-state defects; C-idiom census (`228` records): `1` confirmed extreme-rc `atoi` defect. | Ordinary numeric/UB classes were largely exhausted by end-to-end differential testing. |

---

## Appendix C: Phase II Architecture, C-Backed Verification Gates & Readability Calibration (`Waves 1–92`)

### 1. Subsystems & Independent C-Backed Verification Gates

Rather than trusting self-roundtrip consistency or public worked examples alone, Phase II enforced continuous C-backed verification across all four contest dimensions:

* **Correctness subsystems (official `#1` overall `C = 99.9327`, `28,242` matched screens on `a58290c1`):**
  * **Base:** `125/125` (`1.000000`)
  * **Livesnap:** `161/161` (`1.000000`, `122` stripped-sidecar rare-state continuations, `408,662` RNG calls, `0` mismatches, native `OPTIONS=glyph`)
  * **Undo / Redo:** `63/64` (`0.999333`), built around lazy copy-on-write / container reuse (`~2.8 ms` p95 capture, `5.37–8.41 ms` p95 serial Node 25 restore, `gcMC = 2`, TypedArray/Map reuse in `f2c2300`)
  * **Extension:** `58/62` (`0.997975`), `79 MB` flat heap across `25×` Quendor launches
* **Why self-consistency was insufficient (key negative catches):**
  * **Public worked examples missed `9,415` resume failures (`N34`):** All `828` public boundaries passed while `75` clusters / `9,415` C-backed resume-continuation boundaries failed across the wider test universe (`RTX`).
  * **Self-roundtrip hid symmetric codec swaps (`N35`):** Native sparse C projection (`csnap`) caught wisdom/constitution exercise index swaps (`1,444` boundaries each) and monster-track padding (`385` boundaries) that symmetric JS encode/decode could never detect.
  * **Immediate Undo screenshots hid delayed replay breakage (`N36`):** `RegExp` internal slots and worm-occupancy state broke later replay even when immediate Undo/Redo screens matched (`utx`).
* **Continuous 23-gate verification harness:** Node 22 & 25 syntax and cold-import checks, official `score-diff` (`517,443 B`, `D = 42.183`, `96,575` deleted bytes, `AST_COMMENTS_ADDED = 0`), `947` ordered Livesnap rows, `64` direct API ops, `80`-line stripped locality, `run-example` (`4/4` under `--permission`), `game2` (`72/72`), `t-ops` (`110/110`), `t-walk` (`870` screens), `gm-undo` (`143/143`), `transfer` (`20/20`), Round-3 regressions (`05/10/11`), `snapeq` (`452/452` SHA-256 checkpoints + `730.7 MB` `cmp` across 42 size-reduction rounds cutting `>30 KB` with `0` regressions), `public 44/44` + `fast.rec` (`1,500/1,500` exact parity), `play-4242` (`1,028/1,028` + `3×` Node 25 Undo perf `< 10 ms` p95), and `40+` hourly post-merge `cx-review` audits.

### 2. Readability Simulator & Proxy Evolution (`Waves 21–92`, [`tools/readprobe-p2/`](tools/readprobe-p2/))

The full local readability simulator, stripped-diff builder, and blind question banks are published in [`tools/readprobe-p2/`](tools/readprobe-p2/) (`sim-haiku.mjs`, `sim-zai.mjs`, `sim-native-haiku.mjs`, `build-diffs.mjs`, `dev-214.jsonl`, `sealed-165.jsonl`, `sealed-380.jsonl`, `spec198-calib.jsonl`, `spec200-dev.jsonl`, `spec200-sealed.jsonl`, and `spec220-fresh.jsonl`):

* **Overly-limited early proxy:** The initial default readability probe saturated at **`90–93%`**, leaving agents blind to which refactorings genuinely improved comprehension under the contest's comment-stripped diff-weighted scoring.
* **First blind calibration (`sealed-380.jsonl`, `Waves 21–49`):** Replacing the saturated probe with a blind 380-question comprehension evaluator across **Claude Haiku 4.5** and **Z.ai GLM-4.7 / GLM-5.2** (calibrated against 17 judge-scored competitor commits under `--opaque` black-box mode) separated cosmetic churn from real clarity gains:
  * **Pruned (flat or regressive):** Micro-renaming waves (`W22`, `W24`, `W25`) were flat on Haiku 4.5 and regressed GLM-5.2.
  * **Landed (`fc01de1`):** Semantic mapping/invariant naming (`W21`, `+2.03 pp` Haiku / `+3.14 pp` GLM-5.2), top-150 entry-point inversions (`W23`, `+1.97 pp` extension), domain module splits (`ext_api` `W26` **`+4.21 pp`** extension; verbatim `livesnap` `W27b` **`+2.65 pp`** livesnap), eliminating opaque `NH.<NUMERIC>` constants and exposing Tier-A bitmasks while shrinking raw `-U3` diff below `1 MB` (`Waves 40A–45B`), plus upstream `-U3` context restoration, Extension hook/API clarity, and inline Livesnap table polish (`Waves 47A–49`).
* **Spec-derived multi-budget calibration (`spec200-sealed.jsonl` + `spec220-fresh.jsonl`, `Waves 50–92`):** Adding spec-derived banks evaluated on exact `claude-haiku-4-5-20251001` (at both `15K`/10-turn and `60K`/15-turn budgets) and paired low-concurrency `60K` Z.ai GLM-4.7 (`sim-zai.mjs`) surfaced sharp negative findings and guided the final zero-bloat improvements:
  * **Pruned (empirically rejected despite intuition):** Over-splitting Livesnap below 350 lines (`W80`, `-3.5 pp`), stripping in-hunk local constants (`W81`, `-3.75 pp`), broad alias/wrapper expansion across 20 Livesnap/Ext files (`W86`, `-3.07 pp` pooled / `-5.50 pp` exact Haiku 4.5 from token bloat, cross-file import hops, and renaming greppable option tokens), Livesnap combinator renames (`W88`), and flooding 39 upstream files with boilerplate `const` lines (`W87`/`W89`/`W90`/`W91`, which monotonically lowered `60K` upstream accuracy `64.3% → 61.5% → 58.5%`).
  * **Landed (23/23-gated, zero correctness regressions):** Self-contained in-hunk clarity & `80`-line locality (`Wave 82`, `7648d60a`, `67.00%` `4×` exact Haiku 4.5 at `15K` and `72.50%` at `60K`), followed by surgical 9-file Undo/Extension/adapter clarity (`Wave 92`, `a58290c1`, `+900 B`, `517,443 B` total), which reached **`75.00%` (`150/200`) on `60K` exact `claude-haiku-4-5-20251001`** and **`61.75%` (`494/800`) on paired `60K` Z.ai GLM-4.7**—leading all evaluated top competitor snapshots under `--opaque` black-box testing on both model families.

---

## Appendix D: Infrastructure & Multi-Model Mix Over Time

| Period | Infrastructure Stack | Model & Harness Mix | Key Operational Lesson |
|---|---|---|---|
| **May – Jun 2026** (`coder-mazes`) | 64-CPU Proxmox VM → Talos Linux K8s (ARC/Redis) → RAMdisk Coder workspaces; `tmux` | Cursor Composer (`10` chats, `509` workers; `1.5B` tok May 9–10), Kiro CLI (`82` workers), Hermes (`498` DeepSeek-v4-flash), early Claude, K8s DeepSeek/GLM-5.2 fleet | Brute-force cheap workers burned tokens on vacuous/failing fixes; investing early in verification rails raised commits/prompt `11×` (`2.26 → 24.79`). |
| **Jul – Nov 2026** (`coder-mazes` → `coder-mazes-agent`) | Talos K8s + Coder workspaces + dedicated K8s fuzzing namespace + Intel/M2 Mac oracle; T3 → custom T3 fork | Successive Claude generations (peaking at `6,066` commits in Oct), Codex (`15`-day CLI mega-thread + `8,156` headless `exec` runs), GLM-5.3, `729` Nov Antigravity workers | Multi-provider routing kept throughput steady under rate limits; grouped cause packets cut no-change waste from `71%` (singles) to `6%` (grouped). |
| **Nov 29 – Dec 16, 2026** (Phase II build) | Coder workspace + isolated git worktrees + `/remote-control` mobile steering | Single Claude supervisor (`85b2dd48`) dispatching `344+` isolated Codex/GPT worktree packages + Gemini (`~25`) & GLM runs + `109,894` Antigravity readability runs | Clean worktree isolation + automated C-backed gates allowed continuous unattended delivery (`3.2–4.0 min/day` human time). |
| **Dec 17 – Dec 31, 2026** (Phase II polish) | Coder workspace + blind readability harness ([`tools/readprobe-p2/`](tools/readprobe-p2/)) | Antigravity/Gemini supervising Codex/GPT (`gpt-6.3-astra`) audits & 23-gate builds; blind exact Haiku 4.5 (`15K` & `60K`) + Z.ai GLM-4.7/5.2 evaluators | Spec-derived multi-budget calibration guided `Waves 21–92` (`161/161` Livesnap, `#1` `C = 99.9327`, `75.0%` exact Haiku 4.5 at `60K` on `a58290c1`) while rejecting regressive bloat waves. |

---

## Appendix E: Black-Box Summary of the Archived Test Suites (`report-artifacts/corpora/`)

All three NetHack 5.0 test suites archived in [`report-artifacts/corpora/`](report-artifacts/corpora/)—the `44` public starter sessions, the `49,357`-test Phase I combined corpus, and the independently generated `10,218`-test **Technique X** corpus—together with the **500 baked stratified JavaScript mutants** ([`mutants-500.jsonl.gz`](report-artifacts/corpora/mutants-500.jsonl.gz)) were freshly recalculated directly from the archived files on **one identical NetHack 5.0 C coverage binary** (`f08b2abe3`, `clang-18 -fprofile-instr-generate -fcoverage-mapping -fcoverage-mcdc`), **one identical 45-bug upstream NetHack 5.0.1 oracle suite**, and **one immutable finalized Phase II JS port snapshot** (`e2f868afc0f8`). Zero historical or mixed-denominator figures are used. **Technique X** was generated in ~24 hours (`62.53` CPU-hours) with zero access to the Phase I corpus or the 44 public starter sessions (`0` input overlap verified).

| Black-Box Metric (Identical Denominators Across All Columns) | Public Starter (`44`) | Phase I Combined (`49,357`) | Technique X (`10,218`) | 3-Corpus Union |
|---|---:|---:|---:|---:|
| **Generation wall time / independence** | Organiser-provided | ~5 months (multi-strategy) | `~24 h` (`62.53` CPU-h; zero Phase I / public access) | — |
| **Archived test count (single / multi-seg)** | **`44`** (`40` / `4`) | **`49,357`** (`42,818` / `6,539`) | **`10,218`** (`10,117` / `101`) | `59,575` unique |
| **Wizard / normal-mode split** | `13` / `31` | `40,448` / `8,909` | `9,806` / `412` | — |
| **Total keystrokes (median / test)** | `11,349` (`100`) | `29,962,468` (`225`) | `6,260,854` (`308`) | `36,223,322` |
| **Gameplay C branch sides (`/158,336` raw `llvm-cov-18`)** | **`28.85%`** (`45,679`) | **`81.47%`** (`128,990`) | **`83.44%`** (`132,117`) | **`85.17%`** (`134,856`) |
| **All-TU C branch sides (`/161,662` raw `llvm-cov-18`)** | **`29.25%`** (`47,293`) | **`81.22%`** (`131,308`) | **`83.20%`** (`134,503`) | **`84.95%`** (`137,326`) |
| **Gameplay C functions w/ covered branch (`/5,359`)** | **`55.83%`** (`2,992`) | **`81.99%`** (`4,394`) | **`82.78%`** (`4,436`) | **`82.87%`** (`4,441`) |
| **MC/DC condition sides (`/61,962`)** | **`27.32%`** (`16,929`) | **`80.42%`** (`49,832`) | **`82.53%`** (`51,140`) | **`84.57%`** (`52,403`) |
| **MC/DC both-sided decisions (`/11,779`)** | **`6.18%`** (`728`) | **`52.66%`** (`6,203`) | **`58.09%`** (`6,843`) | **`62.65%`** (`7,379`) |
| **500 baked JS mutants (`p2@e2f868afc0f8`) — `80`-test budget** | **`27.00%`** (`135/500`, `44` tests) | **`33.20%`** (`166/500`) | **`39.80%`** (`199/500`) | — |
| **500 baked JS mutants (`p2@e2f868afc0f8`) — `275`-test budget** | **`27.00%`** (`135/500`, `44` tests) | **`37.80%`** (`189/500`) | **`48.00%`** (`240/500`) | **`54.60%`** (`273/500`) |
| **Real upstream NetHack 5.0.1 bugs (`/45`, 0 FPs)** | **`4.44%`** (`2 / 45`) | **`31.11%`** (`14 / 45`) | **`33.33%`** (`15 / 45`) | **`42.22%`** (`19 / 45`) |

* **Branch complementarity:** Technique X covers `5,866` gameplay branch sides missed by Phase I, while Phase I covers `2,739` missed by Technique X (`0` unique to Public 44 over Phase I).
* **Stratified mutant depth (`275`-test equal budget, `125` baked mutants per tier):** `shallow_ui`: Public `48` / Phase I `48` / Technique X `52`; `single_slot_state`: `32` / `47` / **`64`**; `compositional_multi_slot`: `23` / `46` / **`58`**; `emergent_relational`: `32` / `48` / **`66`**. Even `80` Technique X tests (`199/500`) beat `275` Phase I tests (`189/500`).
* **Real-bug complementarity (`45` upstream 5.0.1 commits, each kill double-confirmed with `0` FPs):** Technique X catches `5` bugs missed by Phase I (`bug_18`, `bug_28`, `bug_32`, `bug_40`, `bug_41`); Phase I catches `4` missed by Technique X (`bug_01`, `bug_24`, `bug_27`, `bug_30`); both catch both Public 44 bugs (`bug_36`, `bug_39`).
