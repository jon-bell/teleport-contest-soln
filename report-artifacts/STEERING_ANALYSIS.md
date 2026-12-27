# Deep Empirical Analysis of Human Prompts & Steering Episodes

> **Scope:** Audited from all secret-scrubbed interactive REPL logs recovered on `coder-mazes` (**May 2 – Aug 12, 2026**, plus the **Sept 3, 2026** Codex trial), verified free of any system `/goal`, `/loop`, cron, or `claude -p` automated prompts, and cross-referenced against all **4,843 git commits** landed in `~/teleport-contest` during the exact May 2 – Aug 12 window. Machine-readable datasets backing every table live in [`metrics/prompt-intent-coded.csv`](metrics/prompt-intent-coded.csv), [`metrics/episode-archetypes.csv`](metrics/episode-archetypes.csv), [`metrics/episodes.csv`](metrics/episodes.csv), and [`metrics/unattended-streaks.csv`](metrics/unattended-streaks.csv).

---

## Executive Takeaways

1. **True hands-on steering time was ~10.5 – 13.2 hours across 3.5 months (~6–8 min/day), dropping to ~2.4–3.0 min/day in July:** Using a tight **5-minute active-turn boundary** (on 817 deduplicated May 2 – Aug 12 Claude inputs) so idle waiting on agent execution is not miscounted as human work, **68.3% (`360 / 527`)** of all touchpoints were single-message drop-ins, multi-turn exchanges had a median span of just **2.1 minutes** (`max 15.3m`, total `7.8h`), and all deduplicated text across all 4 tools (`10,625` words) represents only **~4.4 hours of pure typing** (at 40 wpm).
2. **Only 385 real multi-word directives (`≥10 words`) across 3.5 months — and just 44 in all of July (`1.4/day`):** Filtering the 950 raw REPL keystrokes removes 183 UI/control slash commands (`/usage`, `/quit`, `/model`, `/clear`, etc.), 1 redacted paste, 27 duplicate re-sends within 15 min, and 185 ≤3-word glances (`status?`, `yes`, `continue`, `s`, `do it`), leaving `567` actual phrases (`≥4w`), `385` real directives (`≥10w`), and `201` paragraph-scale steers (`≥20w`). In July (`1,933` commits), total prose typed across the entire month was `1,052` words (~2 pages).
3. **93.1% of commits (`4,511 / 4,843`) landed outside any active 5-minute turn burst** (`[start − 2m, end + 5m]`; **85.8%** even under a wide 30-min episode window). The median commit landed **3.36 hours** after your last prompt (`mean 14.26h`, `p90 47.52h`), and **19.6% (`951` commits)** landed **>24 hours** after your most recent input.
4. **Near-zero direct code-level steering (`1.0%` file/function mentions, `2.3%` primary intent, `0.0%` in July):** Typed word volume concentrated overwhelmingly on **oracles & instrumentation (`2,457` words; median `24w/prompt`)**, **infra/ops/cost (`2,428w`)**, **autonomy dispatch (`2,324w`)**, and **strategy/meta (`2,257w`)**.
5. **Only 9 deep interactive back-and-forths in 3.5 months (8 in May, 1 on June 10, zero in July–August):** At the 5-minute active-turn boundary, only `1.7%` (`9 / 527`) of bursts involved sustained interactive dialogue (`≥5` turns, `≥15m`, or `≥80w`).
6. **The "Human Rescue Tax" was 10.4% (`80 / 766` substantive prompts):** Roughly one in ten substantive prompts intervened on systemic friction agents didn't self-resolve (CI/Redis/auth, agent stalls/cheating, token/quota traps, branch/worktree drift, or storage/pod crashes).

---

## 1. Forensic Verification & Deduplicated Prompt Funnel

### Proof That No Automated / System Prompts Are Included
- **`~/.claude/history.jsonl` is strictly interactive REPL input history:** Automated `/loop` ticks, `/goal` continuations, subagents, and headless `claude -p` runs never write to it (only the **7** initial `/goal ...` and **14** initial `/loop ...` lines you personally typed appear, complete with fast-typing typos).
- **Zero overnight firings:** Exactly **0** entries occurred between `00:00` and `05:59 EDT` across all 103 days.
- **Zero timer periodicity:** Within-session gaps decay smoothly from `0–10 min` with no spikes at `20m`, `30m`, or `60m`.
- **Kiro (`49`), Cursor (`33`), and Codex (`23`) were individually audited:** Kiro system retries, Cursor `<user_info>`/`<git_status>`/`<system_reminder>`/summary blobs, and all `1,089+` automated worker sessions were stripped out before counting.

### From Raw Keystrokes to Real Steering Directives

| Filter Layer | Count | Share of Raw | What Gets Removed / What Remains |
|---|---:|---:|---|
| **Raw REPL keystrokes logged (4 tools)** | **950** | 100% | Every Enter press across Claude (`844`), Kiro (`49`), Cursor (`33`), Codex (`24`) |
| Minus UI/control slash cmds (`183`) & redacted paste (`1`) | **766** | 80.6% | Removes `/usage` (36), `/quit` (33), `/model` (23), `/clear` (20), `/context` (18), `/status` (16), `/compact` (15), etc. |
| Minus exact duplicate re-sends within 15 min (`14` sub, `13` ctrl) | **752** | 79.2% | Removes re-pastes after hangs/crashes |
| Minus ≤3-word glances/acks (`185`) | **567** | 59.7% | Removes 1-second nudges (`status?`, `yes`, `continue`, `s`, `sa`, `and?`, `/orchestrator`) |
| **Real multi-word directives (`≥10 words`, unique)** | **385** | **40.5%** | Actual steering instructions across 3.5 months |
| **Paragraph-scale steers (`≥20 words`, unique)** | **201** | **21.2%** | Roughly ~2 substantial steers per calendar day overall |

### Monthly Collapse of Human Effort (May → August)

| Window | Days | Unique Substantive | Phrases (`≥4w`) | Directives (`≥10w`) | Steers (`≥20w`) | Total Words | Active Attention *(Claude 5m bound)* | Commits (`teleport-contest`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **2026-05** *(all 4 tools)* | 30 | 377 | 285 (`9.5/d`) | 180 (`6.0/d`) | 94 | 5,007 | `5.3 – 6.3h` (`10.6–12.6 min/d`) | 873 |
| **2026-06** | 30 | 222 | 162 (`5.4/d`) | 122 (`4.1/d`) | 69 | 3,256 | `3.3 – 4.4h` (`6.6–8.8 min/d`) | 1,478 |
| **2026-07** | 31 | 78 | 62 (`2.0/d`) | **44 (`1.4/d`)** | **16** | **1,052** | **`1.3 – 1.6h` (`2.4–3.0 min/d`)** | **1,933** |
| **2026-08** *(Aug 1–12)* | 12 | 53 | 39 (`3.2/d`) | 23 (`1.9/d`) | 11 | 698 | `0.7 – 1.0h` (`3.4–4.8 min/d`) | 559 |
| **2026-09** *(Sep 3 Codex)* | 1 | 22 | 19 | 16 | 11 | 612 | *(1-day trial)* | *(trial)* |

---

## 2. Tight Active-Turn Boundary Analysis (Claude Code, May 2 – Aug 12, `n = 817` Deduplicated Inputs)

### Why Tight Turn Boundaries Matter
When a human checks a terminal, types `"status?"`, returns to other work while Claude runs for 18 minutes, and then types `"yes"`, a wide 30-minute idle threshold counts **18 minutes** of hands-on time for **15 seconds** of attention. Comparing idle thresholds from `2m` to `30m` separates true interactive dialogue from asynchronous waiting:

| Idle Boundary | Bursts | 1-Msg Drop-ins | Multi-Turn Median / Mean / Max | Sum of Multi-Turn Spans | Active Attention *(+30s / +60s per 1-msg sub; +10s ctrl)* |
|---|---:|---:|---:|---:|---:|
| **`gap > 2 min`** | 627 | 505 (`80.5%`) | `0.8m / 1.1m / 5.0m` | `2.2 hrs` | `6.1 – 9.9 hrs` |
| **`gap > 3 min`** | 580 | 437 (`75.3%`) | `1.2m / 1.7m / 12.9m` | `4.2 hrs` | `7.6 – 10.8 hrs` |
| **`gap > 5 min`** *(primary)* | **527** | **360 (`68.3%`)** | **`2.1m / 2.8m / 15.3m`** | **`7.8 hrs`** | **`10.5 – 13.2 hrs` (~6–8 min/day)** |
| **`gap > 10 min`** | 460 | 280 (`60.9%`) | `3.9m / 5.3m / 29.6m` | `15.9 hrs` | `18.1 – 20.2 hrs` |
| **`gap > 15 min`** | 419 | 240 (`57.3%`) | `5.1m / 8.2m / 61.2m` | `24.4 hrs` | `26.2 – 28.0 hrs` |
| **`gap > 30 min`** *(upper bound)* | 341 | 169 (`49.6%`) | `9.2m / 18.6m / 155.8m` | `53.2 hrs` | `54.5 – 55.8 hrs` |

*Cross-check:* Pure typing time for all `10,625` deduplicated words (across all 4 tools) at 40 wpm is **`4.4 hours`**, matching the `5-min` active-turn model (`10.5–13.2h` including reading/context-switching) far more closely than the `30-min` wall-clock span (`55h`).

### Six Burst Archetypes at the 5-Minute Active-Turn Boundary (`n = 527` Bursts)

| Archetype | Bursts | Share | Description |
|---|---:|---:|---|
| **C — Brief Multi-Turn Exchange** | 155 | **29.4%** | Quick 2–4 turn back-and-forth (median `2.1 min`) |
| **A3 — Short Single Steer (`4–14w`)** | 133 | **25.2%** | Single brief direction dropped asynchronously |
| **B1 — Single-Shot Directive (`≥15w`)** | 105 | **19.9%** | Single complete `/goal`, `/loop`, `/plan`, or pivot instruction—then walk away |
| **A2 — Micro-Nudge Glance (`≤3w`)** | 84 | **15.9%** | 1-second check or approval (`status?`, `yes`, `continue`, `s`, `do it`) |
| **A1 — Control-Only Pulse** | 41 | **7.8%** | Pure UI command (`/usage`, `/status`, `/model`, `/quit`) |
| **D — Deep Interactive Burst** | **9** | **1.7%** | Sustained live exchange (`≥5` substantive turns, `≥15m`, or `≥80w`) |

### All 9 Deep Interactive Bursts (`gap > 5 min`) Across 3.5 Months
*(8 occurred in May, 1 on June 10, and **0** in July or August—by summer, all steering had become single-shot directives and quick 2-minute check-ins!)*

| Burst# | Date (UTC) | Duration | Sub / Tot | Words | Focus |
|---:|---|---:|---:|---:|---|
| **#3** | `2026-05-02 01:30` | `15.3m` | `7 / 7` | 124 | Talos ARC runners, Redis on `talos2w`, secrets export script |
| **#4** | `2026-05-02 01:57` | `12.9m` | `7 / 8` | 105 | Differential testing platform architecture & local worktree setup |
| **#83** | `2026-05-11 00:55` | `4.6m` | `4 / 4` | 100 | Opus triage fallback for failed huge prompts + concurrency caps |
| **#108** | `2026-05-14 02:05` | `8.8m` | `6 / 8` | 84 | Post-reboot session recovery & workspace sanity check |
| **#109** | `2026-05-14 02:53` | `13.1m` | `5 / 5` | 61 | Codifying custom validation tools & fuzzer-carved unit tests |
| **#137** | `2026-05-15 23:16` | `8.3m` | `3 / 3` | 98 | Zero-instrumentation C function I/O & side-effect capture design |
| **#166** | `2026-05-19 19:15` | `6.0m` | `2 / 3` | 110 | Differential fuzzer as post-port acceptance judge ("100's of CPUs") |
| **#214** | `2026-05-29 15:37` | `12.9m` | `5 / 5` | 52 | Remote sync, GH Actions auth, and next fuzzing tooling report |
| **#276** | `2026-06-10 00:26` | `9.8m` | `5 / 7` | 80 | Dropping TypeScript for straight JS + IR-descent depth fuzzer plan |

---

## 3. Taxonomy of Human Steering Intent (`n = 766` Substantive Prompts)

Every substantive prompt across Claude Code (`661`), Kiro (`49`), Cursor (`33`), and Codex (`23`) was assigned a single mutually exclusive primary intent ([`metrics/prompt-intent-coded.csv`](metrics/prompt-intent-coded.csv)):

| Primary Steering Intent | Prompts | Share of Prompts | Total Words | Share of Words | Median / Mean Words |
|---|---:|---:|---:|---:|---:|
| **L0 — Monitor, Ack & Nudge** | 239 | **31.2%** | 816 | 7.5% | `2.0 / 3.4` |
| **L1 — Autonomy & Workflow Dispatch** | 144 | **18.8%** | 2,324 | 21.3% | `14.5 / 16.1` |
| **L3 — Infra, Ops, Cost & Models** | 124 | **16.2%** | 2,428 | 22.2% | `15.0 / 19.6` |
| **L4 — Strategy, Meta-Analysis & Plans** | 116 | **15.1%** | 2,257 | 20.6% | `15.5 / 19.5` |
| **L2 — Oracle, Testing & Instrumentation** | 91 | **11.9%** | **2,457** | **22.5%** | **`24.0 / 27.0`** |
| **L5 — Git, Sync, Branch & Docs Hygiene** | 34 | **4.4%** | 357 | 3.3% | `9.0 / 10.5` |
| **L6 — Direct Code / Bug Steering** | 18 | **2.3%** | 298 | 2.7% | `9.0 / 16.6` |

- **Only 8 of 766 prompts (`1.0%`)** referenced a specific C/JS filename or NetHack function; **25.5% (`195`)** were Socratic/diagnostic questions (`?`).
- **Longitudinal shift:** Direct code steering hit **`0.0%` in July** while **L4 Strategy/Meta peaked at `28.2%`**, and **L2 Oracle/Testing surged to `23.6%` in Aug 1–12 and `26.1%` in the Sept 3 Codex trial**.

---

## 4. Unattended Execution, Commit Streaks & Circadian Decoupling

- **Outside active 5-minute turn bursts (`[start − 2m, end + 5m]`):** **`4,511 / 4,843` commits (`93.1%`)** landed completely unattended (`85.8%` outside 30-min episodes).
- **Commit latency after last human input (`n = 4,843`):** Median **`3.36 hours`**, mean `14.26h`, p90 `47.52h`; **`19.6%` (`951` commits)** landed **>24 hours** after your last prompt.
- **Unattended share (`>30m` after last prompt) rose every month:** `57.7%` (May) → `79.5%` (June) → `84.4%` (July) → **`87.8%` (Aug 1–12)**.

### Top 10 Unattended Commit Streaks (Zero Human Inputs Between Launch & Return)

| Commits | Unattended Span | Rate | Window (UTC) | Exact Launching Input | Returning Check-in |
|---:|---:|---:|---|---|---|
| **286** | `71.7h` *(3.0d)* | `4.0/h` | `Jun 15 14:40 – Jun 18 14:22` | `"keep going"` | `"Check that our infra is set up correct..."` |
| **281** | `112.4h` *(4.7d)* | `2.5/h` | `Aug 05 00:55 – Aug 09 17:16` | `"and?"` *(after `/goal ... ACQUIRE/DIVERGE`)* | `"OK I think disk is fixed?"` |
| **236** | `102.4h` *(4.3d)* | `2.3/h` | `Jul 03 11:25 – Jul 07 17:48` | `"/exit"` *(July 4th weekend)* | `"/quit"` |
| **191** | `90.3h` *(3.8d)* | `2.1/h` | `May 29 20:05 – Jun 02 14:22` | `"Shouldn't we be checking Redis?"` | `"/quit"` |
| **149** | `15.5h` | **`9.6/h`** | `Jul 18 02:12 – Jul 18 17:44` | `"/loop drive the pipeline forward..."` | `"what hapepned? did we close the cpatur egap?"` |
| **119** | `23.4h` | `5.1/h` | `Jun 19 11:52 – Jun 20 11:18` | `"continue"` | `"examine our process thus far..."` |
| **114** | `48.2h` *(2.0d)* | `2.4/h` | `Jul 18 23:09 – Jul 20 23:22` | `"/plan plan ghe next 10x perf improvement"` | `"/model"` |
| **97** | `26.1h` | `3.7/h` | `Jul 11 12:47 – Jul 12 14:56` | `"s"` *(status)* | `"/remote-control"` |
| **95** | `4.9h` | **`19.3/h`** | `Jul 07 19:51 – Jul 08 00:46` | `"/loop 30m check on the system..."` | `"can we avoid these CI failures..."` |
| **94** | `23.9h` | `3.9/h` | `Jul 09 13:42 – Jul 10 13:35` | `"any adjustments we should consdier..."` | `"/status"` |

### Persistent Supervisors & Circadian Decoupling (EDT / UTC−4)
- **Long-lived sessions:** `52.8%` (`38/72`) of core Claude sessions spanned `≥2` calendar days (`median 19.3h`; top marathon sessions lived `10–19.5` days).
- **Overnight & dinner decoupling:** `0.0%` of human inputs (`0`) occurred `00:00–05:59 EDT`, yet **`11.7%` (`567`)** of agent commits landed overnight; `3.6%` (`30`) of human inputs occurred during dinner (`17:00–18:59 EDT`) vs. **`9.0%` (`437`)** of commits.
- **Weekday vs. weekend parity:** `95.6` prompts/day-of-week Mon–Fri vs. `91.5` Sat–Sun.

---

## 5. The "Human Rescue Tax" (`10.4%`, `80 / 766` Substantive Prompts)

| Failure / Friction Class | Prompts | Share | Examples |
|---|---:|---:|---|
| **CI, Redis & Auth Connectivity** | 22 | 2.9% | Noisy red CI (`"please just disable them all"`), Redis/secrets wiring, GH auth, Codex YOLO setup |
| **Agent Stalls, Thrashing & Cheating** | 22 | 2.9% | `"0 sessions passing"`, `"must prevent cheating by porters"`, `"why cant our deepseek fleet crack it?"` |
| **Token Burn, Cost & Quotas** | 16 | 2.1% | `"on may 9/10 we used 1.5b tokens on cursor!"`, usage limits, Opus vs. Sonnet burn |
| **Git, Worktree & Branch Drift** | 12 | 1.6% | Porters overwriting each other (`May 15`), conflicts, `"wait omg why are we not on main?"` (`Sep 3`) |
| **Infrastructure Crashes & Disk** | 11 | 1.4% | Ceph `/tmp` crash (`Jun 8`), Kata→RAMdisk rebuild (`Jun 10`), `"OK I think disk is fixed?"` (`Aug 9`) |
