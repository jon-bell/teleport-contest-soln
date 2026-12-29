# Unified Steering Analysis & Final Narrative: Where I Was (and Wasn’t) Involved—and Revisiting Old Ideas as Models Improved

> **Scope:** Unifies the complete eight-month human–agent interaction archives from **both** development VMs (`coder-mazes`, May 2 – Sep 5, `950` raw inputs; `coder-mazes-agent`, Aug 5 – Dec 24, `601` raw inputs; **`0` overlap**) under a single deduplicated, **5-minute active-turn boundary** methodology, paired with the latest post-contest **Actuator-Concolic Execution (`ASCE`)** results on `origin/asce-hybrid-testing` (Dec 27–28, 2026). Backing datasets: [`metrics/unified-prompts-all.csv`](metrics/unified-prompts-all.csv), [`metrics/unified-monthly.csv`](metrics/unified-monthly.csv), and [`metrics/unified-summary.json`](metrics/unified-summary.json).

---

## 1. The Unified Eight-Month Numbers (May 2 – Dec 24, 2026)

Across **237 calendar days**, **~20,200+ autonomous commits** (`19,135` Phase I + `1,072+` Phase II through Wave 45B), **8,624+ Codex threads (~72.7B tokens)**, and **111,700+ logged autonomous worker and evaluation runs**, I wrote **zero commits by hand**.

### Unified Deduplicated Prompt Funnel (Both VMs, Zero Automated-Prompt Contamination)

Every entry was audited to confirm **zero** automated `/goal` continuations, `/loop` cron ticks, subagent dispatches, or headless `claude -p` calls leaked into the counts:

| Filter Layer | Count | What It Represents |
|---|---:|---|
| **Raw logged REPL / chat inputs (both VMs, 5 harnesses)** | **1,551** | `coder-mazes` (`950`) + `coder-mazes-agent` (`601`), `0` overlaps, `123` sessions, `169` active days |
| Minus UI/control slash cmds (`260`), pasted `OPS NOTICE` (`1`), redacted paste (`1`) | **1,289** | Removes `/usage`, `/quit`, `/model`, `/clear`, `/context`, `/status`, `/compact`, etc. |
| Minus exact duplicate re-sends within 15 min (`17` sub, `16` ctrl) | **1,272** | Unique substantive inputs (`165` active days) |
| Minus ≤3-word terminal glances (`265`: `status?`, `yes`, `continue`, `s`, `do it`) | **1,007** | Actual phrases / sentences (`≥4 words`) |
| **Real multi-word directives (`≥10 words`, unique)** | **687** | **`2.9` real directives / calendar day** across 8 months |
| **Paragraph-scale steers (`≥20 words`, unique)** | **355** | **`1.5` substantive steers / calendar day** |
| **Total deduplicated typed words** | **19,228** | Roughly one short novella — **`~8.0 hours` of pure typing** (@ 40 wpm) |

| Harness (Both VMs Combined) | Raw Inputs | Unique Substantive | Directives (`≥10w`) | Sessions | Active Days | Typed Words |
|---|---:|---:|---:|---:|---:|---:|
| **Claude Code** | 1,328 | 1,056 | 561 | 94 | 150 | 15,110 |
| **Codex CLI** | 110 | 105 | 57 | 13 | 16 | 1,628 |
| **Kiro CLI** *(May 2)* | 49 | 48 | 29 | 4 | 1 | 720 |
| **Cursor Agent** *(May 3–9)* | 33 | 32 | 14 | 10 | 3 | 379 |
| **Antigravity / Gemini** *(Dec 17–24)* | 31 | 31 | 26 | 2 | 7 | 1,391 |
| **Total** | **1,551** | **1,272** | **687** | **123** | **169 (165 sub)** | **19,228** |

### Tight 5-Minute Active-Turn Boundary & Observability Calibration

Using a tight **5-minute active-turn boundary** on all `1,438` exact-timestamped deduplicated inputs (Claude + Codex + Antigravity) prevents idle time spent waiting on 15–25 minute agent turns from inflating human effort:

- **Observed active keyboard attention (`gap > 5 min`):** **`894` touchpoints**—**`64.8%` (`579`)** were single-message drop-ins; the `315` multi-turn exchanges had a **median span of just `2.0 minutes`** (`mean 2.7m`, `max 15.3m`, total span **`14.1 hours`**). Budgeting `30–60s` per single-message drop-in (`10s` per UI-only pulse) yields **`18.6 – 23.0 hours` observed** (~`20–25h` including ~1–2h for Kiro/Cursor in early May, or **`~5–6 min/calendar day`**).
- **Sensitivity check:** `gap > 2m` → `11.0–17.3h`; `gap > 5m` *(primary)* → **`18.6–23.0h`**; `gap > 10m` → `31.3–34.7h`; `gap > 30m` *(wide wall-clock upper bound)* → `85.9–88.0h`.
- **Honest accounting for the `/remote-control` observability gap:** Claude Code's 30-day retention pruned 19 of 20 interactive `.jsonl` files on `coder-mazes-agent` (`Aug 5 – Oct 31`) and all `.jsonl` files on `coder-mazes`. Because `/remote-control` (phone/web) inputs are written *only* to session `.jsonl` files and not `.claude/history.jsonl`, pre-Nov-12 Claude counts are a **strict lower bound**. Fortunately, **three 100%-complete verbatim windows** calibrate the true cadence directly at the 5-minute boundary:
  - **Codex Interactive (`Sep 10 – Oct 11`, 31.1d, 100% complete):** `83` unique sub (`1.32` ≥10w/d), `50` bursts → **`1.9 – 2.4 min/day`**
  - **Claude Mega-Supervisor `85b2dd48` (`Nov 12 – Dec 17`, 34.6d, 100% complete — `128/130` via `/remote-control`!):** `129` unique sub (`2.23` ≥10w/d), `91` bursts → **`3.2 – 4.0 min/day`**
  - **Antigravity Interactive (`Dec 17 – Dec 24`, 6.9d, 100% complete):** `31` unique sub (`3.77` ≥10w/d), `22` bursts → **`4.0 – 5.1 min/day`**
- **Bottom-line calibrated estimate:** Even adding a generous allowance for unlogged `/remote-control` mobile messages during Aug–Nov (`~1.5–2 min/day` over ~95 days = `~2.5–3.5h`), **total true active steering time across all eight months was ~22 – 30 hours (~6–8 minutes per calendar day)—less than one workweek spread across two-thirds of a year.**

### Monthly Curve (Both VMs Unified, 5-Minute Active-Turn Boundary)

| Month | Cal. / Active Days | Unique Sub. | Directives (`≥10w`) | Words | 5m Bursts | Observed Active Attention |
|---|---:|---:|---:|---:|---:|---|
| **2026-05** | `30 / 26` | 377 | `180` (`6.0/d`) | 5,007 | 220 | `5.3 – 6.3h` (`10.6–12.6 min/d`) |
| **2026-06** | `30 / 26` | 222 | `122` (`4.1/d`) | 3,256 | 187 | `3.3 – 4.4h` (`6.6–8.8 min/d`) |
| **2026-07** | `31 / 24` | 78 | `44` (`1.4/d`) | 1,052 | 75 | `1.3 – 1.6h` (`2.4–3.0 min/d`) |
| **2026-08** *(lower bound)* | `31 / 19` | 147 | `85` (`2.7/d`) | 2,146 | 117 | `1.9 – 2.5h` (`3.7–4.9 min/d`) |
| **2026-09** *(lower bound)* | `30 / 20` | 159 | `92` (`3.1/d`) | 2,800 | 99 | `2.7 – 3.1h` (`5.5–6.2 min/d`) |
| **2026-10** *(lower bound)* | `31 / 22` | 129 | `61` (`2.0/d`) | 1,675 | 85 | `1.8 – 2.2h` (`3.5–4.2 min/d`) |
| **2026-11** *(complete post-12th)* | `30 / 15` | 81 | `51` (`1.7/d`) | 1,250 | 59 | `1.0 – 1.4h` (`2.1–2.8 min/d`) |
| **2026-12** *(100% complete)* | `24 / 17` | 79 | `52` (`2.2/d`) | 2,042 | 52 | `1.3 – 1.5h` (`3.1–3.7 min/d`) |

---

## 2. Where I Was—and Wasn’t—Deeply Involved

Coding all **1,272** unique substantive prompts across all eight months by primary steering intent ([`metrics/unified-prompts-all.csv`](metrics/unified-prompts-all.csv)) draws a sharp dividing line between what the human owned and what the agents owned:

| Primary Steering Intent | Prompts | % Prompts | Words | % Words | Median Words |
|---|---:|---:|---:|---:|---:|
| **L2 — Oracle, Testing & Instrumentation** | 181 | 14.2% | **5,441** | **28.3%** | **`25.0`** |
| **L4 — Strategy, Meta-Analysis & Plans** | 209 | 16.4% | **4,047** | **21.0%** | `16.0` |
| **L3 — Infra, Ops, Cost & Models** | 196 | 15.4% | **3,569** | **18.6%** | `15.0` |
| **L1 — Autonomy & Workflow Dispatch** | 217 | 17.1% | 3,291 | 17.1% | `14.0` |
| **L0 — Monitor, Ack & Nudge** | 381 | **30.0%** | 1,564 | 8.1% | `3.0` |
| **L6 — Direct Code / Bug Steering** | **35** | **2.8%** | **664** | **3.5%** | `16.0` |
| **L5 — Git, Sync, Branch & Docs Hygiene** | 53 | 4.2% | 652 | 3.4% | `9.0` |

### Where I Was **Not** Involved
- **Writing or debugging NetHack code:** `0` hand-written commits out of `~20,200+`. Across 1,272 substantive prompts, only **`9` prompts (`0.7%`)** even named a specific C/JS source file or NetHack function, and direct code/bug steering was just **`2.8%`** of prompts (**`0.0%` in July**).
- **Routine diff review and execution babysitting:** On `coder-mazes` (May–Aug), **`93.1%` (`4,511 / 4,843`)** of commits landed outside any active 5-minute turn burst, with unattended streaks up to **`286` commits over `71.7 hours`** triggered by `"keep going"`. On `coder-mazes-agent`, a single 15-day Codex thread (`01a088fc`, Sep 10–25) turned **24 human messages** into **61,057 shell commands, 4,404 file edits, 3,089 subagent calls, 401 compactions, and 10.92B tokens**. In Phase II, 40+ hourly automated `cx-review` packages caught all 8 early regressions and gated 42+ size rounds (`>30 KB` cut, `0` regressions) without me inspecting diffs line by line.

### Where I **Was** Deeply Involved
My actual involvement was narrow, intermittent, and intensely leveraged—concentrated in **three roles** accounting for **67.9% of every word I typed**:

1. **Oracle & Verification Architect (`28.3%` of all typed words; median `25w` — #1 word share):**
   My core job was diagnosing when agents had saturated or Goodharted their current proxy and replacing the oracle—from Day 1 (*"before we begin to port, we MUST build the entire complex fuzzing pipeline!!!"*, May 2), through mandatory fuzzing judges (*"fuzzer is important otherwise porters make fixes JUST for the sessions they see"*, Jun 3), the `ACQUIRE/DIVERGE` split (Aug 3–4), branch-coverage pivots (*"What is our branch coverage?????"*, Sep 3), calling out distribution mismatch (*"Coverage is not distribution match ^^ makes no sense"*, Dec 22), to calibrating the Phase II blind readability simulator directly against competitor submissions (*"we will fetch competitors code and use it on our readability evaluator, makes sense?"*, Dec 17).
2. **Socratic Strategist & Honest Arbitrator of Negative Results (`21.0%` of words; `28.4%` of all prompts were questions `?`):**
   Almost a third of my prompts asked diagnostic questions rather than issuing commands—pausing score-chasing despite a 40-session deficit to build Round-4 anti-cheat infrastructure (May 19), calling time on the 5-week DeepSeek/GLM cheap-fleet experiment (*"how much is the cheap fleet really saving us compared to just having our local sonnet do it??"*, Jul 10 → *"better to do opus first"*, Jul 25), and insisting on honest post-mortems when promising research ideas failed.
3. **Homelab Infrastructure Operator & Multi-Provider Quota Router (`18.6%` of words):**
   Agents could not rack hardware, resize Ceph/RAMdisk partitions, or rebalance weekly cloud quotas. I migrated compute from standalone Proxmox VMs to Talos Linux, Coder workspaces, and K8s fuzzing namespaces—rescuing Ceph `/tmp` crashes (Jun 8), Kata→RAMdisk rebuilds (Jun 10), and `50GB → 200GB → 500GB` root-disk kills (Aug 25, Nov 20)—and actively steered provider capacity across Claude, Codex, Gemini, DeepSeek, and GLM (*"We will continue with much more caution to our Claude personal rate limit, farming tasks out to Codex and Gemini"*, Nov 29; *"Oh wow we have a TONNNNN of Gemini left!!! ... How to use up the Gemini week in 21h!?!?"*, Dec 19).

---

## 3. Core Empirical Theme: Revisiting Old Ideas as Model Capability Improves

One of the sharpest lessons of working across eight months of rapid model releases (Composer 2 → Opus 4.7/4.8/5/5.5 → Codex GPT-5 / 6.3 Astra → Gemini / Neon) is that **negative results in agentic software engineering have a short half-life**. Ideas that genuinely failed in May–August—and were rightly shelved at the time—worked dramatically when revisited months later with stronger models and tighter mechanical guardrails.

### Arc 1 (Flagship Result): Concolic / Symbolic + LLM Hybrid Testing (`KLEE` → Negative Results → `ASCE`)

- **Attempt 1 (May 12, 2026 — too early):** Frustrated by token burn (`1.5B` Cursor tokens in two days), I asked: *"why not, for example, use klee to collect constraints and then ensure that we match path constraints in JS? i am an expert in static and dynamic program analysis and signature is to combine with testing."* Early May agents lacked the discipline to ground symbolic analysis in a 40-year-old C codebase; we shelved it for deterministic tracers and C-capture harnesses.
- **Attempt 2 (Aug 4, 2026 — honest negative result):** I tried again: *"can we build a machine that uses e.g. KLEE to solve constraints/generate state that will let us reach + execute these branches in isolation (without generating the whole input)?"* That triggered Phase I's most instructive failure arc (`phase1-efficacy/NEGATIVE.md`): fabricated isolated state captures (`S07`) reached `92%` of unported functions but achieved only **`58.5%`** replay agreement on known-clean JS (`70` state-fabrication artifacts), and GREYONE-style tape-taint fuzzing (`S20`) lost to blind mutation (`15.50` vs. `17.83` br/session) because single tape edits cascaded across `3,000–5,000` downstream branches.
- **The Dec 23 Post-Mortem & Re-Opening:** Closing out the contest report, I refused to let the negative result sit unexamined:
  > *"Look at all our final report write ups and analysis. Prepare to discuss: So. I kept trying to make concolic execution work for this. Why didn’t it work?"* — Antigravity, Dec 23, 21:12 UTC
  >
  > *"I still feel like we’re leaving something on the table. What would be the killer approach that would hybridize everything, bring together concolic execution with LLMs..."* — Antigravity, Dec 23, 23:21 UTC
- **Attempt 3 (`origin/asce-hybrid-testing`, Dec 27–28, 2026 — breakthrough):** Built **ASCE (Actuator-Concolic Execution)** around the exact structural lessons of why Attempt 2 failed: **never fabricate isolated states** (100% Turn-1 reproduced recipes on the unmodified canonical binary), **never taint-mutate raw tapes** (compile LLM-synthesized, live-verified relational macro-skills with `0` runtime LLM tokens), pair SMT-based `slice_smt.py` **mechanically certified `UNSAT_GLOBAL` pruning** with a CEGAR inline-annotated C-source Sniper, and amplify with ForkServer prefix sharing. The results on `origin/asce-hybrid-testing` shattered our months-long Phase I ceiling:
  - **Grand Validated Suite (`bbc6d93`, Dec 28, just `10h 02m` wall clock & `9.89M` LLM tokens total, `0` public sessions):**
    - Pushed raw gameplay branch coverage to **`79.12%`** (`125,271 / 158,336`)—beating Phase I's months-long `76.9%` benchmark in 10 hours—and **`81.34%` reachability-adjusted** (`83.11%` pure upstream reachable), unlocking **`96.33%` (`4,410 / 4,578`)** of all branch-bearing gameplay C functions.
    - Mechanically certified **`4,331` `UNSAT_GLOBAL`** infeasible branch sides with **`0 / 125,731` (`0.000000%`) false UNSATs**.
    - Caught **`13 / 45` (`28.89%`)** real curated historical NetHack 5.0.1 bugs (`0` false positives—**6.5×** the `2/45` caught by public sessions and **3.25×** `portfolio_wiz`).
    - Killed **`235 / 500` (`47.00%`)** stratified JS mutants using just `320` recipes (`4.0%` of the suite), beating the 8-corpus union (`231/500`, `604` recipes) and nearly doubling `public_sessions` (`133/500`).
    - Audited the finalized Phase 2 JS port across `500` Turn-1 recipes (`13.37M` PRNG calls, `98.29%` normal-play parity, `0` crashes) and **discovered & `ddmin`-minimized 3 brand-new real C-vs-JS divergences**—including a **4-byte** reproducer (`b'3\n l'`) for a missing `rn2(7)` safepet displacement roll in `do_attack(uhitm.c:474)`!
  - **Scale Campaign Wave B (`04cb4d1`, Dec 28 23:33Z, cumulative `17.7` CPU-hours & `38.6M` tokens):** Climbed further to **`82.05%` raw (`129,915 / 158,336`) / `84.36%` reachability-adjusted / `86.15%` pure upstream reachable**, entering **`4,431 / 4,578` (`96.79%`)** gameplay functions and **`50,162 / 61,962` (`80.96%`)** MC/DC condition sides.
  - **5-Arm & Cross-App Transfer Proof (`2a8bcaf`, `ULTIMATE_EVAL_REPORT.md`):** On NetHack, `Full ASCE Portfolio` won 3/3 seeds over every baseline (`2.11×` vs. `BlindT1+Skills`, `1.68×` branches and `4.34×` MC/DC decisions vs. equal-token `Direct LLM` in half the wall time). Lifted to **Vim v9.1.0999** (`145,194` branch sides, zero wizard mode) with **`0` Vim C source patches**, **`0` edits to ASCE core**, `446` LOC of link-wrapped shim glue, and just **`4` LLM calls (`74,253` tokens)**, unmodified `slice_smt.py` achieved **`0/100` false `UNSAT_GLOBAL`** across 88 Vim translation units.

### Arc 2: Low-Cost & Multi-Provider Agent Fleets (`May–Jul` Failure → `Nov–Dec` Workhorse)
- **Early failure (May–July):** After Hermes/DeepSeek trials (`498` runs in May) and a 5-week Kubernetes Strands fleet of DeepSeek + GLM-5.2 (`"success MUST come from the harness & deepseek fleet"`, Jun 24), cheap models thrashed on stateful keystones (`"why cant our deepseek fleet crack it? opus!!"`, Jun 30), forcing an honest reversal (*"if it often burns a ton of tokens to not succeed better to do opus first"*, Jul 25).
- **Revisited successfully (Nov–Dec):** With stronger frontier-adjacent models (`Codex/GPT`, `Codex 6.3 Astra`, `GLM-4.7/5.2`, `Haiku 4.5`) and much tighter mechanical worktree gates (`score-base`, `snapeq`, `cmp`, `sealed-380`), multi-provider delegation became our primary Phase II engine—shipping **344+ isolated Codex packages** under Claude/Gemini supervision and running zero-cost GLM-4.7/5.2 in parallel with Haiku 4.5 for blind readability gating.

### Arc 3: LLM-Synthesized Generators + Guided Fuzzing (`Jun` Stall → `Sep` Breakthrough → `Dec` Compiled Skills)
- **Early failure (June):** Custom AFL/IR fuzzing couldn't even descend past dungeon level 1 (*"Our fuzzer can not descend beyond the first level"*, Jun 10).
- **Revisited twice (Sep & Dec):** On Sep 2 I proposed splitting the job (*"1) LLMs generate tests/sessions to reach functions, 2) guided fuzzing..."*), unlocking `90–92` br/session goal-directed arms (`37×` cluster reseed) + a 213× fork server (`76.88%`). On Dec 16 (*"I want agents generating generators that can then be fuzzed"*), that exact idea matured into ASCE's **52 compiled, live-verified macro-skills**, amortizing LLM reasoning into zero-token runtime primitives.

### Arc 4: Automated Readability Optimization (`Early Dec` Proxy Goodharting → `Late Dec` Sealed Multi-Model Calibration)
- **Early failure:** An uncalibrated local readability proxy Goodharted badly (`64.8 → 83.3` locally while held-out fell `57.3 → 54.8`).
- **Revisited successfully (Dec 17–28, through Wave 45B on `main`):** Calibrating a strictly sealed 380-question blind simulator (`readprobe-p2`) against 17 official judge-scored commits across all 9 leaderboard teams turned readability into an empirical science—pruning micro-renaming waves that hurt GLM-5.2 while shipping domain module splits, top-150 structural inversions, and bare-constant/bitmask exposures (`Waves 21–45B`).

---

## 4. Closing Takeaway

What looks from the outside like an eight-month marathon of 20,200 commits was, on the human side, **~22–30 hours of intermittent, high-leverage oracle and infrastructure steering** (~6–8 minutes a day, ~687 real multi-word directives, zero lines of hand-written code). My real job was never to out-code the agents—it was to **spot when an oracle lied, supply a harder and more honest one, keep the cluster and quotas fed, and know when an idea that failed three months ago was finally ready to work.**
