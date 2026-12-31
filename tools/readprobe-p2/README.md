# readprobe-p2 — Calibrated Local Phase II Diff-Readability Evaluator

Codebase-agnostic, blind-filtered, mechanically-graded local Phase II readability evaluator calibrated against 17 official judge-scored commits across all 9 leaderboard teams.

## Quick Usage

1. Build the comment-stripped Phase II diff tree for current `HEAD` (uses the exact kit comment-stripper/normalizer from `phase2/score-diff.mjs`):

```sh
/home/researcher/node25/bin/node tools/readprobe-p2/build-diffs.mjs --with-head --only $(git rev-parse --short HEAD)
```

2. Run the calibrated 100-question evaluator (~2 min, ~$0.18 per attempt; pass `--attempts 3` for tighter CI when comparing edits):

```sh
SHA=$(git rev-parse --short HEAD)
/home/researcher/node25/bin/node tools/readprobe-p2/sim-haiku.mjs \
  "b100_15__jon-bell_${SHA}__stripped" \
  "/tmp/r/readprobe-p2/trees/jon-bell_${SHA}__stripped__u3" \
  --questions tools/readprobe-p2/questions-behav100.jsonl \
  --budget 15000 --cpt 2.6 --max-turns 10 --conc 10
```

3. Re-check calibration against `ground-truth.json`:

```sh
/home/researcher/node25/bin/node tools/readprobe-p2/calibrate.mjs b100_15 weightedPct
```

## Calibration Summary (`b100_15`, `questions-behav100.jsonl`)

- **Question bank:** 100 pure-behavioral questions (`48` Upstream / `29` Livesnap / `19` Extension / `4` Undo; weighted `50% / 29% / 19.5% / 1.5%`), zero C-internal function/macro/header names, zero JSON Schema `$defs` names, `91/100` at `0/4` blind right (`9/100` at `1/4`).
- **Dec 12 stripped (all 9 teams):** Spearman `ρ = 0.9167`, Pearson `r = 0.9570` (`R² = 0.9158`), `fitRMSE = 4.42 pp`, `LOO RMSE = 5.59 pp`, own-port bias `+0.63 pp`.
- **All 17 stripped commits (Dec 5 + Dec 12):** Spearman `ρ = 0.8656`, Pearson `r = 0.8978` (`R² = 0.8060`), `fitRMSE = 6.62 pp`, `LOO RMSE = 7.30 pp`, own-port bias `+1.29 pp`.
- **Linear judge mapping:** `judge ≈ 5.62 + 1.194 × simWeighted` (All-17 fit) or `2.98 + 1.253 × simWeighted` (Dec 12 fit).

## Added Runners & Spec-Derived Question Banks (Dec 21–31)

- **Runners:**
  - `sim-haiku.mjs`: Primary token-budgeted `GREP`/`READ`/`ANSWER` simulator (supports `--model claude-haiku-4-5-20251001`, `--budget 15000` or `--budget 60000`, `--max-turns 10` or `15`, `--opaque`).
  - `sim-zai.mjs`: Direct-HTTPS Z.ai GLM (`glm-4.7`) mirror of `sim-haiku.mjs` using the identical prompt, tool loop, token budget, and mechanical grader (reads `ZAI_API_KEY` or `~/.config/zai/key`).
  - `sim-native-haiku.mjs`: Native tool-use Claude Haiku runner over the same stripped diff trees.
- **Spec-Derived Question Banks:**
  - `spec198-calib.jsonl` (198 questions): Spec-derived calibration bank.
  - `spec200-dev.jsonl` (200 questions): Open development bank used for trace-level failure diagnosis.
  - `spec200-sealed.jsonl` (200 questions): Held-out sealed evaluation bank (`--opaque`, never inspected during development).
  - `spec220-fresh.jsonl` (220 questions): Fresh second-generation behavioral bank (`120` upstream / `55` livesnap / `35` extension / `10` undo).
  - Earlier clean-room banks also retained: `dev-214.jsonl`, `sealed-165.jsonl`, `sealed-380.jsonl`.

## Hygiene

- Runs exclusively on restricted Claude Haiku (`--restricted --tools '' --strict-mcp-config --disable-slash-commands --no-session-persistence`, compliant with `NO-GEMINI`).
- Competitor commits fetched into `/tmp/r/readprobe-p2/` are strictly opaque black-box calibration inputs; always pass `--opaque` for non-`jon-bell` runs so no competitor paths, snippets, or traces are ever logged.
- Everything under `tools/` is outside `phase2.sources` (`0` added normalized delta bytes).
