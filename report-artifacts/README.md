# Teleport Contest — Agent Interaction Archive & Report Artifacts

This directory archives secret-scrubbed human–agent interaction histories, clean and raw (gzipped) transcripts, automated-worker manifests, persistent Claude Code project memories, quantitative cadence metrics, and key Phase I operational documents recovered from the primary Phase I development VM (`coder-mazes`).

> **Scope note:** Interactive human prompt logs on this VM cover **2026-05-02 through 2026-08-12** (plus a one-day Codex CLI trial on **2026-09-03**). After August 12, primary interactive development moved to another machine, while shared storage (`/coder/shared/.gemini`) continued recording automated Antigravity worker runs (Nov 10–29) and Phase II readability-probe evaluations (Nov 30–Dec 9).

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

- [`metrics/`](metrics/) — Machine-readable summaries and cadence tables:
  - `summary.json` — Aggregate counts, episode statistics, and redaction log
  - `human-prompts-all.csv` — Unified chronological table of all 950 human inputs across Claude, Kiro, Cursor, and Codex
  - `daily-cadence.csv`, `weekly-cadence.csv`, `episodes.csv`, `monthly-leverage.csv`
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
