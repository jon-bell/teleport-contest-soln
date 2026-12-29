# Teleport Contest — Agent Interaction Archive & Report Artifacts

This directory archives secret-scrubbed human–agent interaction histories, clean and raw (gzipped) transcripts, automated-worker manifests, persistent Claude Code project memories, quantitative cadence metrics, and Phase I/II operational & report documents across **both** development VMs:

1. **`coder-mazes` (top-level directories below):** Primary Phase I VM covering **2026-05-02 through 2026-08-12** (plus a Sep 3 Codex trial and shared `/coder/shared/.gemini` Antigravity worker/readability manifests).
2. **[`coder-mazes-agent/`](coder-mazes-agent/):** Primary Phase I (late) & Phase II VM covering **2026-08-05 through 2026-12-24** (`140.6` calendar days; `15,914` commits, `8,624` Codex threads / `~72.7B` tokens, `110,763` Antigravity runs, full Phase I/II final reports, ledgers, 557 memory notes, and verbatim transcripts).

> **Submission exclusion:** `package.json` sets `"phase2": { "sources": ["js"] }`, so `report-artifacts/` is completely excluded from Phase II `codeDelta` and readability scoring (verified `0` added normalized bytes via `node phase2/score-diff.mjs`).

- **[`REFLECTION.md`](REFLECTION.md)** — Unified 8-month final reflection essay grounded in the deduplicated two-VM tight 5-minute active-turn analysis, verbatim steering receipts, involvement boundary, and the four "revisiting old ideas as models improve" arcs culminating in `origin/asce-hybrid-testing`.
- **[`UNIFIED_STEERING_NARRATIVE.md`](UNIFIED_STEERING_NARRATIVE.md)** — Standalone two-VM quantitative steering synthesis & involvement/revisited-ideas analysis backing `REFLECTION.md`.
- **[`steering-explorer.html`](steering-explorer.html)** — Self-contained offline interactive calendar heatmap & episode explorer (`237` days, `1,549` verbatim messages, `18` curated landmark turning points, monthly leverage chart, and day×hour rhythm heatmap).
- **[`combined-steering-episodes.json`](combined-steering-episodes.json)** — Unified machine-readable episode & daily dataset backing `steering-explorer.html`.

## Combined Eight-Month Human Steering Summary (`May 2 – Dec 24, 2026`)

| VM / Scope | Window | Unique Substantive / Raw Inputs | Real Directives (`≥10w`) | Typed Words (Dedup) | 5-Min Active Attention | Key Autonomous Output |
|---|---|---:|---:|---:|---|---|
| **`coder-mazes`** | `2026-05-02 – 2026-08-12` (+ Sep 3) | **752 / 950** | 385 | 10,625 | `11.0 – 13.6h` *(Claude+Codex)* | `~4,843` commits (May–Aug 12), `1,089` Kiro/Cursor/Hermes workers |
| **`coder-mazes-agent`** | `2026-08-05 – 2026-12-24` | **520* / 601*** | 302* | 8,603 | `7.5 – 9.3h*` *(observed)* | `15,914` commits (`14,842` P1 + `1,072` P2), `8,624` Codex threads (`~72.7B` tok), `110,763` Antigravity runs *(shared `.gemini`)* |
| **Unified Combined (`0` overlap)** | **`2026-05-02 – 2026-12-24`** (`237` d, `123` sess) | **1,272* / 1,551*** | **687*** (`2.9/d`) | **19,228** (`~8.0h` typing) | **`18.6 – 23.0h` obs. / `~22 – 30h` cal.** (`~6–8 min/d`) | **~20,200+ autonomous Git commits** (`0` hand-written) |

*\*Note on `coder-mazes-agent` completeness:* Claude Code's 30-day session retention pruned 19 earlier `.jsonl` files (`Aug 5 – Oct 31`), leaving `.claude/history.jsonl` (local terminal prompts only; `/remote-control` inputs omitted) as a strict **lower bound** for Aug 5 – Nov 11. Three interactive windows on `coder-mazes-agent` have **100% complete verbatim records**: Codex (`Sep 10 – Oct 11`, `68` substantive msgs $\to$ `72,243` shell cmds / `12.11B` tokens), Claude 35-day supervisor `85b2dd48` (`Nov 12 – Dec 17`, `130` msgs $\to$ `9,074` turns / `4,544` tool calls), and Antigravity (`Dec 17 – Dec 24`, `31` msgs). See [`coder-mazes-agent/interactions/HUMAN-INTERACTIONS.md`](coder-mazes-agent/interactions/HUMAN-INTERACTIONS.md).

---

## `coder-mazes` Archive (`2026-05-02 – 2026-08-12`)

## Headline Metrics (Logged on `coder-mazes`)

| Agent | Human Inputs (Substantive / Total) | Human Sessions | Active Days | Typed Words | Automated Runs Logged |
|---|---:|---:|---:|---:|---:|
| **Claude Code** | 661 / 844 | 74 | 86 | 9,192 | *(full `.jsonl` pruned; 352 memories retained)* |
| **Kiro CLI** | 49 / 49 | 4 | 1 (May 2) | 722 | 82 porter/research workers (May 2–3) |
| **Cursor Agent** | 33 / 33 | 10 | 3 (May 3–9) | 380 | 509 porter/worktree workers (May 3–11) |
| **Codex CLI** | 23 / 24 | 9 | 1 (Sep 3) | 643 | 6 spawned subagents (Sep 3) |
| **Hermes** | 0 / 0 | 0 | 0 | 0 | 498 automated `deepseek-v4-flash` runs (May 4–10) |
| **Antigravity / Gemini** | 0 / 0 | 0 | 0 | 0 | 729 Nov Phase I workers + 109,894 Phase II readability evals |
| **Total** | **766 / 950** | **97** | **86 (82 w/ substantive)** | **10,937** | **111,700+** |

### Monthly Leverage (`teleport-contest` Commits vs. Logged Substantive Human Prompts)

| Window | Commits | Substantive Prompts (All Tools) | Commits / Prompt |
|---|---:|---:|---:|
| 2026-05 (May 2–31) | 873 | 387 | **2.26** |
| 2026-06 (Jun 1–30) | 1,477 | 223 | **6.62** |
| 2026-07 (Jul 1–31) | 1,934 | 78 | **24.79** |
| 2026-08 (Aug 1–12, pre-migration to other machine) | 559 | 55 | **10.16** |

## Directory Layout

- [`UNIFIED_STEERING_NARRATIVE.md`](UNIFIED_STEERING_NARRATIVE.md) — **Unified two-VM (May–Dec) steering synthesis & final narrative** under tight 5-min active-turn boundaries (`1,551` raw → `687` real directives ≥10w, `~18.6–23.0h` observed / `~22–30h` calibrated active attention across 8 months), where the human was/wasn't involved, and the four "revisiting old ideas as models improve" arcs culminating in `origin/asce-hybrid-testing` (`82.05%` raw / `84.36%` reach-adj coverage, `4,331` certified UNSAT, `13/45` real bugs, `235/500` mutants, Vim transfer)
- [`REFLECTION.md`](REFLECTION.md) / [`REFLECTION_REVISED.md`](REFLECTION_REVISED.md) — Contest reflection essays
- [`STEERING_ANALYSIS.md`](STEERING_ANALYSIS.md) — Deep `coder-mazes` (May–Aug) empirical prompt/episode/unattended-commit analysis
- [`metrics/`](metrics/) — Machine-readable summaries and cadence tables:
  - `unified-summary.json`, `unified-prompts-all.csv`, `unified-monthly.csv` — Complete unified two-VM (May–Dec) datasets
  - `summary.json`, `human-prompts-all.csv`, `prompt-intent-coded.csv`, `episodes.csv`, `episode-archetypes.csv`, `unattended-streaks.csv`, `daily-cadence.csv`, `weekly-cadence.csv`, `monthly-leverage.csv` — `coder-mazes` datasets
- [`human-transcripts/`](human-transcripts/) — Secret-scrubbed human interaction histories and transcripts:
  - `claude/` — `history-contest.jsonl` and chronological `history-contest.md` (844 entries across `teleport-contest`, `tp-infra`, `tp2`)
  - `kiro/` — Clean Markdown + JSON transcripts for all 4 May 2 human sessions, plus scrubbed full tool-call logs in `raw/*.jsonl.gz`
  - `cursor/` — Clean Markdown + JSON transcripts for all 10 May 3–9 human chats, plus scrubbed full message/tool logs in `raw/*.jsonl.gz`
  - `codex/` — Scrubbed `history-contest.jsonl`, clean Markdown transcripts, and scrubbed full tool-call logs in `raw/*.jsonl.gz` for all 27 Sep 3 sessions
- [`automated-manifests/`](automated-manifests/) — Metadata manifests for autonomous runs (`kiro-workers.csv`, `cursor-workers.csv`, `hermes-workers.csv`, `antigravity-summary.json`, `antigravity-nov-workers.csv`)
- [`claude-memories/`](claude-memories/) — All 352 persistent Claude Code project memory files (`teleport-contest/`: 339; `tp-infra/`: 13)
- [`phase1-docs/`](phase1-docs/) — Key Phase I operational records from `~/teleport-contest`: `CLAUDE.md` (project constitution), `waves-ledger.md` (128 port waves), all 16 `.claude/skills/` definitions, 9 meta-agent proposals, and 15 retrospectives/handoffs/campaign plans.

## Secret Scrubbing

All archived files (including gzipped raw tool-call transcripts) were scrubbed for API keys, OAuth/JWT tokens, private keys, database/Redis credentials, and an accidental pasted token in Codex history, and verified with an independent post-export secret scan.
