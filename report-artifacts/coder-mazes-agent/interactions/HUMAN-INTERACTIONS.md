# Human–Agent Interaction Scale and Frequency (`coder-mazes-agent`)

**Host:** `coder-mazes-agent` (Coder workspace, Aug 5 – Dec 24, 2026; `140.6` calendar days)  
**Primary sources:** `/home/researcher/.claude/history.jsonl`, retained Claude supervisor transcript `85b2dd48-21d8-4663-bccc-5fa7072567c5.jsonl`, `/home/researcher/.codex/{history.jsonl,state_5.sqlite,thread_history_1.sqlite}`, `/home/researcher/.gemini/antigravity-cli/{conversation_summaries.db,brain/*/transcript.jsonl}`, and Git histories of `teleport-contest` and `p2`.  
**Machine-readable companions:** [human-interactions.jsonl](human-interactions.jsonl), [daily-human-interactions.csv](daily-human-interactions.csv), [agent-scale-summary.json](agent-scale-summary.json).

---

## 1. Executive Summary

Across **140.6 calendar days** on `coder-mazes-agent`, autonomous agents produced **15,914 Git commits** (`14,842` Phase I since Aug 5 + `1,072` Phase II since Nov 29), **8,624 Codex threads (~72.7B tokens)**, **110,763 Antigravity/Gemini conversations**, and hundreds of headless Claude worker/subagent runs.

The entire container was steered through just **26 interactive human sessions** totaling **471 recorded substantive human messages** (`+ 130` slash commands = `601` total inputs) and **8,359 human words**—a median of **12 words per message** (one short sentence), delivered in brief check-in bursts (**~1.7–2.1 check-ins/day**, **~2 messages per check-in**).

> **Critical observability caveat (read before quoting totals):** Claude Code's 30-day session retention pruned 19 of 20 interactive `.jsonl` files from `2026-08-05` to `2026-10-31`. While `.claude/history.jsonl` retains all local terminal inputs from those sessions, `/remote-control` (mobile/web) inputs are written *only* to the session `.jsonl` and **not** to `history.jsonl`. Because 10 of those 19 pruned sessions invoked `/remote-control` or `/rc`, **Aug 5 – Nov 11 Claude counts are a strict lower bound**. By contrast, **three full interactive windows have 100% complete verbatim records** on this VM (Table 2) and show a remarkably stable cadence of **2.2–4.5 substantive messages/calendar day** and **1.1–2.1 check-in episodes/day**.

---

## 2. Human Interaction Cadence by Agent and Complete Verbatim Windows

*(Check-in episodes group consecutive substantive human messages separated by `< 30 min`; a gap `≥ 30 min` starts a new episode.)*

| Scope / Window | Record Completeness | Sessions | Substantive Msgs (+ Slash) | Span (Days) | Active Days | Msgs / Cal. Day | Check-Ins / Day (Msgs/Ep) | Median / Mean Words | Total Words | Median / p90 / Max Gap |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **Codex Interactive** (`Sep 10 – Oct 11`) | **100% complete** (SQLite + history) | 4 | **68** (+18) | 31.1 | 14 | **2.19** | 1.06 (2.06) | 11 / 13.5 | 918 | 22.9 m / 21.0 h / 11.4 d |
| **Claude Mega-Supervisor `85b2dd48`** (`Nov 12 – Dec 17`) | **100% complete** (115 MB `.jsonl`) | 1 | **130** (+4) | 34.6 | 26 | **3.75** | 2.14 (1.76) | 13 / 17.9 | 2,329 | 60.1 m / 18.2 h / 3.1 d |
| **Antigravity Interactive** (`Dec 17 – Dec 24`) | **100% complete** (`transcript.jsonl`) | 2 | **31** (+0) | 6.9 | 7 | **4.47** | 2.02 (2.21) | 22 / 44.9 | 1,391 | 13.5 m / 24.9 h / 2.6 d |
| **Claude All Recorded** (`Aug 5 – Dec 17`) | Lower bound pre-Nov 12 (`/rc` gap) | 20 | **372** (+112) | 134.0 | 67 | 2.78 | 1.45 (1.91) | 11 / 16.3 | 6,050 | 38.3 m / 16.0 h / 24.5 d |
| **ALL RECORDED ON VM** (`Aug 5 – Dec 24`) | Complete post-Nov 12 + Codex | **26** | **471** (+130) | **140.6** | **86** | **3.35** | **1.71 (1.96)** | **12 / 17.7** | **8,359** | **32.5 m / 18.6 h / 12.1 d** |

*Notes:*
- In `85b2dd48`, `128/130` substantive messages arrived via `/remote-control` (often brief voice-dictated check-ins such as *"status?"* or 1–2 sentence redirects); `1` of the `130` was a pasted `428`-word `OPS NOTICE` after a Dec 12 container restart.
- The `max = 574` words in Antigravity reflects one longer pasted specification/discussion prompt; median remains `22` words.

---

## 3. Human-to-Agent Leverage (Complete Verbatim Windows)

Where full execution transcripts survive, the leverage ratio between human steering messages and autonomous execution is **two to three orders of magnitude**:

| Complete Interactive Session / Ecosystem | Human Msgs | Autonomous Output Driven Directly | Leverage per Human Message |
|---|---:|---|---|
| **Codex 15-day CLI thread** (`01a088fc`, `Sep 10–25`) | **24** | **2,678** turns · **61,057** shell commands · **4,404** file edits · **3,089** subagent calls · **401** compactions · **10.92B** tokens | **2,544** shell commands, **184** file edits, **455M** tokens / msg |
| **Codex all 4 interactive threads** (`Sep 10–Oct 11`) | **68** | **2,900** turns · **72,243** shell commands · **5,942** file edits · **3,316** subagent calls · **516** compactions · **12.11B** tokens | **1,062** shell commands, **87** file edits, **178M** tokens / msg |
| **Claude 35-day supervisor** (`85b2dd48`, `Nov 12–Dec 17`) | **130** | **9,074** assistant turns · **4,544** tool calls · **638** background task completions · **65** auto-compactions (+ hundreds of dispatched Codex/Gemini packages) | **70** supervisor turns, **35** supervisor tool calls, **4.9** background jobs / msg |
| **Antigravity interactive** (`33cb2387`, `Dec 17–22`) | **27** | **1,738** planner responses · **1,676** tool/generic steps · **531** system messages (`3,980` steps) | **64** planner steps, **62** tool actions / msg |

---

## 4. Total Autonomous Scale on `coder-mazes-agent`

| Platform | Interactive Human Sessions | Autonomous / Headless / Subagent Runs | Scale / Token Note |
|---|---:|---:|---|
| **Claude Code** | 20 (`1` full `.jsonl` retained; `19` pruned by 30-day retention) | `576` retained headless `claude -p` / watchdog runs + `256` retained subagent logs (Nov 23 – Dec 22 window only) | Drove primary orchestration + Phase I porting fleets |
| **Codex CLI** | 4 (`3` CLI + `1` VS Code; `12.11B` tokens) | **8,156** headless `codex exec` threads (`52.13B` tokens) + **463** subagent threads (`8.50B` tokens) + `1` unknown | **8,624** total threads, **~72.7B** total tokens (`state_5.sqlite`) |
| **Antigravity / Gemini** | 2 (`33cb2387` + `08b6f649`) | **110,761** single-turn/headless runs (`~109,900+` readability simulator calls + `~800` `agy` worker packages + `22` subagents) | Tracked in `conversation_summaries.db` |
| **Git Repository Output** | — | **15,914 commits** (`14,842` Phase I since Aug 5 + `1,072` Phase II since Nov 29) | **~33.8 commits per recorded substantive human message** |

---

## 5. Monthly Activity Rhythm (Recorded Substantive Human Messages)

| Month | Claude | Codex | Antigravity | Total Substantive Msgs | Notes |
|---|---:|---:|---:|---:|---|
| `2026-08` | 74* | 0 | 0 | **74*** | *Lower bound (`history.jsonl` only; 4 sessions used `/rc`) |
| `2026-09` | 75* | 45 | 0 | **120*** | *Claude lower bound; Codex complete (`Sep 10–29`) |
| `2026-10` | 93* | 23 | 0 | **116*** | *Claude lower bound (`0157567a` used `/rc` 5×); Codex complete (`Oct 10–11`) |
| `2026-11` | 81* | 0 | 0 | **81*** | Complete from `Nov 12` onward (`85b2dd48` full `.jsonl`) |
| `2026-12` | 49 | 0 | 31 | **80** | **100% complete** (`85b2dd48` through Dec 17 + Antigravity Dec 17–24) |
| **Total** | **372*** | **68** | **31** | **471*** | **Complete verbatim post-Nov 12: 161 msgs in 41.6 days (`3.87/day`)** |
